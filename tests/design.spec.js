import { test, expect } from '@playwright/test'
for(const width of [390,1440]){
test('Shopery homepage at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:960})
 await page.goto('/')
 await expect(page.getByRole('heading',{name:'Fresh & Healthy Organic Food'})).toBeVisible()
 await page.evaluate(async()=>{await document.fonts.ready; await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
 await page.screenshot({path:'/tmp/shopery-'+width+'.png'})
 await page.getByRole('button',{name:'Next slide'}).click()
 await expect(page.locator('.pitch h1')).toHaveText('Fresh Cauliflower')
})
}
