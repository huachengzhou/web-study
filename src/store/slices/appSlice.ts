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

const initialState: AppState = {
  siderCollapsed: false,
  themeMode: 'light',
  siderTheme: 'dark',
  primaryColor: '#1677ff',
  showTabs: true,
  settingsOpen: false,
  tabs: [{ key: '/dashboard', title: '仪表盘', closable: false }],
  activeTab: '/dashboard',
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
      if (!state.tabs.some((tab) => tab.key === action.payload.key)) {
        state.tabs.push(action.payload)
      }
      state.activeTab = action.payload.key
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
      state.tabs = state.tabs.filter(
        (tab) => tab.key === action.payload || !tab.closable,
      )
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
    },
    setActiveTab(state, action: PayloadAction<string>) {
      state.activeTab = action.payload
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
