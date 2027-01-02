import { $, button, dialog, main, show, toast } from './interface.js'

// Check the entry document, not a separately cached version file. The private
// server marks login responses and never caches protected content offline.
export async function publishedVersion() {
  const page = await fetch('./index.html', {
    cache: 'no-store',
    credentials: 'same-origin',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  })
  if (page.headers.get('X-Zuhause-Login') === '1') throw Error('login')
  if (!page.ok) throw Error('network')
  const version = (await page.text()).match(/<meta name="zuhause-version" content="([a-zA-Z0-9._-]+)"/)
  if (!version) throw Error('version')
  return version[1]
}

export function startApp(ctx) {
  const version = $('meta[name="zuhause-version"]').getAttribute('content')
  const restricted = !!$('meta[name="zuhause-privat"]')
  const standalone = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches
  let install, checking, update, reported
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    install = event
    if (main.dataset.panel === 'app') info()
  })
  addEventListener('appinstalled', () => {
    install = null
    if (main.dataset.panel === 'app') info()
  })
  async function check() {
    if (!checking) {
      checking = publishedVersion()
        .then((latest) => {
          update = latest !== version
          if (update && !reported && !ctx.busy()) {
            toast('Update verfügbar · Menü → App & Zugang')
            reported = true
          }
          document.body.classList.toggle('has-update', update)
          return update ? 'Eine neue Version ist verfügbar.' : 'Du hast die aktuelle Version.'
        })
        .catch((e) => {
          update = false
          document.body.classList.remove('has-update')
          return e.message === 'login'
            ? 'Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an.'
            : 'Update-Prüfung fehlgeschlagen. Prüfe die Verbindung und versuche es erneut.'
        })
        .finally(() => { checking = null })
    }
    return checking
  }
  function info() {
    show('App & Zugang')
    main.dataset.panel = 'app'
    const line = (text) => {
      const p = document.createElement('p')
      p.textContent = text
      main.append(p)
      return p
    }
    if (standalone()) line('Du hast Unser Zuhause über das App-Symbol geöffnet.')
    else {
      line('Android · In Chrome das Menü öffnen und „Installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.')
      line('iPhone · In Safari auf „Teilen“ und „Zu Home-Bildschirm hinzufügen“ tippen. „Als Web-App öffnen“ aktivieren und hinzufügen.')
      if (install) {
        button(main, 'App installieren', async (e) => {
          const prompt = install
          install = null
          e.currentTarget.hidden = true
          try {
            await prompt.prompt()
          } catch {
            line('Bitte verwende das Menü deines Browsers.')
          }
        })
      }
    }
    line('Version ' + version + ' · Neue Inhalte kommen über diese Adresse. Zum Öffnen brauchst du eine Verbindung. Spielstände und hinzugefügte Fotos bleiben lokal.')
    const status = line('')
    status.setAttribute('role', 'status')
    async function refresh() {
      if (retry.disabled) return
      retry.disabled = true
      apply.hidden = true
      status.textContent = 'Suche nach Updates …'
      status.textContent = await check()
      retry.disabled = false
      apply.hidden = !update
    }
    const retry = button(main, 'Auf Updates prüfen', refresh)
    const apply = button(main, 'Speichern & aktualisieren', async () => {
      apply.disabled = true
      await refresh()
      apply.disabled = false
      if (!update || !dialog.open || !apply.isConnected) return
      if (ctx.mode.editing) {
        status.textContent = 'Beende zuerst das Einrichten. Danach kannst du die App aktualisieren.'
        return
      }
      if (ctx.mode.leave && !ctx.mode.leave()) return
      if (!ctx.save()) return
      location.reload()
    })
    if (restricted) {
      line('Deine Verbindung läuft über den privaten Zugang. Die Abmeldung gilt für diese Sitzung und lässt deine lokalen Daten auf dem Gerät.')
      button(main, 'Abmelden', async () => {
        if (!ctx.save() && !confirm('Speichern fehlgeschlagen. Trotzdem abmelden?')) return
        try {
          const result = await fetch('./abmelden', { method: 'POST', signal: AbortSignal.timeout(10000) })
          if (!result.ok && result.status !== 401) throw Error()
          try { localStorage.setItem('zuhause.logout', String(Date.now())) } catch {}
          location.replace('./')
        } catch {
          status.textContent = 'Abmelden fehlgeschlagen. Bitte die Verbindung prüfen und erneut versuchen.'
        }
      })
    } else {
      line('Diese Version hat keinen eigenen Anmeldeschutz. Eine Installation macht die Website nicht privat.')
    }
    refresh()
  }
  ctx.view.appInfo = info
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) check()
  })
  setInterval(() => { if (!document.hidden) check() }, 15 * 60 * 1000)
}
