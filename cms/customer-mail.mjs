import {createHash, randomBytes} from 'node:crypto'
import {mkdir, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {commitTransaction, createLocalReq, initTransaction, killTransaction} from 'payload'

const minute = 60_000
const lifetime = {verify: 24 * 60 * minute, reset: 30 * minute}
const digest = (purpose, token) => createHash('sha256').update(purpose + ':' + token).digest('hex')

function settings() {
  const {RESEND_API_KEY:key, CONTACT_FROM_EMAIL:from, SHOP_URL:url} = process.env
  const preview = process.env.NODE_ENV !== 'production' && !key && !from
  if (!preview && (!key || !from || !url)) throw new Error('Configure customer email')
  const origin = new URL(url || 'http://127.0.0.1:3002')
  if (origin.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(origin.hostname)) throw new Error('Invalid shop URL')
  return {key,from,preview,origin}
}

async function deliver(email, purpose, token, checkout, config) {
  const link = new URL('/design-preview/index.html',config.origin)
  link.hash = purpose + '?token=' + token + (checkout ? '&next=checkout' : '')
  const title = purpose === 'verify' ? 'Verify your email' : 'Reset your password'
  const expiry = purpose === 'verify' ? '24 hours' : '30 minutes'
  const subject = title + ' · Suzuki Auto Centre'
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${subject}</title>
  <body style="background:#f3f5f8;padding:24px;font:16px/1.6 Arial;color:#101e30">
  <main style="max-width:510px;margin:auto;background:white;padding:32px;border-top:5px solid #ffbf32">
  <strong>Suzuki Auto Centre · Butt Brothers</strong>
  <h1 style="font-size:26px">${title}</h1>
  <p>Use this link within ${expiry}. It works once.</p>
  <p><a style="display:inline-block;background:#ffbf32;color:#101e30;font-weight:bold;padding:12px 20px;text-decoration:none" href="${link.href.replaceAll('&','&amp;')}">${title}</a></p>
  <p>If you didn’t request this email, you can ignore it. Keep this link private.</p></main></body></html>`
  if (config.preview) {
    const directory = path.join(process.env.SHOP_CMS_DATA || path.resolve('data'),'mail-preview')
    await mkdir(directory,{recursive:true})
    await writeFile(path.join(directory,Date.now()+'-'+purpose+'-'+randomBytes(4).toString('hex')+'.html'),html,{mode:0o600})
    return
  }
  const response = await fetch('https://api.resend.com/emails',{
    method:'POST',headers:{Authorization:'Bearer '+config.key,'Content-Type':'application/json'},
    body:JSON.stringify({from:config.from,to:[email],subject,html}),signal:AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error('Delivery unavailable')
}

export async function sendCustomerLink(cms,email,purpose,checkout) {
  const config = settings()
  const now = Date.now()
  const token = now + '.' + randomBytes(32).toString('hex')
  const field = purpose === 'verify' ? '_verificationToken' : 'resetPasswordToken'
  const hash = digest(purpose,token)
  const user = await cms.db.updateOne({
    collection:'customers',options:{atomic:true},
    where:{and:[
      {email:{equals:email}},
      {_verified:{equals:purpose === 'reset'}},
      {or:[{mailSentAt:{equals:null}},{mailSentAt:{less_than_equal:new Date(now-minute).toISOString()}}]},
    ]},
    data:{[field]:hash,mailSentAt:new Date(now).toISOString(),
      ...(purpose==='reset' ? {resetPasswordExpiration:new Date(now+lifetime.reset).toISOString()} : {})},
  })
  if (user) {
    try {
      await deliver(email,purpose,token,checkout,config)
    } catch (error) {
      await cms.db.updateOne({collection:'customers',options:{atomic:true},where:{[field]:{equals:hash}},data:{[field]:null,mailSentAt:null}})
      throw error
    }
  }
  return {preview:config.preview}
}

export async function consumeCustomerLink(cms,purpose,token,password) {
  if (typeof token !== 'string' || !/^\d{13}\.[0-9a-f]{64}$/.test(token)) return false
  const age = Date.now() - Number(token.split('.')[0])
  if (age < 0 || age >= lifetime[purpose]) return false
  const verify = purpose === 'verify'
  const field = verify ? '_verificationToken' : 'resetPasswordToken'
  const req = await createLocalReq({},cms)
  await initTransaction(req)
  try {
    const user = await cms.db.updateOne({
      collection:'customers',req,options:{atomic:true},
      where:{and:[
        {[field]:{equals:digest(purpose,token)}},
        {_verified:{equals:!verify}},
        ...(!verify ? [{resetPasswordExpiration:{greater_than:new Date().toISOString()}}] : []),
      ]},
      data:{[field]:null,mailSentAt:null,...(verify ? {_verified:true} : {resetPasswordExpiration:null,loginAttempts:0,lockUntil:null})},
    })
    if (user && !verify) {
      await cms.update({collection:'customers',id:user.id,data:{password},req})
    }
    await commitTransaction(req)
    return Boolean(user)
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}
