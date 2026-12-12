

type Field1 = {
    id:string | number,
    name: string
}

type Field2 = {
    desc:string
}

type Field3 = Field1 & Field2;

//第一个字段
let o1 :Field1 = {id:2,name:'张三'}
console.log(o1);

//第二个字段
let o2:Field2 = {
    desc:"很好啦  第二个字段",
}

console.log(o2);

//第三个字段
let o3 :Field3 = {
    id:3,
    name:'李逵',
    desc:'李逵杀虎'
}

console.log(o3);