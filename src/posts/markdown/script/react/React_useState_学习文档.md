---
title: React 学习文档：useState 与受控组件 / 自定义 Hook
date: 2026-12-20
tags: react组件
---



> 对应源码：`example/react_study/t1x/src/pages/cpn/` 下的三个文件
>
> - `StudyExample2.jsx` —— useState 计数器
> - `StudyExample2A.jsx` —— 受控输入框（input + state）
> - `StudyExample2AB.jsx` —— 用自定义 Hook 抽离输入逻辑

---

## 0. 先看全局：这三个例子在讲一条什么线

```
① useState 基本用法            → 状态 + 事件 → 更新 → 重新渲染
        ↓ 把"输入框"接进来
② 受控组件 / 表单               → event 对象 → setStr → UI 随 state 变
        ↓ 逻辑重复了怎么办
③ 自定义 Hook（useInput）        → 把 state + 事件处理打包成函数复用
```

一句话总结这条线：**React 的核心心智模型是 "UI = f(state)"**。你只负责改 state，界面由 React 根据 state 重新算出来。所有 Hooks 的规则、自定义 Hook 的抽取，都是为了服务这个模型。

---

## 1. 例子一：`StudyExample2.jsx` —— useState 计数器

### 代码

```jsx
import { useState } from 'react';

export default function StudyExample2() {
    const [count, setCount2] = useState(0)

    function handleClick() {
        setCount2(count + 1)
    }

    return (
        <div>
            <label>{count}</label>
            <button onClick={handleClick}>Click Me!</button>
        </div>
    );
}
```

### 逐块讲解

**① `const [count, setCount2] = useState(0)`**

`useState` 返回一个**数组**，固定是两项，用**数组解构**拿出来：

| 位置 | 是什么 | 说明 |
|---|---|---|
| 第 1 项 `count` | 当前状态值 | 首次渲染时等于传入的初始值 `0` |
| 第 2 项 `setCount2` | 更新函数 | 用来改 state 并**触发重新渲染** |

> **命名提示**：这里的 `setCount2` 只是随便起的变量名，约定写法是 `set + 首字母大写的变量名`，即 `setCount`。功能完全一样，起名 `setCount2` 不影响运行，但不利于阅读。

**② `handleClick` 里的 `setCount2(count + 1)`**

- 调用 setter → React 记住新值 → **重新渲染整个函数组件**（函数体从头再执行一遍）
- 重新执行时 `useState(0)` 的 `0` **会被忽略**，拿到的是上一次保存的 `count`
- 所以 `{count}` 会变成新值，界面上数字就变了

**③ JSX 里的两处**

- `{count}`：JSX 中 `{}` 里可以放任何 JS 表达式（变量、三元、函数调用……），React 会把它转成文本
- `onClick={handleClick}`：注意是**函数引用**，不是 `handleClick()`

| 写法 | 含义 |
|---|---|
| `onClick={handleClick}` | ✅ 点击时才执行 |
| `onClick={handleClick()}` | ❌ 渲染时就立刻执行了，把返回值（undefined）当处理器 |
| `onClick={() => handleClick()}` | ✅ 需要传参时这样写 |

### 常见坑

1. **不要直接改 state**：`count = count + 1` 界面不会更新，因为 React 不知道值变了。必须用 setter。
2. **"异步"与连续更新**：

```jsx
function handleClick() {
    setCount2(count + 1)   // 这一次渲染里 count 是旧值，三次都用同一个旧值
    setCount2(count + 1)   // 结果只 +1，不是 +3
}
```

正确写法是用**函数式更新**，让 React 基于"最新的值"计算：

```jsx
function handleClick() {
    setCount2(c => c + 1)
    setCount2(c => c + 1)
    setCount2(c => c + 1)  // ✅ 一次点击 +3
}
```

3. **setter 不触发重新渲染**：如果新值和旧值用 `Object.is` 比较相等（比如 `setCount2(count)`），React 会跳过这次渲染。对象类型尤其要注意，见第 5 节。
4. **useState 的参数是初始值，只在首次渲染生效**：每次重渲染都调用 `useState(0)`，但那个 `0` 不会覆盖已有状态。

---

## 2. 例子二：`StudyExample2A.jsx` —— 受控输入框

### 代码

```jsx
import { useState } from "react";

export default function () {
    const [str, setStr] = useState("请输入内容");

    function handleChange(event) {
        console.log(event.target.value)
        setStr(event.target.value)
    }

    return (
        <div>
            <form>
                <input onChange={handleChange} />
                <label>{str}</label>
            </form>
        </div>
    )
}
```

