import importlib.util
import pathlib
import subprocess
import tempfile
import unittest
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('studio_build', ROOT/'scripts/studio_build.py')
builder = importlib.util.module_from_spec(spec); spec.loader.exec_module(builder)

class BuildTests(unittest.TestCase):
    def test_exact_roundtrip(self):
        self.assertEqual(builder.build(), builder.TARGET.read_bytes())
    def test_inline_scripts_parse(self):
        scripts = sorted((ROOT/'src').rglob('*.js'))
        self.assertIn(ROOT/'src/app/learning.js', scripts)
        for script in scripts:
            with self.subTest(script=script.name):
                subprocess.run(['node','--check',str(script)],check=True,capture_output=True)
    def test_offline_archive_matches(self):
        with zipfile.ZipFile(ROOT/'docs/JellyForge-offline.zip') as z:
            self.assertIsNone(z.testzip())
            self.assertEqual(z.read('studio.html'),builder.TARGET.read_bytes())
    def test_fixtures_present(self):
        for name in ['01-baseline.md','06-stem-challenge.md','08-replace-stress.md']:
            self.assertGreater((ROOT/'tests'/name).stat().st_size,0)
if __name__=='__main__': unittest.main()
