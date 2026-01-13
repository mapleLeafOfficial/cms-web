import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getAllConfigs, updateConfig } from '@/api/xitongpeizhiguanli'

// Helper for boolean conversion
const parseBool = (val: string | boolean | undefined): boolean => {
    if (typeof val === 'boolean') return val
    if (val === 'true') return true
    return false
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

    // 3. Layout Config
    const navMode = ref('vertical')             // sys.layout.navMode

    // 4. Display Mode
    const weakMode = ref(false)                 // sys.display.weakMode
    const grayMode = ref(false)                 // sys.display.grayMode

    // Helper to convert configValue to string
    const toStr = (val: any): string => {
        if (val === null || val === undefined) return ''
        if (typeof val === 'string') return val
        if (typeof val === 'object') return JSON.stringify(val)
        return String(val)
    }

    // Actions
    async function fetchConfigs() {
        try {
            const res = await getAllConfigs()
            
            if (res.data && (res.data.code === 0 || res.data.code === 200) && res.data.data) {
                const configMap: Record<string, any> = {}
                res.data.data.forEach((item: any) => {
                    configMap[item.configKey] = item.configValue
                })

                if (configMap['sys.theme.primaryColor'] !== undefined) primaryColor.value = toStr(configMap['sys.theme.primaryColor'])
                if (configMap['sys.theme.sidebarColor'] !== undefined) sidebarColor.value = toStr(configMap['sys.theme.sidebarColor'])
                if (configMap['sys.app.name'] !== undefined) siteName.value = toStr(configMap['sys.app.name'])
                if (configMap['sys.app.logo'] !== undefined) logo.value = toStr(configMap['sys.app.logo'])

                if (configMap['sys.login.layout'] !== undefined) loginLayout.value = toStr(configMap['sys.login.layout'])
                if (configMap['sys.login.wallpaper'] !== undefined) loginWallpaper.value = toStr(configMap['sys.login.wallpaper'])

                if (configMap['sys.layout.navMode'] !== undefined) navMode.value = toStr(configMap['sys.layout.navMode'])

                if (configMap['sys.display.weakMode'] !== undefined) weakMode.value = parseBool(configMap['sys.display.weakMode'])
                if (configMap['sys.display.grayMode'] !== undefined) grayMode.value = parseBool(configMap['sys.display.grayMode'])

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

                if (key === 'sys.layout.navMode') navMode.value = value

                if (key === 'sys.display.weakMode') weakMode.value = parseBool(value)
                if (key === 'sys.display.grayMode') grayMode.value = parseBool(value)

                applyConfigs()
                return true
            }
            return false
        } catch (error) {
            console.error('Failed to save config:', error)
            return false
        }
    }

    function applyConfigs() {
        const html = document.documentElement

        // Apply Primary Color
        html.style.setProperty('--el-color-primary', primaryColor.value)

        // Apply Sidebar Color (CSS var for usage in components)
        html.style.setProperty('--sidebar-bg-color', sidebarColor.value)

        // Apply Gray/Weak mode
        if (grayMode.value) html.classList.add('gray-mode')
        else html.classList.remove('gray-mode')

        if (weakMode.value) html.classList.add('weak-mode')
        else html.classList.remove('weak-mode')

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
        navMode,
        weakMode,
        grayMode,

        // Actions
        fetchConfigs,
        saveConfig,
        applyConfigs
    }
})
