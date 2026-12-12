---
title: Redux Toolkit 的四个常用习惯
date: 2026-03-08
tags: Redux, TypeScript, 状态管理
summary: 用 createSlice、typed hooks 和不可变更新，把 Redux 样板代码压到最少。
---

# Redux Toolkit 的四个常用习惯

Redux Toolkit（RTK）已经把「action type 字符串 + switch case」这套样板彻底包装掉了。下面四条是我认为最值得保留的习惯。

## 1. 一个功能一个 slice

```ts
const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    toggleSider(state) {
      state.siderCollapsed = !state.siderCollapsed
    },
  },
})
```

`createSlice` 内部使用 Immer，因此可以直接「修改」state，不需要手写展开运算符。

## 2. 派生类型而不是手写 interface

```ts
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
```

## 3. 带类型的 hooks

React-Redux 9 提供了 `withTypes`：

```ts
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
```

这样组件里不再反复写泛型参数。

## 4. 列表状态放在领域 slice

多标签页这类 UI 状态也适合放 Redux：新增、关闭、关闭其他标签都能用 reducer 表达，组件只负责 dispatch。

```ts
dispatch(addTab({ key: '/table', title: '数据表格', closable: true }))
```

---

**结论**：状态少的时候 Context 够用；一旦出现多个组件共享、且需要复杂更新逻辑，RTK 的收益就非常明显。
