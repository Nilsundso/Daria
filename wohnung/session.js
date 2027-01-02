// Injected by tools/privat.py into authenticated documents only. The server
// independently authorizes every request, including direct media links.
;(() => {
  const page = document.documentElement
  const seconds = Number(document.querySelector('meta[name="zuhause-privat"]').content)
  const shield = document.createElement('style')
  shield.textContent = [
    'html[data-lock] {background: #fffaf0 !important}',
    'html[data-lock] body {display: none !important}',
    'html[data-lock]::before {content:attr(data-lock);display:block;text-align:center;padding:30vh 16px 0;color:#214d47;font:18px/1.5 system-ui}',
  ].join('\n')
  document.head.append(shield)
  const lock = (text = 'Anmeldung wird geprüft …') => page.setAttribute('data-lock', text)
  let timer, pending, leaving = false
  function leave() {
    if (leaving) return
    leaving = true
    lock()
    location.replace('/')
  }
  function schedule(remaining) {
    clearTimeout(timer)
    timer = setTimeout(verify, Math.min(remaining + 1, 120) * 1000)
  }
  async function verify() {
    if (leaving || pending || document.hidden) return
    pending = true
    try {
      const result = await fetch('/sitzung', { cache: 'no-store', signal: AbortSignal.timeout(9000) })
      if (result.status === 401) return leave()
      if (!result.ok) throw Error()
      const current = await result.json()
      if (!(current.seconds > 0)) throw Error()
      schedule(current.seconds)
      if (!document.hidden) page.removeAttribute('data-lock')
    } catch {
      lock('Keine Verbindung. Die Wohnung öffnet sich wieder, sobald der Zugang erreichbar ist.')
      timer = setTimeout(verify, 6000)
    } finally {
      pending = false
    }
  }
  schedule(seconds)
  addEventListener('pagehide', () => { lock() })
  addEventListener('pageshow', (e) => { if (e.persisted) verify() })
  addEventListener('storage', (e) => { if (e.key === 'zuhause.logout') leave() })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) lock()
    else verify()
  })
  addEventListener('online', verify)
})()
