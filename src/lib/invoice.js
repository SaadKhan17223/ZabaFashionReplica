import { fmt } from './fmt.js'
import { BRAND } from './brand.js'

// Builds a branded A4 PDF invoice in the browser (jsPDF is loaded only when needed).
export async function invoicePdf(order) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  // Note: jsPDF's default fonts cover Latin text; currencies use codes, not symbols.
  const m = (v) => fmt(v, order.currency, order.rates).replace('£', 'GBP ').replace('$', 'USD ')
  doc.setFillColor(15, 14, 12); doc.rect(0, 0, W, 92, 'F')
  doc.setDrawColor(201, 162, 74); doc.setLineWidth(4); doc.setLineCap('round'); doc.setLineJoin('round')
  doc.lines([[22, 0], [-20, 24], [22, 0]], 40, 34)
  doc.setTextColor(241, 236, 228); doc.setFont('times', 'normal'); doc.setFontSize(22); doc.text('Z A B A', 76, 52)
  doc.setTextColor(201, 162, 74); doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.text('F A S H I O N S', 77, 64)
  doc.setTextColor(241, 236, 228); doc.setFontSize(9)
  doc.text([BRAND.city, BRAND.phone, BRAND.email], W - 40, 38, { align: 'right' })

  doc.setTextColor(168, 130, 46); doc.setFontSize(9); doc.text('INVOICE', 40, 130)
  doc.setTextColor(27, 24, 20); doc.setFont('times', 'normal'); doc.setFontSize(24); doc.text(order.id, 40, 156)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(95, 89, 80)
  const date = new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  doc.text([`Date: ${date}`, `Payment: ${order.paymentLabel}`, `Status: ${order.status}`], W - 40, 130, { align: 'right' })

  doc.setTextColor(27, 24, 20); doc.setFont('helvetica', 'bold'); doc.text('Bill to', 40, 196)
  doc.setFont('helvetica', 'normal'); doc.setTextColor(95, 89, 80)
  const a = order.address
  doc.text([order.customer.name, order.customer.email, order.customer.phone, `${a.street}, ${a.city}`].filter(Boolean), 40, 212)

  let y = 290
  doc.setFillColor(247, 244, 239); doc.rect(40, y - 16, W - 80, 24, 'F')
  doc.setTextColor(27, 24, 20); doc.setFont('helvetica', 'bold')
  doc.text('Item', 50, y); doc.text('Size', 330, y); doc.text('Qty', 380, y); doc.text('Price', 440, y, { align: 'right' }); doc.text('Amount', W - 50, y, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  order.items.forEach((l) => {
    y += 26
    if (y > 740) { doc.addPage(); y = 60 }
    doc.setTextColor(27, 24, 20); doc.text(doc.splitTextToSize(`${l.name}${l.color ? ` - ${l.color}` : ''}  (${l.sku})`, 260)[0], 50, y)
    doc.setTextColor(95, 89, 80); doc.text(String(l.size), 330, y); doc.text(String(l.qty), 380, y)
    doc.text(m(l.price), 440, y, { align: 'right' }); doc.setTextColor(27, 24, 20); doc.text(m(l.price * l.qty), W - 50, y, { align: 'right' })
    doc.setDrawColor(230, 225, 218); doc.setLineWidth(0.5); doc.line(40, y + 10, W - 40, y + 10)
  })
  y += 36
  const row = (k, v, bold) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(bold ? 12 : 10); doc.text(k, 360, y); doc.text(v, W - 50, y, { align: 'right' }); y += bold ? 22 : 18 }
  row('Subtotal', m(order.subtotal))
  if (order.discount) row(`Discount (${order.coupon})`, `-${m(order.discount)}`)
  row('Delivery', order.shipping ? m(order.shipping) : 'Free')
  row('Total', m(order.total), true)

  doc.setFontSize(8); doc.setTextColor(138, 131, 120)
  doc.text('Thank you for shopping with Zaba Fashions. Returns accepted within 7 days of delivery in original condition.', 40, 800)
  return doc
}
