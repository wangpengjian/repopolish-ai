# RepoPolish AI

> 一个面向开发者 GitHub 展示优化的 AI 工具，基于 React、Node.js、GitHub API，并支持可选 OpenAI 生成。

RepoPolish AI 可以分析 GitHub 用户或仓库，将仓库元数据、README、技术栈和展示短板整理成更适合求职、面试和作品集展示的项目叙事。

## 项目背景

很多开发者其实有不错的项目，但 GitHub 首页和 README 不一定能把项目价值讲清楚。面试官或招聘方打开仓库时，通常会快速看项目定位、技术栈、启动方式、亮点和完整度。

RepoPolish AI 的目标是把这些零散信息自动整理出来，帮助开发者把 GitHub 项目包装成更清晰、更专业的作品集内容。

## 核心功能

- 支持输入 GitHub 用户名、`owner/repo` 或完整仓库 URL
- 自动分析仓库描述、README、语言、topics、stars、demo 链接等信息
- 生成项目亮点、风险项和 README 优化建议
- 生成可用于作品集页面的项目卡片
- 生成 GitHub Profile README 初稿
- 支持 OpenAI API；没有 `OPENAI_API_KEY` 时自动使用本地 fallback
- 内置 `demo/repopolish` 示例数据，方便无凭证直接演示

## 技术栈

- 前端：React、Vite、CSS
- 后端：Node.js、Express
- API：GitHub REST API、可选 OpenAI API
- 工程结构：轻量 monorepo，前后端在同一仓库中统一管理

## 架构说明

```text
React Client
  -> Vite Dev Proxy
  -> Express API
  -> GitHub REST API
  -> Analysis Engine
       -> 有 OPENAI_API_KEY 时调用 OpenAI
       -> 无 key 或调用失败时使用本地 fallback
```

fallback 是刻意设计的：即使评审者没有 OpenAI key，或者 GitHub 未认证请求触发限流，也能通过内置 demo 数据完整体验产品流程。

## 快速开始

```bash
npm install
cp server/.env.example server/.env
npm run dev
```

打开前端：

```text
http://localhost:5173
```

默认输入 `demo/repopolish`，无需任何外部凭证即可体验完整分析流程。

## 环境变量

在 `server/.env` 中配置：

```bash
PORT=4000
OPENAI_API_KEY=
GITHUB_TOKEN=
```

说明：

- `OPENAI_API_KEY`：可选。配置后使用 AI 生成更自然的分析内容。
- `GITHUB_TOKEN`：可选。配置后可以提高 GitHub API 请求额度。

## API 示例

### 分析 GitHub 目标

```http
POST /api/analyze
Content-Type: application/json
```

```json
{
  "target": "https://github.com/openai/openai-node"
}
```

`target` 支持：

- GitHub 用户名
- `owner/repo`
- 完整 GitHub 仓库 URL

## 面试可讲亮点

- 完整全栈流程：React 前端、Express 后端、GitHub API 集成
- AI 能力不是单纯聊天，而是围绕 GitHub 项目展示的明确业务场景
- 支持 OpenAI 生成，同时有稳定 fallback，保证 demo 可靠性
- 对 GitHub API 的 404、限流、README 缺失等情况做了错误处理
- 产品输出面向真实求职场景：README 优化、项目亮点、作品集卡片、Profile README
- 采用轻量 monorepo 结构，根目录统一管理前端和后端脚本
- 提供 lint 和 production build 验证

## 后续规划

- 支持 GitHub OAuth，分析私有仓库
- 支持将分析结果导出为 Markdown 或 PDF
- 增加数据库保存历史分析记录
- 支持上传项目截图并生成作品集页面
- 部署前后端并区分本地与生产 API 地址

## 项目结构

```text
client/   React 前端应用
server/   Express API 与分析引擎
```
