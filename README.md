<div align="center">
<img src="src/icon.png" alt="" width="80">
<h1>PDF Stitch</h1>
<p>Combine PDF documents, reorder files and extract page ranges offline.</p>
<p>Version 1.0.0 · <a href="https://www.bytegeekery.com/">byteGeekery</a> · <a href="https://www.bytegeekery.com/tools.html">More tools</a></p>
<p><a href="https://github.com/bytegeekery/PDFStitch/releases/download/v1.0.0/PDFStitch-Windows-x64.zip">Windows</a> · <a href="https://github.com/bytegeekery/PDFStitch/releases/download/v1.0.0/PDFStitch-macOS-universal.zip">macOS</a> · <a href="https://github.com/bytegeekery/PDFStitch/releases/download/v1.0.0/PDFStitch-Linux-x86_64.zip">Linux</a> · <a href="https://github.com/bytegeekery/PDFStitch/releases/download/v1.0.0/PDFStitch.html">Offline HTML</a> · <a href="https://github.com/bytegeekery/PDFStitch/releases/download/v1.0.0/SHA256.txt">Checksums</a></p>
<img src="docs/working.png" width="900" alt="PDF Stitch in use">
</div>

## How to use PDF Stitch

Drop one or more PDFs or use Choose PDFs. Drag a row or use the arrows to set the order. Leave a range blank for the entire document, or type page numbers such as 2, 4-6. The output follows the order you enter.

Choose an output name. Desktop saves inside a new PDF Stitch folder at the destination you choose. The browser edition downloads a new file. Original PDFs are unchanged.

Use ordinary, unlocked documents. The app copies pages. It cannot preserve digital signatures, outlines or interactive form behavior. Flatten important forms first and check the result. Only open documents from sources you trust. Limits are 100 files, 150 MB in total and 3,000 output pages. Memory limits may be lower.

## Privacy

Processing happens on your device. No account is required. Preferences are stored locally where supported. Following a link to byteGeekery opens the website.

## Choose your edition

- Windows x64 ZIP requires WebView2. Extract the folder and open PDFStitch.exe. This desktop preview is unsigned.
- macOS 12+ universal ZIP includes Intel and Apple silicon. Extract it and open PDFStitch.app. It is ad hoc signed and has no Apple notarization.
- Linux x86-64 ZIP requires GTK 3 and WebKitGTK 4.1 or 4.0. Extract it, allow the AppImage to run in file properties and open it.
- Save PDFStitch.html and open it in a current browser for offline use without installing the desktop app. If your system blocks a desktop build, keep its security settings and use this edition.

Automated checks covered the browser edition in Chromium and Firefox and the Linux backend in browser mode with simulated file dialogs where applicable. Native Windows and macOS launches, desktop dialogs and system notifications need on-device verification.

## Build from source

Use Node.js 22 or newer and npm from the repository root.

```sh
npm ci
npm run build
```

The standalone edition is in `release/`. To embed the UI in Neutralinojs, run `bash scripts/desktop.sh` with curl, shasum and unzip installed. The script downloads and verifies the Neutralinojs runtime when needed.

- Windows ZIP — Run `python3 scripts/package.py windows` after the desktop build.
- Linux ZIP — On x86-64 Linux, run `bash scripts/linux.sh` followed by `python3 scripts/package.py linux`. To use local tools, set APPIMAGETOOL and APPIMAGE_RUNTIME to absolute paths.
- macOS ZIP — With Pillow installed, run `python3 scripts/mac.py` on macOS or set RCODESIGN to an apple-codesign executable on Linux. Then run `python3 scripts/package.py mac`.

Third-party notices are in `licenses/` and the Help dialog. For support, email [contact@bytegeekery.com](mailto:contact@bytegeekery.com).
