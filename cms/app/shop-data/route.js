import config from '@payload-config'
import {getPayload} from 'payload'
export const dynamic = 'force-dynamic'
export async function GET(){
 const cms=await getPayload({config})
 async function all(collection){
   const {docs}=await cms.find({collection,overrideAccess:false,pagination:false,sort:'id',depth:0})
   return docs
 }
 const [products,blogs,departments,policies,banners]=await Promise.all(['products','blogs','departments','policies','banners'].map(all))
 return Response.json({products,blogs,departments,policies,banners},{headers:{'Cache-Control':'no-store'}})
}