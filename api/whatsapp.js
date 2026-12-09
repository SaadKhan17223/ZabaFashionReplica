// Vercel serverless function: WhatsApp Cloud API webhook (phase 2).
// Env: WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, WHATSAPP_VERIFY_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_KEY, GEMINI_API_KEY (optional)
import { reply, FAQ } from '../src/lib/bot.js'

const sb = (path) => fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
  headers: { apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}` },
}).then((r) => r.json())

async function send(to, text) {
  await fetch(`https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text.slice(0, 4000) } }),
  })
}

async function llm(question, products) {
  if (!process.env.GEMINI_API_KEY) return null
  const context = `You are Zaba Fashions' WhatsApp assistant (Pakistan, prices in PKR). Answer briefly in the customer's language (English or Urdu).
Only use these facts:\n${FAQ.map((f) => `- ${f.a}`).join('\n')}\nProducts:\n${products.slice(0, 60).map((p) => `- ${p.name.en}: Rs ${p.price}`).join('\n')}
If you don't know, offer a human agent. Never invent order details.`
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: `${context}\n\nCustomer: ${question}` }] }] }),
  }).then((x) => x.json()).catch(() => null)
  return r?.candidates?.[0]?.content?.parts?.[0]?.text || null
}

export default async function handler(req, res) {
  if (req.method === 'GET') { // webhook verification
    const ok = req.query['hub.verify_token'] === process.env.WHATSAPP_VERIFY_TOKEN
    return ok ? res.status(200).send(req.query['hub.challenge']) : res.status(403).end()
  }
  const msg = req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]
  if (!msg || msg.type !== 'text') return res.status(200).end()
  const text = msg.text.body
  const phone = msg.from
  const idMatch = text.match(/zb[\s-]?(\d{6})/i) || text.match(/\b(\d{6})\b/)
  const orders = idMatch ? await sb(`orders?id=eq.ZB-${idMatch[1]}&select=*`) : await sb(`orders?select=*&order=created_at.desc&limit=5&customer->>phone=like.*${phone.slice(-10)}`)
  const events = orders[0] ? await sb(`order_events?order_id=eq.${orders[0].id}&order=at`) : []
  const shaped = orders.map((o) => ({ ...o, createdAt: Date.parse(o.created_at), paymentLabel: o.payment, events: events.length ? events.map((e) => ({ status: e.status, at: Date.parse(e.at) })) : [{ status: o.status, at: Date.parse(o.created_at) }] }))
  const products = await sb('products?select=id,sku,name,price,category_id&active=eq.true')
  let out = reply(text, { orders: shaped, products: products.map((p) => ({ ...p, category: p.category_id })), phone })
  if (out.fallback) out = { text: (await llm(text, products)) || out.text }
  await send(phone, out.text)
  res.status(200).end()
}
