# Chat

基于 Next.js + React + TypeScript 的企业级前端工程模板，内置代码规范、提交规范和可扩展目录结构。

## 技术栈

- Next.js (App Router)
- React
- TypeScript (strict)
- ESLint + eslint-config-next
- Prettier
- Husky + lint-staged + commitlint

## 快速开始

```bash
npm install
# Windows (PowerShell): Copy-Item .env.example .env.local
# macOS/Linux: cp .env.example .env.local
npm run dev
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。

## 常用脚本

- `npm run dev`: 本地开发
- `npm run build`: 构建生产包
- `npm run start`: 启动生产服务
- `npm run lint`: ESLint 检查
- `npm run lint:fix`: 自动修复 lint 问题
- `npm run type-check`: TypeScript 类型检查
- `npm run format`: Prettier 自动格式化
- `npm run format:check`: 检查格式是否合规
- `npm run check`: 一键执行 type-check + lint + format:check
- `npm run test:unit`: 执行 Vitest 单元测试（含覆盖率）
- `npm run test:e2e`: 执行 Playwright 端到端测试
- `npm run test`: 执行 unit + e2e 全量测试

## 目录结构

```text
chat/
  src/
    app/                  # Next.js 路由入口（页面、布局、全局样式）
    features/             # 业务模块（按领域划分）
      chat/
        components/
    shared/               # 跨业务复用层
      config/             # 站点配置、常量
      lib/                # 工具函数、运行时封装
      ui/                 # 通用 UI 组件
  tests/
    unit/                 # Vitest 单元测试
    e2e/                  # Playwright 端到端测试
  .github/workflows/      # CI 流水线
```

## Git 与工程规范

- 使用 `.editorconfig` 统一基础编辑器规则
- 使用 `.prettierrc.cjs` + `.prettierignore` 统一格式化规则
- `pre-commit` 自动执行 `lint-staged`
- `commit-msg` 自动执行 `commitlint`
- `pre-push` 自动执行 `npm run test:unit`
- 提交信息遵循 Conventional Commits（如 `feat: add login page`）

## 环境变量规范

- 示例文件：`.env.example`
- 多环境模板：`.env.development.example`、`.env.test.example`、`.env.production.example`
- 本地开发：`.env.local`
- 禁止提交真实敏感信息（API Key、Token、账号密码等）

## CI 规范

- CI 配置文件：`.github/workflows/ci.yml`
- 每次 Push / PR 自动执行：
  - `npm run check`
  - `npm run test:unit`
  - `npm run test:e2e`（Chromium）

## 团队协作建议

- 合并前至少通过 `npm run check`
- PR 描述包含：变更目的、影响范围、验证方式
- 对关键流程编写测试（可按团队规范接入 Jest/Vitest + Playwright）
