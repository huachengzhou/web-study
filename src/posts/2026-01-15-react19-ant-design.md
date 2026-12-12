---
title: React 19 与 Ant Design 实践笔记
date: 2026-01-15
tags: React, Ant Design, 前端
summary: 记录把管理后台升级到 React 19 时遇到的几个关键点，以及和 Ant Design 配合的写法。
---

# React 19 与 Ant Design 实践笔记

React 19 带来了 `use`、`useActionState` 等新 API，同时把 ref 提升为普通 prop。对既有后台项目来说，升级成本比想象中低。

## 升级要点

1. `ReactDOM.render` 已移除，统一使用 `createRoot`。
2. 函数组件可以直接通过 props 接收 `ref`，不再必须 `forwardRef`。
3. `@types/react` 需要同步升级到 19，否则 ref 类型会报错。

```tsx
import { createRoot } from 'react-dom/client'

createRoot(document.getElementById('root')!).render(<App />)
```

> Ant Design 5.x 已经声明兼容 React 19。如果同时使用 `ConfigProvider` 和暗色算法，注意把主题配置提升到组件树顶层。

## 主题配置示例

```tsx
<ConfigProvider
  theme={{
    token: { colorPrimary: '#1677ff', borderRadius: 6 },
    algorithm: theme.darkAlgorithm,
  }}
>
  <App />
</ConfigProvider>
```

| 项目 | 旧写法 | 新写法 |
| --- | --- | --- |
| 挂载 | `ReactDOM.render` | `createRoot` |
| ref | `forwardRef` | props.ref |
| 类型包 | `@types/react@18` | `@types/react@19` |

## 小结

- 先把类型包和运行时一起升级，再处理业务代码。
- 后台类项目建议保留 Ant Design 5.x，API 稳定、迁移风险低。
- 主题状态放进 Redux，方便设置抽屉实时切换。
