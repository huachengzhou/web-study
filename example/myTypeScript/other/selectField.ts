


//选取字段

type AnimalType ={
    name: string,
    height:number,
    weight:number,
    toString:string
}


type CustomType  = Pick<AnimalType,"name" | "height"> ;

let name1 :CustomType = {
    name:'',
    height:223
} ;

console.log(name1);
