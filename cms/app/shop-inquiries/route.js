import config from '@payload-config'
import {getPayload} from 'payload'

export async function POST(request) {
  const data = await request.json().catch(() => null)
  const valid = (value, min, max) => typeof value === 'string' && value.trim().length >= min && value.length <= max
  if (!valid(data?.name,1,100) || !valid(data.email,3,254) || !valid(data.message,10,3000) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return Response.json({message:'Check your email and message.'},{status:400})
  }
  const cms = await getPayload({config})
  await cms.create({collection:'inquiries',data:{name:data.name,email:data.email,message:data.message,status:'New'}})
  return Response.json({received:true},{status:201})
}