### 数据流

```
用户敲键盘
   → input 触发 onChange
   → handleChange(event) 拿到 event.target.value（当前输入框的值）
   → setStr(newValue)
   → 组件重新渲染
   → <label>{str}</label> 显示新值
```

这条链路叫**受控组件（Controlled Component）**：输入框的"值"由 React state 说了算，而不是 DOM 自己保管。

### 关键点

- **`event` 是什么**：React 合成事件对象。`event.target` 是触发事件的 DOM 元素，`event.target.value` 就是输入框当前的文本。
- **`onChange` 在 React 里是"实时输入"**：每敲一个字符就触发一次，不是原生 HTML 的失焦才触发。所以它等价于原生的 `oninput`。
- **这个例子其实是"半受控"**：只写了 `onChange`，没写 `value={str}`。所以输入框里能打字，但**代码无法反向控制输入框**。

真正的受控组件应该这样写：

```jsx
<input value={str} onChange={handleChange} />
```

区别在于：

| 写法 | 表现 |
|---|---|
| 只有 `onChange` | 用户输入 → 更新 state → 标签同步；但想"清空输入框"必须手动清 DOM，改不动 |
| `value + onChange` | state 是唯一数据源。想清空：`setStr("")` 即可；也能做校验、转大写、限制长度 |

> 加上 `value={str}` 后如果忘记写 `onChange`，输入框会"打不了字"——因为 state 不变，每次渲染都强制回到旧值。这是新手最常遇到的报错现场。

### 例子里的 `<ul>` 注释在讲什么：Hooks 的使用规则

文件里的 `<li>` 是写在页面上的学习笔记，总结的是 **Hooks 两条硬规则**：

1. **只能在函数组件或自定义 Hook 内部调用** —— 不能在普通函数、类组件、模块顶层写 `useState`。
2. **必须在顶层调用** —— 不能放进 `if` / `for` / `while` / 嵌套函数里。

**为什么**：React 靠"调用顺序"来区分多个 state。同一个组件里 `useState` 第一次调用对应 state A，第二次对应 state B。如果某次渲染因为 `if` 条件跳过了一个 Hook，后面所有 Hook 的顺序全部错位，state 就会串号。

```jsx
// ❌ 错误：条件调用 Hook
function Comp({ show }) {
    if (show) {
        const [x, setX] = useState(0)   // 这次渲染多了一个 Hook，顺序乱了
    }
    const [y, setY] = useState(0)
}

// ✅ 正确：条件放在 Hook 内部或返回值里
function Comp({ show }) {
    const [x, setX] = useState(0)
    const [y, setY] = useState(0)
    return show ? <div>{x}</div> : <div>{y}</div>
}
```

注释里还提到三种需求对应的正确做法，值得记：

| 需求 | 用什么 |
|---|---|
| 跨组件**共享逻辑**（比如"输入框+校验"） | 自定义 Hook（见例子三） |
| 跨组件**共享数据** | Context / 状态库（Redux、Zustand 等） |
| 模块级常量（不需要随渲染变化） | 普通 `const`，不要用 Hook |

---

## 3. 例子三：`StudyExample2AB.jsx` —— 自定义 Hook 抽离逻辑

### 代码

```jsx
import { useState } from "react";

function useInput(initial = "请输入内容") {
    const [str, setStr] = useState(initial);

    function handleChange(event) {
        setStr(event.target.value)
    }

    return { str, handleChange };
}

export default function () {
    const { str, handleChange } = useInput();

    return (
        <div>
            <form>
                <input onChange={handleChange} />
                <label style={{ color: "red" }}>{str}</label>
            </form>
        </div>
    )
}
```

### 发生了什么

和例子二相比，**逻辑几乎没变，只是从组件里搬到了一个 `useInput` 函数里**。

- `useInput` 以 `use` 开头 → React 视它为**自定义 Hook**（约定：必须以 `use` 开头，否则 lint 无法检查规则）
- 它内部调用了 `useState`，所以它**必须在组件里调用**，不能在普通函数里调用
- 返回值从数组解构改成对象解构 `{ str, handleChange }`，对象的好处是顺序无关、可读性好

### 自定义 Hook 的本质

**它不是一个组件，只是一段"可以调用其他 Hook 的函数"**。它不会产生独立的 state 实例——调用一次就创建一份独立的 state。

