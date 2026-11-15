import { test, expect } from '@playwright/test'

for (const width of [1920, 390]) {
  test('commerce screens fit the viewport at '+width, async ({page}) => {
    await page.setViewportSize({width,height:1080})
    await page.addInitScript(()=>{
      const product={id:'1',name:'Vine tomatoes',price:1499,currency:'USD',stock:3,images:['/shopery/1ce93.png']}
      localStorage.setItem('demo-cart',JSON.stringify([{product,quantity:1}]))
      localStorage.setItem('demo-wishlist',JSON.stringify([product]))
      sessionStorage.setItem('access','test')
    })
    for (const [route,selector] of [['shop','.shop-list>.grid'],['wishlist','.wish-row:not(.column-head)'],['cart','.order-layout'],['checkout','.billing-grid']]) {
      await page.goto('/#/'+route)
      await expect(page.locator(selector).first()).toBeVisible()
      await page.evaluate(()=>document.fonts.ready)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if(width===1920 && route==='shop') expect(Math.round((await page.locator(selector).boundingBox()).width)).toBe(984)
      if(width===1920 && ['cart','checkout'].includes(route)) expect(Math.round((await page.locator('.summary-box').boundingBox()).width)).toBe(424)
      await page.screenshot({path:'/tmp/ecobazar-'+route+'-'+width+'.png'})
    }
  })
}
