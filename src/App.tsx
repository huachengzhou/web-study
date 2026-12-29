import { Button, Result } from 'antd'
import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import BasicLayout from '@/layouts/BasicLayout'
import { pages } from '@/router/routes'

function NotFound() {
  const navigate = useNavigate()
  return (
      <Result
          status="404"
          title="404"
          subTitle="这个页面不存在，也许它已经部署到了别的分支。"
          extra={
            <Button type="primary" onClick={() => navigate('/dashboard')}>
              返回仪表盘
            </Button>
          }
      />
  )
}

export default function App() {
  return (
      <HashRouter>
        <Routes>
          <Route path="/" element={<BasicLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<pages.dashboard />} />
            <Route path="blog" element={<pages.blog />} />
            <Route path="blog/:slug" element={<pages.blogDetail />} />
            <Route path="markdown" element={<pages.markdown />} />
            <Route path="table" element={<pages.table />} />
            <Route path="form" element={<pages.form />} />
            <Route path="json/format" element={<pages.jsonFormat />} />
            <Route path="json/compress" element={<pages.jsonCompress />} />
            <Route path="json/escape" element={<pages.jsonEscape />} />
            <Route path="json/url" element={<pages.jsonUrl />} />
            <Route path="json/entity" element={<pages.jsonEntity />} />
            <Route path="tools/:toolId" element={<pages.tools />} />
            <Route path="finance/:toolId" element={<pages.financeMath />} />
            <Route path="about" element={<pages.about />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
  )
}
