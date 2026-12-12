//删除字段

type Movie = {
    name: string,
    number: number,
    image: string,
    director: string,
}

type M1 = Omit<Movie, "image">;


let m1: M1 = {
    name: "天下无贼",
    number: 5,
    director: ""
}

console.log(m1);

