import {useState} from "react";

//useInput 以 use 开头 → React 视它为自定义 Hook（约定：必须以 use 开头，否则 lint 无法检查规则）
function useInput(initial = "请输入内容") {
    const [str, setStr] = useState(initial);

    function handleChange(event) {
        console.log(event.target.value)
        setStr(event.target.value)
    }

    return {str, handleChange};
}

export default function () {
    const {str, handleChange} = useInput();
    return (
        <div>
            <form>
                <input onChange={handleChange}/>
                <label style={
                           {color: "red"}
                       }>
                    {str}
                </label>
            </form>
        </div>
    )
}


// React 的 style 对象用驼峰命名，单位默认 px：
//
// jsx
// style={{
//     color: "red",
//         fontSize: 16,          // font-size → fontSize
//         backgroundColor: "#fff", // background-color → backgroundColor
//         marginTop: 8,          // 数字自动加 px，等价 "8px"
// }}