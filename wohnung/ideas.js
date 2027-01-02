// Each entry has a category, title, duration, short description, supplies and steps.
const dates = [
  [
    'Daheim',
    'Küchentanz',
    15,
    'Zwei Lieblingslieder und ein gemeinsamer Schlussakkord.',
    'Handy oder Plattenspieler, etwas Platz',
    'Sucht heimlich je ein Lied aus, das euch an den anderen erinnert.',
    'Schiebt die Stühle zur Seite und tanzt nacheinander zu beiden Liedern. Wer das Lied gewählt hat, führt.',
    'Erzählt euch, an welchen Moment ihr dabei gedacht habt. Wählt gemeinsam einen dritten Song als Zugabe.',
  ],
  [
    'Daheim',
    'Ein Kino für zwei',
    30,
    'Ein eigener Kurzfilmabend mit selbst gemachten Tickets.',
    'Papier, Stifte, Popcorn und zwei kurze Filme',
    'Jeder sucht einen Kurzfilm von höchstens zehn Minuten aus.',
    'Malt je eine Eintrittskarte mit einem Hinweis auf die Handlung und tauscht die Karten.',
    'Macht es euch mit Popcorn gemütlich. Ratet vor jedem Film, was passieren wird.',
  ],
  [
    'Daheim',
    'Blindverkostung',
    20,
    'Wer erkennt die Lieblingssnacks am Geschmack?',
    'Sechs vertraute Snacks, zwei kleine Teller und Wasser',
    'Klärt vorher, was ihr beide mögt und vertragt. Jeder sucht drei kleine Kostproben aus.',
    'Einer schließt die Augen und probiert, der andere gibt nach und nach Hinweise. Trinkt dazwischen Wasser.',
    'Tauscht die Rollen. Kombiniert eure zwei Favoriten zu einem gemeinsamen Snack.',
  ],
  [
    'Draußen',
    'Auf Herzenssuche',
    40,
    'Eine Fotosafari mit fünf kleinen Fundstücken.',
    'Handy mit Kamera und bequeme Schuhe',
    'Sucht euch eine Runde um den Block und stellt einen Timer auf 25 Minuten.',
    'Entdeckt fünf Herzen in Blättern, Schatten oder Häuserfassaden und fotografiert sie.',
    'Zeigt euch die Bilder und gebt dem schönsten einen Namen für euer Fotoalbum.',
  ],
  [
    'Draußen',
    'Picknick zum Sonnenuntergang',
    60,
    'Eine Decke, ein warmer Kakao und der letzte Sonnenstrahl.',
    'Decke, Thermoskanne mit Kakao, zwei Becher, Kekse',
    'Schaut nach, wann die Sonne untergeht. Packt den Kakao ein und geht rechtzeitig zu einem ruhigen Platz mit Blick nach Westen.',
    'Breitet die Decke aus und schenkt euch ein. Wer entdeckt zuerst drei verschiedene Farben am Himmel?',
    'Erzählt euch auf dem Heimweg, welcher kleine Moment heute besonders schön war.',
  ],
  [
    'Draußen',
    'Spaziergang per Münzwurf',
    30,
    'An jeder Kreuzung entscheidet der Zufall.',
    'Münze und Handy für den Rückweg',
    'Legt fest, dass Kopf für links und Zahl für rechts steht.',
    'Werft an jeder sicheren Abzweigung die Münze. Sucht unterwegs die schönste Haustür oder den kleinsten Garten.',
    'Dreht nach 15 Minuten um. Findet ihr ohne Karte zurück?',
  ],
  [
    'Kreativ',
    'Unsere Post aus der Zukunft',
    25,
    'Zwei Postkarten von einer Reise, die es noch gar nicht gab.',
    'Zwei Karten, Stifte und ein Umschlag',
    'Einigt euch auf ein Traumziel und stellt euch vor, es wäre euer letzter Urlaubstag.',
    'Zeichnet vorne einen Lieblingsort und beschreibt hinten die lustigste Panne der Reise.',
    'Lest euch die Karten vor. Legt sie bis zum nächsten 18. August in einen Umschlag.',
  ],
  [
    'Kreativ',
    'Porträt ohne Hinsehen',
    15,
    'Zwei Porträts voller krummer Linien und sehr viel Lachen.',
    'Papier, dicke Stifte und ein Timer',
    'Setzt euch gegenüber und stellt zwei Minuten ein.',
    'Zeichnet einander, ohne auf das Blatt zu schauen oder den Stift abzusetzen.',
    'Tauscht die Blätter und ergänzt je ein farbiges Detail. Gebt den Bildern einen Ausstellungstitel.',
  ],
  [
    'Kreativ',
    'Ein Foto wie damals',
    35,
    'Stellt ein Lieblingsbild aus dem Fotoalbum nach.',
    'Ein gemeinsames Foto, Handy mit Selbstauslöser und ein paar Requisiten',
    'Sucht ein Foto, auf dem ihr beide zu sehen seid. Achtet auf die Haltung, das Licht und den Hintergrund.',
    'Baut die Szene mit Dingen aus eurer Wohnung nach. Improvisiert ruhig bei den Kostümen.',
    'Fotografiert die Szene und macht zum Schluss eine zweite, möglichst alberne Version.',
  ],
  [
    'Spielabend',
    'Sofa-Cup',
    45,
    'Drei kurze Runden mit selbst erfundenen Preisen.',
    'Konsole, zwei Controller, ein Spiel für zwei und ein Zettel',
    'Sucht euch im Spieleregal einen gemeinsamen Favoriten aus.',
    'Spielt drei Runden. Wechselt nach jeder Runde die Figuren oder die Strecke.',
    'Vergebt neben dem Sieg auch einen Preis für die witzigste Aktion. Wer gewinnt, sucht den nächsten Snack aus.',
  ],
  [
    'Spielabend',
    'Das geheime Geräusch',
    15,
    'Wie gut kennt ihr die Geräusche eurer Wohnung?',
    'Handy mit Aufnahmefunktion und Kopfhörer',
    'Nehmt getrennt je drei kurze Alltagsgeräusche auf, etwa einen Reißverschluss oder das Umblättern einer Seite.',
    'Spielt euch die Aufnahmen abwechselnd vor. Nach dem ersten Versuch dürft ihr den Raum verraten.',
    'Wer etwas errät, darf es selbst nachmachen. Nehmt zum Abschluss ein Duett auf.',
  ],
  [
    'Spielabend',
    'Fünf Sekunden Musik',
    25,
    'Erratet Songs aus eurer gemeinsamen Playlist.',
    'Eure Playlist, Lautsprecher und Stift',
    'Jeder wählt fünf Lieder aus, ohne dem anderen die Titel zu zeigen.',
    'Spielt abwechselnd nur die ersten fünf Sekunden vor. Für Titel und Interpret gibt es je einen Punkt.',
    'Hört das Lied mit der schönsten gemeinsamen Erinnerung noch einmal ganz an.',
  ],
]
const recipes = {
  lemon: [
    'Schnell',
    'Zitronen-Spaghetti',
    20,
    'Cremig mit Zitrone, Parmesan und schwarzem Pfeffer.',
    '200 g Spaghetti, 1 Bio-Zitrone, 40 g Parmesan, 2 EL Olivenöl, Salz und Pfeffer',
    'Spaghetti nach Packungsangabe in Salzwasser kochen. Vor dem Abgießen eine Tasse Kochwasser auffangen.',
    'Zitrone heiß waschen. Die Schale fein abreiben und eine Hälfte auspressen. Parmesan reiben.',
    'Nudeln abseits der Hitze mit Öl, Abrieb, Parmesan und 4 EL Kochwasser vermengen. Mit Zitronensaft, Pfeffer und Salz abschmecken.',
  ],
  wraps: [
    'Schnell',
    'Knusprige Bohnen-Wraps',
    15,
    'Goldbraun geröstet, mit Mais und geschmolzenem Käse.',
    '2 große Tortillas, 150 g abgetropfte Kidneybohnen aus der Dose, 80 g Mais, 60 g geriebener Gouda, 2 EL Salsa, 1 TL Öl',
    'Bohnen mit einer Gabel leicht zerdrücken. Mit Mais und Salsa mischen.',
    'Jeweils eine Tortillahälfte mit Bohnen und Käse belegen. Die freie Seite darüberklappen.',
    'In einer leicht geölten Pfanne bei mittlerer Hitze pro Seite 2–3 Minuten braten und in Dreiecke schneiden.',
  ],
  peanut: [
    'Schnell',
    'Erdnussnudeln mit Gurke',
    20,
    'Warme Nudeln, kühle Gurkenstreifen und ein Spritzer Limette.',
    '180 g Mie-Nudeln, ½ Gurke, 2 EL Erdnussmus, 2 EL Sojasauce, 1 EL Limettensaft und 1 Frühlingszwiebel',
    'Nudeln nach Packungsangabe garen. Etwas Kochwasser aufheben.',
    'Erdnussmus mit Sojasauce, Limettensaft und 3 EL warmem Kochwasser glatt rühren.',
    'Gurke in Streifen und Frühlingszwiebel in Ringe schneiden. Nudeln mit der Sauce mischen und mit dem Gemüse anrichten.',
  ],
  gnocchi: [
    'Aus dem Ofen',
    'Gnocchi vom Blech',
    30,
    'Mit saftigen Tomaten und geröstetem Feta.',
    '400 g frische Gnocchi, 250 g Kirschtomaten, 1 kleine Zucchini, 120 g Feta, 2 EL Olivenöl, 1 TL Oregano und Pfeffer',
    'Backofen auf 200 °C Umluft vorheizen. Zucchini in dünne Halbmonde schneiden und Tomaten halbieren.',
    'Gnocchi und Gemüse mit Öl, Pfeffer und Oregano auf einem Blech verteilen. Feta darüberbröseln.',
    '20–25 Minuten backen, bis die Gnocchi goldbraun und das Gemüse weich sind. Nach der Hälfte einmal wenden.',
  ],
  flatbread: [
    'Aus dem Ofen',
    'Flammkuchen zu zweit',
    25,
    'Jeder belegt seine Hälfte mit Apfel, Zwiebeln und Brie.',
    '1 Rolle Flammkuchenteig, 100 g Schmand, 1 kleiner Apfel, 1 rote Zwiebel, 80 g Brie, 1 TL Thymian und Pfeffer',
    'Backofen auf 220 °C Ober- und Unterhitze vorheizen. Apfel entkernen und zusammen mit Zwiebel und Brie dünn schneiden.',
    'Teig auf Backpapier ausrollen, mit Schmand bestreichen und pfeffern. Belegt eure Hälften nach Lust und Laune.',
    'Mit Thymian bestreuen und etwa 12–15 Minuten knusprig backen. In Stücke schneiden und die Hälften tauschen.',
  ],
  sweetPotato: [
    'Aus dem Ofen',
    'Süßkartoffeln mit Kräuterdip',
    45,
    'Weiche Ofenkartoffeln mit würzigen Kichererbsen.',
    '2 kleine Süßkartoffeln, 150 g abgetropfte Kichererbsen aus der Dose, 1 EL Öl, 1 TL Paprikapulver, 150 g Joghurt, 2 EL Schnittlauch, Salz',
    'Ofen auf 200 °C Umluft vorheizen. Kartoffeln waschen und längs halbieren. Mit etwas Öl einreiben und mit der Schnittseite nach unten auf ein Blech legen.',
    'Nach 15 Minuten Kichererbsen mit dem restlichen Öl, Paprika und Salz mischen und dazugeben. Weitere 20 Minuten backen, bis die Kartoffeln weich sind.',
    'Joghurt mit gehacktem Schnittlauch und Salz verrühren. Kartoffeln umdrehen, mit der Gabel auflockern und mit Dip und Kichererbsen servieren.',
  ],
  dal: [
    'Ein Topf',
    'Rotes Linsen-Dal',
    30,
    'Wärmend mit Kokosmilch und Ingwer.',
    '150 g rote Linsen, 1 Zwiebel, 1 TL geriebener Ingwer, 2 TL Currypulver, 1 EL Öl, 200 ml Kokosmilch, 350 ml Gemüsebrühe, ½ Limette',
    'Linsen in einem Sieb abspülen. Zwiebel klein würfeln und in Öl glasig anschwitzen.',
    'Ingwer und Curry kurz mitrösten. Linsen, Kokosmilch und Brühe zugeben und aufkochen.',
    'Bei kleiner Hitze 18–20 Minuten köcheln lassen, bis die Linsen weich sind. Ab und zu umrühren, bei Bedarf Wasser ergänzen und mit Limette abschmecken.',
  ],
  rice: [
    'Ein Topf',
    'Tomatenreis mit Spinat',
    30,
    'Ein würziger Reis mit frischem Blattspinat und Feta.',
    '150 g Langkornreis, 1 Zwiebel, 1 EL Olivenöl, 200 g gehackte Tomaten, 250 ml Gemüsebrühe, 100 g Babyspinat, 80 g Feta',
    'Zwiebel würfeln und im Öl anschwitzen. Reis kurz mitrösten.',
    'Tomaten und Brühe dazugeben und aufkochen. Zugedeckt bei kleiner Hitze etwa 18 Minuten garen, bis der Reis weich ist. Bei Bedarf etwas Wasser ergänzen.',
    'Spinat waschen, unterheben und 2 Minuten zusammenfallen lassen. Feta darüberbröseln.',
  ],
  leek: [
    'Ein Topf',
    'Kartoffel-Lauch-Suppe',
    35,
    'Samtig püriert mit Muskat und knusprigem Brot.',
    '350 g mehligkochende Kartoffeln, 1 Stange Lauch, 1 EL Butter, 500 ml Gemüsebrühe, 60 ml Sahne, Muskat, Salz und 2 Scheiben Brot',
    'Kartoffeln schälen und klein würfeln. Lauch längs aufschneiden, gründlich waschen und in Ringe schneiden.',
    'Lauch in Butter 3 Minuten anschwitzen. Kartoffeln und Brühe zufügen und etwa 20 Minuten weich kochen.',
    'Vom Herd nehmen, Sahne zugeben und vorsichtig pürieren. Mit Muskat und Salz abschmecken. Dazu das Brot toasten.',
  ],
  crumble: [
    'Süßes',
    'Apfel-Zimt-Crumble',
    35,
    'Warme Äpfel unter einer Haferkruste.',
    '2 Äpfel, 40 g Haferflocken, 30 g Mehl, 35 g kalte Butter, 25 g Zucker und ½ TL Zimt',
    'Backofen auf 190 °C Ober- und Unterhitze vorheizen. Äpfel entkernen, klein würfeln und mit Zimt in eine kleine Auflaufform geben.',
    'Haferflocken, Mehl, Butter und Zucker mit den Fingern zu Streuseln verkneten. Über die Äpfel geben.',
    'Etwa 25 Minuten goldbraun backen. Vor dem Servieren kurz abkühlen lassen.',
  ],
  pancakes: [
    'Süßes',
    'Bananen-Pancakes',
    20,
    'Kleine Pfannkuchen mit frischen Beeren.',
    '1 reife Banane, 1 Ei, 80 g Mehl, 80 ml Milch, ½ TL Backpulver, 1 EL Öl und 100 g Beeren',
    'Banane zerdrücken und mit Ei und Milch verrühren.',
    'Mehl und Backpulver mischen, kurz unterrühren und die Pfanne mit etwas Öl bei mittlerer Hitze erwärmen.',
    'Pro Pancake 2 EL Teig in die Pfanne geben. Je Seite etwa 2–3 Minuten vollständig durchbacken und mit gewaschenen Beeren servieren.',
  ],
  raspberry: [
    'Süßes',
    'Himbeertraum im Glas',
    10,
    'Joghurt, frische Himbeeren und knusprige Keksstücke.',
    '250 g griechischer Joghurt, 150 g frische Himbeeren, 4 Butterkekse, 1 TL Honig und 1 TL Zitronensaft',
    'Himbeeren waschen und einige zur Seite legen. Den Rest mit Zitronensaft leicht zerdrücken.',
    'Joghurt mit Honig verrühren. Kekse grob zerbröseln.',
    'Joghurt und Himbeeren abwechselnd in zwei Gläser schichten. Kurz vor dem Essen mit Keksstücken und den restlichen Himbeeren garnieren.',
  ],
}

