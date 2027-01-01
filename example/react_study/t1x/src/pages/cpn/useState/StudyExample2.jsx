import {useState, useEffect} from 'react';


export default function StudyExample2() {


    //useState 是一个 React Hook，它允许你向组件添加一个 状态变量, setCount2 只是一个方法而已
    const [count, setCount2] = useState(0)

   /*
   useState 返回一个由两个值组成的数组：

当前的 state。在首次渲染时，它将与你传递的 initialState 相匹配。
set 函数，它可以让你将 state 更新为不同的值并触发重新渲染
   * */

    function handleClick() {
        setCount2(count + 1)
    }

    return (
        <div>

            <label>{count}</label>

            <button onClick={handleClick}>Click Me!

            </button>
        </div>
    );
}