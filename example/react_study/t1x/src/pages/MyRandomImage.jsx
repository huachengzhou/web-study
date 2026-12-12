import {useState, useEffect} from "react";

async function randomVariant(w = 200, h = 200) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const data = ctx.createImageData(w, h);
    for (let i = 0; i < data.data.length; i += 4) {
        data.data[i] = Math.random() * 255;
        data.data[i + 1] = Math.random() * 255;
        data.data[i + 2] = Math.random() * 255;
        data.data[i + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);
    return canvas.toDataURL('image/png');
}

function MyImage() {
    const [variantSrc, setVariantSrc] = useState("");

    useEffect(() => {
        let cancelled = false;

        const gen = async () => {
            try {
                const url = await randomVariant(100, 100);
                if (!cancelled) setVariantSrc(url);
            } catch (err) {
                console.error("生成随机图失败：", err);
            }
        };
        gen();

        return () => {
            cancelled = true;
        };
    }, []);

    return <img src={variantSrc} alt="random"/>;
}

export default function MyRandomImage() {
    return <MyImage/>;
}
