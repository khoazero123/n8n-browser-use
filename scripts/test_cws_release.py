#!/usr/bin/env python3
"""Release checks for the Chrome Web Store listing ID and publish skip path."""

from __future__ import annotations

import os
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STORE_ID = "pibfabfpfeocafniddfobkdpjogaieji"


class ReleaseIdentityTest(unittest.TestCase):
	def test_dist_manifest_key_matches_store_listing_id(self) -> None:
		actual = subprocess.check_output(
			[sys.executable, str(ROOT / "scripts" / "extension_id.py"), str(ROOT / "dist" / "manifest.json")],
			text=True,
		).strip()
		self.assertEqual(actual, STORE_ID)

	def test_source_manifest_key_matches_store_listing_id(self) -> None:
		actual = subprocess.check_output(
			[sys.executable, str(ROOT / "scripts" / "extension_id.py"), str(ROOT / "manifest.json")],
			text=True,
		).strip()
		self.assertEqual(actual, STORE_ID)


class PublishSkipTest(unittest.TestCase):
	def test_publish_skips_when_service_account_secret_is_unset(self) -> None:
		env = os.environ.copy()
		env.pop("CWS_SERVICE_ACCOUNT_JSON", None)
		result = subprocess.run(
			[sys.executable, str(ROOT / "scripts" / "publish_cws.py")],
			cwd=ROOT,
			env=env,
			text=True,
			capture_output=True,
			check=False,
		)
		self.assertEqual(result.returncode, 0)
		self.assertIn("CWS_SERVICE_ACCOUNT_JSON is not set; skip Chrome Web Store publish", result.stdout)


if __name__ == "__main__":
	unittest.main()
