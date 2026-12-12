#!/usr/bin/env python3
"""把 sitemap.xml 里的相对 URL 补成绝对地址。

包内 sitemap 用的是相对路径（相对 sitemap 自身位置），部署到任意子目录都能用；
确定线上地址后跑一次这个脚本，生成搜索引擎更友好的绝对地址版本。

用法：
    python tools/set-base-url.py https://docs.example.com/4.4/zh/

只处理与脚本同级的 4.4/<locale>/sitemap.xml。
"""
import io
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)          # 发布根


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 1
    base = sys.argv[1].strip()
    if not base.startswith(("http://", "https://")):
        print("错误：base URL 必须以 http:// 或 https:// 开头")
        return 1
    if not base.endswith("/"):
        base += "/"

    done = []
    for locale in ("zh", "en"):
        p = os.path.join(ROOT, "4.4", locale, "sitemap.xml")
        if not os.path.exists(p):
            continue
        s = io.open(p, encoding="utf-8-sig").read()

        def repl(m):
            loc = m.group(1)
            if loc.startswith(("http://", "https://")):
                return m.group(0)
            return "<loc>%s%s</loc>" % (base, loc.lstrip("/"))

        s, n = re.subn(r"<loc>([^<]*)</loc>", repl, s)
        io.open(p, "w", encoding="utf-8", newline="\n").write(s)
        done.append("%s (%d 条)" % (os.path.relpath(p, ROOT), n))

    # 同步写回 BUILD-INFO
    bp = os.path.join(ROOT, "BUILD-INFO.json")
    if os.path.exists(bp):
        d = json.load(io.open(bp, encoding="utf-8"))
        d["base_url"] = base
        io.open(bp, "w", encoding="utf-8", newline="\n").write(
            json.dumps(d, ensure_ascii=False, indent=2))

    print("已写入绝对地址：", base)
    for x in done:
        print("  ", x)
    return 0


if __name__ == "__main__":
    sys.exit(main())
