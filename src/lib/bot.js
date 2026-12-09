// Zaba WhatsApp assistant brain. Pure function so the same logic runs in the
// in-site WhatsApp preview (demo) and in the server webhook (api/whatsapp.js).
// The server adds an LLM (Gemini free tier) for open questions, grounded on FAQ + catalogue.

export const FAQ = [
  { k: /deliver|shipping|ship|kab tak|kitne din|days|arrive/i, a: 'We deliver across Pakistan in 2–4 working days (Karachi, Lahore, Islamabad usually 1–2). Delivery is free over Rs 5,000, otherwise Rs 250.' },
  { k: /return|exchange|refund|wapas|badal/i, a: 'Easy returns within 7 days of delivery. Items must be unworn with tags. Reply “return” with your order ID and we’ll arrange a pickup.' },
  { k: /pay|cod|cash|card|bank|jazz|easypaisa/i, a: 'You can pay cash on delivery, by card, or by bank transfer. COD is available nationwide.' },
  { k: /size|fit|chart|naap/i, a: 'Shoes come in EU 36–41 (true to size; go half a size up for wide feet). Clothing is XS–XL. Tell me your usual size and the product, and I’ll suggest a fit.' },
  { k: /store|shop|address|location|branch|visit/i, a: 'We are online-first, based in Karachi. Call 0337 2032777 or email info@zabafashions.com.' },
  { k: /try.?on|3d|camera/i, a: 'Open any product and tap “Try it on” to see it on your photo or live camera, or “View in 3D” to rotate it.' },
  { k: /discount|coupon|code|offer|sale/i, a: 'Use ZABA20 for 20% off, or WELCOME15 on your first order. Sale items are up to 45% off.' },
  { k: /human|agent|call me|representative|insaan/i, a: 'Sure — a team member will reply here shortly (10am–8pm, Mon–Sat).' },
]

const STATUS_TEXT = {
  placed: 'received and waiting for confirmation', confirmed: 'confirmed', packed: 'packed and ready to ship',
  shipped: 'shipped', out: 'out for delivery today', delivered: 'delivered', cancelled: 'cancelled',
}

const money = (n) => `Rs ${Math.round(n).toLocaleString('en-US')}`

export function reply(text, { orders = [], products = [], phone = '' } = {}) {
  const t = (text || '').trim()
  if (!t) return { text: 'Please type your question.' }

  // 1. Order lookup: "ZB-123456" (also "zb 123456", "123456")
  const m = t.match(/zb[\s-]?(\d{6})/i) || t.match(/\b(\d{6})\b/)
  if (m) {
    const id = `ZB-${m[1]}`
    const o = orders.find((x) => x.id === id)
    if (!o) return { text: `I couldn’t find order ${id}. Please check the number on your invoice email, or send the phone number used at checkout.` }
    const last = o.events[o.events.length - 1]
    const items = o.items.map((l) => `• ${l.name}${l.color ? `, ${l.color}` : ''} (size ${l.size}) × ${l.qty}`).join('\n')
    const eta = o.status === 'delivered' ? '' : `\nExpected delivery: ${new Date(o.createdAt + 3 * 86400000).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}`
    return {
      text: `Order ${o.id} is ${STATUS_TEXT[o.status] || o.status}.\nLast update: ${new Date(last.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}\n\n${items}\n\nTotal: ${money(o.total)} · ${o.paymentLabel}\nDeliver to: ${o.address.city}${eta}`,
      order: o.id,
    }
  }
  // 2. Orders by phone
  if (/my order|order status|where is my|mera order/i.test(t)) {
    const mine = phone ? orders.filter((o) => o.customer.phone.replace(/\D/g, '').endsWith(phone.replace(/\D/g, '').slice(-10))) : []
    if (mine.length) return { text: `I found ${mine.length} order(s) for this number. Latest: ${mine[0].id} — ${STATUS_TEXT[mine[0].status]}. Send an order ID for full details.` }
    return { text: 'Please send your order ID (it looks like ZB-482913). You’ll find it in your invoice email.' }
  }
  // 3. Greetings
  if (/^(hi|hello|hey|salam|assalam|aoa|asalam)/i.test(t)) return { text: 'Wa alaikum assalam! 👋 How can I help — sizes, delivery, returns, or an order ID to track?' }
  // 4. FAQ
  const f = FAQ.find((x) => x.k.test(t))
  if (f) return { text: f.a }
  // 5. Product search: colour/category/price words
  const under = t.match(/under\s*(?:rs\.?\s*)?([\d,]+)/i)
  const words = t.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !['under', 'the', 'and', 'for', 'show', 'have', 'any', 'you', 'want', 'need'].includes(w))
  if (words.length || under) {
    const max = under ? Number(under[1].replace(/,/g, '')) : Infinity
    const hits = products.filter((p) => p.active !== false && p.price <= max && words.every((w) => `${p.name.en} ${p.category}`.toLowerCase().includes(w.replace(/s$/, ''))))
      .slice(0, 3)
    if (hits.length) return { text: `Here’s what I found:\n${hits.map((p) => `• ${p.name.en} — ${money(p.price)} (ID ${p.sku})`).join('\n')}\nReply with an item to get the link.`, products: hits.map((p) => p.id) }
  }
  return { text: 'I can help with order tracking (send your order ID), delivery, returns, sizes, payment and products. What would you like to know?', fallback: true }
}
