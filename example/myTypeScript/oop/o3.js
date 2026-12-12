var House = /** @class */ (function () {
    function House(length, width) {
        this._area = 0;
        this._length = 0;
        this._height = 0;
        this._width = 0;
        this._length = length;
        this._width = width;
    }
    Object.defineProperty(House.prototype, "area", {
        get: function () {
            this._area = parseFloat((this.height * this.length).toFixed(2));
            console.log((this.height * this.length));
            return this._area;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(House.prototype, "length", {
        get: function () {
            return this._length;
        },
        set: function (value) {
            this._length = value;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(House.prototype, "height", {
        get: function () {
            return this._height;
        },
        set: function (value) {
            this._height = value;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(House.prototype, "width", {
        get: function () {
            return this._width;
        },
        set: function (value) {
            this._width = value;
        },
        enumerable: false,
        configurable: true
    });
    House.PI = 3.14;
    return House;
}());
var house1 = new House(23.2336, 734.362);
console.log(house1.area);
console.log(house1.length);
console.log(house1.width);
console.log(House.PI);
