import {APIError} from 'payload'

const committed = ['Confirmed','Dispatched','Completed']

export async function validateOrder({data,originalDoc,req}) {
  if (originalDoc?.id) {
    for (const key of ['lines','reference','buyer','total']) data[key] = originalDoc[key]
  }
  const lines = data.lines
  if (!Array.isArray(lines) || !lines.length) throw new APIError('Add order items.',400)
  const seen = new Set()
  for (const line of lines) {
    if (!line?.code || seen.has(line.code) || !Number.isSafeInteger(line.quantity) || line.quantity < 1) {
      throw new APIError('Check item codes and quantities.',400)
    }
    seen.add(line.code)
  }
  const status = data.status ?? originalDoc?.status ?? 'New'
  if (!committed.includes(status) || committed.includes(originalDoc?.status)) return data
  const {docs} = await req.payload.find({collection:'products',req,pagination:false,where:{code:{in:[...seen]}}})
  for (const line of lines) {
    const product = docs.find(p=>p.code===line.code)
    if (!product || product.stock < line.quantity) throw new APIError('Insufficient stock for ' + line.code,400)
  }
  return data
}

// SQLite executes the stock change in the same statement as the order transition.
// OLD is the committed row even when two staff members confirm concurrently.
export async function installInventory(payload) {
  const active = "('Confirmed','Dispatched','Completed')"
  const transitions = [
    ['create','INSERT', 'NEW.status IN ' + active, '-'],
    ['confirm','UPDATE OF status', 'OLD.status NOT IN '+active+' AND NEW.status IN '+active, '-'],
    ['release','UPDATE OF status', 'OLD.status IN '+active+' AND NEW.status NOT IN '+active, '+'],
  ]
  for (const [name,event,condition,operator] of transitions) {
    await payload.db.client.execute(`CREATE TRIGGER IF NOT EXISTS stock_${name}
      AFTER ${event} ON orders WHEN ${condition}
      BEGIN
        SELECT CASE WHEN EXISTS (
          SELECT 1 FROM json_each(NEW.lines) AS item
          LEFT JOIN products ON products.code=json_extract(item.value,'$.code')
          WHERE products.id IS NULL
             OR ('${operator}'='-' AND products.stock < json_extract(item.value,'$.quantity'))
        ) THEN RAISE(ABORT,'Missing product or insufficient stock') END;
        UPDATE products SET stock = stock ${operator} (
          SELECT json_extract(value,'$.quantity') FROM json_each(NEW.lines)
          WHERE json_extract(value,'$.code')=products.code
        ), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
        WHERE code IN (SELECT json_extract(value,'$.code') FROM json_each(NEW.lines));
      END`)
  }
}
