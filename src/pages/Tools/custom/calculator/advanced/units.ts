/** Windows 10 转换器单位表（货币为内置参考汇率，非实时行情） */

export interface UnitDef {
    name: string
    symbol: string
    /** 从根本上换算：默认线性因子；温度等特殊单位用自定义函数 */
    factor?: number
    toBase?: (value: number) => number
    fromBase?: (value: number) => number
}

export interface ConverterCategory {
    name: string
    units: UnitDef[]
    note?: string
}

const linear = (factor: number, name: string, symbol = ''): UnitDef => ({
    name, symbol, factor,
    toBase: (v) => v * factor,
    fromBase: (v) => v / factor,
})

const K = 273.15
const temp = (name: string, symbol: string, toBase: (v: number) => number, fromBase: (v: number) => number): UnitDef => ({
    name, symbol, toBase, fromBase,
})

export const CONVERTER_CATEGORIES: ConverterCategory[] = [
    {
        name: '货币',
        note: '内置参考汇率（对人民币，非实时行情），仅作估算使用',
        units: [
            linear(1, '人民币', 'CNY'),
            linear(7.24, '美元', 'USD'),
            linear(7.85, '欧元', 'EUR'),
            linear(0.0472, '日元', 'JPY'),
            linear(9.18, '英镑', 'GBP'),
            linear(0.928, '港元', 'HKD'),
            linear(0.0052, '韩元', 'KRW'),
            linear(4.78, '澳元', 'AUD'),
            linear(5.26, '加元', 'CAD'),
            linear(8.2, '瑞士法郎', 'CHF'),
            linear(5.42, '新加坡元', 'SGD'),
            linear(0.224, '新台币', 'TWD'),
            linear(0.086, '印度卢比', 'INR'),
            linear(0.079, '俄罗斯卢布', 'RUB'),
        ],
    },
    {
        name: '体积',
        units: [
            linear(1e-9, '立方毫米', 'mm³'),
            linear(1e-6, '立方厘米', 'cm³'),
            linear(1, '升', 'L'),
            linear(1e-3, '毫升', 'mL'),
            linear(1e3, '立方米', 'm³'),
            linear(0.00492892, '茶匙（美制）', 'tsp'),
            linear(0.0147868, '汤匙（美制）', 'tbsp'),
            linear(0.236588, '杯（美制）', 'cup'),
            linear(0.473176, '品脱（美制）', 'pt'),
            linear(0.946353, '夸脱（美制）', 'qt'),
            linear(3.78541, '加仑（美制）', 'gal'),
            linear(4.54609, '加仑（英制）', 'gal UK'),
            linear(0.0283168, '立方英尺', 'ft³'),
        ],
    },
    {
        name: '长度',
        units: [
            linear(1e-9, '纳米', 'nm'),
            linear(1e-6, '微米', 'µm'),
            linear(1e-3, '毫米', 'mm'),
            linear(1e-2, '厘米', 'cm'),
            linear(1, '米', 'm'),
            linear(1e3, '千米', 'km'),
            linear(0.0254, '英寸', 'in'),
            linear(0.3048, '英尺', 'ft'),
            linear(0.9144, '码', 'yd'),
            linear(1609.344, '英里', 'mi'),
            linear(1852, '海里', 'nmi'),
            linear(1.495978707e11, '天文单位', 'AU'),
        ],
    },
    {
        name: '重量',
        units: [
            linear(1e-6, '毫克', 'mg'),
            linear(1e-3, '克', 'g'),
            linear(1e-2, '十克', 'dag'),
            linear(0.1, '百克', 'hg'),
            linear(1, '千克', 'kg'),
            linear(1e3, '公吨', 't'),
            linear(0.0283495, '盎司', 'oz'),
            linear(0.453592, '磅', 'lb'),
            linear(6.35029, '英石', 'st'),
            linear(907.185, '短吨', 'ton US'),
            linear(1016.047, '长吨', 'ton UK'),
            linear(0.2, '克拉', 'ct'),
        ],
    },
    {
        name: '温度',
        units: [
            temp('摄氏度', '°C', (v) => v + K, (v) => v - K),
            temp('华氏度', '°F', (v) => ((v - 32) * 5) / 9 + K, (v) => ((v - K) * 9) / 5 + 32),
            temp('开尔文', 'K', (v) => v, (v) => v),
        ],
    },
    {
        name: '能量',
        units: [
            linear(1, '焦耳', 'J'),
            linear(1e3, '千焦', 'kJ'),
            linear(1e6, '兆焦', 'MJ'),
            linear(1.602176634e-19, '电子伏特', 'eV'),
            linear(4.184, '卡路里（热化学）', 'cal'),
            linear(4184, '大卡（千卡）', 'kcal'),
            linear(1.35582, '英尺磅', 'ft·lb'),
            linear(1055.056, '英制热量单位', 'BTU'),
            linear(3.6e6, '千瓦时', 'kWh'),
        ],
    },
    {
        name: '面积',
        units: [
            linear(1e-6, '平方毫米', 'mm²'),
            linear(1e-4, '平方厘米', 'cm²'),
            linear(1, '平方米', 'm²'),
            linear(1e6, '平方千米', 'km²'),
            linear(1e4, '公顷', 'ha'),
            linear(666.6667, '亩', 'mu'),
            linear(0.00064516, '平方英寸', 'in²'),
            linear(0.092903, '平方英尺', 'ft²'),
            linear(0.836127, '平方码', 'yd²'),
            linear(4046.856, '英亩', 'acre'),
            linear(2.589988e6, '平方英里', 'mi²'),
        ],
    },
    {
        name: '速度',
        units: [
            linear(1 / 100, '厘米/秒', 'cm/s'),
            linear(1, '米/秒', 'm/s'),
            linear(1000, '千米/秒', 'km/s'),
            linear(1 / 3.6, '千米/时', 'km/h'),
            linear(0.3048, '英尺/秒', 'ft/s'),
            linear(0.44704, '英里/时', 'mph'),
            linear(0.514444, '节', 'kn'),
            linear(340.29, '马赫（海平面）', 'Ma'),
        ],
    },
    {
        name: '时间',
        units: [
            linear(1e-6, '微秒', 'µs'),
            linear(1e-3, '毫秒', 'ms'),
            linear(1, '秒', 's'),
            linear(60, '分钟', 'min'),
            linear(3600, '小时', 'h'),
            linear(86400, '天', 'd'),
            linear(604800, '周', 'wk'),
            linear(31536000, '年（365 天）', 'yr'),
        ],
    },
    {
        name: '功率',
        units: [
            linear(1, '瓦特', 'W'),
            linear(1e3, '千瓦', 'kW'),
            linear(1e6, '兆瓦', 'MW'),
            linear(735.499, '公制马力', 'PS'),
            linear(745.7, '机械马力', 'hp'),
            linear(1.35582, '英尺磅/秒', 'ft·lb/s'),
            linear(1055.056, 'BTU/秒', 'BTU/s'),
        ],
    },
    {
        name: '数据',
        units: [
            linear(0.125, '位', 'bit'),
            linear(1, '字节', 'B'),
            linear(1e3, '千字节', 'KB'),
            linear(1e6, '兆字节', 'MB'),
            linear(1e9, '吉字节', 'GB'),
            linear(1e12, '太字节', 'TB'),
            linear(1024, 'KiB', 'KiB'),
            linear(1024 ** 2, 'MiB', 'MiB'),
            linear(1024 ** 3, 'GiB', 'GiB'),
            linear(1024 ** 4, 'TiB', 'TiB'),
        ],
    },
    {
        name: '压力',
        units: [
            linear(1, '帕斯卡', 'Pa'),
            linear(1e3, '千帕', 'kPa'),
            linear(1e6, '兆帕', 'MPa'),
            linear(101325, '标准大气压', 'atm'),
            linear(100000, '巴', 'bar'),
            linear(6894.757, '磅/平方英寸', 'psi'),
            linear(133.322, '毫米汞柱', 'mmHg'),
        ],
    },
    {
        name: '角度',
        units: [
            linear(1, '度', '°'),
            linear(180 / Math.PI, '弧度', 'rad'),
            linear(0.9, '梯度', 'grad'),
        ],
    },
]
