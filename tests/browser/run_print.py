"""Chromium PDF regression tests. Uses actual Studio print CSS, not a mock PDF."""
import io
import unicodedata
import unittest
from pypdf import PdfReader
import run_browser as shared
from playwright.sync_api import expect

class PrintTests(unittest.TestCase):
    setUpClass = classmethod(shared.BrowserTests.setUpClass.__func__)
    setUp = shared.BrowserTests.setUp
    open_app = shared.BrowserTests.open_app
    tearDown = shared.BrowserTests.tearDown
    fill = shared.BrowserTests.fill

    def pdf(self):
        self.page.evaluate('document.fonts.ready')
        self.page.evaluate('paginate()')
        return PdfReader(io.BytesIO(self.page.pdf(prefer_css_page_size=True, print_background=True)))

    def without_toc(self):
        self.page.locator('#tocEnabled').evaluate('(e)=>{e.checked=false;e.dispatchEvent(new Event("change",{bubbles:true}));}')

    def test_paper_sizes(self):
        self.without_toc()
        self.fill('# Print size\n\nPaper size sentinel.')
        for w,h in [(182,257),(176,250),(148,210),(210,297),(215.9,279.4)]:
            with self.subTest(width=w,height=h):
                self.page.locator('#paper').select_option(f'{w},{h}', force=True)
                pdf=self.pdf()
                self.assertEqual(len(pdf.pages),1)
                self.assertAlmostEqual(float(pdf.pages[0].mediabox.width),w*72/25.4,delta=2)
                self.assertAlmostEqual(float(pdf.pages[0].mediabox.height),h*72/25.4,delta=2)
                self.assertIn('Paper size sentinel.',pdf.pages[0].extract_text())

    def test_manual_break_and_no_interface(self):
        self.without_toc()
        self.fill('# First print\n\nFirst sentinel.\n\n{{pagebreak}}\n\nSecond sentinel.')
        pdf=self.pdf()
        self.assertEqual(len(pdf.pages),2)
        self.assertIn('First sentinel.',pdf.pages[0].extract_text())
        self.assertNotIn('Second sentinel.',pdf.pages[0].extract_text())
        self.assertIn('Second sentinel.',pdf.pages[1].extract_text())
        self.assertNotIn('Export Markdown',' '.join(p.extract_text() for p in pdf.pages))

    def test_long_document_print_parity(self):
        paragraphs=[f'Print marker {i:03d}: '+('A measured line of ordinary text. '*8) for i in range(40)]
        self.fill('# Print long document\n\n'+'\n\n'.join(paragraphs))
        pdf=self.pdf()
        self.assertEqual(len(pdf.pages),self.page.locator('#preview .sheet').count())
        text=' '.join(p.extract_text() for p in pdf.pages)
        for i in range(40):
            self.assertEqual(text.count(f'Print marker {i:03d}:'),1)
        self.assertGreater(len(pdf.pages),1)

    def test_split_table_print_content(self):
        self.without_toc()
        rows = [f'| Entry {i:03d} | Value {i} |' for i in range(90)]
        self.fill('# Print table\n\n| Item | Value |\n| --- | --- |\n' + '\n'.join(rows))
        pdf = self.pdf()
        self.assertEqual(len(pdf.pages), self.page.locator('#preview .sheet').count())
        self.assertGreater(len(pdf.pages), 1)
        text = ' '.join(p.extract_text() for p in pdf.pages)
        for i in range(90):
            self.assertEqual(text.count(f'Entry {i:03d}'), 1)
        for p in pdf.pages:
            self.assertIn('Item', ''.join(p.extract_text().split()))

    def test_math_print_content(self):
        self.without_toc()
        self.fill('# Math print\n\nBefore equation.\n\n$$\nx^2+y^2=z^2\n$$\n\nAfter equation.')
        expect(self.page.locator('#preview .katex')).to_have_count(1)
        expect(self.page.locator('#preview .katex-error')).to_have_count(0)
        pdf = self.pdf()
        self.assertEqual(len(pdf.pages), 1)
        text = pdf.pages[0].extract_text()
        self.assertIn('Before equation.', text)
        self.assertIn('After equation.', text)
        equation = text.split('Before equation.', 1)[1].split('After equation.', 1)[0]
        equation = unicodedata.normalize("NFKC", equation)
        for symbol in ['x', 'y', 'z', '+', '=']:
            self.assertIn(symbol, equation)

    def test_contents_pdf_links(self):
        self.fill('# Lesson 1: First\n\nFirst body.\n\n{{pagebreak}}\n\n# Lesson 2: Second\n\nSecond body.')
        for name in ['tocEnabled','tocReturn']:
            self.page.locator('#'+name).evaluate('(el)=>{el.checked=true;el.dispatchEvent(new Event("change",{bubbles:true}));}')
        expect(self.page.locator('#preview .toc-entry')).to_have_count(2)
        pdf=self.pdf()
        self.assertEqual(len(pdf.pages),self.page.locator('#preview .sheet').count())
        links=[]
        for page in pdf.pages:
            links.append([a.get_object() for a in page.get('/Annots',[]) if a.get_object().get('/Subtype')=='/Link'])
        self.assertGreaterEqual(len(links[0]),2)
        for page_links in links:
            for link in page_links:
                self.assertTrue('/Dest' in link or link.get('/A',{}).get('/S')=='/GoTo',str(link))
        self.assertGreaterEqual(sum(map(len,links[1:])),2)

if __name__=='__main__':
    if shared.ARGS.browser!='chromium':
        raise SystemExit('PDF export is supported by the Chromium test runner only.')
    unittest.main(argv=[__file__],verbosity=2)
