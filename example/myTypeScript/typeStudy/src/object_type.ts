let objType: { birthday: Date, num: number, str: string };

let bj1:object = { birthday: new Date(), num: 1 };

// @ts-ignore
console.log(bj1.birthday.toString());