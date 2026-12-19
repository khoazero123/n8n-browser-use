#!/usr/bin/env python3
"""Print the Chrome extension ID derived from manifest.json key."""

from __future__ import annotations

import base64
import hashlib
import json
import sys
from pathlib import Path


def extension_id_from_key(key_b64: str) -> str:
	digest = hashlib.sha256(base64.b64decode(key_b64)).hexdigest()[:32]
	return "".join(chr(ord("a") + int(char, 16)) for char in digest)


def main() -> int:
	manifest_path = Path(sys.argv[1] if len(sys.argv) > 1 else "dist/manifest.json")
	manifest = json.loads(manifest_path.read_text())
	key = manifest.get("key")
	if not key:
		print(f"{manifest_path} has no key", file=sys.stderr)
		return 1
	print(extension_id_from_key(key))
	return 0


if __name__ == "__main__":
	raise SystemExit(main())
