import {Fragment} from "react";


export const ProductCpn = (props) => {
    const products = [
        {title: 'Cabbage', id: 1},
        {title: 'Garlic', id: 2},
        {title: 'Apple', id: 3},
    ];
    return (
        <Fragment>
            <ul>
                {
                    products.map(product => (
                        <li style={{listStyle: "none"}} key={product.id}>{product.title}</li>
                    ))
                }
            </ul>
        </Fragment>
    )
}