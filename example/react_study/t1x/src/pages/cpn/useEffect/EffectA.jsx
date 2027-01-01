import {useEffect, useState} from "react";

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 基础用法：模拟 componentDidMount（仅挂载时执行）
 * @returns {React.JSX.Element}
 * @constructor
 */
export default function EffectA() {
    const [userName, setUserName] = useState(null);
    // 仅在组件挂载时执行一次（依赖数组为空）
    useEffect(() => {
        sleep(3000).then(r => {
            const time = new Date().getTime();
            let username = "";
            for (const d of String(time)) {
                // 按需要选一种：
                // username += String.fromCharCode(Number(d));        // 控制字符 0~9
                // username += String.fromCharCode(65 + Number(d));   // A~J
                username += String.fromCharCode(97 + Number(d));      // a~j
            }
            alert("获取到用户名:"+username);
            setUserName(username);
        });
    }, [])// 空依赖数组：仅在组件挂载时执行

    if (!userName) return <div>加载中...</div>

    return (
        <div>
            {userName}
        </div>
    )
}