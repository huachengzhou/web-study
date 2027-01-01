---
title: useEffect 学习文档
date: 2027-01-01
tags: useEffect
---




> 基于示例工程 `example/react_study/t1x`（React 19.3.1 + Create React App）
> 示例文件：`src/pages/cpn/useEffect/EffectA.jsx`、`EffectB.jsx`，由 `src/App.js` 同时挂载渲染。

---

## 一、`useEffect` 是什么

`useEffect` 是 React 提供的 **副作用钩子（Hook）**，用来在函数组件中处理"渲染之外"的事情：

| 场景 | 例子 |
| --- | --- |
| 数据请求 | 拉取用户信息、列表数据 |
| 订阅 / 定时器 | `setInterval`、`addEventListener`、WebSocket |
| 手动操作 DOM | 获取焦点、滚动定位、集成第三方库 |
| 日志上报 | 埋点、统计 |

**核心规则：**

1. 只能在**函数组件顶层**或**自定义 Hook** 中调用，不能写在 `if` / 循环 / 普通函数里。
2. `useEffect` 的第一个参数是"副作用函数"，在 **DOM 更新之后、浏览器绘制之后** 异步执行。
3. 返回一个**清理函数**（可选），在组件卸载时、或依赖变化重新执行副作用之前调用。

### 执行时机

```
render（计算 JSX） → commit（DOM 更新） → useEffect 副作用执行
```

这正好对应类组件的生命周期：

| 类组件生命周期 | 函数组件 `useEffect` 写法 |
| --- | --- |
| `componentDidMount` | `useEffect(() => { ... }, [])` |
| `componentDidUpdate` | `useEffect(() => { ... })` / `useEffect(..., [dep])` |
| `componentWillUnmount` | `useEffect(() => { return () => { ... } }, [])` |

---

## 二、示例一：`EffectA.jsx` —— 仅挂载时执行（模拟数据请求）

```jsx
import {useEffect, useState} from "react";

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export default function EffectA() {
    const [userName, setUserName] = useState(null);

    // 仅在组件挂载时执行一次（依赖数组为空）
    useEffect(() => {
        sleep(3000).then(r => {
            const time = new Date().getTime();
            let username = "";
            for (const d of String(time)) {
                username += String.fromCharCode(97 + Number(d)); // a~j
            }
            alert("获取到用户名:" + username);
            setUserName(username);
        });
    }, []) // 空依赖数组：仅在组件挂载时执行

    if (!userName) return <div>加载中...</div>

    return (
        <div>
            {userName}
        </div>
    )
}
```

### 2.1 逐段拆解

| 代码 | 作用 |
| --- | --- |
| `const sleep = (ms) => new Promise(...)` | 把 `setTimeout` 包装成 Promise，方便用 `.then` / `await` 模拟"网络延迟" |
| `useState(null)` | `userName` 初始为 `null`，表示"尚未加载"；`setUserName` 用于更新 |
| `useEffect(..., [])` | **空依赖数组**，副作用只在组件第一次挂载后执行一次 |
| `sleep(3000).then(...)` | 模拟 3 秒后拿到数据 |
| `String.fromCharCode(97 + Number(d))` | 把时间戳的每一位数字映射成字母 `a~j`（注释里给出 `0~9` / `A~J` 两种备选方案） |
| `alert(...)` | 同步阻塞的弹窗，仅作演示；真实项目应避免（阻塞渲染线程） |
| `setUserName(username)` | 更新状态 → 触发组件重新渲染 |
| `if (!userName) return <div>加载中...</div>` | **条件渲染**：数据未就绪时显示加载态 |

### 2.2 执行流程

```
首次 render（userName = null）→ 显示 "加载中..."
   → DOM commit
   → useEffect 执行 → 发起 sleep(3000)
   → 3 秒后 → alert → setUserName(username)
   → 重新 render → 显示 userName
   → 因为依赖是 []，useEffect 不会再执行
```

### 2.3 关键知识点

- **空依赖 `[]` = 只执行一次**。若写成 `useEffect(() => {...})`（不传第二个参数），每次渲染后都会执行，会形成无限请求 / 无限循环。
- **`useState(null)` 做加载态**：利用"假值"判断 `if (!userName)`，比引入额外的 `loading` 状态更简洁；但注意用户名若可能为空字符串 `""` 也会被判定为加载中，此时应改用 `userName === null`。
- **状态更新是异步的**：`setUserName` 后不会立刻重新渲染，React 会批量合并后统一 re-render。

