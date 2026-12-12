# Stride 文档站（简体中文）· GitHub Pages 部署说明

本目录是 **GitHub Pages 专用、仅简体中文** 的静态包。内容是站点文件本身，不需要 Jekyll、Node、Python 或任何构建步骤。

- 构建标识：`4.4-20261212-gh-pages-zh`
- 内容：简体中文 2911 页
- 体积：约 405 MB / 5068 个文件
- 站点入口：`index.html`（自动跳转到中文文档首页）

## 1. 部署后的 URL 结构

假设仓库是 `https://github.com/<user>/<repo>`，Pages 地址为 `https://<user>.github.io/<repo>/`：

| 路径 | 内容 |
|---|---|
| `/<repo>/` | 自动跳转到 `/<repo>/4.4/zh/index.html` |
| `/<repo>/4.4/zh/index.html` | 中文文档首页 |

站内链接全是相对路径，放进任意子目录都能跑。

## 2. 部署方法

### 方案 A：推到 `gh-pages` 分支（推荐）

用独立仓库，别和源码混放——5000 多个文件会污染提交历史。

```bash
cd stride-docs-gh-pages-20261212-zh
git init -b gh-pages
git add -A
git commit -m "Deploy Stride Docs 4.4 简体中文"
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin gh-pages
```

Settings → Pages → Build and deployment：

- Source 选 `Deploy from a branch`
- Branch 选 `gh-pages`，目录选 `/ (root)`
- Save

访问 `https://<user>.github.io/<repo>/`。

> 405 MB 首次推送偏慢。中断就 `git push --force` 重推，别反复 `git add` 堆大提交。

### 方案 B：GitHub Actions 自动发布

1. 把本目录内容放到源码仓库的 `site/` 目录。
2. 把 `tools/gh-pages-workflow.yml` 复制为 `.github/workflows/deploy.yml`。
3. 推送到 `main`。Action 发布 `site/` 到 `gh-pages` 分支。
4. Settings → Pages 按方案 A 设置分支。

workflow 用了 `force_orphan: true`，每次重建分支，不累积历史体积。

### 方案 C：`main` 分支 `/docs`

把内容提交到 `main` 的 `docs/` 目录，Pages 设置选 `main` + `/docs`。省事，但仓库变大。

## 3. 自定义域名

仓库根建 `CNAME`，内容只有域名一行：

```
docs.example.com
```

DNS：

- 子域名：`CNAME` 指向 `<user>.github.io`
-  apex 域名：`A` 记录指向 `185.199.108.153` / `185.199.109.153` / `185.199.110.153` / `185.199.111.153`

Pages 设置勾 `Enforce HTTPS`。根跳转页和 404 页的链接由 JS 按 `location.pathname` 推断，自定义域名放在根路径也能用。

## 4. 校验

`MANIFEST.sha256` 覆盖除自身外全部文件：

```bash
sha256sum -c MANIFEST.sha256 | grep -v ': OK' | head
```

`.gitattributes` 写了 `* -text`，阻止 Git 在 Windows 上把 LF 转 CRLF。没有它，clone 后清单哈希全对不上。

## 5. 与标准上线包的差异

| 项目 | 处理 | 原因 |
|---|---|---|
| 英文站 | 整体移除 | 用户只要中文 |
| `manual/stride-manual.pdf`（110.8 MB） | 改官网外链，本地副本删除 | GitHub 100 MB 单文件上限 |
| 根 `index.html` | 改自动跳转中文文档 | 单语言，不需要语言选择 |
| 根 `404.html` | 只保留中文首页入口 | 英文页未部署 |
| 根 `.nojekyll` | 新增 | 禁用 Jekyll |
| `versions.json` | 只留 4.4 | 旧版本目录未打包 |
| `.gitattributes` | 新增 | 保证 clone 后哈希有效 |

翻译、导航、书签、生产 meta、中文页脚与标准上线包一致。中文站自包含——`favicon.ico`、`public/`、`media/` 都在 `zh/` 下，没有跨到 `en/` 的真实链接（4 处命中都是注释或正文示例文本）。

## 6. 已知限制

- **手册 PDF 依赖外网**。首页下载链接指向 `doc.stride3d.net`，离线点不开。其余 PDF（17 MB 及以下）在包内。
- **只有 4.4 中文版**。版本选择器已精简，但正文里指向旧版本的文字链接仍可能跳到官网。
- **英文链接**。少量正文里保留的英文文档链接会指向官网或 404，属于原文本内容。
- **`xref` 占位符**。API 页由 DocFX 从引擎源码生成，本地无源码，未解析的交叉引用保留为原始 uid。

## 7. 更新 sitemap 为绝对地址

包内 sitemap 用相对 URL，任何路径都能跑。确定域名后：

```bash
python tools/set-base-url.py https://<user>.github.io/<repo>/4.4/zh/
```

脚本改写 `4.4/zh/sitemap.xml` 和 `BUILD-INFO.json` 的 `base_url`。**改完要重算清单**：

```bash
python - <<'PY'
import hashlib, os, io
ROOT = '.'
lines = []
for dp, dirs, fs in os.walk(ROOT):
    for n in sorted(fs):
        p = os.path.join(dp, n)
        rel = os.path.relpath(p, ROOT).replace('\\', '/')
        if rel == 'MANIFEST.sha256':
            continue
        lines.append('%s  %s' % (hashlib.sha256(open(p, 'rb').read()).hexdigest(), rel))
io.open('MANIFEST.sha256', 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
PY
```
