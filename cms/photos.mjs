import path from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import sharp from 'sharp'

const folder=path.resolve(process.env.SHOP_CMS_DATA || 'data','photos')
export const photoPath=name=>/^upload-[a-f0-9-]{36}\.webp$/.test(name) ? path.join(folder,name) : null
export const validPhoto=name=>typeof name==='string' && /^[\w-]+\.webp$/.test(name) && existsSync(photoPath(name)||path.resolve('../public/design-preview/assets',name))
export async function savePhoto(bytes){
 const image=sharp(bytes,{limitInputPixels:40000000})
 const meta=await image.metadata()
 if(!['jpeg','png','webp'].includes(meta.format)) throw Error('Unsupported image')
 const data=await image.rotate().resize(1800,1800,{fit:'inside',withoutEnlargement:true}).webp({quality:87}).toBuffer()
 const name='upload-'+randomUUID()+'.webp'
 await mkdir(folder,{recursive:true})
 await writeFile(photoPath(name),data,{flag:'wx'})
 return name
}
