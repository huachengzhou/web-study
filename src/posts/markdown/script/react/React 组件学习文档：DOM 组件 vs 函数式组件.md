---
title: React 组件学习文档：DOM 组件 vs 函数式组件
date: 2026-12-20
tags: react组件
summary: 本文档基于 StudyExample1 示例代码整理，系统讲解 React 中两种最基础的组件类型：DOM 组件 与 函数式组件。
---


# React 组件示例学习文档

> 基于 `StudyExample1` 示例整理，演示 React 中两类最基础的组件写法：**DOM 组件（内置组件）** 与 **函数式组件**，并说明如何把 JSX 自动转成源码字符串展示。

---

## 一、示例整体结构

`StudyExample1` 是页面入口组件，它按顺序渲染两部分内容：

```jsx
export default function StudyExample1() {
  return (
    <div>
      {/* dom 组件就是 html 标签 */}
      {getDomCpn()}
      {/* 函数式组件就是普通函数 */}
      {getFunctionCpn()}
    </div>
  );
}
```

- `getDomCpn()`：演示 DOM 组件。
- `getFunctionCpn()`：演示函数式组件。

文件顶部还引入了一个工具函数，用于把 JSX 转成可读的源码字符串：

```jsx
import { jsxToCode } from "../../utils/commonUtis";
```

> `jsxToCode` 是示例自带的辅助函数，仅用于"把组件源码展示在页面上"，不是 React 的核心 API。

---

## 二、DOM 组件（内置组件）

### 2.1 什么是 DOM 组件

React 支持所有浏览器内置的 HTML 与 SVG 标签，例如 `<div>`、`<p>`、`<button>`、`<img>`。这些标签就是 **DOM 组件**，也叫内置组件。

特点：

- 直接对应真实的 DOM 元素；
- 无实例、无状态、无生命周期；
- 不需要自己定义，直接写标签即可。

### 2.2 真实渲染代码

```jsx
function getDivExample() {
  return (
    <div>
      <h1>React DOM 组件</h1>
      <p>React 支持所有浏览器内置的 HTML 与 SVG 组件；</p>
      <p>
        指内置的 HTML 标签，如 {"<div>"}、{"<p>"}、{"<button>"}，
        React 直接将其渲染为真实 DOM 元素，无实例、无状态、无生命周期
      </p>
      <img src="https://picsum.photos/400/400" alt={"随机图片"} />
    </div>
  );
}
```

几点说明：

- `{"<div>"}`、`{"<p>"}` 这种写法用 JS 表达式输出尖括号文本，避免被解析成真实标签。
- `alt={"随机图片"}` 用表达式给属性赋值，等价于 `alt="随机图片"`。
- `<img>` 的 `src` 指向随机图片服务，每次加载会显示一张随机图。

### 2.3 "DOM 组件就是 HTML 标签"

示例中还写了一个返回字符串的函数来强调这一点：

```jsx
function simpleDomCpn() {
  // 说白了 <div> </div> 就是 dom 组件
  return "<div>" + "</div>";
}
```

返回值就是字符串 `"<div></div>"`，用来直观说明：DOM 组件的本质就是 HTML 标签本身。

### 2.4 展示效果

`getDomCpn()` 把两部分放在一起：上面是**真实渲染**的页面，下面用 `<pre><code>` 配合 `jsxToCode` 展示**自动生成的源码**。

```jsx
function getDomCpn() {
  return (
    <div style={{ width: "50%", border: "1px solid white", padding: 12,
                  textAlign: "center", margin: "0 auto" }}>
      {/* 真实渲染 */}
      {getDivExample()}
      {/* 自动生成的源码 */}
      <pre style={{ background: "#1e1e1e", color: "#d4d4d4",
                    padding: 16, borderRadius: 6, overflow: "auto" }}>
        <code style={{ whiteSpace: "pre-wrap", fontFamily: "monospace" }}>
          {jsxToCode(getDivExample())}
        </code>
        <code style={{ whiteSpace: "pre-wrap", fontFamily: "monospace", marginTop: 16 }}>
          {jsxToCode(simpleDomCpn())}
        </code>
      </pre>
    </div>
  );
}
```

---

## 三、函数式组件

### 3.1 什么是函数式组件

函数式组件本质上就是**一个返回 JSX 的普通函数**：函数名首字母通常大写，返回值是 JSX 元素，React 会把它渲染成界面。

