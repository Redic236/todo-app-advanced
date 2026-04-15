# Tasks · 待办事项应用进阶版

[![CI](https://github.com/Redic236/todo-app-advanced/actions/workflows/ci.yml/badge.svg)](https://github.com/Redic236/todo-app-advanced/actions/workflows/ci.yml)

一个纯前端的个人任务管理工具，编辑级视觉风格，支持标签 / 子任务 / 到期提醒 / 中英双语 / 浅深色主题，数据在浏览器本地持久化。

> 🔗 **Live Demo** · https://todo-app-advanced-ten.vercel.app/
>
> Stack · React 18 · TypeScript · Vite 5 · Zustand 5 · Tailwind CSS 3 · React Router 6 · date-fns · Vitest

---

## ✨ 核心功能

### 任务管理
- 添加 / 编辑 / 删除任务，圆形勾选切换完成状态
- 字段：标题、描述、截止时间（精确到秒）、优先级（高/中/低）、分类、标签
- 实时表单校验，超长提示

### 组织与查找
- 搜索：标题 / 描述 / 标签 关键词匹配，180ms 输入防抖
- 筛选：状态 · 分类 · 优先级 · 标签 四维叠加
- 排序：未完成优先 → 优先级 → 截止时间 → 创建时间

### 进阶能力
- **标签**：TagInput 组件，Enter / 逗号添加，退格删除，历史标签自动建议，最多 10 个
- **子任务**：一条任务拆分多个小步骤，双击原地编辑，进度条显示 `3/5 已完成`
- **批量操作**：多选 · 批量完成/待办 · 批量删除 · 一键清除已完成
- **到期提醒**：Web Notification API，提前 N 分钟提醒，权限被拒时降级为应用内 toast
- **数据导入导出**：
  - JSON：完整备份，按 ID 合并覆盖
  - CSV：UTF-8 BOM + RFC 4180 转义，Excel 直开不乱码

### 体验
- **中英双语**：80+ 文案，按 `navigator.language` 自动检测，顶部 `中 / EN` 下拉切换
- **三档主题**：浅色 / 深色 / 跟随系统，`prefers-color-scheme` 实时跟随
- **响应式**：320px 起移动端适配，触控目标常亮，底部按钮全宽
- **编辑级视觉**：Cormorant Garamond 衬线标题 · cream/ink 色系 · 薄边框 + 方形切角

---

## 📐 架构

### 项目结构

```
src/
├── components/         # 可复用组件（每组件一目录）
│   ├── Layout/         # 应用骨架 + 顶栏
│   ├── TaskList/       # 任务列表容器（含空态）
│   ├── TaskItem/       # 任务卡片（React.memo）
│   ├── TaskForm/       # 新建/编辑表单（懒加载）
│   ├── FilterBar/      # 状态/分类/优先级/标签 筛选
│   ├── SearchBar/      # 搜索输入（防抖）
│   ├── Statistics/     # 统计卡片 + 环形完成率
│   ├── BatchToolbar/   # 批量操作工具栏
│   ├── DataTools/      # JSON/CSV 导出 + JSON 导入
│   ├── TagInput/       # 标签输入组件
│   ├── Subtasks/       # 子任务面板
│   ├── ThemeToggle/    # 主题下拉
│   ├── LanguageToggle/ # 语言下拉
│   ├── ReminderSettings/ # 提醒设置面板
│   └── Toaster/        # 全局 toast
├── pages/
│   ├── Home/           # 主页（列表 + 筛选 + 统计）
│   ├── AddTask/        # 新建任务页
│   └── TaskDetail/     # 详情页（查看 / 编辑 / 子任务）
├── store/              # Zustand 状态（持久化/非持久化各自分离）
│   ├── taskStore.ts
│   ├── selectionStore.ts
│   ├── themeStore.ts
│   ├── i18nStore.ts
│   ├── reminderStore.ts
│   └── toastStore.ts
├── hooks/
│   ├── useLocalStorage.ts
│   ├── useVisibleTasks.ts
│   └── useReminderScheduler.ts
├── utils/
│   ├── taskUtils.ts
│   ├── filterUtils.ts
│   ├── statisticsUtils.ts
│   ├── dateUtils.ts
│   ├── storageUtils.ts
│   └── csvUtils.ts
├── i18n/
│   └── locales.ts      # zh / en 文案表
├── types/task.ts
├── styles/index.css
├── test/setup.ts
├── App.tsx             # Router + 懒加载
└── main.tsx
```

### 数据模型

```ts
interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;              // ISO, 精确到秒
  priority: 'high' | 'medium' | 'low';
  category: string;
  tags: string[];
  subtasks: Subtask[];
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Subtask { id: string; title: string; completed: boolean; }
```

### 性能设计

| 手段 | 收益 |
|---|---|
| `React.memo` TaskItem / Statistics / Card | 避免列表项重渲染级联 |
| 搜索 `useState` + setTimeout 防抖 180ms | 大量输入不触发排序过滤 |
| `useMemo` 筛选排序衍生列表 | 只在依赖变化时计算 |
| `React.lazy` 切分路由 chunk | 首屏 gzip 78KB，TaskDetail 2.5KB 独立 chunk |
| Zustand `partialize` | 仅持久化必要字段，非 UI 临时态不入 LocalStorage |

---

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务（默认 5173 端口）
npm run dev

# 运行单元/组件测试（一次性）
npm test

# 监听模式
npm run test:watch

# 浏览器 UI 调试
npm run test:ui

# 生产构建
npm run build

# 预览构建产物
npm run preview
```

---

## 🧪 测试

**81 个测试全部通过** · Vitest + jsdom + React Testing Library + user-event

| 模块 | 用例数 |
|---|---:|
| `taskUtils` | 12 |
| `filterUtils` | 9 |
| `csvUtils` | 6 |
| `dateUtils` | 9 |
| `storageUtils` | 10 |
| `taskStore` | 14 |
| `i18nStore` | 4 |
| `TagInput` | 7 |
| `TaskForm` | 4 |
| **合计** | **81** |

---

## ⌨️ 快捷操作

| 场景 | 交互 |
|---|---|
| 添加标签 | 输入后按 `Enter` / `,` / `，` |
| 删除上一个标签 | 输入框为空时按 `Backspace` |
| 编辑子任务 | 双击子任务文字 / 点击 `edit` |
| 保存子任务编辑 | `Enter` |
| 取消子任务编辑 | `Esc` |
| 关闭下拉菜单 | `Esc` 或点击外部 |

---

## 💾 数据与隐私

- 所有数据仅存于当前浏览器的 LocalStorage，不向任何服务端发送
- 存储键：
  - `todo.tasks` — 任务列表
  - `todo.theme` — 主题偏好
  - `todo.locale` — 语言偏好
  - `todo.reminder` — 提醒设置
- 推荐定期通过 **导出为 JSON** 做本地备份（LocalStorage 容量约 5MB）

---

## 📦 生产产物体积

```
dist/index.html                   0.79 kB
dist/assets/index.css            24.80 kB  gzip:  4.97 kB
dist/assets/index.js            243.89 kB  gzip: 78.40 kB
dist/assets/TaskForm.js           7.27 kB  gzip:  2.28 kB
dist/assets/TaskDetail.js         8.72 kB  gzip:  2.53 kB
dist/assets/AddTask.js            0.76 kB  gzip:  0.46 kB
```

---

## 📝 许可

MIT
