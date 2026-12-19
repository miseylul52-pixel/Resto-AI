const sources = [
  'https://www.beshqozon.com/',
  'https://www.tripadvisor.com/Restaurant_Review-g293968-d23941620-Reviews-Besh_Qozon-Tashkent_Tashkent_Province.html',
  'https://caravan.uz/',
  'https://www.advantour.com/rus/uzbekistan/tashkent/restaurants/caravan-main.htm',
  'https://www.tripadvisor.ru/Restaurant_Review-g293968-d11946341-Reviews-Sette_Restaurant_Bar-Tashkent_Tashkent_Province.html',
  'https://www.hyattrestaurants.com/en/tashkent/restaurant/sette-restaurant-bar',
  'https://www.afisha.uz/ru/restaurants/2018/04/25/yapona-mama',
  'https://yaponamama.uz/gallery/yaponamama-megapolis',
  'https://www.tripadvisor.co.za/Restaurant_Review-g293968-d23235474-Reviews-MEATme_Grill_Bar-Tashkent_Tashkent_Province.html',
  'https://www.afisha.uz/ru/restaurants/2020/12/18/meat-me',
]
const views = ['Naqshli zal', 'Sharqona interyer', 'Panoramali zal', 'Zamonaviy zal', 'Gril va steyk']
function gallery(j = i, side = 0) {
  if (j >= 5) {
    show(
      places[j][0],
      '<img style="width:100%;max-height:46vh;object-fit:cover;border-radius:16px" src="room' +
        j +
        '.jpg"><small>AI yaratgan namunaviy interyer. Haqiqiy zal farq qilishi mumkin.</small><button class="go wide" onclick="visit()">3D zalga kirish</button><button class=wide onclick="food()">Menyu</button>',
    )
    return
  }
  const p = places[j],
    url = sources[2 * j + side]
  const points = [
    [
      [19, 74],
      [49, 69],
      [81, 78],
    ],
    [
      [21, 77],
      [48, 60],
      [81, 71],
    ],
    [
      [16, 74],
      [51, 68],
      [81, 79],
    ],
    [
      [22, 74],
      [55, 63],
      [84, 71],
    ],
    [
      [17, 72],
      [49, 70],
      [81, 74],
    ],
  ]
  const spots = points[j]
    .map(
      ([x, y], k) =>
        '<button aria-label="' +
        (k + 1) +
        '-stol" style="left:' +
        x +
        '%;top:' +
        y +
        '%" onclick="chair=' +
        k +
        ';visit(true)">' +
        (k + 1) +
        '</button>',
    )
    .join('')
  show(
    p[0],
    '<small>Stol raqamini tanlang · Joylashuv namunaviy</small><div class=photoSeats><img class="real" src="' +
      (side ? 'alt' : '') +
      j +
      '.jpg" alt="' +
      p[0] +
      ' zali">' +
      spots +
      '</div><div class=row><a href="' +
      url +
      '" target="_blank" rel="noopener noreferrer">Foto · ' +
      new URL(url).hostname.replace('www.', '') +
      ' ↗</a><button onclick="gallery(' +
      j +
      ',' +
      (1 - side) +
      ')">' +
      (side ? '← 1-rasm' : '2-rasm →') +
      '</button></div><small>Toshkent · ' +
      p[1] +
      '<br>Suratlar turli davr yoki filiallarga tegishli bo‘lishi mumkin. 3D zal va narxlar namuna.</small><div class=row><button class=go onclick="visit()">3D zalga kirish</button><button onclick="food()">Menyu</button></div>',
  )
}
