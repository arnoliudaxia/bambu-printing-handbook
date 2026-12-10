# 拓竹打印机手册

非官方中文 3D 打印手册，整理 Bambu Studio 切片设置、H2C、AMS、打印材料、打印板、喷嘴与热端组件及常见故障排除。

[在线阅读（GitHub Pages）](https://arnoliudaxia.github.io/bambu-printing-handbook/)

## 本地预览

需要 Node.js 22 或更新版本，无需安装 npm 依赖。

```sh
npm run build  # 生成 dist/，可直接部署到静态托管
npm start      # 重新构建，并在 http://127.0.0.1:8001/ 预览
npm test       # 重新构建，检查页面链接、资源和 HTTP 路由
```

可用 `MANUAL_PORT` 环境变量修改预览端口。预览仅监听回环地址，仅提供 `dist/` 内的文件，支持 GET 和 HEAD。修改源文件后可另开终端运行 `npm run build`，然后刷新页面。

- `src/content/`：首页和各章节的正文 HTML 片段。
- `src/pages.mjs`、`src/shell.html`：页面注册表、目录条目和公共页面模板。
- `src/assets/`：样式、图标及原始图片。

保留 `/`、`/index.html`、`/manual.html`、`/h2c.html`、`/ams.html`、`/troubleshooting.html` 和 `/materials.html`。旧的 Python 服务不会被停止；若它仍从仓库根目录提供 8000 端口的服务，迁移后 `/` 可能列出目录，旧 HTML 路由不再从该根目录提供。