### 2.4 ⚠️ 这个示例的潜在问题（进阶）

1. **没有取消机制**：如果组件在 3 秒内被卸载，`setUserName` 仍会执行（React 18+ 不再报 warning，但属于无效更新）。规范写法应返回清理函数或用标志位：

   ```jsx
   useEffect(() => {
       let cancelled = false;
       sleep(3000).then(() => {
           if (!cancelled) setUserName(...);
       });
       return () => { cancelled = true; };
   }, []);
   ```

2. **`alert` 会阻塞**：真实项目用 console / UI 提示替代。
3. **`String.fromCharCode(97 + Number(d))`**：`d` 是时间戳字符，取值 0~9，结果落在 `a~j`，不会越界，是安全的演示写法。
4. **`new Date().getTime()` 与 `Date.now()`** 等价，后者更简洁。

---

## 三、示例二：`EffectB.jsx` —— 定时器与清理函数

```jsx
import {useEffect, useState} from "react";

export default function () {

    // 故意设置成 setTimeFun
    const [time, setTimeFun] = useState(0);

    useEffect(() => {
        // 组件挂载时启动定时器
        const timer = setInterval(() => {
            setTimeFun(prevTime => prevTime + 1)
        }, 2000)

        // 返回清理函数：组件卸载或依赖变化前执行
        return () => {
            console.log('清理定时器')
            clearInterval(timer)
        }
    }, []); // 空依赖：仅挂载时启动，卸载时清理

    return (
        <div>已运行: {time} 秒</div>
    )
}
```

### 3.1 逐段拆解

| 代码 | 作用 |
| --- | --- |
| `export default function () {}` | **匿名默认导出**，组件没有名字（调试时组件树显示 `Anonymous`，不推荐，建议写 `function EffectB()`） |
| `const [time, setTimeFun] = useState(0)` | 状态变量 `time`，更新函数命名为 `setTimeFun` —— 命名不规范，约定是 `setTime` |
| `setInterval(..., 2000)` | 每 2 秒执行一次 |
| `setTimeFun(prevTime => prevTime + 1)` | **函数式更新**：基于上一次的值 +1，避免闭包拿到旧值 |
| `const timer = setInterval(...)` | 保存定时器 ID，清理时必须用到 |
| `return () => { clearInterval(timer) }` | **清理函数**，在卸载或依赖变化前执行，防止定时器泄漏 |
| `[]` | 空依赖 → 只在挂载时启动一次 |

### 3.2 清理函数为什么必须写

如果不写 `return () => clearInterval(timer)`：

- 组件卸载后定时器仍在后台运行；
- 每 2 秒对已卸载组件调用 `setState`，造成**内存泄漏**和性能浪费；
- 多次挂载 / 卸载会叠加多个定时器，计数器越跳越快。

### 3.3 ⚠️ 两个细节问题

1. **2 秒一次却显示"秒"**：`setInterval` 的间隔是 `2000ms`（2 秒），但界面显示 `已运行: N 秒`，实际语义是"每 2 秒加 1"，容易误导。要么改成 `1000`，要么文案改成"已运行 N 个 2 秒周期"。
2. **函数式更新的必要性**：`setTimeFun(prevTime => prevTime + 1)` 优于 `setTimeFun(time + 1)`，因为 `time` 是闭包里的旧快照值，快速多次触发时会丢更新。
3. **`setTimeFun` 只是变量名**：React 只认 `useState` 返回的数组，你可以任意命名；但团队规范要求 `set` + 驼峰状态名。

---

## 四、依赖数组的三种形态（重点）

```jsx
useEffect(() => { /* ... */ });           // ① 不传：每次渲染后都执行（极易死循环）
useEffect(() => { /* ... */ }, []);       // ② 空数组：仅挂载执行一次 + 卸载清理
useEffect(() => { /* ... */ }, [a, b]);   // ③ 有依赖：挂载 + a 或 b 变化时执行
```

### 依赖变化时的执行顺序

```
依赖改变 → render → 先执行上一次的清理函数 → 再执行新的副作用函数
```

### 经典陷阱：无限循环

```jsx
// ❌ 每次渲染都创建新的 obj，依赖永远"变了" → 无限循环
useEffect(() => {
    fetchData(obj).then(setData);
}, [obj]);

// ✅ 依赖原始值，或把 obj 用 useMemo 稳定住
useEffect(() => {
    fetchData(id).then(setData);
}, [id]);
```

---

