# Chat Frontend

AI 角色聊天项目的前端，基于 Next.js、React 和 TypeScript 构建。前端提供聊天界面、会话管理、角色切换和角色设定管理页面。

## 功能

- 角色列表与角色切换
- 按角色管理会话
- 发送消息、停止生成、重新生成回复
- Markdown 消息渲染
- 角色设定页面
  - 新增角色
  - 删除角色
  - 编辑角色名字、描述
  - 编辑 `system_prompt`
  - 编辑 `world_view_prompt`
  - 编辑 `role_prompt`

## 技术栈

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- lucide-react
- react-hot-toast
- react-markdown

## 目录结构

```text
chat/
  src/
    app/
      page.tsx                     # 聊天首页
      character-settings/page.tsx  # 角色设定页面
      layout.tsx
      globals.css
    features/
      chat/
        components/                # 聊天相关组件
        hooks/                     # useChat 等业务 hook
        services/                  # 聊天 API
        store/                     # 聊天状态
        types/                     # 聊天类型
      character-settings/
        components/                # 角色设定页面组件
        services/                  # 角色配置 API
    shared/
      lib/                         # request、utils、env
      ui/                          # 通用 UI 组件
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env.local`：

```bash
copy .env.example .env.local
```

本地开发常用配置：

```env
NEXT_PUBLIC_APP_NAME=Chat
NEXT_PUBLIC_API_BASE_URL=/api/v1
```

### 3. 启动前端

```bash
npm run dev
```

浏览器访问：

```text
http://127.0.0.1:3000
```

角色设定页面：

```text
http://127.0.0.1:3000/character-settings
```

## 后端代理

开发环境下，请确保后端服务已经启动在：

```text
http://127.0.0.1:8000
```

当前 `next.config.ts` 中配置了 API rewrite：

```ts
source: "/api/v1/:path*"
destination: "http://ai_chat.com:8000/api/v1/:path*"
```

如果你的本机没有配置 `ai_chat.com` 域名解析，可以把它改成：

```ts
destination: "http://127.0.0.1:8000/api/v1/:path*"
```

或者在 hosts 文件中把 `ai_chat.com` 指向 `127.0.0.1`。

## 常用脚本

```bash
npm run dev          # 启动开发服务
npm run build        # 生产构建
npm run start        # 启动生产服务
npm run lint         # ESLint 检查
npm run lint:fix     # 自动修复 lint 问题
npm run type-check   # TypeScript 类型检查
npm run format       # Prettier 格式化
npm run check        # type-check + lint + format:check
npm run test:unit    # Vitest 单元测试
npm run test:e2e     # Playwright E2E 测试
```

## 页面说明

### 聊天页 `/`

聊天页由三部分组成：

- 左侧角色与会话列表
- 中间消息列表
- 底部输入框

发送消息时会调用后端 `POST /api/v1/chat/messages`。重新生成会调用 `POST /api/v1/chat/messages/regenerate`。

### 角色设定页 `/character-settings`

角色设定页会读取后端 `GET /api/v1/characters/configs`。保存、新增、删除时会调用后端角色管理接口，并最终写回后端的 `data/characters.yaml`。

Prompt 字段说明：

- `system_prompt`：角色基础规则和总体行为边界
- `world_view_prompt`：角色所处世界观和场景约束
- `role_prompt`：角色扮演细节、语气和互动方式

## 开发备注

- UI 目前以黑白灰为主，尽量保持简洁、低干扰。
- `src/features/chat/components/Demo.tsx` 是练习文件，不属于核心业务页面。
- 如果 `npm run type-check` 因 Demo 练习代码报错，先确认是否需要把练习文件排除或调整；不要直接删除练习内容。
