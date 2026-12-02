#!/usr/bin/env node
// Original 16x16 WinterBound item textures, drawn as character maps and written as PNG.
// Output: kubejs/assets/winterbound/textures/item/<name>.png. Run: node tools/Build-Textures.mjs [--check]
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const OUT = 'kubejs/assets/winterbound/textures/item'
const PAL = {
  '.': [0, 0, 0, 0],
  k: [40, 28, 22, 255],      // outline brown-black
  w: [176, 128, 78, 255],    // light wood
  W: [122, 84, 48, 255],     // dark wood
  r: [196, 38, 44, 255],     // red
  R: [120, 20, 28, 255],     // dark red
  g: [44, 140, 70, 255],     // green
  G: [24, 84, 44, 255],      // dark green
  y: [238, 196, 64, 255],    // gold
  Y: [170, 120, 30, 255],    // dark gold
  s: [210, 214, 222, 255],   // silver
  S: [128, 134, 148, 255],   // dark silver
  b: [64, 44, 34, 255],      // black/brown boots
  f: [236, 196, 160, 255],   // skin
  c: [150, 98, 62, 255],     // plush brown
  C: [104, 64, 40, 255],     // plush dark
  p: [244, 238, 228, 255],   // paper white
  u: [96, 150, 220, 255],    // blue
  U: [50, 86, 150, 255],     // dark blue
  o: [255, 255, 255, 255],   // white highlight
  i: [176, 224, 250, 255],   // ice
  I: [92, 166, 214, 255]     // deep ice
}

