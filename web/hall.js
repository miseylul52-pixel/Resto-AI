let chair = 0
window.resetChair = () => (chair = 0)
const css = document.createElement('style')
css.textContent = `
#hall{position:fixed;inset:0;z-index:10;background:#241911;color:#fff;overflow:hidden;isolation:isolate}
#hall canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
#hall nav,#hall section{position:absolute;left:0;right:0;padding:18px max(16px,4vw);display:flex;align-items:center;gap:9px;pointer-events:none}
#hall nav{top:0;padding-top:max(18px,env(safe-area-inset-top));background:linear-gradient(#170e0cbd,transparent)}
#hall section{bottom:0;justify-content:center;flex-wrap:wrap;padding-bottom:max(24px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#120e0ad9)}
#hall button,#hall input{pointer-events:auto;border:1px solid #ffffff70;background:#151c1bca;color:white;border-radius:24px;padding:11px 16px}
#hall .gold{background:#ffdb96;color:#40250d;border:none}
#hall p{width:100%;text-align:center;margin:0;text-shadow:0 1px 4px black}
#hall form{width:min(570px,100%);background:#15352fee;padding:15px;border-radius:20px;pointer-events:auto}
#hall input{background:white;color:#222;width:100%;margin:10px 0;font-size:16px}
#hall .spot{position:absolute;transform:translate(-50%,-50%);box-shadow:0 0 0 6px #ffffff45;background:#fff3d9;color:#502b14;font-size:14px;white-space:nowrap;padding:10px 13px}
#hall nav b{margin-right:auto;font:21px Georgia}
@media(max-width:520px){#hall button{padding:10px;font-size:13px}#hall nav b{font-size:17px}}
`
document.head.append(css)
// Ofitsiantning salomi — 3D zalga kirganda ovoz chiqarib aytiladi
function waiterGreeting() {
  const dish = menu()[0],
    count = basket.reduce((a, b) => a + b, 0)
  return count
    ? 'Assalomu alaykum! Savatingiz tayyor. Buyurtmani ko‘rib chiqamizmi?'
    : 'Assalomu alaykum! ' +
        places[i][0] +
        'ga xush kelibsiz! Bugun sizga ' +
        dish[0] +
        'ni tavsiya qilaman. Bir porsiyasi ' +
        money(dish[1]) +
        '.'
}
function visit(photo = false) {
  window.ttsUnlock?.() // tugma bosilgan zahoti ovozga ruxsat olamiz
  let preload = new Image()
  preload.src = 'host' + i + '.jpg'
  box.close()
  let T = window.THREE,
    r
  let surface = document.createElement('canvas')
  try {
    r =
      surface.getContext('webgl2') || surface.getContext('webgl')
        ? new T.WebGLRenderer({ canvas: surface, antialias: true })
        : soft3d(T)
  } catch {
    r = soft3d(T)
  }
  const h = document.createElement('div')
  h.id = 'hall'
  document.body.append(h)
  document.body.style.overflow = 'hidden'
  h.append(r.domElement)
  h.insertAdjacentHTML(
    'beforeend',
    '<nav><button id=leave>← Chiqish</button><b>' +
      places[i][0] +
      '</b><button id=quality>4K</button><button id=order>Menyu</button></nav><section></section>',
  )
  if (h.clientWidth < 360) h.querySelector('nav').style.cssText = 'gap:4px;padding:14px 5px'
  const ui = h.querySelector('section'),
    canvas = r.domElement,
    S = new T.Scene(),
    C = new T.PerspectiveCamera(57, 1, 0.035, 55),
    V = T.Vector3
  let tz = 0,
    phase = 0,
    start = 0,
    yaw = 0,
    pitch = 0,
    high = false,
    frame,
    closed = false,
    drag,
    tx = 0,
    chosen = 0
  const layouts = [
    [
      [-3.8, -1.25],
      [0, 1.1],
      [3.8, -1.25],
    ],
    [
      [-3.9, 1.35],
      [0.3, -1.5],
      [3.9, 1.35],
    ],
    [
      [-3.6, 0.85],
      [-0.65, -0.8],
      [3.3, -2.1],
    ],
    [
      [-3.3, -2],
      [0.6, 0.2],
      [3.95, 1.25],
    ],
    [
      [-3.8, 0.8],
      [0, -1],
      [3.8, 0.8],
    ],
  ]
  layouts.push(
    [
      [-3, -1],
      [0, 1.4],
      [3.7, -2.2],
    ],
    [
      [-3.6, 0.5],
      [0.45, -1.55],
      [3.95, 1.4],
    ],
    [
      [-3, 1.45],
      [-0.65, -1.15],
      [3.25, 0.15],
    ],
    [
      [-3, -2],
      [0.65, 0.25],
      [4, -1.25],
    ],
  )
  const seats = layouts[i]
  const accent = [
      '#125346',
      '#962c22',
      '#b4d0dc',
      '#99282d',
      '#8d4729',
      '#217678',
      '#73203a',
      '#dc9286',
      '#323349',
    ][i],
    wood = [
      '#72412c',
      '#825335',
      '#965236',
      '#392623',
      '#59352a',
      '#eddbb4',
      '#653528',
      '#ecd6ba',
      '#272734',
    ][i],
    brass = '#dda859',
    ivory = '#ffe3b1'
  S.background = new T.Color('#ffe0a8')
  S.fog = new T.FogExp2('#e6ae73', 0.021)
  function resize() {
    let w = h.clientWidth,
      l = h.clientHeight,
      f = high
        ? Math.min(3840 / Math.max(w, l), Math.sqrt(8294400 / w / l))
        : Math.min(devicePixelRatio, 1.55, 1800 / Math.max(w, l))
    C.aspect = w / l
    C.fov = w < l ? 72 : 56
    C.updateProjectionMatrix()
    r.setSize(Math.round(w * f), Math.round(l * f), false)
  }
  resize()
  window.addEventListener('resize', resize)
  if (r.cpu) quality.textContent = 'Yengil 3D'
  quality.onclick = () => {
    high = !high
    resize()
    quality.textContent = high ? canvas.width + '×' + canvas.height : '4K'
  }
  const group = (p, x = 0, y = 0, z = 0) => {
    let g = new T.Group()
    p.add(g)
    g.position.set(x, y, z)
    return g
  }
  const room = group(S),
    mats = {},
    geos = [
      new T.BoxGeometry(),
      new T.SphereGeometry(0.5, 20, 14),
      new T.CylinderGeometry(0.5, 0.5, 1, 24),
      new T.TorusGeometry(0.5, 0.025, 6, 36),
    ]
  function put(p, t, c, x, y, z, w, d, b) {
    let m =
      typeof c === 'string'
        ? (mats[c] ??=
            c[0] === '!'
              ? new T.MeshBasicMaterial({ color: c.slice(1) })
              : new T.MeshStandardMaterial({
                  color: c,
                  roughness: c === brass ? 0.32 : 0.76,
                  metalness: c === brass ? 0.36 : 0,
                }))
        : c
    let a = new T.Mesh(geos[t], m)
    p.add(a)
    a.position.set(x, y, z)
    a.scale.set(w, d, b)
    return a
  }
  const B = (p, ...a) => put(p, 0, ...a),
    E = (p, ...a) => put(p, 1, ...a),
    D = (p, ...a) => put(p, 2, ...a)
  S.add(
    new T.HemisphereLight(i === 2 ? 0xe3efff : 0xfff1de, 0xe3ad8a, [3, 4, 6, 8].includes(i) ? 0.85 : 1.44),
  )
  let sun = new T.DirectionalLight(i === 8 ? 0x898aff : 0xffecd3, [3, 6, 8].includes(i) ? 0.78 : 1.68)
  sun.position.set(-4, 7, 3)
  S.add(sun)
  if (!r.cpu) {
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFSoftShadowMap
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.normalBias = 0.018
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.2, far: 25 })
    sun.shadow.camera.updateProjectionMatrix()
    for (let [x, z] of seats) {
      let light = new T.PointLight(i === 2 ? 0xffe2ba : 0xffbf73, i === 4 ? 12 : 7, 4)
      light.position.set(x, 2.74, z)
      S.add(light)
    }
  }
  let tex = new T.TextureLoader().load(i === 2 ? 'skyline.webp' : 'room' + i + '.jpg')
  tex.colorSpace = T.SRGBColorSpace
  let mural = new T.MeshBasicMaterial({ map: tex })
  const loader = new T.TextureLoader()
  function surfaceMat(num, c, rough) {
    const map = loader.load('mat' + num + '.webp')
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return new T.MeshStandardMaterial({ color: c, map, roughness: rough })
  }
  const oak = surfaceMat(0, 0xffe4c8, 0.45),
    velvet = surfaceMat(1, 0xffffff, 0.92),
    stone = surfaceMat(
      2,
      [0xffead3, 0xdaba94, 0xfaf8ef, 0xa99389, 0xb6a893, 0xfff6df, 0x915e46, 0xffeee1, 0x707085][i],
      0.55,
    ),
    carved = surfaceMat(3, 0xffefd7, 0.64)
  const materials = [oak, velvet, stone, carved]
  const mould = r.cpu ? wood : carved,
    timber = r.cpu ? wood : oak
  const theme = surfaceMat('X' + [0, 1, 0, 2, 3, 0, 1, 3, 2][i], 0xffffff, 0.72)
  materials.push(theme)
  const dark = '#241d1d',
    gold = '!#ffcf7a',
    sand = '#e5c68f'
  function surround(fn) {
    for (let k = 0; k < 4; k++) {
      let w = group(room)
      w.rotation.y = (k * Math.PI) / 2
      fn(w, k)
    }
  }
  function outside(w) {
    B(w, mural, 0, i === 2 ? 3.85 : 2.1, -11.4, 23, 11.7, 0.02)
  }
  function pole(g, x, y, z, w, h, c) {
    if (r.cpu) B(g, c, x, y, z, w, h, w)
    else D(g, c, x, y, z, w, h, w)
  }
  function floor(mat, base, step = 1) {
    for (let x = -7; x < 7; x += step)
      for (let z = -7; z < 7; z += step)
        B(room, r.cpu ? base : mat, x + step / 2, -0.055, z + step / 2, step - 0.004, 0.1, step - 0.004)
  }
  function plant(x, z, t = 1) {
    let g = group(room, x, 0, z)
    g.scale.setScalar(t)
    D(g, wood, 0, 0.32, 0, 0.53, 0.64, 0.53)
    D(g, brass, 0, 0.63, 0, 0.55, 0.045, 0.55)
    for (let j = 0; j < 16; j++) {
      let f = group(g)
      f.rotation.y = j * 2.399
      E(
        f,
        j % 2 ? '#3c6837' : '#204a2e',
        0,
        1.08 + 0.035 * j,
        0.21,
        0.21,
        0.93 + j * 0.053,
        0.06,
      ).rotation.x = 0.85 - j * 0.04
    }
  }
  function arch(w, x, radius, height, z, c) {
    for (let k = 0; k < 28; k++) {
      let t = (Math.PI * (k + 0.5)) / 28
      B(
        w,
        c,
        x + radius * Math.cos(t),
        height + radius * Math.sin(t),
        z,
        0.24,
        radius * 0.123,
        0.35,
      ).rotation.z = t
    }
  }
  function shelving(w, x) {
    for (let y = 1.1; y < 3.4; y += 0.61) {
      B(w, timber, x, y, -6.19, 3.28, 0.07, 0.46)
      B(w, gold, x, y - 0.043, -5.97, 3.18, 0.018, 0.019)
      for (let n = -4; n <= 4; n++) {
        let bx = x + n * 0.345,
          hh = 0.24 + 0.07 * Math.cos(n * 21 + y * 3),
          c = ['#23372e', '#8f4321', '#50301d', '#453334'][(n + 4) % 4]
        D(w, c, bx, y + 0.04 + hh / 2, -6.13, 0.125, hh, 0.125)
        D(w, c, bx, y + hh + 0.1, -6.13, 0.045, 0.16, 0.045)
        D(w, ivory, bx, y + 0.15, -6.13, 0.127, 0.086, 0.127)
      }
    }
  }
  function plovHall() {
    floor(stone, '#dbc9ab')
    B(room, timber, 0, 5.35, 0, 14.6, 0.15, 14.6)
    surround((w, j) => {
      outside(w)
      B(w, theme, 0, 0.45, -6.76, 14, 0.9, 0.16)
      B(w, brass, 0, 0.92, -6.64, 14, 0.055, 0.18)
      for (let x of [-4.5, 0, 4.5]) {
        arch(w, x, 2.15, 2.4, -6.4, theme)
        arch(w, x, 1.98, 2.4, -6.42, brass)
        for (let k = -2; k <= 2; k++) B(w, wood, x + 0.68 * k, 2.38, -6.76, 0.04, 3.05, 0.04)
        B(w, mould, x, 4.95, -6.7, 4.52, 0.81, 0.3)
      }
      for (let x of [-6.75, -2.25, 2.25, 6.75]) {
        pole(w, x, 1.24, -6.48, 0.38, 2.48, timber)
        for (let y of [0.2, 0.48, 2.28, 2.48]) D(w, brass, x, y, -6.48, 0.51, 0.115, 0.51)
      }
    })
    for (let x of [-5.7, 5.7]) for (let z of [-4.6, 0, 4.6]) plant(x, z, 1.15)
    for (let k = -6; k <= 6; k += 2) B(room, mould, k, 5, 0, 0.35, 0.51, 14)
    for (let x of [-4.4, 4.4]) {
      D(room, '#222325', x, 0.49, -5, 0.99, 0.98, 0.99)
      E(room, '#151616', x, 0.96, -5, 1.73, 0.68, 1.73)
      D(room, brass, x, 1.15, -5, 1.81, 0.08, 1.81)
      D(room, '#c78025', x, 1.2, -5, 1.58, 0.05, 1.58)
    }
  }
  function caravan() {
    floor(timber, '#825235')
    surround((w, j) => {
      B(w, '#bf7650', 0, 2.56, -6.85, 14, 5.25, 0.2)
      for (let x of [-4.5, 0, 4.5]) {
        B(w, theme, x, 1.99, -6.64, 2.65, 2.95, 0.06)
        for (let b of [-1, 1]) B(w, brass, x + b * 1.36, 2, -6.58, 0.057, 3.12, 0.09)
        arch(w, x, 1.76, 2.58, -6.1, timber)
        for (let b of [-1, 1]) pole(w, x + b * 1.76, 1.3, -6.1, 0.19, 2.6, wood)
        for (let k = -1; k <= 1; k++) {
          let plate = group(w, x + k * 0.83, 3.76 + Math.cos(k * 2) * 0.15, -6.5)
          plate.rotation.x = Math.PI / 2
          D(plate, ivory, 0, 0, 0, 0.42, 0.05, 0.42)
          D(plate, '#195361', 0, 0.035, 0, 0.33, 0.04, 0.33)
          D(plate, brass, 0, 0.066, 0, 0.12, 0.02, 0.12)
        }
      }
    })
    for (let u = 0; u < 22; u++) {
      let t = ((u + 0.5) * Math.PI) / 22
      B(
        room,
        u % 4 === 0 ? wood : '#c47d53',
        6.9 * Math.cos(t),
        3.26 + 2.56 * Math.sin(t),
        0,
        1.01,
        0.24,
        14,
      ).rotation.z = Math.atan2(-2.56 * Math.cos(t), 6.9 * Math.sin(t))
    }
    for (let k = 0; k < 3; k++) B(room, theme, 0, 0.008, 4.05 - k * 2.95, 1.96, 0.018, 2.9)
    for (let x of [-5.65, 5.65]) {
      plant(x, -4.7)
      plant(x, 4.6)
    }
  }
  function terrace() {
    floor(stone, '#c6c5cd', 2)
    S.background = new T.Color('#ac9ec5')
    sun.color.set(0xffc1c7)
    sun.intensity = 1.18
    surround((w) => {
      outside(w)
      B(w, '#4b4552', 0, 0.18, -6.66, 14, 0.36, 0.24)
      B(w, brass, 0, 1.19, -6.65, 14, 0.045, 0.064)
      for (let x = -6; x <= 6; x += 2) B(w, dark, x, 0.71, -6.65, 0.035, 0.95, 0.035)
    })
    for (let x of [-5.74, 5.74]) {
      for (let z of [-5, 0, 5]) plant(x, z, 1.36)
      B(room, '#ede5dc', x, 0.43, 0, 1.2, 0.83, 12)
    }
    for (let x of [-5, 5]) for (let z of [-5.9, 5.9]) pole(room, x, 2.38, z, 0.09, 4.75, dark)
    for (let j = -1; j <= 1; j++) {
      for (let k = -12; k <= 12; k++) {
        let z = k * 0.485,
          x = j * 4.94,
          y = 3.82 + 0.006 * k * k
        B(room, dark, x, y, z, 0.023, 0.026, 0.51).rotation.x = -0.024 * k
        if (k % 2 === 0) E(room, '!#fff5c4', x, y - 0.11, z, 0.137, 0.17, 0.137)
      }
    }
  }
  function sushi() {
    floor(timber, '#513c2c')
    B(room, dark, 0, 4.1, 0, 14, 0.2, 14)
    surround((w, j) => {
      B(w, dark, 0, 2, -6.9, 14, 4.1, 0.12)
      if (j === 0) {
        B(w, theme, 0, 2.35, -6.73, 5.45, 3.2, 0.07)
        for (let x of [-4.75, 4.75])
          for (let k = -6; k <= 6; k++) B(w, timber, x + k * 0.27, 2, -6.6, 0.12, 4, 0.24)
      } else {
        for (let x = -6; x <= 6; x += 2) {
          B(w, '!#f4dba0', x, 1.92, -6.76, 1.89, 3.58, 0.07)
          for (let y = 0.25; y < 3.8; y += 0.42) B(w, wood, x, y, -6.66, 2, 0.043, 0.06)
          for (let k = -2; k <= 2; k++) B(w, wood, x + k * 0.34, 2, -6.62, 0.037, 4, 0.074)
        }
      }
    })
    B(room, wood, 0, 0.52, -5.86, 10, 1.03, 0.73)
    B(room, sand, 0, 1.1, -5.86, 10.25, 0.13, 0.97)
    for (let k = -4; k <= 4; k++) {
      pole(room, k, 0.38, -4.98, 0.085, 0.76, dark)
      D(room, accent, k, 0.79, -4.98, 0.54, 0.115, 0.54)
    }
    for (let x = -6; x <= 6; x += 1) B(room, wood, x, 3.9, 0, 0.12, 0.25, 14)
    for (let x of [-5.54, 5.54])
      for (let k = -3; k <= 3; k++) {
        pole(room, x, 1.3, k * 1.43, 0.068, 2.6, '#809156')
        E(room, '#416137', x, 2.36, k * 1.43, 0.44, 0.99, 0.43)
      }
  }
  function grill() {
    floor(stone, '#484448')
    B(room, dark, 0, 4.6, 0, 14, 0.24, 14)
    sun.intensity = 0.82
    S.background = new T.Color('#211c1b')
    surround((w, j) => {
      for (let x = -6; x <= 6; x += 3) for (let y of [1.12, 3.37]) B(w, theme, x, y, -6.8, 3.02, 2.26, 0.12)
      for (let x of [-6, -2, 2, 6]) B(w, dark, x, 2.3, -6.42, 0.2, 4.6, 0.38)
      if (j === 0) {
        for (let x of [-4, 4]) shelving(w, x)
        B(w, dark, 0, 2.92, -6.2, 3.68, 2.31, 0.74)
        B(w, '#130f12', 0, 1.23, -6.33, 3.62, 1.13, 0.53)
        if (!r.cpu) {
          let fire = new T.PointLight(0xff7821, 18, 6)
          fire.position.set(0, 1.45, -5.28)
          w.add(fire)
        }
        for (let k = -11; k <= 11; k++) {
          let x = k * 0.138
          E(
            w,
            k % 2 ? '!#fa591c' : '!#ffb62b',
            x,
            1.09,
            -6,
            0.22,
            0.37 + 0.31 * Math.abs(Math.sin(k * 2)),
            0.17,
          ).rotation.z = Math.sin(k) * 0.32
          B(w, dark, x, 1.23, -5.81, 0.028, 1.04, 0.045)
        }
        B(w, wood, 0, 0.45, -5.84, 10, 0.9, 0.78)
        B(w, brass, 0, 0.91, -5.82, 10.16, 0.055, 0.9)
      } else
        for (let x of [-4, 0, 4]) {
          B(w, timber, x, 2.52, -6.32, 2.25, 1.86, 0.18)
          for (let b of [-1, 1]) B(w, gold, x + b * 1.22, 2.52, -6.15, 0.048, 1.94, 0.05)
        }
    })
    for (let z = -6; z <= 6; z += 2) {
      B(room, dark, 0, 4.16, z, 14, 0.32, 0.29)
      B(room, gold, 0, 4, z, 12, 0.023, 0.049)
    }
  }
  function atelier() {
    const bright = i === 5 || i === 7
    floor(i === 6 ? timber : stone, i === 5 ? '#b59b80' : wood, i === 6 ? 0.7 : 1.4)
    B(room, bright ? '#f7e6ce' : dark, 0, 5.45, 0, 14, 0.16, 14)
    const photo = loader.load('room' + i + '.jpg')
    photo.colorSpace = T.SRGBColorSpace
    const backdrop = new T.MeshBasicMaterial({ map: photo })
    materials.push(backdrop)
    surround((w, j) => {
      B(w, bright ? ivory : dark, 0, 2.7, -7, 14, 5.5, 0.16)
      if (j % 2 === 0) {
        B(w, backdrop, 0, 2.7, -6.85, 8.9, 5.4, 0.07)
      } else if (i === 8 || i === 7) {
        outside(w)
        B(w, backdrop, 0, 2.6, -6.85, 12, 5, 0.06)
      } else
        for (let x of [-3.4, 0, 3.4]) {
          if (i === 6) shelving(w, x)
          else B(w, theme, x, 2, -6.8, 3.2, 3.95, 0.05)
        }
      if (i === 5 || i === 6) {
        for (let x of [-5.1, -1.7, 1.7, 5.1]) {
          arch(w, x, 1.67, 2.8, -6.36, i === 5 ? brass : timber)
        }
        for (let x of [-6.8, -3.4, 0, 3.4, 6.8]) {
          pole(w, x, 1.41, -6.34, 0.3, 2.82, i === 5 ? ivory : timber)
          D(w, brass, x, 2.76, -6.34, 0.5, 0.14, 0.5)
        }
      } else
        for (let x = -6; x <= 6; x += 2) {
          B(w, i === 8 ? dark : ivory, x, 2.6, -6.45, 0.095, 5.3, 0.1)
          B(w, i === 8 ? '!#d85aff' : gold, x, 4.85, -6.34, 2, 0.035, 0.04)
        }
    })
    if (i === 5) {
      for (let k = 0; k < 3; k++)
        for (let j = 0; j < 24; j++) {
          let a = (Math.PI * j) / 12,
            v = 1.24 - 0.34 * k
          D(
            room,
            j % 2 ? gold : '!#fff8e2',
            v * Math.cos(a),
            4.84 - k * 0.38,
            v * Math.sin(a),
            0.066,
            0.8 + 0.2 * Math.sin(a * 4),
            0.066,
          )
        }
      for (let x of [-5, 5]) plant(x, -3, 1.5)
    } else if (i === 6) {
      for (let z of [-4, 0, 4]) {
        let w = group(room, 0, 0, z)
        arch(w, 0, 4, 1.27, 0, timber)
        for (let x of [-4, 4]) D(w, timber, x, 0.64, 0, 0.36, 1.28, 0.36)
      }
    } else if (i === 7) {
      for (let x of [-5.3, -4.3, -3.3, -2.3, -1.3, -0.3, 0.7, 1.7, 2.7, 3.7, 4.7]) {
        B(room, ivory, x, 0.46, -4.15, 1, 0.92, 1.05)
        B(room, brass, x, 1.21, -4.15, 0.025, 0.65, 0.025)
        for (let y of [0.95, 1.22, 1.51]) {
          B(room, '#fff1db', x, y, -4.15, 1, 0.034, 1)
          for (let a of [-0.27, 0.27]) {
            D(room, '#cd8260', x + a, y + 0.066, -4, 0.36, 0.12, 0.36)
            E(room, '#c02739', x + a, y + 0.17, -4, 0.11, 0.1, 0.11)
          }
        }
      }
    } else {
      for (let x = -5; x <= 5; x += 2) B(room, '!#7cbaff', x, 5.25, 0, 0.055, 0.04, 13)
    }
  }
  ;[plovHall, caravan, terrace, sushi, grill, atelier, atelier, atelier, atelier][i]()

  const shadeTex = document.createElement('canvas')
  shadeTex.width = shadeTex.height = 128
  const ctx = shadeTex.getContext('2d'),
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#1c0c02ac')
  grad.addColorStop(0.65, '#1d0d044d')
  grad.addColorStop(1, '#1d0d0400')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const sm = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadeTex),
    transparent: true,
    depthWrite: false,
  })
  geos.push(new T.PlaneGeometry(1, 1))
  const shadow = (p, x, z, w, b) => {
    if (r.cpu) return E(p, '#795e4b', x, 0.001, z, w, 0.012, b)
    let obj = put(p, 4, sm, x, 0.005, z, w * 1.4, b * 1.4, 1)
    obj.rotation.x = -Math.PI / 2
    return obj
  }
  const curved = new T.CylinderGeometry(0.365, 0.341, 0.54, 30, 1, true, -1.17, 2.34)
  const upholstery = new T.MeshStandardMaterial({ color: accent, side: T.DoubleSide, roughness: 0.91 })
  geos.push(curved)
  materials.push(upholstery)
  function seat3(p, x, z, a) {
    let g = group(p, x, 0, z)
    g.rotation.y = a
    if (i === 1) {
      B(g, wood, 0, 0.235, 0, 0.82, 0.4, 0.59)
      B(g, accent, 0, 0.47, 0, 0.88, 0.13, 0.65)
      B(g, theme, 0, 0.74, 0.29, 0.84, 0.52, 0.13)
      for (let k of [-1, 1]) E(g, brass, k * 0.347, 0.57, 0, 0.16, 0.16, 0.59)
      return
    }
    if (i === 2 || i === 7) {
      pole(g, 0, 0.23, 0, 0.056, 0.46, brass)
      D(g, brass, 0, 0.04, 0, 0.43, 0.046, 0.43)
      E(g, accent, 0, 0.48, 0, 0.67, 0.18, 0.6)
      E(g, accent, 0, 0.66, 0.22, 0.65, 0.41, 0.18)
      return
    }
    if (i === 3) {
      B(g, wood, 0, 0.2, 0, 0.53, 0.4, 0.45)
      B(g, accent, 0, 0.44, 0, 0.57, 0.093, 0.49)
      for (let u of [-0.247, 0.247]) B(g, dark, u, 0.68, 0.22, 0.035, 0.54, 0.05)
      for (let j = 0; j < 3; j++) B(g, wood, 0, 0.73 + j * 0.09, 0.23, 0.53, 0.065, 0.044)
      return
    }
    if (i === 4 || i === 8) {
      B(g, dark, 0, 0.2, 0, 1.2, 0.4, 0.57)
      B(g, accent, 0, 0.44, 0, 1.24, 0.17, 0.61)
      B(g, wood, 0, 0.65, 0.29, 1.28, 1, 0.1)
      for (let n = -4; n <= 4; n++) E(g, accent, n * 0.136, 0.795, 0.235, 0.19, 0.76, 0.21)
      return
    }
    for (let u of [-0.23, 0.23]) for (let v of [-0.21, 0.21]) D(g, wood, u, 0.23, v, 0.055, 0.46, 0.055)
    E(g, accent, 0, 0.47, 0, 0.65, 0.18, 0.62)
    if (!r.cpu) put(g, 5, upholstery, 0, 0.765, -0.055, 1, 1, 1)
    for (let j = -5; j <= 5; j++) {
      let angle = j * 0.208,
        xx = Math.sin(angle) * 0.34,
        zz = Math.cos(angle) * 0.34 - 0.055
      let fabric = !r.cpu && i === 0 ? velvet : accent
      E(g, fabric, xx, 0.775, zz, 0.111, 0.59, 0.103).rotation.y = angle
      E(g, brass, xx, 1.044, zz, 0.109, 0.027, 0.04).rotation.y = angle
    }
  }
  const extras = [
    [
      [-4, 4.75],
      [4, 4.75],
    ],
    [
      [-3.85, -2.8],
      [3.85, -2.8],
    ],
    [
      [4, 3.95],
      [-4.2, -3.2],
    ],
    [
      [4, -2.3],
      [-4, 2.3],
    ],
    [
      [4.12, 4.7],
      [-4.12, 4.7],
    ],
  ]
  for (let [x, z] of [...seats, ...(extras[i] || [])]) {
    let g = group(room, x, 0, z)
    if (i === 1 || i === 3 || i === 4 || i === 6 || i === 8) {
      B(g, timber, 0, 0.76, 0, 1.52, 0.12, 1.52)
      B(g, accent, 0, 0.827, 0, 0.41, 0.012, 1.53)
    }
    shadow(g, 0, 0, 2.45, 2.5)
    D(g, wood, 0, 0.39, 0, 0.29, 0.78, 0.29)
    D(g, brass, 0, 0.08, 0, 0.73, 0.09, 0.73)
    if (i === 0 || i === 2 || i === 5 || i === 7) {
      D(
        g,
        i === 5 ? '#724e34' : [2, 7].includes(i) ? '#f7efe3' : r.cpu ? wood : oak,
        0,
        0.78,
        0,
        1.68,
        0.11,
        1.68,
      )
      D(g, brass, 0, 0.79, 0, 1.69, 0.022, 1.69)
    }
    if (!r.cpu) {
      D(g, accent, 0, 0.839, 0, 0.81, 0.005, 0.81)
      for (let d of [0.78, 0.73, 0.48]) {
        put(g, 3, brass, 0, 0.844, 0, d, d, 0.08).rotation.x = Math.PI / 2
      }
    }
    for (let a = 0; a < 4; a++) {
      let t = group(g)
      t.rotation.y = (a * Math.PI) / 2
      if (a === 0 || a === 2 || (a === 3 && i !== 4)) seat3(t, 0, 1.08, 0)
      D(t, '#faf6e8', 0, 0.85, 0.56, 0.35, 0.025, 0.35)
      D(t, accent, 0, 0.865, 0.56, 0.29, 0.009, 0.29)
      D(t, '#fff8de', 0, 0.87, 0.56, 0.27, 0.009, 0.27)
      B(t, brass, 0.215, 0.85, 0.56, 0.014, 0.014, 0.21)
      E(t, brass, 0.215, 0.856, 0.45, 0.046, 0.012, 0.071)
      B(t, brass, -0.21, 0.85, 0.56, 0.012, 0.012, 0.22)
      for (let k = 0; k < 4; k++) B(t, brass, -0.225 + k * 0.009, 0.85, 0.44, 0.004, 0.008, 0.06)
      B(t, accent, -0.217, 0.843, 0.56, 0.095, 0.009, 0.244)
      E(t, '#fcf3d8', -0.26, 0.891, 0.43, 0.128, 0.093, 0.128)
      D(t, accent, -0.26, 0.914, 0.43, 0.119, 0.01, 0.119)
      D(t, '#9a5a20', -0.26, 0.928, 0.43, 0.098, 0.004, 0.098)
      for (let k = 0; k < 16; k++) {
        let a = (k * Math.PI) / 8
        E(t, '#225277', 0.154 * Math.sin(a), 0.864, 0.56 + 0.154 * Math.cos(a), 0.012, 0.004, 0.018)
      }
    }
    if (i === 8) {
      D(g, dark, 0, 0.87, 0, 0.66, 0.06, 0.66)
      for (let j = -6; j <= 6; j++)
        B(g, brass, j * 0.044, 0.91, 0, 0.012, 0.012, 0.31 + (0.28 - Math.abs(j) * 0.04))
      D(g, '#787783', 0, 3.76, 0, 0.32, 3.28, 0.32)
      D(g, dark, 0, 2.13, 0, 0.61, 0.27, 0.61)
      D(g, gold, 0, 1.98, 0, 0.55, 0.025, 0.55)
      continue
    }
    if (i === 7 || i === 5) {
      D(g, brass, 0, 1, 0, 0.135, 0.31, 0.135)
      for (let j = 0; j < 12; j++)
        E(
          g,
          j % 3 ? '#fff3df' : '#ec9397',
          Math.sin(j) * 0.112,
          1.17 + 0.06 * Math.cos(j * 3),
          Math.cos(j) * 0.112,
          0.135,
          0.14,
          0.135,
        )
      continue
    }
    D(g, brass, 0, 0.86, 0, 0.12, 0.04, 0.12)
    D(g, ivory, 0, 0.95, 0, 0.087, 0.15, 0.087)
    E(g, '!#ffdd90', 0, 1.05, 0, 0.026, 0.062, 0.026)
    if (i === 2) {
      E(g, '!#fff1c1', 0, 1.19, 0, 0.24, 0.18, 0.24)
      continue
    }
    D(g, brass, 0, 3.98, 0, 0.025, 1.79, 0.025)
    if (i === 3) {
      D(g, '!#ffd6a1', 0, 3.1, 0, 0.44, 0.73, 0.44)
      for (let y = -3; y <= 3; y++) D(g, wood, 0, 3.1 + y * 0.1, 0, 0.45, 0.01, 0.45)
    } else if (i === 2) {
      for (let n = -1; n <= 1; n++) {
        E(g, '!#fff3da', n * 0.36, 3.1 + 0.18 * n, 0, 0.33, 0.33, 0.33)
        D(g, brass, n * 0.36, 3.91 + 0.09 * n, 0, 0.012, 1.6 - 0.18 * n, 0.012)
      }
    } else if (i === 4) {
      D(g, wood, 0, 3.25, 0, 0.78, 0.36, 0.78)
      D(g, '!#ffda98', 0, 3.06, 0, 0.73, 0.045, 0.73)
    } else E(g, '!#ffe3a1', 0, 3.1, 0, 0.65, 0.72, 0.65)
    if (i > 1) continue
    for (let y of [-0.29, 0, 0.29]) D(g, brass, 0, 3.1 + y, 0, y ? 0.43 : 0.68, 0.055, y ? 0.43 : 0.68)
    for (let k = 0; k < 8; k++) put(g, 3, brass, 0, 3.1, 0, 0.68, 0.78, 0.68).rotation.y = k * 0.39
  }
  // Batch the fixed furniture by shape and material.
  room.updateMatrixWorld()
  let batches = {}
  room.traverse((o) => {
    if (o.isMesh) (batches[o.geometry.id + '-' + o.material.id] ??= []).push(o)
  })
  if (!r.cpu)
    for (let arr of Object.values(batches)) {
      let a = new T.InstancedMesh(arr[0].geometry, arr[0].material, arr.length)
      arr.forEach((o, k) => a.setMatrixAt(k, o.matrixWorld))
      a.receiveShadow = true
      a.castShadow =
        arr[0].material !== sm && arr[0].material !== mural && arr[0].scale.x < 3 && arr[0].scale.y < 4
      S.add(a)
    }
  if (!r.cpu) {
    room.children
      .filter((o) => o.isGroup)
      .forEach((g) => {
        for (let c of [...g.children]) if (c.isLight) S.attach(c)
      })
    S.remove(room)
  }
  // Front UV texture and modeled cross sections in millimetres.
  const waiter = group(S),
    upper = group(waiter, 0, 0.87, 0),
    legs = []
  let floorShadow = shadow(S, 0, 0, 0.78, 0.52)
  const uniform = new T.TextureLoader().load(window.offlineArt?.[5] || 'uniform.webp')
  uniform.colorSpace = T.SRGBColorSpace
  const cloth = new T.MeshBasicMaterial({ map: uniform, side: T.DoubleSide, color: 0xfff4ea })
  cloth.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\n if(diffuseColor.g>max(diffuseColor.r,diffuseColor.b)+0.045)discard;',
    )
  }
  function volume(parent, rows, pivot) {
    const pos = [],
      uv = [],
      idx = [],
      N = 48
    for (let j = 0; j < rows.length; j++) {
      let [y, l, u, d, shift = 0] = rows[j]
      for (let b = 0; b <= N; b++) {
        let rad = (2 * Math.PI * b) / N,
          cos = Math.cos(rad),
          x = (l + u) / 2 + ((u - l) / 2) * Math.sin(rad)
        let depth = shift + d * cos
        if (y < 265 && y > 115 && cos > 0)
          depth += 24 * Math.exp(-(((x - 450) / 24) ** 2 + ((y - 208) / 34) ** 2))
        pos.push((x - 445) * 0.001, (pivot - y) * 0.001, depth * 0.001)
        uv.push(x / 891, 1 - y / 1764)
        if (j && b) {
          let m = j * (N + 1) + b
          idx.push(m - N - 2, m - 1, m, m - N - 2, m, m - N - 1)
        }
      }
    }
    let geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    geos.push(geo)
    let part = new T.Mesh(geo, cloth)
    part.userData.host = true
    part.castShadow = true
    parent.add(part)
  }
  {
    const neck = group(upper, 0, 0.599, 0)
    upper.neck = neck
    volume(
      neck,
      [
        [30, 415, 455, 25],
        [36, 382, 477, 61],
        [55, 357, 491, 87],
        [83, 340, 505, 100],
        [113, 330, 514, 111],
        [145, 336, 514, 111],
        [166, 343, 520, 108],
        [188, 346, 520, 108],
        [208, 355, 514, 102],
        [230, 381, 511, 96],
        [253, 392, 502, 86],
        [277, 418, 487, 59, 29],
        [290, 445, 462, 20, 61],
      ],
      276,
    )
    volume(
      upper,
      [
        [244, 397, 499, 55],
        [271, 397, 501, 73],
        [296, 381, 523, 91],
        [323, 318, 588, 112],
        [354, 285, 629, 118],
        [428, 274, 631, 125],
        [520, 274, 621, 123],
        [600, 291, 600, 110],
        [710, 288, 604, 117],
        [810, 274, 615, 125],
        [879, 267, 626, 119],
        [943, 287, 610, 95],
        [990, 325, 571, 42],
      ],
      875,
    )
    for (let s of [0, 1]) {
      let mirror = (rows) =>
        rows.map(([y, l, u, d, z]) => (s ? [y, 891 - u, 891 - l, d, z] : [y, l, u, d, z]))
      volume(
        upper,
        mirror([
          [340, 286, 301, 14],
          [365, 244, 303, 56],
          [425, 218, 293, 66],
          [485, 197, 287, 60],
          [549, 185, 269, 52, 30],
          [610, 171, 270, 56, 64],
          [659, 185, 293, 49, 101],
          [685, 232, 289, 25, 118],
        ]),
        875,
      )
      let hip = group(waiter, 0, 0.87, 0),
        knee = group(hip, 0, -0.425, 0)
      hip.knee = knee
      legs.push(hip)
      volume(
        hip,
        mirror([
          [829, 300, 432, 69],
          [888, 267, 445, 99],
          [961, 269, 445, 100],
          [1032, 274, 430, 86],
          [1140, 283, 400, 70],
          [1275, 291, 383, 55],
          [1335, 292, 378, 40],
        ]),
        875,
      )
      volume(
        knee,
        mirror([
          [1248, 295, 384, 50],
          [1300, 280, 383, 58],
          [1394, 280, 385, 60],
          [1484, 287, 383, 52],
          [1604, 307, 376, 47],
          [1638, 313, 376, 44],
        ]),
        1300,
      )
      volume(
        knee,
        mirror([
          [1619, 315, 375, 62],
          [1650, 304, 378, 93, 26],
          [1686, 284, 381, 115, 53],
          [1719, 273, 350, 121, 58],
          [1739, 292, 341, 99, 74],
        ]),
        1300,
      )
    }
    // Bent forearms holding the order pad.
    volume(
      upper,
      [
        [522, 365, 375, 7, 171],
        [541, 379, 402, 12, 174],
        [562, 365, 439, 21, 174],
        [593, 337, 513, 26, 169],
        [617, 170, 712, 36, 141],
        [653, 182, 709, 42, 150],
        [676, 205, 675, 30, 138],
        [693, 268, 629, 17, 133],
      ],
      875,
    )
    volume(
      upper,
      [
        [586, 412, 535, 4, 198],
        [606, 410, 531, 6, 198],
        [648, 393, 489, 6, 202],
        [676, 392, 452, 4, 200],
      ],
      875,
    )
  }
  const markers = seats.map((x, j) => {
    let el = document.createElement('button')
    el.className = 'spot'
    el.textContent = j + 1 + ' · O‘tirish'
    el.onclick = () => sit(j)
    h.append(el)
    return el
  })
  ui.innerHTML =
    '<p>' +
    [
      'Koshinli ayvon',
      'Gilamli ravoqlar',
      'Shahar ustidagi terassa',
      'Sushi bari',
      'Gril va kamin',
      'Billur qandillar',
      'G‘ishtli ravoqlar',
      'Qandolat vitrinalari',
      'Koreys grili',
    ][i] +
    ' · Stol tanlang</p><button id=prev>←</button><button class=gold id=sitBtn>2-stolga o‘tirish</button><button id=next>→</button>'
  function select(d) {
    chosen = (chosen + d + 3) % 3
    yaw = Math.atan2(-seats[chosen][0], 5.27 - seats[chosen][1])
    pitch = 0
    sitBtn.textContent = chosen + 1 + '-stolga o‘tirish'
  }
  prev.onclick = () => select(-1)
  next.onclick = () => select(1)
  chosen = 1
  if (photo) sit(chair)
  else sitBtn.onclick = () => sit(chosen)
  function sit(j) {
    chair = j
    ;[tx, tz] = seats[j]
    phase = 1
    start = performance.now()
    markers.forEach((e) => e.remove())
    ui.innerHTML = '<p>Stolga yaqinlashyapsiz…</p>'
  }
  function speak(t) {
    if (window.ttsSay) return ttsSay(t)
    if (window.speechSynthesis) {
      speechSynthesis.cancel()
      let u = new SpeechSynthesisUtterance(t)
      u.lang = 'uz-UZ'
      speechSynthesis.speak(u)
    }
  }
  // Ofitsiant to'xtaydi, avval salom beradi, gapi tugagach menyu (buyurtma oynasi) chiqadi
  function arrive() {
    let done = false
    const next = () => {
      if (done || !h.isConnected) return
      done = true
      offer()
    }
    const empty = !basket.some(Boolean)
    ui.innerHTML =
      '<p>' + (empty ? 'Assalomu alaykum! Restoranimizga xush kelibsiz!' : 'Savatingiz tayyor') + '</p>'
    if (empty && window.ttsGreetThen) ttsGreetThen(next)
    else {
      speak(waiterGreeting())
      setTimeout(next, 3000)
    }
    setTimeout(next, 12000) // ovoz ishlamasa ham menyu baribir chiqadi
  }
  function offer() {
    h.classList.add('talk')
    h.style.backgroundImage = 'url(' + i + '.jpg)'

    let dish = menu()[0],
      count = basket.reduce((a, b) => a + b, 0)
    let msg = waiterGreeting()
    ui.innerHTML =
      '<article><div class=portrait><img alt="Ofitsiant" src="host' +
      i +
      '.jpg"><p>' +
      places[i][0] +
      ' · ' +
      (chair + 1) +
      '-stol</p></div><form><b>AI ofitsiant</b>　<button type=button id=voice>Ovoz</button><div>' +
      msg +
      '</div><figure><img class=dish src="dish' +
      dishId(i, 0) +
      '.jpg" alt=""><figcaption>' +
      dish[0] +
      '<small>' +
      money(dish[1]) +
      '</small></figcaption></figure><input id=request aria-label="So‘rov"><button class=gold>Tavsiya olish</button> <button type=button id=accept>' +
      (count ? 'Savat' : 'Taomni tanlash') +
      '</button></form></article>'
    request.value = n + ' kishiga ' + n * 140 + ' ming, ' + dish[0]
    request.onfocus = () => request.select()
    voice.onclick = () => speak(msg)
    accept.onclick = () => {
      if (!count) basket[0] = n
      exit()
      food()
    }
    ui.querySelector('form').onsubmit = (e) => {
      e.preventDefault()
      query.value = request.value
      let old = i,
        copy = basket.slice(),
        guests = n,
        oldSeat = chair
      recommend()
      chair = oldSeat
      let result = body.textContent,
        ok = title.textContent.startsWith('✦'),
        other = i !== old
      box.close()
      if (!ok) {
        n = guests
        ui.querySelector('form div').textContent = result
        return
      }
      if (other) {
        let alt = places[i][0]
        choose(old)
        chair = oldSeat
        basket = copy
        n = guests
        ui.querySelector('form div').textContent =
          'Bu so‘rov uchun ' + alt + ' mosroq. Boshqa zalga o‘tish uchun tavsiyani oching.'
        accept.textContent = 'Tavsiyani ochish'
        accept.onclick = () => {
          exit()
          recommend()
        }
        return
      }
      let idx = basket.findIndex((q) => q > 0)
      ui.querySelector('figure img').src = 'dish' + dishId(i, idx) + '.jpg'
      ui.querySelector('figcaption').textContent = menu()[idx][0]
      let text =
        menu()
          .map((d, k) => (basket[k] ? basket[k] + ' × ' + d[0] : ''))
          .filter(Boolean)
          .join(', ') +
        '. Jami ' +
        money(total())
      ui.querySelector('form div').textContent = text
      voice.onclick = () => speak(text)
      accept.textContent = 'Savat'
      accept.onclick = () => {
        exit()
        food()
      }
    }
  }
  function exit() {
    window.ttsStop?.()
    if (closed) return
    closed = true
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
    window.removeEventListener('keydown', keys)
    window.speechSynthesis?.cancel()
    S.traverse((o) => {
      if (o.isInstancedMesh) o.dispose()
    })
    geos.forEach((g) => g.dispose())
    Object.values(mats).forEach((m) => m.dispose())
    uniform.dispose()
    cloth.dispose()
    materials.forEach((m) => {
      m.map?.dispose()
      m.dispose()
    })
    sun.shadow.dispose()
    sm.map.dispose()
    sm.dispose()
    tex.dispose()
    mural.dispose()
    r.dispose()
    r.forceContextLoss()
    h.remove()
    document.body.style.overflow = ''
  }
  leave.onclick = exit
  order.onclick = () => {
    exit()
    food()
  }
  function keys(e) {
    if (e.key === 'Escape') exit()
    if (phase === 0) {
      if (e.key === 'ArrowLeft') select(-1)
      if (e.key === 'ArrowRight') select(1)
    }
  }
  window.addEventListener('keydown', keys)
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY]
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!drag || phase === 1) return
    yaw += (e.clientX - drag[0]) * 0.004
    pitch = T.MathUtils.clamp(pitch + (e.clientY - drag[1]) * 0.003, -0.5, 0.5)
    drag = [e.clientX, e.clientY]
  }
  canvas.onlostpointercapture = canvas.onpointerup = () => (drag = null)
  const clamp = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x))
  function tick(now) {
    if (closed || phase === 3) return
    let t = phase ? (now - start) / 1000 : 0,
      walk = ease(t / 2.9),
      sitDown = ease((t - 2.9) / 0.8),
      approach = clamp((t - 3.7) / 4.7),
      bob = Math.sin(t * 9) * 0.019 * Math.sin(walk * Math.PI)
    let x = tx * ease((t - 1.05) / 1.17) + 0.57 * ease((t - 1.62) / 0.7) * (1 - sitDown),
      z = 6.35 - 3.03 * ease(t / 1.35) - (1.98 - tz) * ease((t - 2.15) / 0.85) - 0.2 * sitDown
    C.position.set(x, 1.67 + bob - 0.48 * sitDown, z)
    C.rotation.order = 'YXZ'
    if (!phase) {
      C.rotation.set(-0.145 + pitch, yaw, 0)
      C.updateMatrixWorld()
      markers.forEach((e, k) => {
        let v = new V(seats[k][0], 1.62, seats[k][1] + 1.08).project(C)
        e.style.display = v.z > 1 || Math.abs(v.x) > 0.91 ? 'none' : ''
        e.style.left = 50 + 50 * v.x + '%'
        e.style.top = 50 - 50 * v.y + '%'
      })
    } else {
      let a = approach,
        wx = tx + 1.33,
        wz = (i === 3 ? -4.22 : -5.16) * (1 - a) + (tz - 0.26) * a,
        step = Math.max(0, t - 3.7) * Math.PI * 1.85,
        amp = Math.min(1, a * 13, (1 - a) * 10)
      waiter.position.set(wx + 0.021 * Math.sin(step) * amp, 0, wz)
      floorShadow.position.set(wx, 0.013, wz)
      waiter.rotation.y = Math.atan2(x - wx, z - wz)
      let lift = 0.032 * (1 - Math.abs(Math.cos(step))) * amp
      upper.position.y = 0.87 + lift
      upper.rotation.z = 0.016 * Math.sin(step) * amp
      {
        upper.neck.rotation.x = 0.055 + 0.072 * ease((a - 0.86) / 0.14) + 0.014 * Math.sin(t * 4)
        upper.neck.rotation.y = 0.034 * Math.sin(t * 2)
        legs.forEach((leg, j) => {
          let p = step + j * Math.PI
          leg.position.y = upper.position.y
          leg.rotation.x = (-0.337 * Math.cos(p) - 0.24 * Math.max(0, -Math.sin(p))) * amp
          leg.knee.rotation.x = 0.61 * Math.max(0, -Math.sin(p)) * amp
        })
      }

      let turn = ease((t - 3.5) / 1.9)
      C.lookAt(
        tx * (1 - walk) + x * walk + 1.28 * turn,
        1.03 + 0.17 * turn,
        Math.min(z - 0.8, (tz - 0.1) * (1 - turn) + wz * turn),
      )
      C.rotateY(yaw * (1 - ease(t / 0.6)) + (phase === 3 ? yaw : 0))
      C.rotateX(pitch * (phase === 3 ? 1 : 1 - ease(t / 0.6)))
      if (t >= 3.7 && phase === 1) {
        phase = 2
        yaw = pitch = 0
        ui.innerHTML = '<p>' + (chair + 1) + '-stol · Ofitsiant kelyapti</p>'
      }
      if (t > 8.45 && phase === 2 && !ui.dataset.ready && (ui.dataset.ready = 1))
        ui.innerHTML = '<p>Buyurtmangizni eshitaman</p>'
      if (t > 8.7 && phase === 2) {
        phase = 3
        yaw = pitch = 0
        arrive()
      }
    }
    waiter.visible = phase >= 2
    floorShadow.visible = waiter.visible
    r.render(S, C)
    frame = requestAnimationFrame(tick)
  }
  tick(performance.now())
}
// Lightweight perspective renderer for devices without WebGL.
function soft3d(T) {
  const c = document.createElement('canvas'),
    ctx = c.getContext('2d'),
    vp = new T.Matrix4(),
    mat = new T.Matrix4()
  let last = 0
  // Rasterize the same textured geometry on devices without WebGL.
  const layer = document.createElement('canvas'),
    paint = layer.getContext('2d')
  let pixels, srcWidth, srcHeight
  function drawGuest(objects) {
    if (!objects.length) return
    if (!pixels) {
      let im = objects[0].material.map.image
      if (!im?.width) return
      layer.width = srcWidth = im.width
      layer.height = srcHeight = im.height
      paint.drawImage(im, 0, 0)
      pixels = paint.getImageData(0, 0, srcWidth, srcHeight).data
    }
    let scale = Math.min(1, 900 / c.height),
      W = Math.round(c.width * scale),
      H = Math.round(c.height * scale)
    if (layer.width !== W || layer.height !== H) {
      layer.width = W
      layer.height = H
    }
    let output = paint.createImageData(W, H),
      out = output.data,
      depth = new Float32Array(W * H)
    for (let mesh of objects) {
      const g = mesh.geometry,
        uv = g.attributes.uv.array,
        verts = g.attributes.position.array,
        ids = g.index.array,
        points = []
      const matrix = new T.Matrix4().multiplyMatrices(vp, mesh.matrixWorld)
      for (let j = 0; j < verts.length; j += 3) {
        let v = new T.Vector3().fromArray(verts, j).applyMatrix4(matrix),
          s = -focus / v.z
        points.push([
          W / 2 + s * v.x,
          H / 2 - s * v.y,
          -1 / v.z,
          uv[(j / 3) * 2] * srcWidth,
          (1 - uv[(j / 3) * 2 + 1]) * srcHeight,
        ])
      }
      for (let j = 0; j < ids.length; j += 3) {
        let a = points[ids[j]],
          b = points[ids[j + 1]],
          d = points[ids[j + 2]]
        let bx = b[0] - a[0],
          by = b[1] - a[1],
          dx = d[0] - a[0],
          dy = d[1] - a[1],
          det = bx * dy - by * dx
        if (Math.abs(det) < 0.001 || Math.min(a[2], b[2], d[2]) <= 0) continue
        let x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], d[0]))),
          x1 = Math.min(W - 1, Math.max(a[0], b[0], d[0])),
          y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], d[1]))),
          y1 = Math.min(H - 1, Math.max(a[1], b[1], d[1]))
        for (let y = y0; y <= y1; y++)
          for (let x = x0; x <= x1; x++) {
            let u = ((x - a[0]) * dy - (y - a[1]) * dx) / det,
              v = ((y - a[1]) * bx - (x - a[0]) * by) / det,
              w = 1 - u - v
            if (Math.min(u, v, w) < -0.0001) continue
            let z = w * a[2] + u * b[2] + v * d[2],
              k = y * W + x
            if (z <= depth[k]) continue
            let p =
              4 *
              (Math.floor(a[3] * w + b[3] * u + d[3] * v) +
                srcWidth * Math.floor(a[4] * w + b[4] * u + d[4] * v))
            if (pixels[p + 1] > Math.max(pixels[p], pixels[p + 2]) + 27) continue
            depth[k] = z
            out[k * 4] = pixels[p]
            out[k * 4 + 1] = pixels[p + 1] * 0.97
            out[k * 4 + 2] = pixels[p + 2] * 0.92
            out[k * 4 + 3] = 255
          }
      }
    }
    paint.putImageData(output, 0, 0)
    ctx.drawImage(layer, 0, 0, c.width, c.height)
  }
  let focus = 0
  function render(scene, cam) {
    let now = performance.now()
    if (now - last < 40) return
    last = now
    let W = c.width,
      H = c.height,
      F = H * 0.5 * cam.projectionMatrix.elements[5],
      queue = [],
      hosts = []
    focus = Math.min(H, 900) * 0.5 * cam.projectionMatrix.elements[5]
    ctx.fillStyle = '#774931'
    ctx.fillRect(0, 0, W, H)
    scene.updateMatrixWorld()
    cam.updateMatrixWorld()
    vp.copy(cam.matrixWorldInverse)
    scene.traverseVisible((o) => {
      if (!o.isMesh) return
      mat.multiplyMatrices(vp, o.matrixWorld)
      let a = mat.elements,
        z = -a[14],
        x = a[12],
        y = a[13],
        w = o.scale.x,
        h = o.scale.y,
        b = o.scale.z
      if (o.userData.host) {
        if (!hosts.length) queue.push({ actor: true, z })
        hosts.push(o)
        return
      }
      if (o.material.map && w > 10 && z < 1) return
      if (
        z < 0.15 ||
        Math.abs(x) > ((W * 0.5) / F) * z + Math.max(w, b) ||
        Math.abs(y) > ((H * 0.5) / F) * z + Math.max(w, h, b)
      )
        return
      let col = o.material.color,
        base = col.getHexString(),
        kind = o.geometry.type
      if (kind === 'BoxGeometry') {
        let pts = []
        for (let j = 0; j < 8; j++) {
          let l = j & 1 ? 0.5 : -0.5,
            m = j & 2 ? 0.5 : -0.5,
            n = j & 4 ? 0.5 : -0.5
          pts.push([
            x + a[0] * l + a[4] * m + a[8] * n,
            y + a[1] * l + a[5] * m + a[9] * n,
            z - a[2] * l - a[6] * m - a[10] * n,
          ])
        }
        for (let [ind, lum] of [
          [[0, 2, 3, 1], 0.85],
          [[4, 5, 7, 6], 1],
          [[2, 6, 7, 3], 1.15],
          [[0, 1, 5, 4], 0.6],
          [[0, 4, 6, 2], 0.84],
          [[1, 3, 7, 5], 0.76],
        ]) {
          let p = ind.map((k) => pts[k]),
            poly = []
          for (let k = 0; k < 4; k++) {
            let u = p[k],
              v = p[(k + 1) % 4]
            if (u[2] > 0.05) poly.push(u)
            if (u[2] > 0.05 != v[2] > 0.05) {
              let t = (0.05 - u[2]) / (v[2] - u[2])
              poly.push([u[0] + t * (v[0] - u[0]), u[1] + t * (v[1] - u[1]), 0.05])
            }
          }
          if (poly.length < 3) continue
          let coords = poly.map(([X, Y, Z]) => [W / 2 + (F * X) / Z, H / 2 - (F * Y) / Z]),
            [u, v, q] = coords
          if ((v[0] - u[0]) * (q[1] - u[1]) > (v[1] - u[1]) * (q[0] - u[0])) continue
          queue.push({
            z:
              o.matrixWorld.elements[13] < 0
                ? 150 + z
                : w > 10
                  ? 100
                  : Math.min(...poly.map((k) => k[2])) * 0.25 + z * 0.75,
            coords,
            color: '#' + col.clone().multiplyScalar(lum).getHexString(),
            img: o.material.map?.image?.complete ? o.material.map.image : null,
          })
        }
      } else if (z > 0.33 && kind !== 'TorusGeometry') {
        if (w > 1.5 && z < 0.95) return
        let cylindrical = kind === 'CylinderGeometry',
          s = F / z,
          rx = (w * s) / 2,
          ry = (h * s) / 2
        let vert = Math.hypot(a[4], a[5]) / h
        queue.push({
          z: o.matrixWorld.elements[13] < 0.01 ? 75 + z : z - (cylindrical ? 0.12 : 0.25) * w,
          x: W / 2 + x * s,
          y: H / 2 - y * s,
          rx,
          ry: Math.max(
            0.35,
            ry * vert +
              rx *
                (cylindrical || h < 0.02 ? 1 : 0) *
                Math.min(1, Math.abs(y) / Math.max(0.7, z)) *
                Math.min(1, h < 0.02 ? 1 : w / h),
          ),
          angle: Math.atan2(a[4], a[5]),
          color: '#' + base,
          cylindrical,
        })
      }
    })
    queue.sort((a, b) => b.z - a.z)
    for (let o of queue) {
      ctx.fillStyle = o.color
      ctx.beginPath()
      if (o.actor) {
        drawGuest(hosts)
        continue
      }
      if (o.coords) {
        for (let [x, y] of o.coords) ctx.lineTo(x, y)
        ctx.closePath()
        ctx.fill()
        if (o.img && o.img.naturalWidth) {
          let xx = o.coords.map((p) => p[0]),
            yy = o.coords.map((p) => p[1]),
            x = Math.min(...xx),
            y = Math.min(...yy)
          ctx.save()
          ctx.clip()
          let scale = Math.max(W / o.img.width, H / o.img.height),
            ww = scale * o.img.width,
            hh = scale * o.img.height
          if (o.img.src?.includes('skyline'))
            ctx.drawImage(o.img, (W - ww) / 2, (H - hh) / 2 - H * 0.14, ww, hh * 1.14)
          else if (o.img.src?.includes('matX'))
            ctx.drawImage(o.img, x, y, Math.max(...xx) - x, Math.max(...yy) - y)
          else ctx.drawImage(o.img, (W - ww) / 2, (H - hh) / 2, ww, hh)
          ctx.restore()
        }
      } else {
        let { x, y, rx, ry, angle } = o
        if (o.z > 74 && rx > 30) {
          let fade = ctx.createRadialGradient(x, y, 0, x, y, rx)
          fade.addColorStop(0, '#29150988')
          fade.addColorStop(1, '#321f0e00')
          ctx.fillStyle = fade
        }
        ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
        ctx.fill()
        if (rx > 4 && ry > 5) {
          let g = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry)
          g.addColorStop(0, '#fff4cc45')
          g.addColorStop(0.55, '#00000000')
          g.addColorStop(1, '#16080470')
          ctx.fillStyle = g
          ctx.fill()
        }
      }
    }
  }
  return {
    cpu: true,
    domElement: c,
    setSize(w, h) {
      c.width = w
      c.height = h
    },
    render,
    dispose() {},
    forceContextLoss() {},
  }
}
