import {useState} from "react";



/*
const [str, setStr] = useState("请输入内容");
    function handleChange(event) {
        console.log(event.target.value)
        setStr(event.target.value)
    }
*
* */



export default function () {
    const [str, setStr] = useState("请输入内容");
    function handleChange(event) {
        console.log(event.target.value)
        setStr(event.target.value)
    }
    return (
        <div>
            <ul>
                <li> Hooks 只能在函数组件或自定义 Hook内部调用；</li>

                <li> 必须在顶层调用，不能放在 if / 循环 / 嵌套函数里（保证每次渲染调用顺序一致）；</li>

                <li> 模块顶层写 useState、useEffect 一律非法；</li>

                <li> 需要跨组件共享逻辑 → 自定义 Hook；需要跨组件共享数据 → Context / 状态库；需要模块级常量 → 用普通
                    const，不要用 Hook。
                </li>
            </ul>
            <form>
                <input onChange={handleChange}/>
                <label>{str}</label>
            </form>
        </div>
    )
}