"""Characterize existing preprocessing behavior using the actual JS source."""
import pathlib
import subprocess
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
JS = r'''
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync('src/app/document-utils.js', 'utf8'), context);
const prepare = (raw, showTags=false) => {
  context.raw = raw; context.showTags = showTags;
  return vm.runInContext('prepareSource(raw, showTags)', context);
};
'''

class DocumentUtilsTests(unittest.TestCase):
    def check_js(self, assertions):
        result = subprocess.run(['node', '-e', JS + assertions], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_normalizes_line_endings_and_tags(self):
        self.check_js(r'''
const raw = '\uFEFF# Title\r\n#tag\r\nA\u00a0B';
const p = prepare(raw);
assert.equal(p.src, '# Title\nA B');
assert.equal(p.normalized, '# Title\nA B');
assert.equal(p.originalPosition(8), raw.indexOf('A'));
assert.ok(prepare(raw, true).normalized.includes('#tag'));
''')

    def test_extra_blank_lines_and_mapping(self):
        self.check_js(r'''
const p = prepare('A\n\n\nB');
assert.equal(p.normalized, 'A\n\n{{space}}\n\nB');
assert.equal(p.originalPosition(p.normalized.indexOf('B')), 4);
''')

    def test_list_boundary_and_mapping(self):
        self.check_js(r'''
const p = prepare('- item\nNext');
assert.equal(p.normalized, '- item\n\nNext');
assert.equal(p.originalPosition(p.normalized.indexOf('Next')), 7);
''')

    def test_fenced_code_preserved(self):
        self.check_js(r'''
for (const fence of ['```', '~~~']) {
  const raw = fence + '\na\n\n\nb\n' + fence;
  assert.equal(prepare(raw).normalized, raw);
}
''')

    def test_math_block_preserved(self):
        self.check_js(r'''
const raw = '$$\na\n\n\nb\n$$';
assert.equal(prepare(raw).normalized, raw);
''')
