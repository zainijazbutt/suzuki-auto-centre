import {customerSession} from '../../customer.mjs'
import config from '@payload-config'
import {getPayload} from 'payload'

export async function POST(request) {
  const data = await request.json().catch(() => null)
  const invalid = (error = 'Check contact details, quantities and stock.') =>
    Response.json({error}, {status: 400})
  if (!Array.isArray(data?.lines) || !data.lines.length || data.lines.length > 100) return invalid()
  for (const field of ['customer','phone','destination']) {
    if (typeof data[field] !== 'string' || !data[field].trim() || data[field].length > 300) return invalid()
  }
  const phone = data.phone.trim()
  if (!/^[+\d][\d ()-]*$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,''))) {
    return invalid('Enter a valid phone number with 7 to 15 digits.')
  }
  if (typeof data.reference !== 'string' || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(data.reference)) return invalid()
  const reference = 'BB-' + data.reference
  const customer = data.customer.trim()
  const destination = data.destination.trim()
  const vehicle = String(data.vehicle ?? '').trim().slice(0,150)
  const ids = new Set()
  for (const line of data.lines) {
    if (!Array.isArray(line) || line.length !== 2) return invalid()
    const [code, quantity] = line
    if (typeof code !== 'string' || ids.has(code) || !Number.isSafeInteger(quantity) || quantity < 1) return invalid()
    ids.add(code)
  }
  const cms = await getPayload({config})
  const user = await customerSession(cms,request)
  if (request.headers.has('authorization') && !user) return invalid('Session expired. Please sign in again.')
  const buyer = user?.id ?? null
  async function previousRequest() {
    const {docs:[order]} = await cms.find({collection:'orders',where:{reference:{equals:reference}},limit:1})
    if (!order) return null
    const original = order.lines.map(({code,quantity}) => [code,quantity])
    if ((order.buyer ?? null) !== buyer || order.customer !== customer || order.phone !== phone || order.destination !== destination ||
        (order.vehicle || '') !== vehicle || JSON.stringify(original) !== JSON.stringify(data.lines)) {
      return Response.json({error:'Reference already used. Check your last request.'},{status:409})
    }
    return Response.json({reference,total:order.total})
  }
  const previous = await previousRequest()
  if (previous) return previous
  const {docs} = await cms.find({collection:'products',overrideAccess:false,where:{code:{in:[...ids]}},pagination:false})
  const products = new Map(docs.map(product => [product.code,product]))
  const lines = []
  let total = 0
  for (const [code,quantity] of data.lines) {
    const product = products.get(code)
    if (!product || quantity > product.stock) return invalid('Stock has changed. Refresh your cart and check the quantities.')
    lines.push({code,name:product.name,manufacturer:product.manufacturer,quantity,unitPrice:product.price})
    total += product.price * quantity
  }
  if (!Number.isSafeInteger(total) || (data.subtotal !== undefined && data.subtotal !== total)) {
    return invalid('Prices have changed. Refresh your cart and review the subtotal.')
  }
  try {
    await cms.create({collection:'orders',data:{reference,buyer,customer,phone,destination,vehicle,status:'New',lines,total}})
  } catch (error) {
    const concurrent = await previousRequest()
    if (concurrent) return concurrent
    throw error
  }
  return Response.json({reference,total},{status:201})
}
