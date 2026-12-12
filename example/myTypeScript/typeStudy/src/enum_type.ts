enum typeEnum {
    c1 = 2,
    c2 = 3,
}

let v_t1: typeEnum;
let v_t2: typeEnum;

v_t1 = typeEnum.c1;

console.log(v_t1);


//枚举前面加个 const 可以减少开销
const enum Directions {
    Up,
    Down,
    Left,
    Right
}

let directions:Directions[] = [Directions.Down, Directions.Left, Directions.Right];

console.log(directions);