import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { TabItem } from '@/types'

export type ThemeMode = 'light' | 'dark'

interface AppState {
  siderCollapsed: boolean
  themeMode: ThemeMode
  siderTheme: 'light' | 'dark'
  primaryColor: string
  showTabs: boolean
  settingsOpen: boolean
  tabs: TabItem[]
  activeTab: string
}

/** 点击页面形成的可关闭标签最多保留最近 4 个，其余自动关闭 */
const MAX_RECENT_TABS = 4

let tabVisitSeq = 0

const initialState: AppState = {
  siderCollapsed: false,
  themeMode: 'light',
  siderTheme: 'dark',
  primaryColor: '#1677ff',
  showTabs: true,
  settingsOpen: false,
  tabs: [{ key: '/dashboard', title: '仪表盘', closable: false, lastUsed: 0 }],
  activeTab: '/dashboard',
}

/** 按最近使用序号保留可关闭标签，固定标签（如仪表盘）始终保留，原有顺序不变 */
function trimRecentTabs(tabs: TabItem[]): TabItem[] {
  const closable = tabs.filter((tab) => tab.closable)
  if (closable.length <= MAX_RECENT_TABS) return tabs
  const keep = new Set(
    closable
      .slice()
      .sort((a, b) => (b.lastUsed ?? 0) - (a.lastUsed ?? 0))
      .slice(0, MAX_RECENT_TABS)
      .map((tab) => tab.key),
  )
  return tabs.filter((tab) => !tab.closable || keep.has(tab.key))
}

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    toggleSider(state) {
      state.siderCollapsed = !state.siderCollapsed
    },
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload
    },
    toggleThemeMode(state) {
      state.themeMode = state.themeMode === 'light' ? 'dark' : 'light'
    },
    setSiderTheme(state, action: PayloadAction<'light' | 'dark'>) {
      state.siderTheme = action.payload
    },
    setPrimaryColor(state, action: PayloadAction<string>) {
      state.primaryColor = action.payload
    },
    setShowTabs(state, action: PayloadAction<boolean>) {
      state.showTabs = action.payload
    },
    setSettingsOpen(state, action: PayloadAction<boolean>) {
      state.settingsOpen = action.payload
    },
    addTab(state, action: PayloadAction<TabItem>) {
      const seq = ++tabVisitSeq
      const existing = state.tabs.find((tab) => tab.key === action.payload.key)
      if (existing) {
        existing.lastUsed = seq
        existing.title = action.payload.title
      } else {
        state.tabs.push({ ...action.payload, lastUsed: seq })
      }
      state.activeTab = action.payload.key
      state.tabs = trimRecentTabs(state.tabs)
    },
    removeTab(state, action: PayloadAction<string>) {
      const index = state.tabs.findIndex((tab) => tab.key === action.payload)
      if (index === -1 || !state.tabs[index].closable) return
      state.tabs.splice(index, 1)
      if (state.activeTab === action.payload) {
        const next = state.tabs[Math.min(index, state.tabs.length - 1)]
        state.activeTab = next?.key ?? '/dashboard'
      }
    },
    removeOtherTabs(state, action: PayloadAction<string>) {
      const seq = ++tabVisitSeq
      state.tabs = state.tabs
        .filter((tab) => tab.key === action.payload || !tab.closable)
        .map((tab) => (tab.key === action.payload ? { ...tab, lastUsed: seq } : tab))
      state.activeTab = action.payload
    },
    removeTabsByPrefix(state, action: PayloadAction<string>) {
      const before = state.tabs.length
      state.tabs = state.tabs.filter(
        (tab) => !tab.key.startsWith(action.payload) || !tab.closable,
      )
      if (state.tabs.length !== before && state.activeTab.startsWith(action.payload)) {
        const next = state.tabs[state.tabs.length - 1]
        state.activeTab = next?.key ?? '/dashboard'
      }
      const active = state.tabs.find((tab) => tab.key === state.activeTab)
      if (active) active.lastUsed = ++tabVisitSeq
    },
    setActiveTab(state, action: PayloadAction<string>) {
      state.activeTab = action.payload
      const active = state.tabs.find((tab) => tab.key === action.payload)
      if (active) active.lastUsed = ++tabVisitSeq
      state.tabs = trimRecentTabs(state.tabs)
    },
  },
})

export const {
  toggleSider,
  setThemeMode,
  toggleThemeMode,
  setSiderTheme,
  setPrimaryColor,
  setShowTabs,
  setSettingsOpen,
  addTab,
  removeTab,
  removeOtherTabs,
  removeTabsByPrefix,
  setActiveTab,
} = appSlice.actions

export default appSlice.reducer
