import {test,expect} from '@playwright/test'
test('choose available pack on card and detail',async({page})=>{
 const product={id:1,name:'Apples',images:[],currency:'UZS',variants:[0,2,3].map((stockQuantity,id)=>({id:id+1,stockQuantity,sku:'APPLE-'+id,label:['250 g','500 g','1 kg'][id],price:(id+1)*10000,unit:'pack'}))}
 let cart=[]
 await page.route('**/api/**',async r=>{
 const req=r.request(), path=new URL(req.url()).pathname
 if(req.method()==='PUT'){
 expect(req.postDataJSON()).toEqual({quantity:1,variantId:3,expectedQuantity:0})
 cart=[{product:{...product,variantLabel:'1 kg',variantId:3,price:30000,stock:3},quantity:1}]
 return r.fulfill({json:{items:cart}})
 }
 await r.fulfill({json:path==='/api/products'?{items:[product],total:1}:path==='/api/products/1'?product:path==='/api/cart'?{items:cart}:[]})
 })
 await page.goto('http://127.0.0.1:5185/shop')
 await expect(page.getByRole('button',{name:'250 g'})).toBeDisabled()
 await expect(page.locator('.packs')).toContainText('APPLE-1')
 await page.getByRole('button',{name:'1 kg'}).click()
 await expect(page.locator('.packs')).toContainText('APPLE-2')
 await page.getByRole('heading',{name:'Apples'}).click()
 await page.getByRole('button',{name:'1 kg'}).click()
 await page.getByRole('button',{name:'Add to cart'}).click()
 await page.getByRole('button',{name:'Preview cart (1)'}).click()
 await page.getByRole('link',{name:'Go to cart'}).click()
 await expect(page.locator('article.basket-row')).toContainText('1 kg')
})
