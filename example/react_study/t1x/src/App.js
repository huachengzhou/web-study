import logo from './logo.svg';
import './App.css';
import MyRandomImage from "./pages/MyRandomImage";
import {ProductCpn} from "./pages/ProductCpn";
import StudyExample1 from "./pages/cpn/StudyExample1";
import StudyExample2 from "./pages/cpn/useState/StudyExample2";
import StudyExample2A from "./pages/cpn/useState/StudyExample2A";
import StudyExample2AB from "./pages/cpn/useState/StudyExample2AB";
import EffectA from "./pages/cpn/useEffect/EffectA";
import EffectB from "./pages/cpn/useEffect/EffectB";


function App() {
    // 注意：这里你需要替换成你的 base64 原图，logo 是 svg，也可以传给它测试
    const originImg = logo;

    return (
        <div className="App">
            <header className="App-header">
                <img src={logo} className="App-logo" alt="logo"/>

                {/*<MyRandomImage></MyRandomImage>*/}
                {/*<ProductCpn/>*/}
                {/*<StudyExample1/>*/}

                {/*{<StudyExample2/>}*/}
                {/*{<StudyExample2A/>}*/}
                {/*{<StudyExample2AB/>}*/}


                <EffectA/>
                <EffectB/>



                <p>react study</p>
                <a
                    className="App-link"
                    href="https://reactjs.org"
                    target="_blank"
                    rel="noopener noreferrer">
                    Learn React
                </a>
            </header>
        </div>
    );
}

export default App;
