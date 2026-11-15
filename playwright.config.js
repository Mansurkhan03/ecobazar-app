import {defineConfig} from '@playwright/test'
const server=(port,env)=>({command:'npm run dev -- --port '+port+' --strictPort',url:'http://127.0.0.1:'+port,env})
export default defineConfig({
 use:{baseURL:'http://127.0.0.1:5184',launchOptions:{executablePath:process.env.CHROME_BIN}},
 webServer:[server(5184,{VITE_API_URL:''}),server(5185,{VITE_API_URL:'/api'})]
})
