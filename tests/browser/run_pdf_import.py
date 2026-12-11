"""Exercise real PDF.js modules with synthetic documents; no live CDN access.
Set JF_PDFJS_ARCHIVE to the downloaded npm archive before running.
"""
import os
import re
import tarfile
import unittest
from pathlib import Path
from playwright.sync_api import expect
import run_browser as shared

BASE = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/'


def synthetic_pdf():
    objects = [b'<< /Type /Catalog /Pages 2 0 R >>',
               b'<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>']
    for page, marker in [(3, b'First page sentinel'), (5, b'Second page sentinel')]:
        objects.append(f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Resources << /Font << /F1 7 0 R >> >> /Contents {page+1} 0 R >>'.encode())
        stream = b'BT /F1 12 Tf 30 250 Td (' + marker + b') Tj ET'
        objects.append(b'<< /Length ' + str(len(stream)).encode() + b' >>\nstream\n' + stream + b'\nendstream')
    objects.append(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
    data = b'%PDF-1.4\n'; offsets = [0]
    for i, obj in enumerate(objects, 1):
        offsets.append(len(data)); data += str(i).encode()+b' 0 obj\n'+obj+b'\nendobj\n'
    xref = len(data)
    data += f'xref\n0 {len(offsets)}\n0000000000 65535 f \n'.encode()
    data += b''.join(f'{o:010d} 00000 n \n'.encode() for o in offsets[1:])
    return data + f'trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode()


class ImportTests(unittest.TestCase):
    setUpClass = classmethod(shared.BrowserTests.setUpClass.__func__)
    setUp = shared.BrowserTests.setUp
    open_app = shared.BrowserTests.open_app
    tearDown = shared.BrowserTests.tearDown
    fill = shared.BrowserTests.fill

    def serve_package(self):
        archive = Path(os.environ['JF_PDFJS_ARCHIVE'])
        self.tar = tarfile.open(archive, 'r:gz')
        self.addCleanup(self.tar.close)
        self.module_requests = []
        def serve(route):
            name = route.request.url.removeprefix(BASE)
            if name not in ('build/pdf.mjs', 'build/pdf.worker.mjs'):
                route.abort(); return
            self.module_requests.append(name)
            with self.tar.extractfile('package/' + name) as f:
                route.fulfill(status=200, body=f.read(), content_type='text/javascript', headers={'Access-Control-Allow-Origin': '*'})
        self.context.route(BASE+'**', serve)

    def import_pdf(self, data):
        self.page.locator('#file').set_input_files({'name':'synthetic.pdf','mimeType':'application/pdf','buffer':data})

    def test_pdf_actual_multipage_extraction(self):
        self.serve_package()
        self.fill('# Existing notes\n\nKeep me.')
        before = self.page.locator('#source').input_value()
        self.import_pdf(synthetic_pdf())
        expect(self.page.locator('#importStatus43')).to_contain_text('Conversion ready', timeout=30000)
        text = self.page.locator('#importText43').input_value()
        self.assertIn('First page sentinel', text)
        self.assertIn('Second page sentinel', text)
        self.assertLess(text.index('First page sentinel'), text.index('Second page sentinel'))
        self.assertIn('build/pdf.mjs', self.module_requests)
        self.assertIn('build/pdf.worker.mjs', self.module_requests)
        expect(self.page.locator('#source')).to_have_value(before)
        self.assertEqual(self.network_attempts, [])

    def test_pdf_invalid_document(self):
        self.serve_package()
        self.fill('# Keep this document')
        before = self.page.locator('#source').input_value()
        self.import_pdf(b'%PDF-1.4\ninvalid data\n')
        expect(self.page.locator('#importStatus43')).to_contain_text('Import unavailable', timeout=30000)
        expect(self.page.locator('#source')).to_have_value(before)

    def test_pdf_download_failure(self):
        self.fill('# Keep this document')
        before = self.page.locator('#source').input_value()
        self.import_pdf(synthetic_pdf())
        expect(self.page.locator('#importStatus43')).to_contain_text('Import unavailable', timeout=30000)
        expect(self.page.locator('#source')).to_have_value(before)
        self.assertIn(BASE+'build/pdf.mjs', self.network_attempts)

if __name__ == '__main__':
    if not os.environ.get('JF_PDFJS_ARCHIVE'):
        raise SystemExit('Set JF_PDFJS_ARCHIVE to the pdfjs-dist-6.5.438.tgz path.')
    unittest.main(argv=[__file__], verbosity=2)
