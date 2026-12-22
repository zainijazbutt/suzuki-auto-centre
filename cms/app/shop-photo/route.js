import config from '@payload-config'
import {getPayload} from 'payload'
import {readFile} from 'node:fs/promises'
import {photoPath,savePhoto} from '../../photos.mjs'

export async function POST(request){
 const headers=request.headers
 if(headers.get('origin')!==new URL(request.url).origin && headers.get('sec-fetch-site')!=='same-origin') return new Response(null,{status:403})
 const cms=await getPayload({config})
 const {user}=await cms.auth({headers})
 if(user?.collection!=='staff') return new Response(null,{status:403})
 const limit=8*1024*1024
 if(!Number(headers.get('content-length')) || Number(headers.get('content-length'))>limit) return new Response(null,{status:413})
 const bytes=Buffer.from(await request.arrayBuffer())
 if(bytes.length>limit) return new Response(null,{status:413})
 try{return Response.json({name:await savePhoto(bytes)})}
 catch{return Response.json({error:'Check file format and size.'},{status:400})}
}
export async function GET(request){
 const file=photoPath(new URL(request.url).searchParams.get('name'))
 if(file) try{return new Response(await readFile(file),{headers:{'Content-Type':'image/webp','Cache-Control':'public, max-age=31536000, immutable'}})}catch{}
 return new Response(null,{status:404})
}
