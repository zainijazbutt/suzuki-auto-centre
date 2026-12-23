import {validPhoto} from './photos.mjs'
import {installInventory, validateOrder} from './inventory.mjs'
import {buildConfig} from 'payload'
import {sqliteAdapter} from '@payloadcms/db-sqlite'
import {readFileSync, existsSync, writeFileSync} from 'node:fs'
import path from 'node:path'
const dataDir = process.env.SHOP_CMS_DATA || path.join(process.cwd(), 'data')
const text = (name,required=false) => ({name,type:'text',required})
const key = { ...text('code',true), unique:true, validate:value=>/^[a-z0-9-]+$/.test(value)||'Use lowercase letters, numbers and hyphens.' }
const staff = ({req}) => req.user?.collection === 'staff'
const privateAccess = {read:staff,create:staff,update:staff,delete:staff}
const publicContent = {read:()=>true,create:staff,update:staff,delete:staff}
const fieldUI = name=>({components:{Field:'./app/admin/ShopFields.jsx#'+name}})
const photo = (required=true)=>({...text('image',required),admin:fieldUI('Photo'),validate:value=>(!required&&!value)||validPhoto(value)||'Upload a valid photo.'})
const integer = name => ({name,type:'number',required:true,min:0,validate:v=>Number.isSafeInteger(v)&&v>=0||'Enter a whole positive amount or zero.'})
export default buildConfig({
 secret:process.env.PAYLOAD_SECRET,
 db:sqliteAdapter({client:{url:'file:'+path.join(dataDir,'store.sqlite')}}),
 admin:{user:'staff',components:{beforeDashboard:['./app/admin/ShopFields.jsx#Dashboard']},importMap:{baseDir:process.cwd()}},
 collections:[
  {
    slug:'customers',
    auth:{verify:true,useSessions:true,tokenExpiration:604800,maxLoginAttempts:5,lockTime:900000},
    admin:{useAsTitle:'email',defaultColumns:['name','email','createdAt']},
    access:{...privateAccess,admin:()=>false},
    fields:[text('name',true),{name:'mailSentAt',type:'date',hidden:true}]
  },
  {slug:'staff',auth:true,admin:{useAsTitle:'email'},access:privateAccess,fields:[]},
  {
    slug: 'products',
    admin: {useAsTitle:'name', defaultColumns:['name','partNumber','manufacturer','price','stock','verified'], listSearchableFields:['name','code','manufacturer','model','partNumber']},
    access: {...publicContent, read: context => staff(context) || process.env.NODE_ENV !== 'production' || {verified:{equals:true}}},
    fields: [
      {...key,label:'Product code',admin:{description:'Unique permanent ID, e.g. wagon-r-mk-front-01'},access:{update:()=>false}}, text('name',true), text('manufacturer'), text('make'), text('model'), {...text('category',true),admin:fieldUI('Category')},
      {...integer('price'),label:'Selling price (PKR)'}, {...integer('stock'),label:'Stock on hand'}, text('partNumber'),
      {name:'yearFrom',type:'number',min:1900,max:2100,validate:value=>value==null||Number.isInteger(value)||'Enter a whole year.'},
      {name:'yearTo',type:'number',min:1900,max:2100,validate:(value,{siblingData})=>value==null||(Number.isInteger(value)&&value>=(siblingData.yearFrom??1900))||'Check the final model year.'},
      {name:'description',type:'textarea'},
      photo(false),
      {name:'verified',type:'checkbox',defaultValue:false,label:'Approved for live sale',admin:{description:'Verify price, stock, manufacturer and fitment before publishing. Only approved products appear in production.'}},
    ],
  },
  {slug:'blogs',admin:{useAsTitle:'title'},access:publicContent,fields:[key,text('title',true),text('topic',true),text('intro',true),photo(),{name:'body',type:'textarea',required:true}]},
  {slug:'departments',labels:{singular:'Category',plural:'Categories'},admin:{useAsTitle:'label'},access:publicContent,fields:[key,{...text('name',true),unique:true},text('label',true),photo()]},
  {slug:'policies',admin:{useAsTitle:'title'},access:publicContent,fields:[key,text('title',true),text('intro',true),{name:'sections',type:'array',fields:[text('heading',true),{name:'body',type:'textarea',required:true}]}]},
  {slug:'banners',admin:{useAsTitle:'title'},access:publicContent,fields:[key,text('label',true),text('title',true),text('text',true),text('action',true),{...text('href',true),validate:v=>/^(#[a-z]|\/(?!\/))[a-zA-Z0-9/?=&%+-]*$/.test(v)||'Use a shop page address, such as /catalog.'},photo()]},
  {
    slug: 'inquiries',
    access: privateAccess,
    admin: {useAsTitle:'name',defaultColumns:['createdAt','name','email','status']},
    fields: [
      text('name',true),
      {name:'email',type:'email',required:true},
      {name:'message',type:'textarea',required:true},
      {name:'status',type:'select',options:['New','In progress','Answered'],defaultValue:'New',required:true},
    ],
  },
  {
    slug:'orders',
    admin:{useAsTitle:'reference',defaultColumns:['createdAt','reference','customer','phone','status','total'],listSearchableFields:['customer','reference','phone']},
    access:{...privateAccess,delete:()=>false},
    hooks:{beforeChange:[validateOrder]},
    fields:[
      {...text('reference',true),unique:true},
      {name:'buyer',type:'number',index:true,admin:{readOnly:true}},
      text('customer',true),text('phone',true),text('destination',true),text('vehicle'),
      {name:'status',type:'select',defaultValue:'New',options:['New','Confirmed','Dispatched','Completed','Cancelled'],required:true,
       admin:{description:'Confirmation deducts stock once. Cancel only when items can be returned to stock.'}},
      text('courier'),text('trackingNumber'),
      {name:'lines',type:'json',required:true,admin:{readOnly:true}},
      {...integer('total'),admin:{readOnly:true}}
    ]
  }
 ],
 onInit:async(payload)=>{
   await installInventory(payload)
   const marker=path.join(dataDir,'catalog-imported-v2')
   if(existsSync(marker)) return
   const seed=JSON.parse(readFileSync(path.join(process.cwd(),'seed.json'),'utf8'))
   for(const collection of ['products','blogs','departments','policies','banners']){
     for(const data of seed[collection]){
       const existing=await payload.find({collection,where:{code:{equals:data.code}},limit:1})
       if(!existing.docs.length) await payload.create({collection,data})
     }
   }
   writeFileSync(marker,'Imported')
 }
})