"""Characterize real bundled renderer and source mapping in an isolated Node VM."""
import pathlib
import subprocess
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
JS = r'''
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const context = vm.createContext({});
context.window = context;
for (const file of ['vendor/marked.js', 'vendor/katex.js', 'app/render-setup.js', 'app/document-utils.js', 'app/render-engine.js']) {
  vm.runInContext(fs.readFileSync('src/' + file, 'utf8'), context, {filename:file});
}
function render(raw) {
  context.raw = raw;
  return vm.runInContext('marked.parse(prepareSource(raw,false).normalized)', context);
}
function blocks(raw) {
  context.raw = raw;
  return JSON.parse(vm.runInContext('JSON.stringify(sourceBlocks(prepareSource(raw,false)).map(b=>({type:b.token.type,pos:b.pos,children:b.children})))', context));
}
'''

class RenderEngineTests(unittest.TestCase):
    def check_js(self, assertions):
        result = subprocess.run(['node', '-e', JS + assertions], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_headings_and_original_offsets(self):
        self.check_js(r'''
const raw = '# Heading\r\n\r\nText';
const b = blocks(raw);
assert.equal(b[0].type, 'heading');
assert.equal(b[0].pos, 0);
assert.equal(b.find(x=>x.type==='paragraph').pos, raw.indexOf('Text'));
assert.ok(render(raw).includes('<h1>Heading</h1>'));
''')

    def test_inline_and_display_math(self):
        self.check_js(r'''
const html = render('Text $x^2$\n\n$$\n\\frac{1}{2}\n$$');
assert.ok(html.includes('class="mathinline"'));
assert.ok(html.includes('class="mathblock"'));
assert.ok(html.includes('<msup>'));
assert.ok(html.includes('<mfrac>'));
assert.ok(!html.includes('matherror'));
''')

    def test_invalid_math_is_reported(self):
        self.check_js(r'''
const html = render('$$\n\\badcommand\n$$');
assert.ok(html.includes('class="matherror"'));
assert.equal(vm.runInContext('errors',context),1);
''')

    def test_list_item_source_offsets(self):
        self.check_js(r'''
const raw = '- one\n- two\n\nAfter';
assert.deepEqual(blocks(raw).find(x=>x.type==='list').children,[0,raw.indexOf('- two')]);
assert.ok(render(raw).includes('<li>two</li>'));
''')

    def test_table_row_source_offsets(self):
        self.check_js(r'''
const raw = '| A | B |\n| --- | --- |\n| x | y |';
assert.deepEqual(blocks(raw).find(x=>x.type==='table').children,[0,raw.indexOf('| x')]);
assert.ok(render(raw).includes('<td>y</td>'));
''')

    def test_callout_source_offsets(self):
        self.check_js(r'''
const raw = '> [!TIP] Hint\n> first\n>\n> second';
assert.deepEqual(blocks(raw).find(x=>x.type==='blockquote').children,[raw.indexOf('> first'),raw.indexOf('> second')]);
const html = render(raw);
assert.ok(html.includes('class="callout callout-tip"'));
assert.ok(html.includes('class="callout-title">Hint'));
assert.ok(html.includes('<p>second</p>'));
''')

    def test_unsafe_content_and_external_images(self):
        self.check_js(r'''
const html=render('<script>alert(1)</script>\n\n[bad](javascript:alert(1))\n\n![remote](https://example.org/image.png)\n\n[good](https://example.org)');
assert.ok(html.includes('&lt;script&gt;'));
assert.ok(!html.includes('<script>'));
assert.ok(!html.includes('href="javascript:'));
assert.ok(!html.includes('<img'));
assert.ok(html.includes('Unsupported image'));
assert.ok(html.includes('rel="noopener noreferrer"'));
''')

    def test_layout_markers_and_inline_extensions(self):
        self.check_js(r'''
const html=render('A\n\n{{pagebreak}}\n\n{{space}}\n\n[[target|Label]] ==highlight==');
assert.ok(html.includes('class="manual-break"'));
assert.ok(html.includes('class="manual-space"'));
assert.ok(html.includes('Label <mark>highlight</mark>'));
''')
