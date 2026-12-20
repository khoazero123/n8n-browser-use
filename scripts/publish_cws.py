#!/usr/bin/env python3
"""Upload a ZIP to an existing Chrome Web Store item and submit it for review."""

from __future__ import annotations

import base64
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

CWS_SCOPE = "https://www.googleapis.com/auth/chromewebstore"
UPLOAD_URL = "https://chromewebstore.googleapis.com/upload/v2/publishers/{publisher}/items/{item}:upload"
STATUS_URL = "https://chromewebstore.googleapis.com/v2/publishers/{publisher}/items/{item}:fetchStatus"
PUBLISH_URL = "https://chromewebstore.googleapis.com/v2/publishers/{publisher}/items/{item}:publish"


def b64url(data: bytes) -> bytes:
	return base64.urlsafe_b64encode(data).rstrip(b"=")


def load_service_account() -> dict:
	raw = os.environ.get("CWS_SERVICE_ACCOUNT_JSON", "").strip()
	if not raw:
		raise SystemExit("CWS_SERVICE_ACCOUNT_JSON is not set")
	if raw.startswith("{"):
		return json.loads(raw)
	return json.loads(Path(raw).read_text())


def sign_jwt(service_account: dict) -> str:
	now = int(time.time())
	header = b64url(json.dumps({"alg": "RS256", "typ": "JWT"}, separators=(",", ":")).encode())
	claim = {
		"iss": service_account["client_email"],
		"scope": CWS_SCOPE,
		"aud": service_account["token_uri"],
		"iat": now,
		"exp": now + 3600,
	}
	payload = b64url(json.dumps(claim, separators=(",", ":")).encode())
	signing_input = header + b"." + payload
	with tempfile.NamedTemporaryFile("w", delete=False) as pem_file:
		pem_file.write(service_account["private_key"])
		pem_path = pem_file.name
	os.chmod(pem_path, 0o600)
	try:
		signature = subprocess.check_output(["openssl", "dgst", "-sha256", "-sign", pem_path], input=signing_input)
	finally:
		os.remove(pem_path)
	return (signing_input + b"." + b64url(signature)).decode()


def request_json(url: str, token: str, method: str = "GET", data: bytes | None = None, content_type: str | None = None) -> dict:
	headers = {"Authorization": f"Bearer {token}"}
	if content_type:
		headers["Content-Type"] = content_type
	req = urllib.request.Request(url, data=data, headers=headers, method=method)
	try:
		with urllib.request.urlopen(req, timeout=120) as resp:
			body = resp.read()
	except urllib.error.HTTPError as err:
		detail = err.read().decode("utf-8", "replace")
		raise SystemExit(f"{method} {url} failed: HTTP {err.code}\n{detail}") from err
	if not body:
		return {}
	return json.loads(body)


def access_token(service_account: dict) -> str:
	assertion = sign_jwt(service_account)
	payload = urllib.parse.urlencode(
		{
			"grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
			"assertion": assertion,
		}
	).encode()
	req = urllib.request.Request(service_account["token_uri"], data=payload, method="POST")
	try:
		with urllib.request.urlopen(req, timeout=30) as resp:
			token = json.load(resp)
	except urllib.error.HTTPError as err:
		detail = err.read().decode("utf-8", "replace")
		raise SystemExit(f"token request failed: HTTP {err.code}\n{detail}") from err
	access = token.get("access_token")
	if not access:
		raise SystemExit("token response did not include access_token")
	return access


def wait_for_upload(token: str, publisher: str, item: str) -> dict:
	status_url = STATUS_URL.format(publisher=publisher, item=item)
	for _ in range(30):
		status = request_json(status_url, token)
		state = status.get("lastAsyncUploadState")
		print(f"upload state: {state}")
		if state == "SUCCEEDED":
			return status
		if state == "FAILED":
			raise SystemExit("Chrome Web Store upload failed")
		time.sleep(5)
	raise SystemExit("timed out waiting for Chrome Web Store upload")


def find_zip(explicit: str | None) -> Path:
	if explicit:
		path = Path(explicit)
		if not path.is_file():
			raise SystemExit(f"ZIP not found: {path}")
		return path
	zips = sorted(Path("release").glob("n8n-browser-use-*.zip"))
	if len(zips) != 1:
		raise SystemExit("expected exactly one release/n8n-browser-use-*.zip")
	return zips[0]


def main() -> int:
	if not os.environ.get("CWS_SERVICE_ACCOUNT_JSON", "").strip():
		print("CWS_SERVICE_ACCOUNT_JSON is not set; skip Chrome Web Store publish")
		return 0

	publisher = os.environ.get("CWS_PUBLISHER_ID", "").strip()
	item = os.environ.get("CWS_EXTENSION_ID", "").strip()
	if not publisher or not item:
		raise SystemExit("CWS_PUBLISHER_ID and CWS_EXTENSION_ID are required")

	zip_path = find_zip(sys.argv[1] if len(sys.argv) > 1 else None)
	token = access_token(load_service_account())
	upload = request_json(
		UPLOAD_URL.format(publisher=publisher, item=item),
		token,
		method="POST",
		data=zip_path.read_bytes(),
		content_type="application/zip",
	)
	print(f"uploaded {zip_path.name}: {upload.get('uploadState')} version {upload.get('crxVersion')}")
	state = upload.get("uploadState")
	if state == "IN_PROGRESS":
		wait_for_upload(token, publisher, item)
	elif state != "SUCCEEDED":
		raise SystemExit(f"unexpected upload state: {state}")

	published = request_json(
		PUBLISH_URL.format(publisher=publisher, item=item),
		token,
		method="POST",
		data=b"{}",
		content_type="application/json",
	)
	print(f"submitted for review: {published.get('state')} item {published.get('itemId')}")
	return 0


if __name__ == "__main__":
	raise SystemExit(main())
