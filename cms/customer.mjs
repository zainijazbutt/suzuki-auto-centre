import {sendCustomerLink,consumeCustomerLink} from './customer-mail.mjs'
import {createLocalReq,logoutOperation} from 'payload'

export async function customerSession(cms,request) {
  const authorization = request.headers.get('authorization')
  if (!authorization) return null
  const {user} = await cms.auth({headers:new Headers({authorization})})
  return user?.collection === 'customers' && user._verified ? user : null
}

function summary(order) {
  const {reference,status,createdAt,updatedAt,lines,total,courier,trackingNumber} = order
  return {reference,status,createdAt,updatedAt,lines,total,courier,trackingNumber}
}

export async function customerAction(cms,request) {
  const data = await request.json().catch(()=>null)
  const error = (message,status=400)=>Response.json({error:message},{status})
  if (data?.action === 'track') {
    const reference = String(data.reference || '').trim()
    const digits = String(data.phone || '').replace(/\D/g,'')
    if (!/^BB-[a-f0-9-]{36}$/i.test(reference) || digits.length<7) return error('Enter your complete BB reference and phone number.')
    const {docs:[order]} = await cms.find({collection:'orders',where:{reference:{equals:'BB-'+reference.slice(3).toLowerCase()}},limit:1})
    if (!order || order.phone.replace(/\D/g,'') !== digits) return error('Check the reference and phone number used at checkout.',404)
    return Response.json({order:summary(order)})
  }
  const action = data?.action
  if (action === 'verify' || action === 'reset') {
    if (action === 'reset' && (typeof data.password !== 'string' || data.password.length < 10 || data.password.length > 128)) {
      return error('Use a password with 10 to 128 characters.')
    }
    const valid = await consumeCustomerLink(cms,action,data.token,data.password)
    if (!valid) return error('This link is invalid, expired or already used. Request a new link.')
    return Response.json({completed:true,signedOut:action==='reset'})
  }
  if (['login','register','resend','forgot'].includes(action)) {
    const email = String(data.email || '').trim().toLowerCase()
    const password = data.password
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254) return error('Enter a valid email address.')
    if (['login','register'].includes(action) && (typeof password !== 'string' || !password || password.length>128)) return error('Check your email and password.')
    if (action==='register') {
      const name = String(data.name || '').trim()
      if (!name || name.length>100 || password.length<10) return error('Enter your name and a password of at least 10 characters.')
      try {
        await cms.create({collection:'customers',data:{email,password,name},disableVerificationEmail:true})
      } catch (e) {
        if (e.status!==400 && e.status!==409) throw e
        return error('Unable to create account. Sign in or request a new verification link.')
      }
    }
    if (action !== 'login') {
      try {
        const result = await sendCustomerLink(cms,email,action==='forgot'?'reset':'verify',data.next==='checkout')
        return Response.json(result)
      } catch {
        return error('Email delivery is unavailable. Please retry or contact the shop.',503)
      }
    }
    try {
      const {token,user} = await cms.login({collection:'customers',data:{email,password}})
      return Response.json({name:user.name,email:user.email},{headers:{'X-Shop-Session':token}})
    } catch {
      return error('Check your email and password, and verify your email before signing in.',401)
    }
  }
  const user = await customerSession(cms,request)
  if (data?.action==='logout') {
    if (user) await logoutOperation({collection:cms.collections.customers,req:await createLocalReq({user},cms)})
    return Response.json({signedOut:true})
  }
  if (data?.action!=='account') return error('Unknown action.')
  if (!user) return Response.json({signedIn:false})
  const {docs} = await cms.find({collection:'orders',where:{buyer:{equals:user.id}},sort:'-createdAt',pagination:false})
  return Response.json({signedIn:true,name:user.name,email:user.email,orders:docs.map(summary)})
}