```jsx
function getFun() {
  return (
    <div style={{ width: "50%", border: "1px solid white", padding: 12,
                  textAlign: "center", margin: "0 auto" }}>
      <h1>React函数式组件</h1>
    </div>
  );
}
```

### 3.2 展示函数源码

示例中直接调用 `getFun.toString()` 把函数体源码打印到页面上，帮助理解"组件就是一个函数"：

```jsx
function getFunctionCpn() {
  return (
    <div>
      {getFun()}
      <code style={{ whiteSpace: "pre-wrap", fontFamily: "monospace", marginTop: 16 }}>
        {getFun.toString()}
      </code>
    </div>
  );
}
```

- `{getFun()}`：调用函数，渲染它返回的 JSX。
- `{getFun.toString()}`：把函数定义转成字符串展示出来。

---

## 四、两类组件对比

| 对比项 | DOM 组件 | 函数式组件 |
| --- | --- | --- |
| 本质 | 浏览器内置的 HTML / SVG 标签 | 返回 JSX 的普通函数 |
| 是否需要定义 | 不需要，直接用标签 | 需要自己写函数 |
| 示例 | `<div>`、`<p>`、`<img>` | `getFun()` |
| 状态 / 生命周期 | 无实例、无状态、无生命周期 | 可配合 Hooks 使用状态与副作用 |
| 本例展示方式 | `jsxToCode()` 生成源码 | `toString()` 展示函数源码 |

---

## 五、完整代码

```jsx
import React from "react";
import { jsxToCode } from "../../utils/commonUtis";

/**
 * dom 组件
 * @returns {Element}
 */
function getDomCpn() {
  /**
   * 只写一份真实渲染代码，dom 组件就是 HTML 标签
   * @returns {Element}
   */
  function getDivExample() {
    return (
      <div>
        <h1>React DOM 组件</h1>
        <p>React 支持所有浏览器内置的 HTML 与 SVG 组件；</p>
        <p>
          指内置的 HTML 标签，如 {"<div>"}、{"<p>"}、{"<button>"}，
          React 直接将其渲染为真实 DOM 元素，无实例、无状态、无生命周期
        </p>
        <img src="https://picsum.photos/400/400" alt={"随机图片"} />
      </div>
    );
  }

  function simpleDomCpn() {
    // 说白了 <div> </div> 就是 dom 组件
    return "<div>" + "</div>";
  }

  return (
    <div style={{ width: "50%", border: "1px solid white", padding: 12,
                  textAlign: "center", margin: "0 auto" }}>
      {/* 真实渲染 */}
      {getDivExample()}
      {/* 自动生成的源码 */}
      <pre style={{ background: "#1e1e1e", color: "#d4d4d4",
                    padding: 16, borderRadius: 6, overflow: "auto" }}>
        <code style={{ whiteSpace: "pre-wrap", fontFamily: "monospace" }}>
          {jsxToCode(getDivExample())}
        </code>
        <code style={{ whiteSpace: "pre-wrap", fontFamily: "monospace", marginTop: 16 }}>
          {jsxToCode(simpleDomCpn())}
        </code>
      </pre>
    </div>
  );
}

/**
 * React 函数式组件
 * @returns {Element}
 */
function getFunctionCpn() {
  /**
   * React 函数式组件
   * @returns {Element}
   */
  function getFun() {
    return (
      <div style={{ width: "50%", border: "1px solid white", padding: 12,
                    textAlign: "center", margin: "0 auto" }}>
        <h1>React函数式组件</h1>
      </div>
    );
  }
  // 就是 function 方法这种组件
  return (
    <div>
      {getFun()}
      <code style={{ whiteSpace: "pre-wrap", fontFamily: "monospace", marginTop: 16 }}>
        {getFun.toString()}
      </code>
    </div>
  );
}

export default function StudyExample1() {
  return (
    <div>
      <div>
        {/* dom 组件就是 html 标签 */}
        {getDomCpn()}
        {/* 函数式组件就是普通函数 */}
        {getFunctionCpn()}
      </div>
    </div>
  );
}
```

---

## 六、小结

1. **DOM 组件**就是 React 内置支持的 HTML / SVG 标签，直接写标签即可渲染为真实 DOM，没有实例、状态和生命周期。
2. **函数式组件**就是返回 JSX 的普通函数，示例通过 `getFun.toString()` 直观展示了这一点。
3. 示例用 `jsxToCode` 自动生成并展示源码，是一种辅助学习 / 演示的技巧，让读者能同时看到"渲染结果"和"对应代码"。
