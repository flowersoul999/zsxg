# 琢石寻光社会实践团官网

基于 **Vue 3 + TypeScript + Vite** 构建的社会实践团静态展示网站（湖北汽车工业学院 · 2026 年暑期社会实践 · 湖北省十堰市竹山县），按《网站建设方案与产品需求文档 V1.0》组织六个一级页面。

## 信息架构

| 页面 | 路由 | 内容与模块 |
| --- | --- | --- |
| 首页 `HomePage` | `/` | 封面、实践概况、足迹地图、精选纪实、代表成果、实践影像、团队寄语；右上角悬浮导航 |
| 寻光团队 `TeamPage` | `/team` | 团队简介、宣传海报热点、选题背景、成员风采（分工筛选/详情）、前期准备 |
| 琢石纪事 `Chronicles` | `/chronicles` | 实践历程（票根手账、多场切换）、实践推文（检索/分类/排序/原文）、人物访谈（整理方式与授权标注） |
| 灵石文化 `CulturePage` | `/culture` | 六个展项：原石观察与三维模型、形成动画、琢磨对照、历史年表、知识问答、竹山松石 |
| 寻光硕果 `ResultsPage` | `/results` | 成果总览、调研成果与样本口径、文件资料库、原创作品、社会贡献、总结成长 |
| 山海传音 `VoicePage` | `/voice` | 宣传海报、媒体报道、传播数据、实践影像（视频 + 分类相册）、官方账号 |

跨页「寻光印记」集章由 `Stamp.vue` 提供（localStorage 存储，集齐可下载纪念票）。

## 技术栈与目录

- Vue 3（Composition API）+ Vue Router（history 路由，无 `#`；构建时自动生成 `404.html` 兜底 GitHub Pages 深链刷新）+ Vite + TypeScript；three 用于原石三维模型
- `src/pages/` 六个页面；`src/*.vue` 共用组件（相册、海报查看器、集章等）
- `src/results.ts`、`src/press.ts`、`src/chronicles.ts`、`src/people.ts`、`src/homeData.ts` 等为结构化内容清单
- `资料/` 四个文件夹（团队 / 纪事 / 成果 / 影像）接收按文件维护的补充材料，支持 `.txt/.jpg/.png/.webp/.mp4/.pdf`
- 内容更新规则见 [`资料/如何更新.md`](资料/如何更新.md)

## 本地开发

```bash
npm install
npm run dev      # 开发服务器
npm run build    # 生产构建
npm run preview  # 预览构建产物
```

部署通过 `.github/workflows/deploy.yml` 的 GitHub Actions 自动完成，推送到 `main` 分支后重新构建并发布到 GitHub Pages。线上域名为 `https://zhuoshixunguang.com`（`public/CNAME` 声明），由 Cloudflare 前置做 CDN 加速，GitHub Pages 仅作源站；不要改回 `/zsxg/` 子路径。GitHub 仓库设置里的 Custom domain 需填 `zhuoshixunguang.com`。

> 早期单页版本见 [`zhuoshixunguang`](https://github.com/flowersoul999/zhuoshixunguang)。
