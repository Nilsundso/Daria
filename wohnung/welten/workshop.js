import { dialog, button, main, toast } from '../interface.js'
import { panel } from './menu.js'
import { blocks, firing, fire, transfer, selectable } from './blocks.js'
import { swatch } from './pixels.js'

export function workshop(ctx, local) {
  function chest() {
    panel('Vorratstruhe', 'chest')
    main.innerHTML =
      '<p>Die Truhen auf deiner Insel teilen ein persönliches Lager. Die Materialien bleiben dort, auch wenn du die Truhe abbaust. Im Bauraum hat jede Person ihr eigenes Lager.</p>'
    const bag = local.bag,
      stash = local.stash
    let any = false
    for (let id = 1; id < blocks.length; id++) {
      if (!selectable(id) || !(bag[id] || stash[id])) continue
      any = true
      const row = document.createElement('div')
      row.className = 'row supplies'
      const name = document.createElement('span')
      name.textContent =
        blocks[id][0] + ' · ' + (bag[id] || 0) + ' im Gepäck · ' + (stash[id] || 0) + ' im Lager'
      row.append(name)
      swatch(row, id)
      for (const [label, from, to] of [
        ['Einlagern', bag, stash],
        ['Nehmen', stash, bag],
      ]) {
        const b = button(row, label, () => {
          if (!transfer(from, to, id)) return
          ctx.sound.play('place')
          chest()
          ctx.save()
        })
        b.setAttribute('aria-label', label + ' · ' + blocks[id][0])
        b.disabled = !from[id] || to[id] >= 9999
      }
      main.append(row)
    }
    if (!any) {
      const p = document.createElement('p')
      p.textContent =
        'Baue zuerst ein paar Steine oder Holz ab. Du kannst dein gesammeltes Material hier einlagern.'
      main.append(p)
    }
  }
  function oven(message = '') {
    panel('Backofen', 'oven')
    const wood = (local.bag[1] || 0) + (local.bag[13] || 0)
    main.innerHTML =
      '<p>Für jeden Durchgang brauchst du ein Stück Eiche oder Kiefer und einen Rohstoff aus deinem Gepäck. Dein Holzvorrat beträgt ' +
      wood +
      '.</p>'
    if (message) {
      const result = document.createElement('p')
      result.setAttribute('role', 'status')
      result.textContent = message
      main.append(result)
    }
    for (const [index, [ingredient, product, label]] of firing.entries()) {
      const row = document.createElement('div')
      row.className = 'row supplies'
      const text = document.createElement('span')
      text.textContent =
        (local.bag[ingredient] || 0) +
        ' × ' +
        blocks[ingredient][0] +
        ' · ' +
        (local.bag[product] || 0) +
        ' × ' +
        blocks[product][0]
      row.append(text)
      swatch(row, product)
      const b = button(row, label, () => {
        if (!fire(local.bag, index)) return
        ctx.sound.play('cook')
        oven('Fertig! ' + blocks[product][0] + ' liegt in deinem Gepäck.')
        ctx.save()
      })
      b.disabled = !wood || !local.bag[ingredient] || local.bag[product] >= 9999
      main.append(row)
    }
    button(main, 'Kochideen', () => ctx.launch('cooking'))
  }
  function sign(pos, shared) {
    panel('Wegweiser', 'sign')
    const key = pos.join()
    if (shared) {
      main.textContent =
        'Wegweiser bei ' +
        key +
        '. Beschriftungen sind nur im eigenen Spiel sichtbar. Um die Tafel zu beschriften, übernimm das Bauwerk und kehre zum eigenen Spiel zurück.'
      return
    }
    main.innerHTML =
      '<p>Deine Beschriftung erscheint beim Anvisieren und bleibt im lokalen Spielstand. Sie wird beim Abbauen entfernt.</p>'
    const row = document.createElement('label')
    row.className = 'row'
    row.textContent = 'Beschriftung'
    const text = document.createElement('input')
    text.type = 'text'
    text.maxLength = 64
    text.value = local.signs[key] || ''
    row.append(text)
    main.append(row)
    button(main, 'Übernehmen', () => {
      const next = text.value.trim().slice(0, 64)
      if (!local.signs[key] && next && Object.keys(local.signs).length >= 128) {
        main.querySelector('p').textContent =
          'Es gibt schon 128 beschriftete Wegweiser. Lösche zuerst eine Beschriftung.'
        return
      }
      if (next) local.signs[key] = next
      else delete local.signs[key]
      if (ctx.save()) {
        dialog.close()
        toast(next || 'Beschriftung entfernt.')
      }
    })
  }
  return { chest, oven, sign }
}
