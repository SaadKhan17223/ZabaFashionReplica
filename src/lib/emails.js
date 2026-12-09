import { fmt } from './fmt.js'
import { BRAND } from './brand.js'

// Email-safe HTML (tables + inline styles). The same templates are used by the
// phase-2 server function that sends through Resend; there the logo is a hosted PNG.
export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="148" height="40" viewBox="0 0 148 40"><path d="M6 8h22L8 32h22" fill="none" stroke="#c9a24a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="40" y="27" font-family="Georgia,serif" font-size="20" letter-spacing="5" fill="#f1ece4">ZABA</text><text x="41" y="37" font-family="Arial,sans-serif" font-size="6.5" letter-spacing="3.2" fill="#c9a24a">FASHIONS</text></svg>`
const logo = (url) => (url ? `<img src="${url}" width="148" height="40" alt="Zaba Fashions" style="display:block">` : LOGO_SVG)
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

function shell(inner, logoUrl) {
  return `<table width="100%" cellpadding="0" cellspacing="0" style="background:#efebe5;padding:24px 0;font-family:Arial,Helvetica,sans-serif;color:#1b1814">
<tr><td align="center"><table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td style="background:#0f0e0c;padding:22px 28px">${logo(logoUrl)}</td></tr>
${inner}
<tr><td style="background:#0f0e0c;color:#9a9286;font-size:12px;line-height:18px;padding:18px 28px">
${BRAND.name} · ${BRAND.city}<br>${BRAND.phone} · ${BRAND.email}<br>Need help? Reply to this email or message us on WhatsApp ${BRAND.whatsapp}.</td></tr>
</table></td></tr></table>`
}

export function invoiceEmail(order, logoUrl) {
  const m = (v) => fmt(v, order.currency, order.rates)
  const rows = order.items.map((l) => `<tr>
<td style="padding:10px 0;border-bottom:1px solid #eee;font-size:14px">${esc(l.name)}<br><span style="color:#8a8378;font-size:12px">SKU ${esc(l.sku)}${l.color ? ` · ${esc(l.color)}` : ''} · Size ${esc(l.size)}</span></td>
<td align="center" style="padding:10px 0;border-bottom:1px solid #eee;font-size:14px">${l.qty}</td>
<td align="right" style="padding:10px 0;border-bottom:1px solid #eee;font-size:14px;white-space:nowrap">${m(l.price * l.qty)}</td></tr>`).join('')
  const a = order.address
  const html = shell(`
<tr><td style="padding:28px 28px 8px"><div style="font-size:12px;letter-spacing:2px;color:#a8822e">INVOICE</div>
<div style="font-family:Georgia,serif;font-size:26px;margin:6px 0 4px">Thank you, ${esc(order.customer.name.split(' ')[0])}.</div>
<div style="font-size:14px;color:#5f5950">Your order is confirmed. We will message you when it ships.</div></td></tr>
<tr><td style="padding:14px 28px"><table width="100%" style="font-size:13px;color:#5f5950"><tr>
<td><b style="color:#1b1814">Invoice / Order</b><br>${order.id}</td>
<td><b style="color:#1b1814">Date</b><br>${new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
<td><b style="color:#1b1814">Payment</b><br>${esc(order.paymentLabel)}</td></tr></table></td></tr>
<tr><td style="padding:6px 28px"><table width="100%" cellpadding="0" cellspacing="0">
<tr><td style="font-size:12px;color:#8a8378;padding-bottom:6px">Item</td><td align="center" style="font-size:12px;color:#8a8378">Qty</td><td align="right" style="font-size:12px;color:#8a8378">Amount</td></tr>${rows}
<tr><td colspan="2" style="padding-top:12px;font-size:14px">Subtotal</td><td align="right" style="padding-top:12px;font-size:14px">${m(order.subtotal)}</td></tr>
${order.discount ? `<tr><td colspan="2" style="font-size:14px;color:#2f7d4a">Discount (${esc(order.coupon)})</td><td align="right" style="font-size:14px;color:#2f7d4a">−${m(order.discount)}</td></tr>` : ''}
<tr><td colspan="2" style="font-size:14px">Delivery</td><td align="right" style="font-size:14px">${order.shipping ? m(order.shipping) : 'Free'}</td></tr>
<tr><td colspan="2" style="padding-top:10px;font-size:18px;font-weight:bold">Total</td><td align="right" style="padding-top:10px;font-size:18px;font-weight:bold">${m(order.total)}</td></tr>
</table></td></tr>
<tr><td style="padding:20px 28px"><table width="100%" style="background:#f7f4ef;font-size:13px;line-height:19px"><tr><td style="padding:14px">
<b>Delivering to</b><br>${esc(order.customer.name)}<br>${esc(a.street)}, ${esc(a.city)}<br>${esc(order.customer.phone)}${a.lat ? `<br><span style="color:#8a8378">Pin: ${a.lat.toFixed(5)}, ${a.lng.toFixed(5)}</span>` : ''}
</td></tr></table></td></tr>
<tr><td style="padding:0 28px 28px"><a href="#track-${order.id}" style="display:inline-block;background:#0f0e0c;color:#c9a24a;text-decoration:none;padding:12px 22px;font-size:14px">Track your order</a></td></tr>`, logoUrl)
  return { to: order.customer.email, subject: `Your Zaba Fashions invoice ${order.id}`, html, kind: 'invoice', orderId: order.id }
}

export function recoveryEmail(user, code) {
  return { to: user.email, kind: 'recovery', subject: 'Your Zaba password reset code', html: shell(`
<tr><td style="padding:28px"><div style="font-family:Georgia,serif;font-size:24px">Reset your password</div>
<p style="font-size:14px;color:#5f5950">Hi ${esc(user.name)}, use this code to reset your password. It expires in 15 minutes.</p>
<div style="font-size:32px;letter-spacing:10px;font-weight:bold;background:#f7f4ef;padding:16px;text-align:center">${code}</div>
<p style="font-size:12px;color:#8a8378">If you didn’t ask for this, you can ignore this email.</p></td></tr>`) }
}

export function welcomeEmail(user) {
  return { to: user.email, kind: 'welcome', subject: 'Welcome to Zaba Fashions', html: shell(`
<tr><td style="padding:28px"><div style="font-family:Georgia,serif;font-size:24px">Welcome, ${esc(user.name)}.</div>
<p style="font-size:14px;color:#5f5950">Your account is ready. Use <b>WELCOME15</b> for 15% off your first order.</p></td></tr>`) }
}

export function statusEmail(order, status) {
  return { to: order.customer.email, kind: 'status', subject: `Order ${order.id}: ${status}`, html: shell(`
<tr><td style="padding:28px"><div style="font-family:Georgia,serif;font-size:24px">Your order is ${esc(status.toLowerCase())}.</div>
<p style="font-size:14px;color:#5f5950">Order ${order.id} · ${order.items.length} item(s).</p></td></tr>`) }
}
