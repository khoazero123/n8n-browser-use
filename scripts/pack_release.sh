#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIST="$ROOT/dist"
OUT="$ROOT/release"
EXPECTED_ID="cegmdpndekdfpnafgacidejijecomlhh"
VERSION="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' "$DIST/manifest.json")"
ACTUAL_ID="$(python3 "$ROOT/scripts/extension_id.py" "$DIST/manifest.json")"

if [[ "$ACTUAL_ID" != "$EXPECTED_ID" ]]; then
	echo "manifest key resolves to $ACTUAL_ID, expected $EXPECTED_ID" >&2
	exit 1
fi

mkdir -p "$OUT"
ZIP="$OUT/n8n-browser-use-${VERSION}.zip"
CRX="$OUT/n8n-browser-use-${VERSION}.crx"

rm -f "$ZIP" "$CRX"
(
	cd "$DIST"
	zip -qr "$ZIP" . -x "*.map"
)

if [[ -z "${EXTENSION_PEM:-}" ]]; then
	echo "EXTENSION_PEM is required to pack a CRX with a stable ID" >&2
	exit 1
fi

PEM_FILE="$(mktemp)"
cleanup() { rm -f "$PEM_FILE"; }
trap cleanup EXIT
printf '%s\n' "$EXTENSION_PEM" > "$PEM_FILE"
chmod 600 "$PEM_FILE"

PUB_B64="$(openssl pkey -in "$PEM_FILE" -pubout -outform DER | base64 -w0)"
MANIFEST_KEY="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["key"])' "$DIST/manifest.json")"
if [[ "$PUB_B64" != "$MANIFEST_KEY" ]]; then
	echo "EXTENSION_PEM public key does not match manifest.json key" >&2
	exit 1
fi

PACK_DIR="$(mktemp -d)"
cleanup_pack() { rm -rf "$PACK_DIR" "$PEM_FILE"; }
trap cleanup_pack EXIT
cp -a "$DIST/." "$PACK_DIR/"

CHROME_BIN="${CHROME_BIN:-}"
if [[ -z "$CHROME_BIN" ]]; then
	if command -v google-chrome >/dev/null; then
		CHROME_BIN="google-chrome"
	elif command -v google-chrome-stable >/dev/null; then
		CHROME_BIN="google-chrome-stable"
	elif command -v chromium >/dev/null; then
		CHROME_BIN="chromium"
	else
		echo "Chrome/Chromium is required to pack a CRX" >&2
		exit 1
	fi
fi

"$CHROME_BIN" --pack-extension="$PACK_DIR" --pack-extension-key="$PEM_FILE" --no-sandbox --disable-gpu
mv "${PACK_DIR}.crx" "$CRX"

echo "zip $ZIP"
echo "crx $CRX"
echo "id $ACTUAL_ID"
