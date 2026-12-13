import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from '@/store'
import App from './App'
import './index.css'

// 1. 引入 antd 中文语言包
import zhCN from 'antd/locale/zh_CN'
// 2. 引入 dayjs 并设置全局中文
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
dayjs.locale('zh-cn')

import { ConfigProvider } from 'antd' // 如果已有引入请忽略

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Provider store={store}>
            {/* 3. 用 ConfigProvider 包裹 App，并传入 locale */}
            <ConfigProvider locale={zhCN}>
                <App />
            </ConfigProvider>
        </Provider>
    </StrictMode>,
)