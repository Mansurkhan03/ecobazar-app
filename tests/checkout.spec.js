import {test,expect} from '@playwright/test'
test('reconfirms changed delivery and recovers the same pending order',async({page})=>{
 let submits=0,firstKey,reads=0
 await page.addInitScript(()=>sessionStorage.setItem('access','test-session'))
 await page.route('**/api/**',async route=>{
  const req=route.request(),path=new URL(req.url()).pathname.slice(4)
  if(path==='/cart')return route.fulfill({json:{items:[]}})
  if(path==='/wishlist')return route.fulfill({json:[]})
  if(path==='/checkout/quote')return route.fulfill({json:{id:submits?'revised':'initial',deliveries:[{id:'local',name:'Local delivery'}],payments:[{id:'card',name:'Card'}],delivery:'local',payment:'card',total:submits?550:500,currency:'USD',lines:[{label:'Delivery',amount:submits?150:100}]}})
  if(path==='/orders'){
   submits++
   if(submits===1)return route.fulfill({status:409,json:{detail:'Delivery fee changed'}})
   expect(req.postDataJSON().quoteId).toBe('revised')
   if(submits===2){firstKey=req.headers()['idempotency-key'];return route.abort()}
   expect(req.headers()['idempotency-key']).toBe(firstKey)
   return route.fulfill({json:{id:'one'}})
  }
  if(path==='/orders/one')return route.fulfill({json:{reference:'ORDER-1',status:'Placed',paymentStatus:++reads===1?'pending':'paid',items:[],address:'Market Street',deliveryFee:150,total:550,currency:'USD'}})
  return route.abort()
 })
 await page.goto('http://127.0.0.1:5185/#/checkout')
 await page.getByLabel('Delivery address').fill('Market Street')
 await page.getByRole('button',{name:'Check delivery options'}).click()
 const confirm=page.getByRole('button',{name:'Confirm order'})
 await confirm.click()
 await expect(page.getByText('Delivery fee changed')).toBeVisible()
 await expect(page.getByRole('heading',{name:'Total $5.50'})).toBeVisible()
 await confirm.click()
 await expect(page.getByRole('alert')).toBeVisible()
 await page.reload()
 await expect(page.getByText('Placed · Payment pending')).toBeVisible()
 await expect(page.getByText('Placed · Payment paid')).toBeVisible({timeout:9000})
 expect(submits).toBe(3)
})

test('locks billing inputs while a delivery quote is being calculated', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('access', 'test-session'))
  let finishQuote
  const pendingQuote = new Promise(resolve => { finishQuote = resolve })
  await page.route('**/api/cart', route => route.fulfill({ json: { items: [] } }))
  await page.route('**/api/wishlist', route => route.fulfill({ json: [] }))
  await page.route('**/api/checkout/quote', async route => {
    await pendingQuote
    await route.fulfill({
      json: { id: 'quote', deliveries: [], payments: [], total: 0, currency: 'USD', lines: [] },
    })
  })
  await page.goto('http://127.0.0.1:5185/#/checkout')
  const address = page.getByLabel('Delivery address')
  await address.fill('Market Street')
  await page.getByRole('button', { name: 'Check delivery options' }).click()
  try {
    await expect(address).toBeDisabled()
    await expect(page.getByLabel('Zip code')).toBeDisabled()
  } finally {
    finishQuote()
  }
  await expect(address).toBeEnabled()
})
