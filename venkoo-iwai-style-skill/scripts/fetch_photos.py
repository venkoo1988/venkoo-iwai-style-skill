#!/usr/bin/env python3
"""下载演示照片。

仓库出于体积与脱敏考虑未随附照片二进制。运行本脚本会从公开分享链接
拉取 photos.js 里引用的 24 张照片到 assets/photos/。

    python scripts/fetch_photos.py
"""
import os
import re
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://venkoo-photos.app.workbuddy.host/assets/photos/"
SHARECODE = "DIFNNEBXMR"  # 公开分享链接的 sharecode


def main():
    text = open(os.path.join(ROOT, "photos.js"), encoding="utf-8").read()
    files = sorted(set(re.findall(r"assets/photos/[A-Za-z0-9._-]+", text)))
    out_dir = os.path.join(ROOT, "assets", "photos")
    os.makedirs(out_dir, exist_ok=True)
    print(f"fetching {len(files)} photos -> {out_dir}")
    for rel in files:
        name = os.path.basename(rel)
        dst = os.path.join(out_dir, name)
        if os.path.exists(dst) and os.path.getsize(dst) > 10000:
            print("  skip ", name)
            continue
        url = BASE + name + "?sharecode=" + SHARECODE
        with urllib.request.urlopen(url, timeout=60) as r:
            data = r.read()
        with open(dst, "wb") as f:
            f.write(data)
        print("  got  ", name, len(data), "bytes")
    print("done")


if __name__ == "__main__":
    main()