```jsx
function Form() {
    const a = useInput("用户名")   // 独立的一份 state
    const b = useInput("密码")     // 又独立的一份，互不影响
    ...
}
```

这是关键区别：

| | 复用的是什么 |
|---|---|
| 自定义 Hook | **逻辑**（state + 事件处理 + 副作用），每个调用方各有一份独立 state |
| 组件 | **UI + 逻辑**，被复用成一个实例 |
| Context | **数据本身**，多个组件共享同一份 |

### 参数默认值

`function useInput(initial = "请输入内容")` —— 用**解构/参数默认值**语法，调用时不传参就用默认值。比在函数体里写 `initial || "请输入内容"` 更干净，也不会把 `""` 这种合法值误判成空。

### 末尾的 style 注释

```jsx
style={{ color: "red" }}
```

- JSX 里 `style` 接的是**对象**，所以是双层花括号：外层 `{}` 是 JSX 表达式，内层 `{}` 是对象字面量
- 属性名用**驼峰**：`fontSize`、`backgroundColor`、`marginTop`（不是 `font-size`）
- **数值默认加 px**：`fontSize: 16` 等价 `16px`；但 `lineHeight`、`opacity` 这类无单位属性不要加

对比 className 写法：

```jsx
// 推荐：样式抽到 CSS 文件
<div className="box">...</div>

// 内联：只适合动态计算的值
<div style={{ color: isError ? "red" : "green" }}>...</div>
```

---

## 4. 三个例子的对照速查

| 维度 | 例子一 | 例子二 | 例子三 |
|---|---|---|---|
| 状态 | `count: number` | `str: string` | `str: string`（封装在 Hook 里） |
| 触发方式 | `onClick` | `onChange` | `onChange` |
| 事件对象 | 不需要 | 需要 `event.target.value` | 需要（被 Hook 隐藏） |
| 关键新概念 | useState 返回值 / setter 触发渲染 | 受控组件 / Hooks 规则 | 自定义 Hook / 逻辑复用 |
| 能否直接复用 | ❌ | ❌ 复制粘贴 | ✅ 调用 `useInput()` 即可 |

---

## 5. 延伸：state 的不可变更新

`useState` 存**对象/数组**时最容易出错。React 判断"要不要重新渲染"是**浅比较引用**，所以必须创建新对象：

```jsx
// ❌ 错误：改了原对象，引用没变，React 认为没变化
const [user, setUser] = useState({ name: "张三" });
user.name = "李四";
setUser(user);   // 不触发渲染

// ✅ 正确：展开生成新对象
setUser({ ...user, name: "李四" });

// ✅ 数组：用新数组代替 push
const [list, setList] = useState([]);
setList([...list, newItem]);        // 新增
setList(list.filter(x => x !== id)); // 删除
setList(list.map(x => x.id === id ? { ...x, done: true } : x)); // 修改某项
```

配合函数式更新更稳妥：`setList(prev => [...prev, newItem])`。

---

## 6. 自测题

1. `useState` 返回的数组两项分别是什么？第二项改名叫 `setCount2` 有影响吗？
2. 为什么不能把 `useState` 写在 `if` 里？
3. `<input value={str} onChange={handleChange} />` 中，如果把 `onChange` 删了，会出现什么现象？为什么？
4. 下面代码点一次按钮，`count` 变成几？
   ```jsx
   setCount2(count + 1); setCount2(count + 1);
   ```
5. `useInput` 被两个组件分别调用，它们的 `str` 是同一份数据吗？
6. 把 `style={{ fontSize: 16 }}` 写成 `style={{ "font-size": 16 }}` 会怎样？

**参考答案**：1) 当前 state 与 setter；没有影响，只是命名。2) React 靠调用顺序识别 Hook，条件调用会导致后续 Hook 顺序错位。3) 打不了字，state 不变导致每次渲染都被强制写回旧值。4) 2（旧值 +1 算两次，两次都是 1+1）。5) 不是，每次调用 Hook 都创建独立的一份 state。6) 样式不生效（React 要求驼峰命名，会报警告）。

---

## 7. 下一步可以看什么

- `useEffect` —— 副作用：请求数据、订阅、操作 DOM
- `useRef` —— 保存不触发渲染的值、访问 DOM
- `useMemo` / `useCallback` —— 性能优化（先别急着用）
- Context —— 跨层级共享数据，替代层层传 props
