# Stride 文档站 · 正式上线版（简体中文）

- 构建标识：`4.4-20261213-prod-zh`
- 版本：Stride 4.4 中文文档
- 生产环境标记：每个 HTML 页含 `meta[name=stride-docs-environment]=production`
- 基线：`release/stride-docs-gh-pages-20261212-zh`
- 关键变更：修复 DocFX 未解析 xref 导致的 384 处死链

## 上线地址

- 站点：`https://akpelego.github.io/stride-docs-zh/`
- 根入口：`https://akpelego.github.io/` 跳转到上述站点
- 仓库：`AkpeLego/AkpeLego.github.io`，目录 `stride-docs-zh/`
- Pages 源：`main:/`，`build_type=legacy`

## 当前状态

本目录是**已打包、待推送**的正式版。线上目前仍是旧构建 `ca6cce98`，未包含本次链接修复。
推送需上传 64 个变化文件，不需要重传整站。

## 部署前检查

1. `python _check_manifest.py` 确认清单无缺失（需在包目录运行）。
2. 确认 `versions.json` 在线上域名根存在。
3. 确认 `4.4/ui.json`、`4.4/languages.json` 在包内存在。
4. 推送完成后触发 Pages 构建，并抽查 `manual/animation/animation-properties.html` 的 TransformComponent 链接。

## 回滚

保留旧包 `release/stride-docs-gh-pages-20261212-zh` 与原提交 `ca6cce98`；
回滚时用旧包覆盖 `stride-docs-zh/` 并重新触发 Pages 构建。

## 校验

- `BUILD-INFO.json`：生产信息、修复记录、校验统计
- `MANIFEST.sha256`：逐文件 SHA256
- `.gitattributes`：`* -text`
