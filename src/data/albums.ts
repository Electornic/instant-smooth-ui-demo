export interface Album {
  id: string
  title: string
  artist: string
  gradient: string // 커버 대용 CSS 그라디언트 (이미지 로딩 함정 회피 + 모핑은 동일하게 동작)
  liked: boolean
  order: number
}

// 로컬 12개. 커버는 그라디언트로 생성 — 각기 다른 색이라 모핑이 시각적으로 잘 드러난다.
const seeds: Array<[string, string, string]> = [
  ['Neon Horizon', 'Aria Wave', 'linear-gradient(135deg,#ff6b6b,#ffd93d)'],
  ['Midnight Drive', 'Kilo Volt', 'linear-gradient(135deg,#5b2b9e,#00d2ff)'],
  ['Paper Moons', 'Léa Fontaine', 'linear-gradient(135deg,#f857a6,#ff5858)'],
  ['Glass Fields', 'Mono No', 'linear-gradient(135deg,#11998e,#38ef7d)'],
  ['Velvet Static', 'The Hums', 'linear-gradient(135deg,#c471ed,#f64f59)'],
  ['Slow Comet', 'Nori', 'linear-gradient(135deg,#2193b0,#6dd5ed)'],
  ['Amber Coast', 'Dune Cab', 'linear-gradient(135deg,#f7971e,#ffd200)'],
  ['Ceramic Sky', 'Yui & Co', 'linear-gradient(135deg,#3a1c71,#d76d77,#ffaf7b)'],
  ['Low Tide', 'Basalt', 'linear-gradient(135deg,#0f2027,#2c5364)'],
  ['Sugar Frost', 'Pom', 'linear-gradient(135deg,#ee9ca7,#ffdde1)'],
  ['Iron Bloom', 'V. Kaur', 'linear-gradient(135deg,#434343,#b91d73)'],
  ['Signal Green', 'Auto Kite', 'linear-gradient(135deg,#136a8a,#267871)'],
]

export const albums: Album[] = seeds.map(([title, artist, gradient], i) => ({
  id: `a${i + 1}`,
  title,
  artist,
  gradient,
  liked: false,
  order: i,
}))
