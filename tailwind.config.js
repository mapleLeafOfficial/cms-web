/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: 'var(--el-color-primary)',
                    light: 'var(--el-color-primary-light-3)',
                    dark: 'var(--el-color-primary-dark-2)',
                }
            }
        },
    },
    plugins: [],
}
