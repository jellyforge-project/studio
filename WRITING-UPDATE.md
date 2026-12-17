# JellyForge Studio • Writing preview

This local development build is based on c6031ea. The entry point is docs/studio.html. The root studio.html is an older upstream snapshot. Use Python 3 to run scripts/studio_build.py build and scripts/studio_build.py check. Run python -m unittest discover -s tests and python tests/writing_smoke.py with Playwright installed.

## Using the offline build

Extract the offline archive. Open studio.html in a recent desktop Chromium browser. Import a .studio.json project and choose the replace option in an empty editor to load its layout. Projects saved in another browser or site may be in a separate storage area. Use Export as → Studio project to back up your work.

- Click Visual Edit and type within an existing text run. Click outside the preview to repaginate. Select text inside one run to format it. For complex edits across several styles, equations, or blocks use Markdown. Alt-click opens the block source dialog where supported.
- Select Markdown text or use Aa to style it. Keys lists shortcuts. Use Insert for titled callouts, page breaks, tables and math.
- Drag near the right edge of a table heading or click the heading for percentages. Keep the generated widths line immediately above the table. Click an image to change its shared library width, caption or alignment. Changes affect all uses of that image.
- In Document outline drag to the top or bottom half of another heading. Or focus a heading and use Alt + Up or Down among siblings. Headings move with their children. Manually typed section numbers remain literal.
- Configure the cover in Title page, use Table of contents for hierarchy and spacing, and choose Title in Header & footer for the automatic project name. An uncounted cover adds one physical page before page 1.
- Custom color spans and width directives are Studio extensions. Other Markdown applications and older Studio builds may show those markers as text. Use the updated build for these settings.
- The visual editor is experimental. Use Markdown for structural changes. Keep a separate copy of your original project. This preview has been exercised in desktop Chromium only.
