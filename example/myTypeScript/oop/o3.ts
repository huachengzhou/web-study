class House {

    public static PI: number = 3.14;

    private _area: number = 0;
    private _length: number = 0;
    private _height: number = 0;
    private _width: number = 0;

    constructor(length: number, width: number) {
        this._length = length;
        this._width = width;
    }

    get area(): number {
        //这里必须是 _width 和 _length  不能是 width 和 length
        this._area = parseFloat((this._width * this._length).toFixed(2));
        return this._area;
    }

    get length(): number {
        return this._length;
    }

    set length(value: number) {
        this._length = value;
    }

    get height(): number {
        return this._height;
    }

    set height(value: number) {
        this._height = value;
    }

    get width(): number {
        return this._width;
    }

    set width(value: number) {
        this._width = value;
    }
}

let house1 = new House(23.2336, 734.362);

console.log(house1.area);
console.log(house1.length);
console.log(house1.width);
console.log(House.PI);