import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
process.env.PAYLOAD_SECRET=randomUUID()
process.env.NODE_ENV='development'
import {spawnSync} from 'node:child_process'
if(!process.env.QA_FOLDER){
 const temp=mkdtempSync(path.resolve('data/qa-products-'))
 try{
  const result=spawnSync(process.execPath,['test-products.mjs'],{stdio:'inherit',env:{...process.env,QA_FOLDER:temp}})
  process.exitCode=result.status??1
 }finally{rmSync(temp,{recursive:true,force:true})}
 process.exit()
}
const dir=process.env.QA_FOLDER
if(path.dirname(dir)!==path.resolve('data')||!/^qa-products-[A-Za-z0-9]{6}$/.test(path.basename(dir)))throw Error('Invalid test directory')
process.env.SHOP_CMS_DATA=dir
const {savePhoto,validPhoto}=await import('./photos.mjs')
const {getPayload}=await import('payload')
const {default:config}=await import('./payload.config.mjs')
const cms=await getPayload({config})
try{
const image=await savePhoto(readFileSync('../public/design-preview/assets/whatsapp-icon.png'))
assert(validPhoto(image))
await assert.rejects(savePhoto(Buffer.from('invalid')))
const collection='products'
const p=await cms.create({collection,data:{name:'Test part',code:'qa-part',category:'Brake Pads',price:500,stock:10,image}})
const changed=await cms.update({collection,id:p.id,data:{price:600,verified:true,stock:4}})
assert.equal(changed.price,600)
assert.equal(changed.verified,true)
assert.equal(changed.image,image)
assert.equal(changed.stock,4)
await assert.rejects(cms.create({collection,overrideAccess:false,data:{code:'forbidden'}}))
console.log('PASS seed, photo, invalid image, product creation, update, approval and guest denial')
}finally{await cms.destroy()}

