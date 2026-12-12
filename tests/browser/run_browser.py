"""Functional smoke tests for Studio; no production data or external network."""
import argparse
import json
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
APP = ROOT / 'docs/studio.html'
parser = argparse.ArgumentParser()
parser.add_argument('--inline', action='store_true', help='Restricted environment: skip origin-dependent tests explicitly')
parser.add_argument('--browser', choices=('chromium', 'firefox', 'webkit'), default='chromium', help='Browser engine to test')
parser.add_argument('--executable', help='Optional installed executable for the selected engine')
ARGS = parser.parse_args()

class BrowserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.addClassCleanup(cls.pw.stop)
        cls.browser = getattr(cls.pw, ARGS.browser).launch(executable_path=ARGS.executable)
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.context = self.browser.new_context(viewport={'width': 1440, 'height': 1000}, accept_downloads=True)
        self.addCleanup(self.context.close)
        self.network_attempts = []
        def block_external(route):
            self.network_attempts.append(route.request.url)
            route.abort()
        self.context.route('http://**/*', block_external)
        self.context.route('https://**/*', block_external)
        self.page = self.context.new_page()
        self.page.set_default_timeout(6000)
        self.errors = []
        self.page.on('pageerror', lambda err: self.errors.append(str(err)))
        self._accept_dialog = lambda dialog: dialog.accept()
        self.page.on('dialog', self._accept_dialog)
        self.open_app()

    def open_app(self):
        if ARGS.inline:
            self.page.set_content(APP.read_text(encoding='utf-8'))
        else:
            self.page.goto(APP.as_uri())
        tour = self.page.locator('dialog.jf-tour[open]')
        expect(tour).to_be_visible()
        tour.get_by_role('button', name='Skip', exact=True).click()
        expect(tour).to_have_count(0)
        expect(self.page.locator('#source')).to_be_visible()

    def tearDown(self):
        self.assertEqual(self.errors, [], 'Uncaught browser errors')

    def fill(self, text):
        self.page.locator('#source').fill(text)
        self.page.wait_for_function('(text) => typeof renderedSourceRC !== "undefined" && renderedSourceRC === text', arg=text)
        expect(self.page.locator('#preview .sheet:not(.toc-sheet)').first).to_be_visible()

    def test_first_dive_replay_and_finish(self):
        guide = self.page.locator('#jf-tour-guide')
        guide.click()
        tour = self.page.locator('dialog.jf-tour[open]')
        expect(tour).to_be_visible()
        for title in ('Start anywhere', 'Write your document', 'See your work',
                      'Make it yours', 'Keep and share your work'):
            expect(tour.get_by_role('heading', name=title, exact=True)).to_be_visible()
            tour.get_by_role('button', name='Next', exact=True).click()
        expect(tour.get_by_role('heading', name='Find help anytime')).to_be_visible()
        tour.get_by_role('button', name='Back', exact=True).click()
        expect(tour.get_by_role('heading', name='Keep and share your work')).to_be_visible()
        tour.get_by_role('button', name='Next', exact=True).click()
        tour.get_by_role('button', name='Finish', exact=True).click()
        expect(tour).to_have_count(0)
        expect(guide).to_be_focused()
        self.fill('# After the tour\n\nReady to write.')

    def test_accessibility_landmarks_and_names(self):
        expect(self.page.get_by_role('main')).to_have_count(1)
        expect(self.page.get_by_role('complementary', name='Document editor and settings')).to_have_count(1)
        expect(self.page.get_by_role('region', name='Print preview')).to_have_count(1)
        expect(self.page.get_by_role('textbox', name='Document editor (Markdown)')).to_be_visible()
        expect(self.page.get_by_role('slider', name='Editor width')).to_be_visible()

    def test_accessibility_keyboard_dialog(self):
        trigger = self.page.locator('#sample')
        trigger.focus()
        self.page.keyboard.press('Enter')
        dialog = self.page.get_by_role('dialog', name='Explore sample documents')
        expect(dialog).to_be_visible()
        self.assertTrue(dialog.evaluate('(d) => d.contains(document.activeElement)'))
        self.page.keyboard.press('Escape')
        expect(dialog).not_to_be_visible()
        expect(trigger).to_be_focused()

    def test_accessibility_focus_indicator(self):
        self.page.keyboard.press('Tab')
        self.page.locator('#source').focus()
        self.assertTrue(self.page.locator('#source').evaluate("e => getComputedStyle(e).outlineStyle === 'solid' && parseFloat(getComputedStyle(e).outlineWidth) >= 3"))

    def test_accessibility_reduced_motion(self):
        self.page.emulate_media(reduced_motion='reduce')
        result = self.page.locator('#sample').evaluate("e => { e.style.transitionDuration='2s'; e.style.animationDuration='2s'; return [getComputedStyle(e).transitionDuration,getComputedStyle(e).animationDuration]; }")
        self.assertTrue(all(float(v.rstrip('s')) <= 0.001 for v in result), result)

    def test_security_markdown_inert_and_no_network(self):
        self.fill('# Security sample\n\n<script>window.jfProbe=1</script>\n\n<img src="https://example.invalid/raw.png" onerror="window.jfProbe=2">\n\n![Remote](https://example.invalid/remote.png)\n\n![SVG](data:image/svg+xml;base64,PHN2Zz4=)\n\n[Unsafe](javascript:alert%281%29)\n\n[Safe](https://example.invalid/reading)')
        preview = self.page.locator('#preview')
        expect(preview.locator('script, img, [onerror]')).to_have_count(0)
        expect(preview.locator('a[href^="javascript:"]')).to_have_count(0)
        safe = preview.locator('a[href="https://example.invalid/reading"]')
        expect(safe).to_have_count(1)
        expect(safe).to_have_attribute('rel', 'noopener noreferrer')
        self.assertIsNone(self.page.evaluate('window.jfProbe'))
        self.assertEqual(self.network_attempts, [])

    def test_security_html_import_inert(self):
        text = '<h1>Safe heading</h1><script>window.jfProbe=1</script><iframe src="https://example.invalid/frame"></iframe><img src="https://example.invalid/image" onerror="window.jfProbe=2" alt="Remote diagram"><a href="javascript:alert(1)">Unsafe link</a><p>Keep this paragraph.</p>'
        self.page.locator('#file').set_input_files({'name':'security.html','mimeType':'text/html','buffer':text.encode()})
        expect(self.page.locator('#importText43')).to_have_value(__import__('re').compile('Safe heading'))
        converted = self.page.locator('#importText43').input_value()
        for forbidden in ['window.jfProbe', 'javascript:', 'https://example.invalid']:
            self.assertNotIn(forbidden, converted)
        self.page.locator('#replaceDoc43').click()
        expect(self.page.locator('#preview')).to_contain_text('Keep this paragraph.')
        expect(self.page.locator('#preview img, #preview iframe, #preview script')).to_have_count(0)
        self.assertIsNone(self.page.evaluate('window.jfProbe'))
        self.assertEqual(self.network_attempts, [])

    def test_privacy_pdf_cancel_no_network(self):
        self.fill('# Existing notes\n\nKeep me.')
        before = self.page.locator('#source').input_value()
        self.page.remove_listener('dialog', self._accept_dialog)
        self.page.on('dialog', lambda dialog: dialog.dismiss())
        self.page.locator('#file').set_input_files({'name':'cancel.pdf','mimeType':'application/pdf','buffer':b'%PDF-1.4\n'})
        expect(self.page.locator('#importStatus43')).to_contain_text('PDF conversion cancelled')
        expect(self.page.locator('#source')).to_have_value(before)
        self.assertEqual(self.network_attempts, [])

    def test_privacy_core_sample_no_network(self):
        self.fill((ROOT/'tests/06-stem-challenge.md').read_text(encoding='utf-8'))
        expect(self.page.locator('#preview .katex').first).to_be_visible()
        with self.page.expect_download():
            self.page.locator('#jf-export > summary').click()
            self.page.locator('#exportProject').click()
        self.assertEqual(self.network_attempts, [])

    def test_welcome_and_sample(self):
        expect(self.page.locator('.welcome45')).to_be_visible()
        self.page.locator('#sample').click()
        expect(self.page.locator('#samples45')).to_be_visible()
        self.page.locator('#samples45 .sample-grid45 button').first.click()
        expect(self.page.locator('#preview .sheet:not(.toc-sheet)').first).to_be_visible()
        expect(self.page.locator('.welcome45')).to_be_hidden()
        self.assertTrue(self.page.locator('#source').input_value().strip())

    def test_stem_rendering(self):
        self.fill((ROOT/'tests/06-stem-challenge.md').read_text(encoding='utf-8'))
        preview = self.page.locator('#preview')
        expect(preview.locator('.katex').first).to_be_visible()
        expect(preview.locator('table')).to_have_count(1)
        expect(preview.locator('.callout')).to_have_count(2)
        expect(preview.locator('.katex-error')).to_have_count(0)
        expect(preview).to_contain_text('Common Mistake')

    def test_manual_page_break(self):
        self.fill('# Lesson 1: First\n\nFirst sentinel.\n\n{{pagebreak}}\n\nSecond sentinel.\n')
        pages = self.page.locator('#preview .sheet:not(.toc-sheet)')
        expect(pages).to_have_count(2)
        expect(pages.nth(0)).to_contain_text('First sentinel.')
        expect(pages.nth(1)).to_contain_text('Second sentinel.')
        expect(pages.nth(0)).not_to_contain_text('Second sentinel.')

    def test_automatic_pagination_preserves_paragraphs(self):
        paragraphs = [f'Paragraph {i:03d}: ' + ('A measured line of ordinary text. ' * 8) for i in range(40)]
        self.fill('# Long document\n\n' + '\n\n'.join(paragraphs))
        pages = self.page.locator('#preview .sheet:not(.toc-sheet)')
        self.assertGreater(pages.count(), 1)
        actual = pages.locator('.sheet-body > p').all_text_contents()
        self.assertEqual([p.strip() for p in actual], [p.strip() for p in paragraphs])
        expect(pages.locator('.sheet-body').first).to_be_visible()
        expect(self.page.locator('#preview .overflow-page')).to_have_count(0)

    def test_long_table_preserves_rows_and_headers(self):
        rows = [f'| Row {i:03d} | Value {i} |' for i in range(90)]
        self.fill('# Table\n\n| Item | Value |\n| --- | --- |\n' + '\n'.join(rows))
        tables = self.page.locator('#preview .sheet-body > table')
        self.assertGreater(tables.count(), 1)
        self.assertEqual(tables.locator('tbody tr td:first-child').all_text_contents(), [f'Row {i:03d}' for i in range(90)])
        for table in tables.all():
            expect(table.locator('thead th').first).to_have_text('Item')
        expect(self.page.locator('#preview .overflow-page')).to_have_count(0)

    def test_contents_targets_and_page_numbers(self):
        self.fill('# Lesson 1: First\n\nFirst body.\n\n{{pagebreak}}\n\n# Lesson 2: Second\n\nSecond body.')
        self.page.locator('#tocEnabled').evaluate('(el) => {el.checked=true; el.dispatchEvent(new Event("change", {bubbles:true}));}')
        self.page.locator('#tocReturn').evaluate('(el) => {el.checked=true; el.dispatchEvent(new Event("change", {bubbles:true}));}')
        links = self.page.locator('#preview .toc-entry')
        expect(links).to_have_count(2)
        for link in links.all():
            href = link.get_attribute('href')
            target = self.page.locator('#preview ' + href)
            expect(target).to_have_count(1)
            page_number = target.evaluate('(el) => Array.from(document.querySelectorAll("#preview .sheet")).indexOf(el.closest(".sheet"))+1')
            expect(link.locator('.toc-number')).to_have_text(str(page_number))
        expect(self.page.locator('#preview .toc-return')).to_have_count(2)
        expect(self.page.locator('#preview #studio-toc-home')).to_have_count(1)

    def test_oversized_block_flagged_without_content_loss(self):
        text = '\n'.join(f'Code line {i:03d}' for i in range(120))
        self.fill('# Oversize\n\n```text\n' + text + '\n```')
        block = self.page.locator('#preview .sheet-body pre')
        expect(block).to_have_count(1)
        self.assertEqual(block.inner_text().strip(), text)
        expect(self.page.locator('#preview .overflow-page pre')).to_have_count(1)

    def test_markdown_import_and_export(self):
        text = '# Import test\n\nA portable document.\n'
        self.page.locator('#file').set_input_files({'name':'smoke.md','mimeType':'text/markdown','buffer':text.encode()})
        expect(self.page.locator('#importText43')).to_have_value(text)
        expect(self.page.locator('#source')).to_have_value('')
        self.page.locator('#replaceDoc43').click()
        expect(self.page.locator('#source')).to_have_value(text)
        expect(self.page.locator('#preview')).to_contain_text('A portable document.')
        with self.page.expect_download() as result:
            self.page.locator('#jf-export > summary').click()
            self.page.locator('#saveMarkdown').click()
        self.assertEqual(result.value.path().read_text(encoding='utf-8'), text)
        with self.page.expect_download() as result:
            self.page.locator('#jf-export > summary').click()
            self.page.locator('#exportProject').click()
        project = json.loads(result.value.path().read_text(encoding='utf-8'))
        self.assertEqual(project['markdown'], text)
        self.assertEqual(project['type'], 'markdown-print-studio-project')

    def test_visual_edit_and_undo(self):
        text = '# Heading\n\nOriginal paragraph.\n\nKeep this paragraph.\n'
        self.fill(text)
        self.page.locator('#visualToggleRC').click()
        self.page.locator('#preview .sheet-body p').filter(has_text='Original paragraph.').click()
        expect(self.page.locator('#visualDialogRC')).to_be_visible()
        self.page.locator('#visualTextRC').fill('Edited paragraph.\n\n')
        self.page.locator('#visualApplyRC').click()
        expect(self.page.locator('#preview')).to_contain_text('Edited paragraph.')
        expect(self.page.locator('#preview')).to_contain_text('Keep this paragraph.')
        self.page.locator('#visualUndoRC').click()
        expect(self.page.locator('#source')).to_have_value(text)
        expect(self.page.locator('#preview')).to_contain_text('Original paragraph.')

    def test_find_replace(self):
        self.fill('# Heading\n\nalpha alpha beta.\n')
        self.page.locator('#find42').click()
        self.page.locator('#query42').fill('alpha')
        self.page.locator('#replace42').fill('gamma')
        self.page.locator('#all42').click()
        expect(self.page.locator('#source')).to_have_value('# Heading\n\ngamma gamma beta.\n')
        self.page.locator('#undoReplace422').click()
        expect(self.page.locator('#source')).to_have_value('# Heading\n\nalpha alpha beta.\n')

    def test_render_coordinator_tracks_latest_source(self):
        self.fill('# First title\n\nFirst content.\n')
        self.fill('# Latest title\n\nLatest content.\n')
        expect(self.page).to_have_title('Latest title · JellyForge Studio')
        expect(self.page.locator('#preview')).to_contain_text('Latest content.')
        expect(self.page.locator('#preview')).not_to_contain_text('First content.')
        self.assertEqual(self.page.evaluate('renderedSourceRC'), '# Latest title\n\nLatest content.\n')

    def test_search_matches_literal_punctuation_and_case(self):
        self.fill('# Search\n\na.b A.B axb a.b\n')
        self.page.locator('#find42').click()
        self.page.locator('#query42').fill('a.b')
        self.page.wait_for_function('matches42().length === 3')
        self.page.locator('#case42').check()
        self.page.wait_for_function('matches42().length === 2')
        self.page.locator('#replace42').fill('literal')
        self.page.locator('#all42').click()
        expect(self.page.locator('#source')).to_have_value('# Search\n\nliteral A.B axb literal\n')
        self.page.locator('#undoReplace422').click()
        expect(self.page.locator('#source')).to_have_value('# Search\n\na.b A.B axb a.b\n')

    def test_portable_project_settings_roundtrip(self):
        text = '# Portable settings\n\nPreserve this document.\n'
        self.fill(text)
        self.page.locator('#size').evaluate('(el) => {el.value="12"; el.dispatchEvent(new Event("input", {bubbles:true}));}')
        with self.page.expect_download() as result:
            self.page.locator('#jf-export > summary').click()
            self.page.locator('#exportProject').click()
        data = result.value.path().read_bytes()
        project = json.loads(data)
        self.assertEqual(project['settings']['size'], '12')
        self.page.locator('#size').evaluate('(el) => {el.value="10"; el.dispatchEvent(new Event("input", {bubbles:true}));}')
        self.page.locator('#file').set_input_files({'name':'portable.studio.json','mimeType':'application/json','buffer':data})
        expect(self.page.locator('#importText43')).to_have_value(text)
        self.page.locator('#replaceDoc43').click()
        expect(self.page.locator('#source')).to_have_value(text)
        expect(self.page.locator('#size')).to_have_value('12')
        expect(self.page.locator('#preview')).to_contain_text('Preserve this document.')

    def test_snapshot_includes_only_referenced_images(self):
        text = '# Image snapshot\n\n![Diagram](studio://image/imkeep)\n'
        self.fill(text)
        result = self.page.evaluate("""() => {
          const image = 'data:image/png;base64,iVBORw0KGgo=';
          imageStore.imkeep = {id:'imkeep',data:image};
          imageStore.imunused = {id:'imunused',data:image};
          const snapshot = snapshot42();
          return {markdown:snapshot.markdown, ids:snapshot.images.map(r=>r.id), version:snapshot.version};
        }""")
        self.assertEqual(result, {'markdown':text,'ids':['imkeep'],'version':2})

    @unittest.skipIf(ARGS.inline, 'Inline document has no usable storage origin')
    def test_delete_recovery_copy(self):
        self.fill('# Delete sentinel\n\nA disposable recovery copy.\n')
        expect(self.page.locator('#saveStatus42')).to_contain_text('Saved locally', timeout=15000)
        self.page.locator('#recent42').click()
        card = self.page.locator('#recentList42 .recent-item42').filter(has_text='Delete_sentinel')
        expect(card).to_have_count(1)
        card.get_by_role('button', name='Delete').click()
        expect(card).to_have_count(0)
        self.page.reload()
        self.page.locator('#recent42').click()
        expect(self.page.locator('#recentList42')).to_contain_text('No local drafts yet.')

    @unittest.skipIf(ARGS.inline, 'Inline document has no usable storage origin')
    def test_recovery_after_reload(self):
        text = '# Recovery sentinel\n\nThis draft should survive a reload.\n'
        self.fill(text)
        expect(self.page.locator('#saveStatus42')).to_contain_text('Saved locally', timeout=15000)
        self.page.reload()
        self.page.locator('#recent42').click()
        card = self.page.locator('#recentList42 .recent-item42').filter(has_text='Recovery_sentinel')
        expect(card).to_have_count(1)
        card.get_by_role('button', name='Restore').click()
        expect(self.page.locator('#source')).to_have_value(text)
        expect(self.page.locator('#preview')).to_contain_text('This draft should survive a reload.')

    @unittest.skipIf(ARGS.inline, 'Inline document has no usable storage origin')
    def test_recovery_dialog_waits_for_storage(self):
        text = '# Delayed recovery\n\nThis draft must remain available.\n'
        self.fill(text)
        expect(self.page.locator('#saveStatus42')).to_contain_text('Saved locally', timeout=15000)
        self.page.add_init_script("""(() => {
          const original = IDBFactory.prototype.open;
          IDBFactory.prototype.open = function(name, ...args) {
            const request = original.call(this, name, ...args);
            if (name === 'print-studio-drafts-v42') {
              let callback;
              Object.defineProperty(request, 'onsuccess', {
                configurable: true, get: () => callback,
                set: fn => { callback = fn; }
              });
              request.addEventListener('success', event => {
                window.jfReleaseStorage = () => callback.call(request, event);
              });
            }
            return request;
          };
        })();""")
        self.page.reload()
        self.page.locator('#recent42').click()
        expect(self.page.locator('#recentList42')).to_contain_text('Opening local storage')
        self.page.wait_for_function('typeof window.jfReleaseStorage === "function"')
        self.page.evaluate('window.jfReleaseStorage()')
        card = self.page.locator('#recentList42 .recent-item42').filter(has_text='Delayed_recovery')
        expect(card).to_have_count(1)
        card.get_by_role('button', name='Restore').click()
        expect(self.page.locator('#source')).to_have_value(text)
        expect(self.page.locator('#preview')).to_contain_text('This draft must remain available.')

if __name__ == '__main__':
    unittest.main(argv=[__file__], verbosity=2)
