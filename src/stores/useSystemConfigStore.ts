import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getPublicConfigs, updateConfig } from '@/api/xitongpeizhiguanli'

// Helper for boolean conversion
const parseBool = (val: string | boolean | undefined): boolean => {
    if (typeof val === 'boolean') return val
    if (val === 'true') return true
    return false
}



// Helper function to calculate color brightness and determine text color
const getContrastColor = (hexColor: string): string => {
    // Remove hash if present
    const hex = hexColor.replace('#', '')

    // Convert to RGB
    const r = parseInt(hex.substr(0, 2), 16)
    const g = parseInt(hex.substr(2, 2), 16)
    const b = parseInt(hex.substr(4, 2), 16)

    // Calculate relative brightness (YIQ formula)
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000

    // Return black for light backgrounds, white for dark backgrounds
    return yiq >= 128 ? '#303133' : 'rgba(255, 255, 255, 0.85)'
}

const getContrastColorHover = (hexColor: string): string => {
    const hex = hexColor.replace('#', '')
    const r = parseInt(hex.substr(0, 2), 16)
    const g = parseInt(hex.substr(2, 2), 16)
    const b = parseInt(hex.substr(4, 2), 16)
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000
    return yiq >= 128 ? '#000000' : '#ffffff'
}

export const useSystemConfigStore = defineStore('systemConfig', () => {
    // 1. Basic Mapping
    const primaryColor = ref('#409EFF')         // sys.theme.primaryColor
    const sidebarColor = ref('#3C4D5B')         // sys.theme.sidebarColor
    const siteName = ref('My Admin')            // sys.app.name
    const logo = ref('/logo.png')               // sys.app.logo

    // 2. Login Page Config
    const loginLayout = ref('center')           // sys.login.layout
    const loginWallpaper = ref('')              // sys.login.wallpaper
    const loginStyle = ref('default')           // sys.login.style

    // 3. Layout Config
    const navMode = ref('vertical')             // sys.layout.navMode

    // 4. Display Mode
    const weakMode = ref(false)                 // sys.display.weakMode
    const grayMode = ref(false)                 // sys.display.grayMode
    const darkMode = ref(false)                 // sys.theme.darkMode

    // Helper to convert configValue to string
    const toStr = (val: any): string => {
        if (val === null || val === undefined) return ''
        if (typeof val === 'string') return val
        // 如果是对象且有 url 属性，提取 url（用于处理上传的图片配置）
        if (typeof val === 'object' && val.url) return val.url
        if (typeof val === 'object') return JSON.stringify(val)
        return String(val)
    }

    // Actions
    async function fetchConfigs() {
        try {
            const res = await getPublicConfigs()

            if (res.data && (res.data.code === 0 || res.data.code === 200) && res.data.data) {
                const configMap = res.data.data

                if (configMap['sys.theme.primaryColor'] !== undefined) primaryColor.value = toStr(configMap['sys.theme.primaryColor'])
                if (configMap['sys.theme.sidebarColor'] !== undefined) sidebarColor.value = toStr(configMap['sys.theme.sidebarColor'])
                if (configMap['sys.app.name'] !== undefined) siteName.value = toStr(configMap['sys.app.name'])
                if (configMap['sys.app.logo'] !== undefined) logo.value = toStr(configMap['sys.app.logo'])

                if (configMap['sys.login.layout'] !== undefined) loginLayout.value = toStr(configMap['sys.login.layout'])
                if (configMap['sys.login.wallpaper'] !== undefined) loginWallpaper.value = toStr(configMap['sys.login.wallpaper'])
                if (configMap['sys.login.style'] !== undefined) loginStyle.value = toStr(configMap['sys.login.style'])

                if (configMap['sys.layout.navMode'] !== undefined) navMode.value = toStr(configMap['sys.layout.navMode'])

                if (configMap['sys.display.weakMode'] !== undefined) weakMode.value = parseBool(configMap['sys.display.weakMode'])
                if (configMap['sys.display.grayMode'] !== undefined) grayMode.value = parseBool(configMap['sys.display.grayMode'])
                if (configMap['sys.theme.darkMode'] !== undefined) darkMode.value = parseBool(configMap['sys.theme.darkMode'])

                applyConfigs()
            }
        } catch (error) {
            console.error('Failed to fetch configs:', error)
        }
    }

    async function saveConfig(key: string, value: string) {
        try {
            const res = await updateConfig({ configKey: key, configValue: value })
            if (res.data && (res.data.code === 0 || res.data.code === 200)) {
                // Update local state immediately for better UX
                if (key === 'sys.theme.primaryColor') primaryColor.value = value
                if (key === 'sys.theme.sidebarColor') sidebarColor.value = value
                if (key === 'sys.app.name') siteName.value = value
                if (key === 'sys.app.logo') logo.value = value

                if (key === 'sys.login.layout') loginLayout.value = value
                if (key === 'sys.login.wallpaper') loginWallpaper.value = value
                if (key === 'sys.login.style') loginStyle.value = value

                if (key === 'sys.layout.navMode') navMode.value = value

                if (key === 'sys.display.weakMode') weakMode.value = parseBool(value)
                if (key === 'sys.display.grayMode') grayMode.value = parseBool(value)
                if (key === 'sys.theme.darkMode') darkMode.value = parseBool(value)

                applyConfigs()
                return true
            }
            // 权限错误或其他错误已由响应拦截器处理，返回 false
            return false
        } catch (error) {
            // 错误已在响应拦截器中处理（如 40300 权限错误）
            console.error('Failed to save config:', error)
            return false
        }
    }

    function applyConfigs() {
        const html = document.documentElement

        // Apply Header Background Color
        html.style.setProperty('--header-bg-color', primaryColor.value)

        // Apply Dark/Light Mode CSS Variables (includes sidebar & header text colors)
        if (darkMode.value) {
            // Refined Dark mode colors - Soft UI Evolution style
            html.style.setProperty('--glass-bg', 'rgba(20, 25, 40, 0.75)')
            html.style.setProperty('--glass-border', 'rgba(148, 163, 184, 0.12)')
            html.style.setProperty('--glass-shadow', '0 8px 32px rgba(0, 0, 0, 0.4), 0 2px 8px rgba(0, 0, 0, 0.3)')
            html.style.setProperty('--page-bg', 'linear-gradient(145deg, #0a0e1a 0%, #121826 25%, #151b2e 50%, #0f141f 100%)')
            html.style.setProperty('--card-bg', 'rgba(23, 29, 48, 0.65)')
            html.style.setProperty('--text-primary', '#e2e8f0')
            html.style.setProperty('--text-secondary', '#94a3b8')
            html.style.setProperty('--text-muted', '#64748b')
            html.style.setProperty('--border-color', 'rgba(148, 163, 184, 0.15)')
            html.style.setProperty('--input-bg', 'rgba(15, 20, 35, 0.7)')
            html.style.setProperty('--input-border', 'rgba(148, 163, 184, 0.2)')
            html.style.setProperty('--hover-bg', 'rgba(99, 102, 241, 0.15)')
            html.style.setProperty('--active-bg', 'rgba(99, 102, 241, 0.25)')
            // Additional refined colors for better visual hierarchy
            html.style.setProperty('--sidebar-bg-color', '#0f1419')
            html.style.setProperty('--header-text-color', '#e2e8f0')
            html.style.setProperty('--header-text-color-hover', '#ffffff')
        } else {
            // Light mode colors - Refined for better visual consistency
            html.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.85)')
            html.style.setProperty('--glass-border', 'rgba(226, 232, 240, 0.5)')
            html.style.setProperty('--glass-shadow', '0 8px 32px rgba(148, 163, 184, 0.15), 0 2px 8px rgba(148, 163, 184, 0.1)')
            html.style.setProperty('--page-bg', 'linear-gradient(145deg, #f8fafc 0%, #f1f5f9 50%, #f8fafc 100%)')
            html.style.setProperty('--card-bg', 'rgba(255, 255, 255, 0.8)')
            html.style.setProperty('--text-primary', '#1e293b')
            html.style.setProperty('--text-secondary', '#475569')
            html.style.setProperty('--text-muted', '#94a3b8')
            html.style.setProperty('--border-color', 'rgba(226, 232, 240, 0.6)')
            html.style.setProperty('--input-bg', 'rgba(248, 250, 252, 0.8)')
            html.style.setProperty('--input-border', '#cbd5e1')
            html.style.setProperty('--hover-bg', 'rgba(59, 130, 246, 0.08)')
            html.style.setProperty('--active-bg', 'rgba(59, 130, 246, 0.15)')
            // Use configured sidebar color for light mode
            html.style.setProperty('--sidebar-bg-color', sidebarColor.value)
            html.style.setProperty('--header-text-color', getContrastColor(primaryColor.value))
            html.style.setProperty('--header-text-color-hover', getContrastColorHover(primaryColor.value))
        }

        // Apply Gray/Weak mode
        if (grayMode.value) html.classList.add('gray-mode')
        else html.classList.remove('gray-mode')

        if (weakMode.value) html.classList.add('weak-mode')
        else html.classList.remove('weak-mode')

        // Apply Dark Mode (Element Plus)
        if (darkMode.value) html.classList.add('dark')
        else html.classList.remove('dark')

        // Apply Site Name
        document.title = siteName.value
    }

    return {
        // State
        primaryColor,
        sidebarColor,
        siteName,
        logo,
        loginLayout,
        loginWallpaper,
        loginStyle,
        navMode,
        weakMode,
        grayMode,
        darkMode,

        // Actions
        fetchConfigs,
        saveConfig,
        applyConfigs
    }
})
