//属性可选

// {} 用来指定对象中可以包含哪些属性
// 语法：
//   {属性名:属性值,属性名:属性值}
// 在属性名后边加上?，表示属性是可选的

type Movie = {
    id?: number;
    name: string;
}

interface Movies{
    id?: number;
    name: string;
}

//这里可以看出 type 和  interface 实际是差不多的

//实际没有id属性
let m1 :Movie ={
    name:"火影忍者"
}


let m2 :Movies ={
    name:"天下无贼"
}
console.log(m1) ;
console.log(m2) ;


// [propName: string]: any 表示任意类型的属性
// 所以下面定义了一个必须包含name属性，其他属性随意的类型

//可以看出 propName 后面跟的string实际是属性名称 是string 然后 对除已经定义字段外统一的字段类型规定

//强制规定除name以外必须是number
// type AnyField = {
//     name:string,
//     [propName:string]:number,
// }

type AnyField = {
    name:string,
    [propName:string]:any,
}

let obj1 :AnyField = {
    name:'张三',
    id:3223
}

console.log(obj1) ;