// These keys, independent of the displayed titles and filters, are saved
// with cooking orders and meals. Recipe texts stay in one place.
export const recipeBook = Object.freeze(
  Object.fromEntries(
    Object.entries(recipes).map(([id, [category, title, time]]) => [id, { category, title, time }]),
  ),
)

export function renderIdeas(main, id, prepare) {
  const cooking = id === 'cooking'
  const items = cooking ? Object.values(recipes) : dates
  // Use the unfiltered order from tools/rezeptbilder.js for the 4 × 3 sheet.
  const picture = (item) => {
    if (!cooking) return ''
    const index = items.indexOf(item)
    const x = (index % 4) * 100 / 3, y = Math.floor(index / 4) * 50
    return `<span aria-hidden="true" class="dish-picture" style="background-position:${x}% ${y}%"></span>`
  }
  const categories = ['Alle', ...new Set(items.map((item) => item[0]))]
  const dialog = main.closest('dialog')
  let filter = 'Alle',
    last
  const matches = () => items.filter((item) => filter === 'Alle' || item[0] === filter)
  function surprise() {
    const pool = matches().filter((item) => item !== last)
    detail(pool[Math.floor(Math.random() * pool.length)])
  }
  function overview(back = false) {
    const list = matches()
    main.innerHTML = `
     <div class="filters" role="group" aria-label="Kategorien">
       ${categories.map((c) => `<button aria-pressed="${filter === c}">${c}</button>`).join('')}
     </div>
     <div class="idea-count"><span role="status">${list.length} ${
      cooking ? 'Rezepte für zwei' : 'Ideen für euch'
    }</span><button class="surprise">Überrasch uns</button></div>
     <div class="idea-grid">${list
       .map(
         ([category, title, time, description], i) => `
       <button data-group="${categories.indexOf(category)}">
         ${picture(list[i])}
         <span class="meta">${category} · ${time} Min.</span><strong>${title}</strong>
         <span>${description}</span>
       </button>`,
       )
       .join('')}</div>`
    const filters = main.querySelectorAll('.filters button')
    filters.forEach(
      (b, i) =>
        (b.onclick = () => {
          filter = categories[i]
          overview()
        }),
    )
    main.querySelector('.surprise').onclick = surprise
    const cards = main.querySelectorAll('.idea-grid button')
    cards.forEach((b, i) => (b.onclick = () => detail(list[i])))
    dialog.scrollTop = 0
    if (back) cards[list.indexOf(last)]?.focus()
    else main.querySelector('.filters [aria-pressed=true]').focus({ preventScroll: true })
  }
  function detail(item) {
    last = item
    const [category, title, time, description, supplies, ...steps] = item
    main.innerHTML = `
     <button class="back">← Zur Auswahl</button>
     <article data-group="${categories.indexOf(category)}">
       ${picture(item)}
       <div class="meta">${category} · ${time} Min.</div>
       <h3 tabindex="-1">${title}</h3>
       <p>${description}</p>
       <h4>${cooking ? 'Zutaten für zwei' : 'Das braucht ihr'}</h4>
       <p>${supplies}</p>
       <h4>${cooking ? 'Zubereitung' : 'So geht’s'}</h4>
       <ol>${steps.map((step) => `<li>${step}</li>`).join('')}</ol>
     </article>
     <button class="surprise">${cooking ? 'Anderes Rezept' : 'Andere Idee'}</button>`
    main.querySelector('.back').onclick = () => overview(true)
    if (cooking && prepare) {
      const key = Object.keys(recipes).find((k) => recipes[k] === item)
      const cook = document.createElement('button')
      cook.className = 'prepare'
      cook.textContent = 'Dieses Rezept zusammen kochen'
      cook.setAttribute('aria-label', cook.textContent)
      cook.onclick = () => prepare(key)
      main.querySelector('article p').after(cook)
    }
    main.querySelector('.surprise').onclick = surprise
    dialog.scrollTop = 0
    main.querySelector('h3').focus({ preventScroll: true })
  }
  overview()
}
