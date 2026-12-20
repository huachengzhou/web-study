/**
 * 下划线转驼峰
 * @param str
 * @returns {*}
 */
function toCamelCase(str) {
    return str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
}

export {toCamelCase};
