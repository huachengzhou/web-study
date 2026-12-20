import React from "react";

/**
 * 下划线转驼峰
 * @param str
 * @returns {*}
 */
function toCamelCase(str) {
    return str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
}


/* ---------- 1. JSX 元素树 → 代码字符串 ---------- */
function jsxToCode(node, indent = 0) {
    const pad = "  ".repeat(indent);

    // 空值 / 布尔
    if (node === null || node === undefined || typeof node === "boolean") return "";

    // 文本节点
    if (typeof node === "string" || typeof node === "number") {
        const s = String(node);
        // 含尖括号 / 花括号 / 换行 → 用 {"..."} 包裹，避免被误认为标签
        if (/[<>{}\n]/.test(s)) return `{${JSON.stringify(s)}}`;
        return s;
    }

    // 数组（多子节点）
    if (Array.isArray(node)) {
        return node.map((n) => jsxToCode(n, indent)).filter(Boolean).join("\n");
    }

    // Fragment
    if (node.type === React.Fragment) {
        const children = node.props.children;
        const inner = jsxToCode(children, indent + 1);
        return `${pad}<>\n${inner}\n${pad}</>`;
    }

    // 原生 DOM 标签
    if (typeof node.type === "string") {
        const { children, ...rest } = node.props;
        const attrs = Object.entries(rest)
            .filter(([, v]) => v !== undefined && v !== null && v !== false)
            .map(([k, v]) => {
                if (typeof v === "string") return ` ${k}="${v}"`;
                if (typeof v === "boolean") return v ? ` ${k}` : "";
                if (typeof v === "function") return ` ${k}={/*fn*/}`;
                return ` ${k}={${JSON.stringify(v)}}`;
            })
            .join("");

        const voidTags = ["img", "br", "hr", "input", "meta", "link"];
        if (voidTags.includes(node.type)) return `${pad}<${node.type}${attrs} />`;

        // 无子元素
        if (children === undefined || children === null || children === false) {
            return `${pad}<${node.type}${attrs}></${node.type}>`;
        }

        // 单个纯文本子元素 → 内联
        if (typeof children === "string" && !/[<>{}\n]/.test(children)) {
            return `${pad}<${node.type}${attrs}>${children}</${node.type}>`;
        }

        // 多子元素 → 换行缩进
        const list = Array.isArray(children) ? children : [children];
        const inner = list
            .map((c) => jsxToCode(c, indent + 1))
            .filter(Boolean)
            .join("\n");
        return `${pad}<${node.type}${attrs}>\n${inner}\n${pad}</${node.type}>`;
    }

    // 自定义组件（简化处理）
    const name = node.type.displayName || node.type.name || "Component";
    return `${pad}<${name} />`;
}

export {toCamelCase,jsxToCode};
