# Portfolio 2026

纯前端现代极简风作品集网页，内置**本地可视化作品上传与管理 Studio**（仅开发模式可见，构建上线后为 100% 零成本纯静态站点）。

## 本地运行与上传作品

```bash
npm install
npm run dev
```

打开浏览器访问 `http://localhost:5173`：

1. 点击右上角 **「管理作品 LOCAL」** 按钮打开本地 Studio。
2. 在 **作品管理** 中可以拖拽上传项目截图（自动保存到 `public/uploads/`）、填写项目名称、简介、技术栈、线上 Demo 链接与 GitHub 仓库链接，点击保存后自动写入 `src/data/projects.json`。
3. 在 **个人资料** 中可随时修改你的名字、头衔、简介、邮箱与社交链接（自动写入 `src/data/profile.json`）。

## 构建与免费部署

```bash
npm run build
```

生成的 `dist/` 目录为纯静态网页（不包含管理入口），可直接部署到：
- **Vercel**：关联 GitHub 仓库，Framework 选择 `Vite`，一键自动部署。
- **Cloudflare Pages** / **Netlify** / **GitHub Pages**：构建命令 `npm run build`，输出目录 `dist`。
