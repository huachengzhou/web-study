import {useEffect, useState} from "react";


export default function () {

    //故意设置成setTimeFun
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
    }, []);// 空依赖：仅挂载时启动，卸载时清理
    return (
        <div>已运行: {time} 秒</div>
    )
}
