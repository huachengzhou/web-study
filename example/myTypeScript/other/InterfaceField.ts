interface InterfaceField {
    name: string;
    id: string;
}


function print(a: InterfaceField) {
    console.log(a.name);
}

type InterfaceField2 = Pick<InterfaceField, 'name'>;

function print2(a: InterfaceField2) {
    console.log(a.name);
}


print({name: "张三", id: "sdhsdhsyd"});
print2({name: "王麻子"});
