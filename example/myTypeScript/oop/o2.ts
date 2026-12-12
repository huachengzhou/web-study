class Dog {
    private _name: string;


    constructor(name: string) {
        this._name = name;
    }

    get name(): string {
        return this._name;
    }

    set name(value: string) {
        this._name = value;
    }

    public cry(): void {
        console.log(`Dog bark ${this._name}!`);
    }
}

let dog1 = new Dog('小黑');
dog1.cry();