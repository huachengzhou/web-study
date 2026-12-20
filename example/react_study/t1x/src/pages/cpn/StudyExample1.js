import React from "react";
import {jsxToCode} from "../../utils/commonUtis";


/**
 * dom组件
 * @returns {Element}
 */
function getDomCpn() {

    /**
     * 只写一份真实渲染代码  / dom组件就是 html标签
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
                <img src="https://picsum.photos/400/400" alt={"随机图片"}/>
            </div>
        );
    }

    function simpleDomCpn() {
        //说白了   <div> </div> 就是dom组件
        return "<div>" + "</div>";
    }

    return (
        <div style={{width: "50%", border: "1px solid white", padding: 12, textAlign: "center", margin: "0 auto"}}>
            {/* 真实渲染 */}

            {getDivExample()}
            {/* 自动生成的源码 */}
            <pre
                style={{
                    background: "#1e1e1e",
                    color: "#d4d4d4",
                    padding: 16,
                    borderRadius: 6,
                    overflow: "auto",
                }}>
                <code style={{whiteSpace: "pre-wrap", fontFamily: "monospace"}}>
                    {jsxToCode(getDivExample())}
                </code>

                <code style={{whiteSpace: "pre-wrap", fontFamily: "monospace", marginTop: 16}}>
                    {jsxToCode(simpleDomCpn())}
                </code>
            </pre>
        </div>
    );
}

/**
 * React函数式组件
 * @returns {Element}
 */
function getFunctionCpn() {
    /**
     * React函数式组件
     * @returns {Element}
     */
    function getFun() {
        return (
            <div style={{width: "50%", border: "1px solid white", padding: 12, textAlign: "center", margin: "0 auto"}}>
                <h1>React函数式组件</h1>
            </div>
        );
    }

    //就是 function 方法这种组件
    return <div>
        {getFun()}

        <code style={{whiteSpace: "pre-wrap", fontFamily: "monospace", marginTop: 16}}>
            {getFun.toString()}
        </code>
    </div>
}

export default function StudyExample1() {
    return (
        <div>
            <div>
                {/*dom组件就是 html标签*/}
                {getDomCpn()}

                {/*函数式组件就是 普通函数 */}
                {getFunctionCpn()}
            </div>
        </div>
    );
}