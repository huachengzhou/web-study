type AnimalType = {
    name: string
}


class Animal  {
    private _name: string ;
    private _weight:number = 0;
    constructor(name: string) {
        this._name = name;
    }

    get name(): string {
        return this._name;
    }

    set name(value: string) {
        this._name = value;
    }

    get weight(): number {
        return this._weight;
    }

    set weight(value: number) {
        this._weight = value;
    }
}

let a1:Animal = new Animal("张三") ;

console.log(a1.name);