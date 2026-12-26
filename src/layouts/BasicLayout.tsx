import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  App as AntdApp,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  ColorPicker,
  ConfigProvider,
  Drawer,
  Dropdown,
  Input,
  Layout,
  List,
  Menu,
  Modal,
  Segmented,
  Space,
  Spin,
  Switch,
  Tag,
  Tooltip,
  theme,
  type ThemeConfig,
} from 'antd'
import {
  BellOutlined,
  BookOutlined,
  GithubOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  MoonOutlined,
  SearchOutlined,
  SettingOutlined,
  SunOutlined,
} from '@ant-design/icons'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  addTab,
  removeOtherTabs,
  removeTab,
  removeTabsByPrefix,
  setPrimaryColor,
  setSettingsOpen,
  setShowTabs,
  setSiderTheme,
  setThemeMode,
  toggleSider,
  toggleThemeMode,
} from '@/store/slices/appSlice'
import { getGroupKeysByPath, getRouteTitle, menuItems, routeMeta } from '@/router/routes'
import { generateActivities, randomPick } from '@/utils/random'
import './index.css'

const { Header, Sider, Content } = Layout

export default function BasicLayout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [mobileSiderOpen, setMobileSiderOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(
    () => window.innerWidth <= 991,
  )
  const [openMenuKeys, setOpenMenuKeys] = useState<string[]>(
    getGroupKeysByPath(location.pathname),
  )

  const {
    siderCollapsed,
    themeMode,
    siderTheme,
    primaryColor,
    showTabs,
    settingsOpen,
    tabs,
  } = useAppSelector((state) => state.app)

  const notifications = useMemo(() => generateActivities(4), [])

  const prevPathRef = useRef(location.pathname)

  // 路由变化时同步多标签页与文档标题；从文章详情返回列表时关闭 md 详情标签
  useEffect(() => {
    const path = location.pathname
    const prevPath = prevPathRef.current
    if (path === '/blog' && prevPath.startsWith('/blog/')) {
      dispatch(removeTabsByPrefix('/blog/'))
    }
    prevPathRef.current = path
    dispatch(
      addTab({
        key: path,
        title: getRouteTitle(path),
        closable: path !== '/dashboard',
      }),
    )
    document.title = `${getRouteTitle(path)} · React Static`
  }, [location.pathname, dispatch])

  useEffect(() => {
    document.documentElement.dataset.appTheme = themeMode
  }, [themeMode])

  // 监听视口宽度，切换移动端抽屉菜单模式
  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= 991
      setIsMobile(mobile)
      if (!mobile) setMobileSiderOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const requiredKeys = getGroupKeysByPath(location.pathname)
    if (requiredKeys.length) {
      // 嵌套 submenu 需要父级先挂载，用 rAF 延后一帧再展开子级
      const frame = requestAnimationFrame(() => {
        setOpenMenuKeys((keys) => [...new Set([...keys, ...requiredKeys])])
      })
      return () => cancelAnimationFrame(frame)
    }
    return undefined
  }, [location.pathname])

  const selectedMenuKey = location.pathname.startsWith('/blog/')
    ? '/blog'
    : location.pathname

  const breadcrumbItems = useMemo(() => {
    const items: { title: string }[] = [{ title: '首页' }]
    const parts = location.pathname.split('/').filter(Boolean)
    if (parts[0] === 'blog' && parts[1]) {
      items.push({ title: '博客列表' }, { title: '文章详情' })
    } else {
      const title = getRouteTitle(location.pathname)
      if (title !== '页面' && title !== '首页') items.push({ title })
    }
    return items
  }, [location.pathname])

  const themeConfig: ThemeConfig = {
    token: { colorPrimary: primaryColor, borderRadius: 6 },
    algorithm: themeMode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
  }

  const searchResults = routeMeta.filter(
    (route) =>
      !route.hideInMenu &&
      (route.title.includes(searchText) || route.path.includes(searchText)),
  )

  const siderMenu = (
    <Menu
      mode="inline"
      theme={siderTheme}
      items={menuItems}
      selectedKeys={[selectedMenuKey]}
      openKeys={openMenuKeys}
      onOpenChange={setOpenMenuKeys}
      onClick={({ key }) => {
        navigate(key)
        setMobileSiderOpen(false)
      }}
    />
  )

  return (
    <ConfigProvider theme={themeConfig}>
      <AntdApp>
        <Layout className="app-layout">
          <Sider
            className={`app-sider ${isMobile ? 'app-sider-mobile-hidden' : ''}`}
            theme={siderTheme}
            width={220}
            collapsedWidth={80}
            collapsed={siderCollapsed && !isMobile}
            breakpoint="lg"
            onBreakpoint={(broken) => {
              if (broken) dispatch(setSettingsOpen(false))
            }}
          >
            {siderMenu}
            {!siderCollapsed && (
              <div className="sider-footer">v1.0.0 · static template</div>
            )}
          </Sider>

          <Layout className={`app-main ${siderCollapsed ? 'is-collapsed' : ''}`}>
            <Header className="app-header">
              <Space size="middle">
                <Button
                  type="text"
                  className="mobile-menu-trigger"
                  icon={isMobile ? <MenuOutlined /> : siderCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                  onClick={() =>
                    isMobile
                      ? setMobileSiderOpen(true)
                      : dispatch(toggleSider())
                  }
                />
                <Breadcrumb items={breadcrumbItems} />
              </Space>

              <Space size="small">
                <Tooltip title="搜索页面">
                  <Button
                    type="text"
                    icon={<SearchOutlined />}
                    onClick={() => setSearchOpen(true)}
                  />
                </Tooltip>
                <Tooltip title={themeMode === 'light' ? '切换暗色' : '切换亮色'}>
                  <Button
                    type="text"
                    icon={themeMode === 'light' ? <MoonOutlined /> : <SunOutlined />}
                    onClick={() => dispatch(toggleThemeMode())}
                  />
                </Tooltip>
                <Dropdown
                  trigger={['click']}
                  menu={{
                    items: [
                      {
                        key: 'header',
                        label: (
                          <div style={{ width: 260, padding: 8 }}>
                            <div style={{ fontWeight: 600, marginBottom: 8 }}>
                              通知
                            </div>
                            {notifications.map((item) => (
                              <div key={item.id} className="notice-item">
                                <span
                                  className="notice-dot"
                                  style={{ background: item.color }}
                                />
                                <span>
                                  <b>{item.user}</b> {item.action}
                                </span>
                                <span className="notice-time">
                                  {item.minutesAgo} 分钟前
                                </span>
                              </div>
                            ))}
                          </div>
                        ),
                      },
                    ],
                  }}
                >
                  <Badge count={notifications.length} size="small">
                    <Button type="text" icon={<BellOutlined />} />
                  </Badge>
                </Dropdown>
                <Dropdown
                  menu={{
                    items: [
                      { key: 'profile', label: '个人中心' },
                      { key: 'logout', label: '退出登录' },
                    ],
                  }}
                >
                  <span className="avatar-wrap">
                    <Avatar style={{ background: randomPick(['#1677ff', '#722ed1', '#13c2c2']) }}>
                      A
                    </Avatar>
                    <span className="avatar-name">Admin</span>
                  </span>
                </Dropdown>
                <Tooltip title="项目设置">
                  <Button
                    type="text"
                    icon={<SettingOutlined />}
                    onClick={() => dispatch(setSettingsOpen(true))}
                  />
                </Tooltip>
              </Space>
            </Header>

            {showTabs && (
              <div className="tab-bar">
                <div className="tab-list">
                  {tabs.map((tab) => (
                    <Tag
                      key={tab.key}
                      className={`tab-item ${tab.key === location.pathname ? 'active' : ''}`}
                      closable={tab.closable}
                      onClose={(event) => {
                        event.preventDefault()
                        dispatch(removeTab(tab.key))
                        if (tab.key === location.pathname) {
                          const backToList =
                            tab.key.startsWith('/blog/') &&
                            tabs.some((item) => item.key === '/blog')
                          navigate(backToList ? '/blog' : '/dashboard')
                        }
                      }}
                      onClick={() => navigate(tab.key)}
                    >
                      {tab.title}
                    </Tag>
                  ))}
                </div>
                <Dropdown
                  trigger={['click']}
                  menu={{
                    items: [
                      {
                        key: 'closeOthers',
                        label: '关闭其他标签',
                        onClick: () => {
                          dispatch(removeOtherTabs(location.pathname))
                        },
                      },
                    ],
                  }}
                >
                  <Button type="text" size="small">
                    标签操作
                  </Button>
                </Dropdown>
              </div>
            )}

            <Content className="app-content">
              <div className="page-card">
                <Suspense
                  fallback={
                    <div className="route-loading">
                      <Spin size="large" />
                    </div>
                  }
                >
                  <Outlet />
                </Suspense>
              </div>
            </Content>
          </Layout>
        </Layout>

        <Drawer
          className="mobile-sider-drawer"
          title="导航菜单"
          placement="left"
          open={mobileSiderOpen}
          onClose={() => setMobileSiderOpen(false)}
          width={260}
          styles={{ body: { padding: 0 } }}
        >
          {siderMenu}
          <div className="sider-footer">v1.0.0 · static template</div>
        </Drawer>

        <Drawer
          title="项目设置"
          open={settingsOpen}
          onClose={() => dispatch(setSettingsOpen(false))}
          width={300}
        >
          <div className="setting-block">
            <div className="setting-label">主题模式</div>
            <Switch
              checked={themeMode === 'dark'}
              checkedChildren={<MoonOutlined />}
              unCheckedChildren={<SunOutlined />}
              onChange={(checked) => dispatch(setThemeMode(checked ? 'dark' : 'light'))}
            />
          </div>
          <div className="setting-block">
            <div className="setting-label">侧边栏风格</div>
            <Segmented
              options={[
                { label: '亮色', value: 'light' },
                { label: '暗色', value: 'dark' },
              ]}
              value={siderTheme}
              onChange={(value) => dispatch(setSiderTheme(value as 'light' | 'dark'))}
            />
          </div>
          <div className="setting-block">
            <div className="setting-label">主题色</div>
            <ColorPicker
              value={primaryColor}
              onChange={(color) => dispatch(setPrimaryColor(color.toHexString()))}
            />
          </div>
          <div className="setting-block">
            <div className="setting-label">显示标签页</div>
            <Switch
              checked={showTabs}
              onChange={(checked) => dispatch(setShowTabs(checked))}
            />
          </div>
        </Drawer>

        <Modal
          title="页面导航"
          open={searchOpen}
          footer={null}
          onCancel={() => {
            setSearchOpen(false)
            setSearchText('')
          }}
        >
          <Input
            autoFocus
            placeholder="输入页面名称或路径"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
          <List
            style={{ marginTop: 16 }}
            dataSource={searchResults}
            locale={{ emptyText: '没有匹配的页面' }}
            renderItem={(item) => (
              <List.Item
                className="search-result"
                onClick={() => {
                  navigate(item.path)
                  setSearchOpen(false)
                  setSearchText('')
                }}
              >
                <Space>
                  <BookOutlined />
                  {item.title}
                  <span className="search-path">{item.path}</span>
                </Space>
              </List.Item>
            )}
          />
          <div className="search-footer">
            <GithubOutlined /> 静态模板 · 无需后端
          </div>
        </Modal>
      </AntdApp>
    </ConfigProvider>
  )
}