const ART = {
  toy_parts: [
    '................', '................', '..kkk.....kkk...', '.kwwwk...kwwwk..', '.kwWwk...kwWwk..', '.kwwwk...kwwwk..',
    '..kkk.....kkk...', '................', '...kkkkkkkkk....', '..kwwwwwwwwwk...', '..kWWWWWWWWWk...', '...kkkkkkkkk....',
    '................', '....kk....kk....', '...kwwk..kwwk...', '....kk....kk....'
  ],
  clockwork_spring: [
    '................', '.......kk.......', '......kssk......', '.....kSkkSk.....', '....kSk..kSk....', '....ks.kk.sk....',
    '....kS.kssk.Sk..', '....ks.kSSk.sk..', '....kSk.kk.kSk..', '.....kSk..kSk...', '......kSkkSk....', '.......kssk.....',
    '........kk......', '........ks......', '........kSk.....', '.........kk.....'
  ],
  wrapping_paper: [
    '................', '..kkkkkkkkkkk...', '.krgrgrgrgrgrk..', '.kgrgrgrgrgrgk..', '.krgrgrgrgrgrk..', '.kgrgrgrgrgrgk..',
    '.krgrgrgrgrgrk..', '.kgrgrgrgrgrgk..', '.krgrgrgrgrgrk..', '.kgrgrgrgrgrgk..', '.krgrgrgrgrgrkk.', '.kgrgrgrgrgrgkWk',
    '..kkkkkkkkkkkWwk', '............kWk.', '.............k..', '................'
  ],
  ribbon: [
    '................', '................', '...kk......kk...', '..krrk....krrk..', '.krRrrk..krrRrk.', '.krRRrrkkrrRRrk.',
    '..krRrrrrrrRrk..', '...krrryyrrrk...', '....kkrRRrkk....', '.....krk.krk....', '....krk...krk...', '...krk.....krk..',
    '...kRk.....kRk..', '....k.......k...', '................', '................'
  ],
  toy_soldier: [
    '......kkkk......', '.....kbbbbk.....', '.....kbbbbk.....', '.....kffffk.....', '.....kfkfkk.....', '......kffk......',
    '....kkrrrrkk....', '...kfkryyrkfk...', '...kfkrrrrkfk...', '....kkryyrkk....', '.....kUUUUk.....', '.....kUkkUk.....',
    '.....kUk.kUk....', '.....kbk.kbk....', '....kbbk.kbbk...', '....kkkk.kkkk...'
  ],
  toy_train: [
    '................', '................', '..kk............', '.kssk...kkkkk...', '.kSSk..krrrrrk..', '.kkkkkkkrooork..',
    '.krrrrrrrrrrrk..', '.kryyyyyyyyyrk..', '.krrrrrrrrrrrk..', '.kRRRRRRRRRRRk..', '.kkkkkkkkkkkkkk.', 'kSk.kSk..kSk.kSk',
    'kssk.kssk.kssk..', '.kk...kk...kk...', '................', '................'
  ],
  plush_bear: [
    '................', '...kk......kk...', '..kcCk....kCck..', '..kcckkkkkkcck..', '...kccccccccck..', '...kckcccckcck..',
    '...kccccCcccck..', '...kccCCCCcck...', '....kccccccck...', '...kkrrrrrrkk...', '..kcckccccckcck.', '..kcckccccckcck.',
    '...kkcccccckkk..', '....kccckccck...', '....kCCk.kCCk...', '.....kk...kk....'
  ],
  wrapped_gift: [
    '................', '.....kk..kk.....', '....kyyk.kyyk...', '.....kyykyyk....', '..kkkkkyykkkkk..', '..krrrrkyykrrrk.',
    '..krrrrkyykrrrk.', '..kkkkkkyykkkkk.', '..kgrgrkyykgrgk.', '..krgrgkyykrgrk.', '..kgrgrkyykgrgk.', '..krgrgkyykrgrk.',
    '..kgrgrkyykgrgk.', '..krgrgkyykrgrk.', '..kkkkkkkkkkkkk.', '................'
  ],
  incomplete_toy_train: [
    '................', '................', '................', '................', '........kkkkk...', '.......kwwwwwk..',
    '.kkkkkkkwWWWwk..', '.kwwwwwwwwwwwk..', '.kWWWWWWWWWWWk..', '.kkkkkkkkkkkkk..', '................', '..kSk......kSk..',
    '..kssk.....kssk.', '...kk.......kk..', '................', '................'
  ],
  railway_ration: [
    '................', '................', '......kkkk......', '....kkwwwwkk....', '...kwwyyyywwk...', '..kwyyWyyWyywk..',
    '..kwyyyyyyyywk..', '..kSSSSSSSSSSk..', '..kssssssssssk..', '..kSkkkkkkkkSk..', '..kskrrrrrrksk..', '..kSkrrrrrrkSk..',
    '..kssssssssssk..', '..kSSSSSSSSSSk..', '...kkkkkkkkkk...', '................'
  ],
  // Echoes of the Star (0.5.0)
  star_lens: [
    '................', '.....kkkkkk.....', '....kyYYYYyk....', '...kYiiiiiiYk...', '..kYiooiiiiiYk..', '..kYoiiiiiiiYk..',
    '..kYiiiIIiiiYk..', '..kYiiiIIiiiYk..', '..kYiiiiiiiiYk..', '..kYiiiiiiIiYk..', '...kYiiiiIIYk...', '....kyYYYYyk....',
    '.....kkkkkk.....', '.......kk.......', '......kYYk......', '......kkkk......'
  ],
  star_chart: [
    '................', '.kkkkkkkkkkkkkk.', 'kWwwwwwwwwwwwwWk', '.kUUUUUUUUUUUUk.', '.kUUoUUUUUyUUUk.', '.kUUUUUyUUUUUUk.',
    '.kUyUUUUUUUUoUk.', '.kUUUUUUoUUUUUk.', '.kUUUoUUUUUyUUk.', '.kUUUUUUUUUUUUk.', '.kUUyUUUUoUUUUk.', '.kUUUUUUUUUUUUk.',
    'kWwwwwwwwwwwwwWk', '.kkkkkkkkkkkkkk.', '................', '................'
  ],
  frost_token: [
    '................', '.....kkkkkk.....', '....kiiiiiik....', '...kiIIIIIIik...', '..kiIIIoIIIIik..', '..kiIoIoIoIIik..',
    '..kiIIoooIIIik..', '..kioooooooIik..', '..kiIIoooIIIik..', '..kiIoIoIoIIik..', '..kiIIIoIIIIik..', '...kiIIIIIIik...',
    '....kiiiiiik....', '.....kkkkkk.....', '................', '................'
  ],
  star_shard: [
    '................', '.........kk.....', '........kyok....', '.......kyoyk....', '.......kyyYk....', '......kyoyYk....',
    '......kyyYk.....', '.....kyoyYk.....', '.....kyyYYk.....', '....kyoyYk......', '....kyyYYk......', '...kyyYYk.......',
    '...kYYYk........', '..kYYkk.........', '..kkk...........', '................'
  ],
  frost_laurel: [
    '................', '.....kk..kk.....', '....kik..kik....', '...kIk....kIk...', '..kik......kik..', '..kIk......kIk..',
    '.kik........kik.', '.kIk........kIk.', '.kik........kik.', '..kIk......kIk..', '..kik......kik..', '...kIk....kIk...',
    '....kik..kik....', '.....kkyykk.....', '......kyyk......', '.......kk.......'
  ],
  // The Longest Night (0.6.0)
  lantern_of_the_longest_night: [
    '.......kk.......', '......kSSk......', '.......kk.......', '.....kkkkkk.....', '....kYyyyyYk....', '....kyoyyyyk....',
    '...kYyoyyiyYk...', '...kyyyyiiiyk...', '...kyyyiiiiyk...', '...kYyyyiiyYk...', '....kyyyyyyk....', '....kYyyyyYk....',
    '.....kkkkkk.....', '....kRRRRRRk....', '.....kkkkkk.....', '................'
  ],
  night_watch_medal: [
    '....kk....kk....', '....kRk..kRk....', '.....kRkkRk.....', '......kRRk......', '.......kk.......', '.....kkyykk.....',
    '....kyYyyYyk....', '...kyYyiiyYyk...', '...kyyiooiyyk...', '...kyyiooiyyk...', '...kyYyiiyYyk...', '....kyYyyYyk....',
    '.....kkyykk.....', '.......kk.......', '................', '................'
  ],
  star_ward_trophy: [
    '.......kk.......', '......kyok......', '...k..kyyk..k...', '...kk.kyyk.kk...', '....kkyyyykk....', '.....kiiiik.....',
    '......kiik......', '.......kk.......', '.......kk.......', '......kSSk......', '.....kSSSSk.....', '....kkkkkkkk....',
    '....kWwwwwWk....', '....kWwyywWk....', '....kkkkkkkk....', '................'
  ],
  wooden_rocking_horse: [
    '................', '...kk...........', '..kwwk..........', '..kwkwkkkkk.....', '..kwwwwwwwwk....', '...kkwwwwwwwk...', '....kwwwwwwwk...', '....kwWkkWwk....', '....kwk..kwk....', '....kwk..kwk....', '..kkkkkkkkkkkk..', '.kWWWWWWWWWWWWk.', '..kkWWWWWWWWkk..', '....kkkkkkkk....', '................', '................'
  ],
  festive_ornament: [
    '.......kk.......', '......kyyk......', '.......kk.......', '.....kkrrkk.....', '....krrrrorrk...', '...krrrrrrorrk..', '...kyyyyyyyyyk..', '...krrrrrrrrrk..', '...kgrgrgrgrgk..', '...krrrrrrrrrk..', '...kyyyyyyyyyk..', '....krrrrrrrk...', '.....kkrrrkk....', '.......kk.......', '................', '................'
  ],
  enchanted_ornament: [
    '.......kk.......', '......kyyk......', '..o....kk....o..', '.....kkuukk.....', '....kuuuuouk....', '...kuuuuuuouk...', '...kiiiiiiiiik..', '...kuuuuuuuuuk..', '..okuiuiuiuiuko.', '...kuuuuuuuuuk..', '...kiiiiiiiiik..', '....kuuuuuuuk...', '.....kkuuukk....', '..o....kk....o..', '................', '................'
  ],
  gift_hamper: [
    '................', '.....kkkkkk.....', '....kWk..kWk....', '...kWk....kWk...', '..kkkkrkkrkkkk..', '..kgryrkkryrgk..', '.kwwwwwwwwwwwwk.', '.kWwWwWwWwWwWwk.', '.kwWwWwWwWwWwWk.', '.kWwWwrrrWwWwWk.', '.kwWwWryrwWwWwk.', '.kWwWwrrrWwWwWk.', '.kwWwWwWwWwWwWk.', '..kkkkkkkkkkkk..', '................', '................'
  ],
  workshop_plaque: [
    'kkkkkkkkkkkkkkkk', 'kYYYYYYYYYYYYYYk', 'kYwwwwwwwwwwwwYk', 'kYwWWWWWWWWWWwYk', 'kYwWyyyyyyyyWwYk', 'kYwWyrrrrrryWwYk', 'kYwWyrgggrryWwYk', 'kYwWyrgyyrryWwYk', 'kYwWyrgggrryWwYk', 'kYwWyrrrrrryWwYk', 'kYwWyyyyyyyyWwYk', 'kYwWWWWWWWWWWwYk', 'kYwwwwwwwwwwwwYk', 'kYYYYYYYYYYYYYYk', 'kYYkYYYYYYYYkYYk', 'kkkkkkkkkkkkkkkk'
  ],
  festival_star: [
    'GGGGGGGGGGGGGGGG', 'GgggggggggggggGG', 'GgGGGGgyyGGGGGgG', 'GgGGGGyyyyGGGGgG', 'GgGyyyyooyyyyGgG', 'GgGGyyyooyyyGGgG', 'GgGGGyyyyyyGGGgG', 'GgGGyyyGGyyyGGgG', 'GgGyyGGGGGGyyGgG', 'GgGGGGGGGGGGGGgG', 'GgGrGGGrrGGGrGgG', 'GgGGGGGGGGGGGGgG', 'GgGGGrGGGGrGGGgG', 'GgGGGGGGGGGGGGgG', 'GggggggggggggggG', 'GGGGGGGGGGGGGGGG'
  ],
  advent_calendar: [
    'kkkkkkkkkkkkkkkk', 'kRRRRRRRRRRRRRRk', 'kRpypRpypRpypRRk', 'kRpppRpppRpppRRk', 'kRRRRRRRRRRRRRRk', 'kRpypRgggRpypRRk', 'kRpppRgygRpppRRk', 'kRRRRRgggRRRRRRk', 'kRpypRRRRRpypRRk', 'kRpppRpypRpppRRk', 'kRRRRRpppRRRRRRk', 'kRpypRRRRRpypRRk', 'kRpppRpypRpppRRk', 'kRRRRRpppRRRRRRk', 'kRRRRRRRRRRRRRRk', 'kkkkkkkkkkkkkkkk'
  ],
  festival_ribbon: [
    '......kkkk......', '.....krrrrk.....', '....krgggrrk....', '....krgyygrk....', '....krgyygrk....', '....krrgggrk....', '.....krrrrk.....', '.....kgkkgk.....', '....kggk.kggk...', '....kgk...kgk...', '...kggk...kggk..', '...kgk.....kgk..', '...kk.......kk..', '................', '................', '................'
  ],
  northern_star_keepsake: [
    '.......kk.......', '.......ko.......', '......kook......', '......kook......', '.kkkkkkookkkkkk.', '.koooooiioooook.', '..kooiiiiiiook..', '...kooiiiiook...', '....kooiiook....', '...kooikkiook...', '...koikk.kkiok..', '..koik.....kiok.', '..kok.......kok.', '..kk.........kk.', '................', '................'
  ],
  northern_star_topper: [
    'kkkkkkkkkkkkkkkk', 'kiiiiiiiiiiiiiik', 'kiiiiiioiiiiiiik', 'kiiiiiooiiiiiiik', 'kiiiiiooiiiiiiik', 'kioooooooooooiik', 'kiioooooooooiiik', 'kiiiooooooooiiik', 'kiiioooooooiiiik', 'kiiooiiiiiooiiik', 'kiooiiiiiiiooiik', 'kioiiiiiiiiiioik', 'kiiiiiiiiiiiiiik', 'kiiiiiiiiiiiiiik', 'kiiiiiiiiiiiiiik', 'kkkkkkkkkkkkkkkk'
  ],
  snowball_cup: [
    '................', '..kkkkkkkkkkkk..', '.kyk.kyyyyk.kyk.', '.kyk.kyooyk.kyk.', '..kyykyyyyykyk..', '....kyyyyyyk....', '.....kyyyyk.....', '......kyyk......', '.......kk.......', '.......kk.......', '......kyyk......', '.....kkkkkk.....', '....kWWWWWWk....', '....kWwoowWk....', '....kkkkkkkk....', '................'
  ],
  builders_rosette: [
    '.....kk..kk.....', '....kuuk.kuuk...', '...kuuuukuuuuk..', '..kuuookkoouuk..', '..kuokyyyykouk..', '.kkukyyYYyykukk.', '.kuuykyYYykyuuk.', '.kuuykyYYykyuuk.', '.kkukyyYYyykukk.', '..kuokyyyykouk..', '..kuuookkoouuk..', '...kuuuukuuuuk..', '....kuuk.kuuk...', '.....kk..kk.....', '................', '................'
  ]
}

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td))
  return Buffer.concat([len, td, c])
}
const png = rows => {
  if (rows.length !== 16 || rows.some(r => r.length !== 16)) throw new Error('art must be 16x16')
  const raw = Buffer.alloc(16 * (1 + 64))
  rows.forEach((row, y) => {
    raw[y * 65] = 0
    ;[...row].forEach((ch, x) => { const p = PAL[ch]; if (!p) throw new Error(`unknown colour ${ch}`); p.forEach((v, i) => { raw[y * 65 + 1 + x * 4 + i] = v }) })
  })
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(16, 0); ihdr.writeUInt32BE(16, 4); ihdr[8] = 8; ihdr[9] = 6
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

const check = process.argv.includes('--check')
let drift = 0
for (const [name, rows] of Object.entries(ART)) {
  const file = path.join(OUT, name + '.png')
  const data = png(rows)
  if (fs.existsSync(file) && Buffer.compare(fs.readFileSync(file), data) === 0) continue
  drift++
  if (check) console.error(`out of date: ${file}`)
  else { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(file, data) }
}
if (check && drift) process.exit(1)
console.log(`${check ? 'checked' : 'wrote'} ${Object.keys(ART).length} textures${check ? '' : `, ${drift} changed`}`)
