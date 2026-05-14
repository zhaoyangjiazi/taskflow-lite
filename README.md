# TaskFlow Lite：轻量级任务管理 Web 应用

## 项目简介

TaskFlow Lite 是一个前后端分离的单用户任务管理系统，支持任务 CRUD、状态管理、优先级、截止日期、标签、筛选搜索、排序、统计看板和 REST API。

项目用于作品集和项目审核展示，重点覆盖数据库设计、REST API、前后端联调、基础测试和本地运行流程。

## 技术栈

- 前端：React + Vite + TypeScript + Tailwind CSS
- 后端：FastAPI + SQLModel + SQLite
- 测试：pytest + httpx + Vitest
- 部署：Vercel/Netlify + Render/Railway

## 功能清单

- 创建任务
- 编辑任务
- 删除任务
- 完成 / 恢复任务
- 状态筛选
- 优先级筛选
- 标签筛选
- 关键词搜索
- 排序
- 统计看板
- REST API 文档
- 后端测试

## 项目目录结构

```text
taskflow-lite/
  README.md
  backend/
    app/
      main.py
      database.py
      models.py
      schemas.py
      crud.py
      routers/
        tasks.py
        stats.py
      core/
        config.py
    tests/
      test_tasks.py
      test_stats.py
    requirements.txt
    .env.example
  frontend/
    index.html
    package.json
    vite.config.ts
    tsconfig.json
    tailwind.config.js
    postcss.config.js
    src/
      main.tsx
      App.tsx
      api/
        client.ts
        types.ts
        client.test.ts
      pages/
        DashboardPage.tsx
      components/
        StatsCards.tsx
        FilterBar.tsx
        TaskList.tsx
        TaskItem.tsx
        TaskFormModal.tsx
      utils/
        date.ts
        date.test.ts
      styles/
        index.css
```

## 本地运行方式

### 后端

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

后端默认运行在：

```text
http://localhost:8000
```

### 前端

```powershell
cd frontend
npm install
npm run dev
```

前端默认运行在：

```text
http://localhost:5173
```

## 测试方式

### 后端

```powershell
cd backend
pytest
```

后端测试使用独立测试数据库，不会污染正式 SQLite 数据库。

### 前端

```powershell
cd frontend
npm run test
```

前端测试当前覆盖日期工具函数和 API 基础请求封装。

## API 文档

后端启动后访问：

```text
http://localhost:8000/docs
```

FastAPI 会自动生成 Swagger API 文档，可以在页面中测试任务创建、查询、更新、删除和统计接口。

## 环境变量

### 后端

后端示例环境变量文件：

```text
backend/.env.example
```

默认 SQLite 数据库地址：

```env
DATABASE_URL=sqlite:///./taskflow.db
```

### 前端

前端可通过环境变量配置后端地址：

```env
VITE_API_BASE_URL=http://localhost:8000
```

如果不配置，前端默认使用：

```text
http://localhost:8000
```


## 部署说明

### 前端部署

前端可以部署到 Vercel 或 Netlify。

构建命令：

```powershell
npm run build
```

发布目录：

```text
frontend/dist
```

部署时需要配置环境变量：

```env
VITE_API_BASE_URL=后端线上地址
```

### 后端部署

后端可以部署到 Render 或 Railway。

启动命令：

```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

部署时可以继续使用 SQLite。对于免费托管环境，需要注意平台的文件持久化规则。

## 技术亮点

- FastAPI 自动生成接口文档
- SQLite 本地持久化
- REST API 设计
- 前后端类型约束
- 筛选、搜索、排序
- 统计接口
- pytest 后端测试
- 响应式前端页面

## 未来扩展方向

以下内容是未来计划，不是当前已实现功能：

- 多用户登录
- 团队协作
- 日历视图
- 任务提醒
- Docker 部署

## 30 秒展示话术

TaskFlow Lite 是一个前后端分离的轻量级任务管理应用。后端使用 FastAPI、SQLModel 和 SQLite，实现了任务 CRUD、筛选搜索、排序、状态流转和统计接口，并提供 Swagger 文档和 pytest 测试。前端使用 React、Vite、TypeScript 和 Tailwind CSS，包含统计看板、筛选栏、任务列表以及新增和编辑弹窗。这个项目主要展示 REST API 设计、数据库建模、前后端联调、基础测试和可本地运行的完整开发流程。
