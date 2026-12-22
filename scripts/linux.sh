#!/usr/bin/env bash
set -euo pipefail
dir=dist/PDFStitch.AppDir
mkdir -p "$dir"
cp dist/PDFStitch/PDFStitch-linux_x64 "$dir/PDFStitch"
chmod 755 "$dir/PDFStitch"
cp src/icon.png "$dir/PDFStitch.png"
ln -sfn PDFStitch "$dir/AppRun"
cat > "$dir/PDFStitch.desktop" <<'DESKTOP'
[Desktop Entry]
Name=PDFStitch
Comment=Combine PDF documents, reorder files and extract page ranges offline.
Exec=PDFStitch
Icon=PDFStitch
Terminal=false
Type=Application
Categories=Office;Utility;
DESKTOP
if [[ -z "${APPIMAGETOOL:-}" ]]; then
  curl -fsSL --retry 3 https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-x86_64.AppImage -o dist/tool.AppImage
  chmod +x dist/tool.AppImage
  (cd dist && ./tool.AppImage --appimage-extract >/dev/null)
  APPIMAGETOOL=dist/squashfs-root/AppRun
fi
if [[ -z "${APPIMAGE_RUNTIME:-}" ]]; then
  APPIMAGE_RUNTIME=dist/runtime-x86_64
  curl -fsSL --retry 3 https://github.com/AppImage/type2-runtime/releases/download/continuous/runtime-x86_64 -o "$APPIMAGE_RUNTIME"
fi
chmod -R a+rX "$dir"
ARCH=x86_64 "$APPIMAGETOOL" -n --runtime-file "$APPIMAGE_RUNTIME" --mksquashfs-opt -processors --mksquashfs-opt 2 "$dir" release/PDFStitch-Linux-x86_64.AppImage
