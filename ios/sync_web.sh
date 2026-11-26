#!/bin/zsh
# 將外層網頁 App 的最新檔案同步到 iOS 專案資源目錄
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "$ROOT/ios/ios/Web"
mkdir -p "$ROOT/ios/ios/Web"
cp -R "$ROOT/index.html" "$ROOT/css" "$ROOT/js" "$ROOT/ios/ios/Web/"
echo "已同步網頁檔案到 ios/ios/Web"