## 五、`EffectA` 与 `EffectB` 的对比

| 维度 | EffectA | EffectB |
| --- | --- | --- |
| 目的 | 模拟异步数据请求 | 定时器计数 |
| 依赖 | `[]`（仅挂载） | `[]`（仅挂载） |
| 清理函数 | ❌ 无 | ✅ 有 `clearInterval` |
| 状态更新时机 | 一次性（3 秒后） | 周期性（每 2 秒） |
| 渲染结果 | 加载中 → 用户名 | 每 2 秒数字 +1 |
| 演示重点 | 挂载副作用 + 条件渲染 | 清理函数 + 函数式更新 |

`App.js` 中两者同时挂载，所以页面会同时出现"加载中..."（3 秒后变为用户名）和"已运行: 0 秒"（每 2 秒递增）。

---

## 六、常见坑汇总

| # | 坑 | 正确做法 |
| --- | --- | --- |
| 1 | 忘了传第二个参数导致死循环 | 明确 `[]` 或依赖列表 |
| 2 | 定时器 / 事件监听不清理 | 返回清理函数 |
| 3 | 在 `useEffect` 里直接写 `async` | 写成内部 async 函数再调用 |
| 4 | 闭包拿到旧的 state | 用函数式更新或把值加入依赖 |
| 5 | 依赖项写对象 / 函数字面量 | 用 `useMemo` / `useCallback` 稳定引用 |
| 6 | 依赖漏写（ESLint 会提示） | 信任 `exhaustive-deps` 规则，不要随意禁用 |
| 7 | `StrictMode` 下开发环境执行两次 | 正常行为（故意双执行以暴露副作用问题），生产环境只执行一次 |

### 关于 StrictMode 与示例的对应

`src/index.js` 中 `StrictMode` 被**注释掉了**：

```jsx
root.render(
    <App />
  // <React.StrictMode>
  //   <App />
  // </React.StrictMode>
);
```

如果取消注释，开发环境下 `EffectB` 会启动、清理、再启动定时器（`console.log('清理定时器')` 会出现），这是 React 用于检测"副作用未正确清理"的机制，属于正常现象。

---

## 七、进阶写法参考

### 7.1 异步请求（带取消）

```jsx
useEffect(() => {
    const controller = new AbortController();
    fetch('/api/user', { signal: controller.signal })
        .then(res => res.json())
        .then(setUserName)
        .catch(err => { if (err.name !== 'AbortError') console.error(err); });
    return () => controller.abort();
}, []);
```

### 7.2 依赖变化触发

```jsx
useEffect(() => {
    console.log('keyword 变了:', keyword);
}, [keyword]); // keyword 变化时重新执行，且先执行上一次的清理
```

### 7.3 拆分多个 `useEffect`

不要把所有副作用塞进一个 `useEffect`。按关注点拆分，各自的依赖和清理互不干扰，代码更清晰：

```jsx
useEffect(() => { /* 请求数据 */ }, [id]);
useEffect(() => { /* 订阅事件 */ return () => unsubscribe(); }, []);
```

---

## 八、自测练习

1. 把 `EffectA` 的 `useEffect` 去掉第二个参数 `[]`，会看到什么现象？为什么？
2. 给 `EffectB` 加上一个按钮，点击后改变 `step`（每次加 1 或加 2），要求 `step` 变化时重置定时器间隔。如何写依赖？
3. `EffectA` 中 `sleep(3000)` 如果在组件卸载后才 resolve，会发生什么？请写出取消版本。
4. 把 `EffectB` 的 `setTimeFun(prevTime => prevTime + 1)` 改成 `setTimeFun(time + 1)`，观察差异并解释原因。
5. `EffectB` 的组件是匿名函数，如何在 React DevTools 中区分它？改写为具名组件。

---

## 九、速查表

```jsx
// 1. 只挂载一次
useEffect(() => { /* 初始化 */ return () => { /* 卸载清理 */ }; }, []);

// 2. 依赖变化时执行
useEffect(() => { /* 依赖 a、b */ }, [a, b]);

// 3. 每次都执行（慎用）
useEffect(() => { /* 无依赖数组 */ });

// 4. 异步副作用
useEffect(() => {
    let alive = true;
    (async () => {
        const res = await doSomething();
        if (alive) setState(res);
    })();
    return () => { alive = false; };
}, []);
```

> 一句话记忆：**"`useEffect` 做什么"由副作用函数决定，"何时做"由依赖数组决定，"收尾"由清理函数决定。**
