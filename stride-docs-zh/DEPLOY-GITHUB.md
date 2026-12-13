# Stride 文档站（简体中文）· GitHub Pages 部署说明

本目录是 **GitHub Pages 正式上线版、仅简体中文** 的静态包。生产信息见 `PRODUCTION.md`。内容是站点文件本身，不需要 Jekyll、Node、Python 或任何构建步骤。

- 构建标识：`4.4-20261213-prod-zh`
- 内容：简体中文 2911 页
- 站点入口：`index.html`（自动跳转到中文文档首页）
- 每个 HTML 页面都带 `lang="zh-CN"`、`keywords`、`description`，供搜索引擎抓取

## 当前线上部署

站点挂在用户站点仓库 `AkpeLego/AkpeLego.github.io` 的 `stride-docs-zh/` 子目录：

| 路径 | 内容 |
|---|---|
| `https://akpelego.github.io/` | 自动跳转到 `/stride-docs-zh/` |
| `https://akpelego.github.io/stride-docs-zh/` | 自动跳转到 `/4.4/zh/index.html` |
| `https://akpelego.github.io/versions.json` | DocFX 版本选择器（域名根，必须保留） |

站内链接全是相对路径，放进任意子目录都能跑。Pages 源为 `main` 仓库根（`build_type=legacy`）。

## 关键约束（改动前必读）

1. **DocFX main.js 硬编码三个配置路径**：域名根 `/versions.json`、版本根 `4.4/ui.json`、`4.4/languages.json`。前两个放错位置会导致版本选择器和左导航失效。包内已把 ui.json / languages.json 复制到 `4.4/`，`versions.json` 需上传到域名根。
2. **单文件 100 MB 上限**：110.8 MB 的手册 PDF 已改为官网外链，本地副本删除。
3. **换行符**：`.gitattributes` 写 `* -text`，否则 Windows 上 Git 把 LF 转 CRLF，clone 后 `MANIFEST.sha256` 全部失效。
4. **校验顺序**：改页面 → 定稿 `BUILD-INFO.json` → 最后生成 `MANIFEST.sha256`，顺序反了哈希失效。

## 重新构建

```bash
python make_gh_pages.py --zh-only        # 从标准包重建本目录
python pack_release.py                    # 重新打 zip / tar.gz（读 RELEASE_NAME）
python deploy_to_user_site.py             # 推送到用户站点子目录
```

## 已知限制

- 手册 PDF 依赖外网 `doc.stride3d.net`，离线点不开。其余 PDF（17 MB 及以下）在包内。
- 只有 4.4 中文版。版本选择器已精简，正文里指向旧版本的文字链接仍可能跳到官网。
- 少量正文保留的英文文档链接会指向官网或 404，属于原文本内容。
- `xref` 占位符已修复：有对应 API 页的改为真实链接；官网映射也不存在的 UID 降级为纯文本。
- `meta keywords` 对 Google/Bing 权重极低，`lang` + `description` 才是抓取关键。已全部补齐。
