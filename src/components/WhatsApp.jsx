import { useEffect, useRef, useState } from 'react'
import { Send, X, CheckCheck, ExternalLink } from 'lucide-react'
import { reply } from '../lib/bot'
import { useDB, useUI } from '../lib/store'
import { useT } from '../lib/i18n'
import { BRAND } from '../lib/config'

const WaIcon = ({ size = 26 }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden fill="currentColor"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.6c.2.2 2.4 3.7 5.8 5.2 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z" /></svg>
)

/* Live preview of the WhatsApp assistant. The real bot runs on the WhatsApp Cloud API
   webhook (api/whatsapp.js) with the same brain, so answers match. */
export default function WhatsApp() {
  const t = useT()
  const ui = useUI()
  const orders = useDB((s) => s.orders)
  const products = useDB((s) => s.products)
  const open = ui.panel === 'chat'
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const end = useRef(null)
  useEffect(() => { if (open && !msgs.length) setMsgs([{ me: false, text: t('chatHello'), at: Date.now() }]) }, [open])
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, typing])
  const send = (s) => {
    const q = (s ?? text).trim()
    if (!q) return
    setText('')
    setMsgs((m) => [...m, { me: true, text: q, at: Date.now() }])
    setTyping(true)
    setTimeout(() => {
      const r = reply(q, { orders, products })
      setTyping(false)
      setMsgs((m) => [...m, { me: false, text: r.text, at: Date.now(), products: r.products }])
    }, 600 + Math.min(1200, q.length * 25))
  }
  const quick = ['Delivery time?', 'Return policy', 'Size guide', ...(orders[0] ? [`Track ${orders[0].id}`] : ['Track my order']), 'Black heels under 7000']
  return (
    <>
      {!open && (
        <button onClick={() => ui.open('chat')} className="fixed z-[54] bottom-20 lg:bottom-5 end-4 h-14 w-14 rounded-full bg-[#25d366] text-white grid place-items-center shadow-xl hover:scale-105 transition" aria-label="Chat on WhatsApp">
          <WaIcon />
        </button>
      )}
      {open && (
        <div className="fixed z-[75] inset-0 sm:inset-auto sm:bottom-4 sm:end-4 sm:w-[380px] sm:h-[600px] sm:max-h-[86vh] flex flex-col bg-[#efeae2] dark:bg-[#0b141a] sm:rounded-3xl overflow-hidden shadow-2xl animate-[fade_.2s]" role="dialog" aria-label="WhatsApp assistant">
          <div className="flex items-center gap-3 px-4 h-16 bg-[#075e54] dark:bg-[#202c33] text-white shrink-0">
            <div className="h-10 w-10 rounded-full bg-[#0f0e0c] grid place-items-center"><svg viewBox="0 0 36 36" className="h-6 w-6"><path d="M7 8h22L9 28h22" fill="none" stroke="#c9a24a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
            <div className="flex-1 min-w-0"><div className="font-semibold leading-tight">Zaba Fashions</div><div className="text-xs opacity-80">{typing ? 'typing…' : 'Assistant · replies instantly'}</div></div>
            <a href={`https://wa.me/${BRAND.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="h-10 w-10 grid place-items-center rounded-full hover:bg-white/10" aria-label="Open in WhatsApp"><ExternalLink size={18} /></a>
            <button onClick={ui.close} className="h-10 w-10 grid place-items-center rounded-full hover:bg-white/10" aria-label="Close"><X size={20} /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-4 grid content-start gap-2 text-[14.5px]">
            <div className="justify-self-center text-[11px] px-3 py-1 rounded-lg bg-[#fff8c5] dark:bg-[#182229] text-[#54656f] dark:text-[#8696a0] text-center max-w-[90%]">Preview of the WhatsApp assistant. It answers questions and looks up orders by ID.</div>
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[85%] px-3 py-2 rounded-lg shadow-sm whitespace-pre-line ${m.me ? 'justify-self-end bg-[#d9fdd3] dark:bg-[#005c4b] text-[#111b21] dark:text-[#e9edef] rounded-tr-none' : 'justify-self-start bg-white dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] rounded-tl-none'}`}>
                {m.text}
                {m.products?.length > 0 && (
                  <div className="mt-2 grid gap-1">{m.products.map((id) => {
                    const p = products.find((x) => x.id === id)
                    return p && <button key={id} onClick={() => { ui.set({ panel: null, quick: id }) }} className="text-start text-[13px] underline text-[#027eb5] dark:text-[#53bdeb]">View {p.name.en}</button>
                  })}</div>
                )}
                <div className="text-[10px] opacity-60 text-end mt-0.5 flex justify-end items-center gap-1">{new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{m.me && <CheckCheck size={13} className="text-[#53bdeb]" />}</div>
              </div>
            ))}
            {typing && <div className="justify-self-start bg-white dark:bg-[#202c33] px-4 py-3 rounded-lg rounded-tl-none flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 rounded-full bg-[#8696a0] animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>}
            <div ref={end} />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar px-3 pb-2 shrink-0">
            {quick.map((q) => <button key={q} onClick={() => send(q)} className="shrink-0 text-[13px] px-3 h-9 rounded-full bg-white dark:bg-[#202c33] text-[#008069] dark:text-[#00a884] border border-[#d1d7db] dark:border-[#2a3942]">{q}</button>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send() }} className="flex gap-2 p-2 bg-[#f0f2f5] dark:bg-[#202c33] shrink-0">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('typeMessage')} className="flex-1 h-11 px-4 rounded-full bg-white dark:bg-[#2a3942] dark:text-[#e9edef] outline-none text-[16px]" />
            <button className="h-11 w-11 rounded-full bg-[#00a884] text-white grid place-items-center" aria-label="Send"><Send size={18} className="rtl:rotate-180" /></button>
          </form>
        </div>
      )}
    </>
  )
}
