
let  a1 :never ;

a1 = "1";

function error(message: string): never {
    throw new Error(message);
}