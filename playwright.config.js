import {defineConfig} from '@playwright/test'
export default defineConfig({use:{baseURL:'http://127.0.0.1:5184',launchOptions:{executablePath:process.env.CHROME_BIN}},webServer:{command:'npm run dev -- --port 5184 --strictPort',url:'http://127.0.0.1:5184',reuseExistingServer:false}})
