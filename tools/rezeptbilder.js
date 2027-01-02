// Run this expression on the local apartment preview. It renders all twelve
// existing dishes into one transparent sheet, outside the live frame loop.
// Save the downloaded file as docs/welten/gerichte.png.
(async () => {
  const T = await import('three')
  const { plate } = await import('./wohnung/welten/dishes.js')
  const { recipeBook } = await import('./wohnung/ideas.js')
  const recipes = Object.keys(recipeBook)
  if (recipes.length !== 12) throw Error('Bitte das Raster im Kochbuch anpassen.')
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  const tile = 208
  renderer.setSize(tile * 2, tile * 2)
  const sheet = document.createElement('canvas')
  sheet.width = tile * 4
  sheet.height = tile * 3
  const paint = sheet.getContext('2d')
  const scene = new T.Scene()
  const key = new T.DirectionalLight(0xffefd7, 2.45)
  key.position.set(-1.05, 2.4, .45)
  scene.add(key, new T.HemisphereLight(0xfffef9, 0xffc7af, 1.91))
  const camera = new T.OrthographicCamera(-.18, .18, .18, -.18, .05, 8)
  for (const [i, id] of recipes.entries()) {
    const dish = new T.Group()
    const { y } = plate(dish, id)
    scene.add(dish)
    camera.zoom = id === 'raspberry' ? 1.39 : id === 'crumble' ? 1.29 : 1
    camera.updateProjectionMatrix()
    camera.position.set(.5, id === 'raspberry' ? 1.14 : 2.19, 1.62)
    camera.lookAt(0, y * .72 + (id === 'pancakes' ? .022 : .004), 0)
    renderer.render(scene, camera)
    paint.drawImage(renderer.domElement, i%4*tile, Math.floor(i/4)*tile, tile, tile)
    scene.remove(dish)
  }
  renderer.dispose()
  renderer.forceContextLoss()
  const link = document.createElement('a')
  link.download = 'gerichte.png'
  link.href = sheet.toDataURL('image/png')
  link.click()
})()
