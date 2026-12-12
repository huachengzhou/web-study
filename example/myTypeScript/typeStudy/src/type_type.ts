type MyType = {
    name: string;
    age: number;
    birthdate: string;
}


function printObject(obj: { birthdate: Date; name: string; age: number }): void {
    console.log(` ${obj.name} - ${obj.age} - ${obj.birthdate.toLocaleDateString()}`);
}

printObject({name:'张三', age:12, birthdate:new Date()});