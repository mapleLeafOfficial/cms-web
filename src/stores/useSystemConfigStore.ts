import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getAllConfigs, updateConfig } from '@/api/xitongpeizhiguanli'

export const useSystemConfigStore = defineStore('systemConfig', () => {
    // State
    const primaryColor = ref('#1890FF')
    const loginWallpaper = ref('')
    const loginLayout = ref('center') // left, center, right
    const siteName = ref('企业后台')
    const logo = ref('')
    const favicon = ref('')
    const navMode = ref('mix') // side, top, mix
    const sidebarWidth = ref(256)
    const headerVisible = ref(true)
    const footerVisible = ref(true)
    const layoutMode = ref('fluid') // fluid, fixed
    const weakMode = ref(false)
    const grayMode = ref(false)

    // Actions
    async function fetchConfigs() {
        try {
            const res = await getAllConfigs()
            if (res.data && res.data.code === 0 && res.data.data) {
                // Map backend list to state
                // Assuming backend returns a list of { configKey, configValue }
                const configMap: Record<string, string> = {}
                // @ts-ignore
                res.data.data.forEach((item: any) => {
                    configMap[item.configKey] = item.configValue
                })

                if (configMap['sys.theme.primaryColor']) primaryColor.value = configMap['sys.theme.primaryColor']
                if (configMap['sys.login.wallpaper']) loginWallpaper.value = configMap['sys.login.wallpaper']
                if (configMap['sys.login.layout']) loginLayout.value = configMap['sys.login.layout']
                if (configMap['sys.app.name']) siteName.value = configMap['sys.app.name']
                if (configMap['sys.app.logo']) logo.value = configMap['sys.app.logo']
                if (configMap['sys.app.favicon']) favicon.value = configMap['sys.app.favicon']
                if (configMap['sys.layout.navMode']) navMode.value = configMap['sys.layout.navMode']
                if (configMap['sys.layout.sidebarWidth']) sidebarWidth.value = Number(configMap['sys.layout.sidebarWidth'])
                if (configMap['sys.layout.headerVisible']) headerVisible.value = configMap['sys.layout.headerVisible'] === 'true'
                if (configMap['sys.layout.footerVisible']) footerVisible.value = configMap['sys.layout.footerVisible'] === 'true'
                if (configMap['sys.layout.mode']) layoutMode.value = configMap['sys.layout.mode']
                if (configMap['sys.display.weakMode']) weakMode.value = configMap['sys.display.weakMode'] === 'true'
                if (configMap['sys.display.grayMode']) grayMode.value = configMap['sys.display.grayMode'] === 'true'

                applyConfigs()
            }
        } catch (error) {
            console.error('Failed to fetch configs:', error)
        }
    }

    async function saveConfig(key: string, value: string) {
        try {
            // @ts-ignore
            const res = await updateConfig({ configKey: key, configValue: value })
            if (res.data && res.data.code === 0) {
                // Update local state mapping
                if (key === 'sys.theme.primaryColor') primaryColor.value = value
                if (key === 'sys.login.wallpaper') loginWallpaper.value = value
                if (key === 'sys.login.layout') loginLayout.value = value
                if (key === 'sys.app.name') siteName.value = value
                if (key === 'sys.app.logo') logo.value = value
                if (key === 'sys.app.favicon') favicon.value = value
                if (key === 'sys.layout.navMode') navMode.value = value
                if (key === 'sys.layout.sidebarWidth') sidebarWidth.value = Number(value)
                if (key === 'sys.layout.headerVisible') headerVisible.value = value === 'true'
                if (key === 'sys.layout.footerVisible') footerVisible.value = value === 'true'
                if (key === 'sys.layout.mode') layoutMode.value = value
                if (key === 'sys.display.weakMode') weakMode.value = value === 'true'
                if (key === 'sys.display.grayMode') grayMode.value = value === 'true'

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
        // Apply primary color to CSS variables
        document.documentElement.style.setProperty('--el-color-primary', primaryColor.value)
        // You might need to generate shades here if element-plus doesn't handle it automatically or use a helper

        // Apply Gray/Weak mode
        const html = document.documentElement
        if (grayMode.value) html.classList.add('gray-mode')
        else html.classList.remove('gray-mode')

        if (weakMode.value) html.classList.add('weak-mode')
        else html.classList.remove('weak-mode')

        // Apply Site Name
        document.title = siteName.value

        // Apply Favicon
        if (favicon.value) {
            let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']")
            if (!link) {
                link = document.createElement('link')
                link.rel = 'icon'
                document.getElementsByTagName('head')[0].appendChild(link)
            }
            link.href = favicon.value
        }
    }

    return {
        primaryColor,
        loginWallpaper,
        loginLayout,
        siteName,
        logo,
        favicon,
        navMode,
        sidebarWidth,
        headerVisible,
        footerVisible,
        layoutMode,
        weakMode,
        grayMode,
        fetchConfigs,
        saveConfig,
        applyConfigs
    }
})
