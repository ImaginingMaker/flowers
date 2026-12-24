import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { flatPetal, leafGeometry, tulipPetal } from './geometry'
import { completeBloomAttributes, foldedPetal, spiralRosePetal, transformBloomGeometry } from './botany/bloomGeometry'
import { isTreeId } from './data'
import type { SpecimenId, TreeId } from './data'

// The same terrain function places roots and sculpts the meadow.
export function terrainHeight(x: number, z: number) {
  return -.4 + Math.sin(x * .14 + z * .09) * .34 + Math.cos(z * .15) * .3
}

function colored(geometry: THREE.BufferGeometry, color?: string) {
  geometry.deleteAttribute('uv')
  if (!geometry.getAttribute('color')) {
    const c = new THREE.Color(color || '#718749'), values = []
    for (let i = 0; i < geometry.getAttribute('position').count; i++) values.push(c.r, c.g, c.b)
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(values, 3))
  }
  return geometry
}

// Small indexed octahedron for lights, garlands and snow clumps; cheap to instance and safe to merge.
function gemGeometry(size: number) {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute([
    0, size, 0, size, 0, 0, 0, 0, size, -size, 0, 0, 0, 0, -size, 0, -size, 0,
  ], 3))
  geo.setIndex([0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 1, 4, 5, 1, 2, 5, 2, 3, 5, 3, 4, 5, 4, 1])
  geo.computeVertexNormals()
  return geo
}

export function meadowFlower(id: SpecimenId, palette: number, distant: boolean, featured = false) {
  if (isTreeId(id)) return christmasTree(id, palette, distant, featured)
  const geometries: THREE.BufferGeometry[] = []
  const rows = featured ? 16 : distant ? 3 : id === 'rose' ? 8 : 10, cols = featured ? 10 : distant ? 3 : id === 'rose' ? 6 : 8
  const headHeight = id === 'tulip' ? 1.45 : 1.55
  const add = (geo: THREE.BufferGeometry, position: THREE.Vector3, rotation = new THREE.Euler(), scale = new THREE.Vector3(1, 1, 1), color?: string) => {
    colored(geo, color)
    transformBloomGeometry(geo, new THREE.Matrix4().compose(position, new THREE.Quaternion().setFromEuler(rotation), scale))
    completeBloomAttributes(geo)
    geometries.push(geo)
  }
  const stemCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(.1, .7, .04), new THREE.Vector3(.08, headHeight, 0))
  add(new THREE.TubeGeometry(stemCurve, distant ? 4 : 8, .018, 4, false), new THREE.Vector3(), undefined, undefined, '#648349')
  const leafLength = id === 'tulip' ? 1.1 : .63
  for (let i = 0; i < 2; i++) {
    add(leafGeometry(leafLength, id === 'tulip' ? .16 : .14, .32, distant ? 4 : 8, 4),
      new THREE.Vector3(.03, .22 + i * .25, .01), new THREE.Euler(.08, i * 2.8 + palette * .9, i ? -.64 : .72))
  }
  if (id === 'rose') {
    const count = featured ? 44 : distant ? 18 : 30
    for (let i = 0; i < count; i++) {
      const radial = i / (count - 1), angle = i * Math.PI * (3 - Math.sqrt(5))
      const seed = i * 2.39996 + palette * 1.7
      const radius = .165 * Math.pow(radial, 1.15)
      const position = new THREE.Vector3(Math.sin(angle) * radius, .17 * (1 - Math.pow(radial, 1.2)), Math.cos(angle) * radius)
      const scale = new THREE.Vector3().setScalar(.33 + radial * .67)
      const jitter = Math.sin(seed * 4.7) * .025
      const openMatrix = new THREE.Matrix4().compose(position, new THREE.Quaternion().setFromEuler(new THREE.Euler(-.18 - 1.02 * Math.pow(radial, 2.1), angle + Math.PI, jitter, 'YXZ')), scale)
      const budMatrix = new THREE.Matrix4().compose(position, new THREE.Quaternion().setFromEuler(new THREE.Euler(-.18, angle + Math.PI, jitter, 'YXZ')), scale)
      const petal = spiralRosePetal(radial, palette, seed, rows, cols)
      petal.applyMatrix4(openMatrix)
      const budPosition = petal.getAttribute('aBudPosition') as THREE.BufferAttribute
      const budNormal = petal.getAttribute('aBudNormal') as THREE.BufferAttribute
      budPosition.applyMatrix4(budMatrix)
      budNormal.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(budMatrix))
      add(petal, new THREE.Vector3(.08, headHeight, 0), new THREE.Euler(.32, 0, -.06), new THREE.Vector3().setScalar(.72))
    }
  }
  const rings = id === 'rose' ? [] : [id === 'tulip' ? 6 : id === 'daisy' ? 15 : 8]
  rings.forEach((count, layer) => {
    for (let i = 0; i < count; i++) {
      const petal = id === 'tulip' ? tulipPetal(palette, rows, cols) : flatPetal(id, palette % 2, featured ? 16 : distant ? 3 : 7, featured ? 10 : distant ? 3 : 5)
      foldedPetal(petal, id, i / count * .18)
      const angle = i * Math.PI * 2 / count + layer * .74
      const matrix = new THREE.Matrix4().makeRotationY(angle)
      matrix.multiply(new THREE.Matrix4().makeRotationX(id === 'tulip' ? .13 + (i % 2) * .055 : .05))
      transformBloomGeometry(petal, matrix)
      add(petal, new THREE.Vector3(.08, headHeight, 0), new THREE.Euler(id === 'tulip' ? -.04 : .32, 0, -.06), new THREE.Vector3(id === 'tulip' ? .7 : 1, id === 'tulip' ? .7 : 1, id === 'tulip' ? .7 : 1))
    }
  })
  if (id === 'daisy' || id === 'cosmos') {
    add(new THREE.SphereGeometry(.16, distant ? 6 : 12, 6), new THREE.Vector3(.08, headHeight + .11, .025), undefined, new THREE.Vector3(1, .5, 1), '#d5a13d')
  }
  const merged = mergeGeometries(geometries)!
  geometries.forEach(g => g.dispose())
  return merged
}

interface TreeStyle {
  tiers: number; baseY: number; step: number; height: number
  bottomRadius: number; topRadius: number; taper: number
  lobeAmp: number; droop: number
  foliage: [string, string, string]; snow: number; trunk: string
  ornaments: string[]; ornamentCount: number
  lights: string[]; lightCount: number
  garlandCount: number
  star: string; starCore: string; starSize: number
}

const treeStyles: Record<TreeId, TreeStyle> = {
  fir: {
    tiers: 6, baseY: .32, step: .24, height: .66, bottomRadius: .8, topRadius: .22, taper: .9, lobeAmp: .14, droop: .09,
    foliage: ['#1b4430', '#2f6a47', '#5c9468'], snow: .55, trunk: '#5d3f2c',
    ornaments: ['#d84f45', '#f2c25e', '#fff1d2', '#c93e3e', '#e9b04f'], ornamentCount: 20,
    lights: ['#ffe2a0', '#ffd27a', '#fff0c8', '#ffc873'], lightCount: 14, garlandCount: 24,
    star: '#ffd978', starCore: '#ffe9a6', starSize: .32,
  },
  spruce: {
    tiers: 7, baseY: .3, step: .205, height: .58, bottomRadius: .68, topRadius: .18, taper: 1.05, lobeAmp: .11, droop: .12,
    foliage: ['#1c4340', '#2f6a63', '#6aa39a'], snow: .95, trunk: '#4f3a2c',
    ornaments: ['#dfeaf0', '#9ec6e2', '#f2c25e', '#ffffff', '#b9d4e8'], ornamentCount: 22,
    lights: ['#eaf6ff', '#cfe8ff', '#fff0c8', '#dceeff'], lightCount: 16, garlandCount: 28,
    star: '#eaf4ff', starCore: '#ffffff', starSize: .3,
  },
  pine: {
    tiers: 5, baseY: .34, step: .29, height: .72, bottomRadius: .9, topRadius: .26, taper: .82, lobeAmp: .16, droop: .08,
    foliage: ['#2e411f', '#556a2e', '#9aa65a'], snow: .35, trunk: '#61442f',
    ornaments: ['#f2c25e', '#fff1d2', '#e7b25c', '#ffd98a', '#d9a84e'], ornamentCount: 22,
    lights: ['#ffd98a', '#ffc45c', '#fff0c8', '#ffb84d'], lightCount: 16, garlandCount: 26,
    star: '#ffd15e', starCore: '#fff0b8', starSize: .34,
  },
  berry: {
    tiers: 6, baseY: .32, step: .235, height: .64, bottomRadius: .82, topRadius: .24, taper: .95, lobeAmp: .13, droop: .1,
    foliage: ['#173b2c', '#2b5e44', '#4f8563'], snow: .5, trunk: '#54392a',
    ornaments: ['#c93e46', '#e0685e', '#f2c25e', '#fff1d2', '#a82f3c'], ornamentCount: 24,
    lights: ['#ffd9a0', '#ffb0a0', '#ffe6b8', '#ffc08a'], lightCount: 15, garlandCount: 24,
    star: '#ffd9a0', starCore: '#ffe8c4', starSize: .33,
  },
}

function christmasTree(id: TreeId, palette: number, distant: boolean, featured: boolean) {
  const style = treeStyles[id]
  const geometries: THREE.BufferGeometry[] = []
  const random = seededRandom(7207 + palette * 977 + (distant ? 13 : 0) + id.length * 53)
  // Every part carries a shared "sapling" pose so uReveal can grow the tree from the ground.
  const push = (geo: THREE.BufferGeometry, order: number, glow = 0) => {
    const count = geo.getAttribute('position').count
    geo.setAttribute('aGlow', new THREE.Float32BufferAttribute(new Float32Array(count).fill(glow), 1))
    const bud = geo.clone()
    bud.applyMatrix4(new THREE.Matrix4().makeScale(.36, .16, .36))
    geo.setAttribute('aBudPosition', bud.getAttribute('position').clone())
    geo.setAttribute('aBudNormal', bud.getAttribute('normal').clone())
    geo.setAttribute('aPetal', new THREE.Float32BufferAttribute(new Float32Array(count).fill(order), 1))
    bud.dispose()
    geometries.push(geo)
  }
  const trunk = new THREE.CylinderGeometry(.07, .11, .62, distant ? 5 : 9, 1)
  trunk.translate(0, .31, 0)
  push(colored(trunk, style.trunk), .02)

  const tiers = distant ? Math.min(4, style.tiers) : featured ? style.tiers + 2 : style.tiers
  const baseY = style.baseY, height = style.height
  const step = style.step * (style.tiers - 1) / Math.max(1, tiers - 1)
  const radial = featured ? 22 : distant ? 7 : 13
  const { bottomRadius, topRadius, taper } = style
  const tierRadius = (f: number) => THREE.MathUtils.lerp(bottomRadius, topRadius, Math.pow(f, taper))
  const tierHeight = (f: number) => THREE.MathUtils.lerp(height, height * .78, f)
  const tierBase = (tier: number) => baseY + tier * step
  const colorBase = new THREE.Color(style.foliage[0]), colorMid = new THREE.Color(style.foliage[1])
  const colorTip = new THREE.Color(style.foliage[2]), colorSnow = new THREE.Color('#eef4f6')
  for (let tier = 0; tier < tiers; tier++) {
    const f = tier / (tiers - 1)
    const radius = tierRadius(f), h = tierHeight(f), yBase = tierBase(tier)
    const geo = new THREE.ConeGeometry(radius, h, radial, 2, true)
    geo.translate(0, yBase + h / 2, 0)
    const pos = geo.getAttribute('position')
    const phase = tier * 1.3 + palette * .7
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
      const a = Math.atan2(z, x)
      const rel = THREE.MathUtils.clamp((y - yBase) / h, 0, 1)
      const edge = 1 - rel
      const lobe = 1 + style.lobeAmp * Math.sin(a * (5 + tier % 3) + phase) * edge
        + .045 * Math.sin(a * 9 + tier * 2.1 + palette) * edge
      pos.setXYZ(i, x * lobe, y - style.droop * edge * edge + Math.sin(a * 7 + tier + palette) * .025 * edge, z * lobe)
    }
    geo.deleteAttribute('uv')
    geo.computeVertexNormals()
    const normal = geo.getAttribute('normal'), colors: number[] = []
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), a = Math.atan2(pos.getZ(i), pos.getX(i))
      const rel = THREE.MathUtils.clamp((y - yBase) / h, 0, 1)
      const c = colorBase.clone().lerp(colorMid, THREE.MathUtils.clamp(rel * 1.6, 0, 1))
        .lerp(colorTip, THREE.MathUtils.smoothstep(rel, .55, 1))
      const patch = .3 + .32 * Math.sin(a * 4 + tier * 1.9 + y * 2)
      const snow = THREE.MathUtils.smoothstep(normal.getY(i), .5, .95) * patch * style.snow
      c.lerp(colorSnow, THREE.MathUtils.clamp(snow, 0, .82))
      colors.push(c.r, c.g, c.b)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    push(geo, .1 + f * .52)

    const clumpCount = distant ? 0 : featured ? 2 : 1
    for (let i = 0; i < clumpCount; i++) {
      const angle = i * 2.39996 + tier * 1.7 + random() * .8 + palette
      const rel = .05 + random() * .06
      const r = radius * (1 - rel) + .02
      const size = (featured ? .062 : .048) * (.8 + random() * .35)
      const clump = new THREE.SphereGeometry(size, 6, 4)
      clump.scale(1.25, .5, 1.25)
      clump.translate(Math.cos(angle) * r, yBase + rel * h + .015, Math.sin(angle) * r)
      push(colored(clump, '#e9f1f5'), Math.min(.94, .12 + f * .52 + .02))
    }
  }

  const ornamentCount = featured ? Math.round(style.ornamentCount * 1.8) : distant ? 6 : style.ornamentCount
  for (let i = 0; i < ornamentCount; i++) {
    const tier = i % tiers
    const f = tier / (tiers - 1)
    const radius = tierRadius(f), h = tierHeight(f), yBase = tierBase(tier)
    const rel = .16 + random() * .56, angle = i * 2.39996 + tier * .9 + random() * .6
    const size = (featured ? .075 : distant ? .05 : .062) * (.78 + random() * .48)
    const ball = new THREE.SphereGeometry(size, featured ? 10 : distant ? 5 : 7, featured ? 7 : distant ? 4 : 5)
    const r = radius * (1 - rel) + size * .35
    ball.translate(Math.cos(angle) * r, yBase + rel * h, Math.sin(angle) * r)
    const color = style.ornaments[(i + palette * 2) % style.ornaments.length]
    push(colored(ball, color), Math.min(.94, .17 + f * .52), .45)
  }
  const lightCount = featured ? Math.round(style.lightCount * 1.9) : distant ? 5 : style.lightCount
  for (let i = 0; i < lightCount; i++) {
    const tier = i % tiers
    const f = tier / (tiers - 1)
    const radius = tierRadius(f), h = tierHeight(f), yBase = tierBase(tier)
    const rel = .1 + ((i / lightCount) * .72 + random() * .18) % .78
    const angle = i * 2.39996 + tier * 1.1 + random() * .35 + palette * .8
    const size = featured ? .036 : distant ? .04 : .032
    const dot = gemGeometry(size)
    const r = radius * (1 - rel) + .015
    dot.translate(Math.cos(angle) * r, yBase + rel * h, Math.sin(angle) * r)
    push(colored(dot, style.lights[(i + palette) % style.lights.length]), Math.min(.95, .18 + f * .52), 1.15)
  }

  const apexY = tierBase(tiers - 1) + tierHeight(1)
  if (!distant) {
    // A spiral string of lights winding around the whole tree.
    const garlandCount = featured ? Math.round(style.garlandCount * 1.8) : style.garlandCount
    const turns = featured ? 3.6 : 3.1
    for (let i = 0; i < garlandCount; i++) {
      const u = i / (garlandCount - 1)
      const y = baseY + .16 + u * (apexY - baseY - .28)
      const r = THREE.MathUtils.lerp(bottomRadius, topRadius, Math.pow(u, taper)) * .84
      const angle = u * Math.PI * 2 * turns + palette * 1.1 + .6
      const size = featured ? .03 : .026
      const dot = gemGeometry(size)
      dot.translate(Math.cos(angle) * r, y, Math.sin(angle) * r)
      push(colored(dot, style.lights[(i * 3 + palette) % style.lights.length]), Math.min(.95, .14 + u * .5), 1.3)
    }
  }

  const starSize = style.starSize * (featured ? 1.08 : distant ? .82 : 1)
  const starCenterY = apexY + starSize * .28
  for (let plane = 0; plane < 2; plane++) {
    for (let s = 0; s < 5; s++) {
      const a = s / 5 * Math.PI * 2 + Math.PI / 2
      const dir = plane === 0 ? new THREE.Vector3(Math.cos(a), Math.sin(a), 0) : new THREE.Vector3(0, Math.sin(a), Math.cos(a))
      const spike = new THREE.ConeGeometry(starSize * .17, starSize, distant ? 3 : 4, 1)
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
      const center = dir.clone().multiplyScalar(starSize * .42).add(new THREE.Vector3(0, starCenterY, 0))
      spike.applyMatrix4(new THREE.Matrix4().compose(center, q, new THREE.Vector3(1, 1, 1)))
      push(colored(spike, style.star), .96, 1.5)
    }
  }
  const core = new THREE.SphereGeometry(starSize * .16, distant ? 4 : 6, distant ? 3 : 5)
  core.translate(0, starCenterY, 0)
  push(colored(core, style.starCore), .96, 1.5)

  const merged = mergeGeometries(geometries)!
  geometries.forEach(g => g.dispose())
  return merged
}

export function grassGeometry() {
  const geo = new THREE.PlaneGeometry(.055, .9, 1, 4)
  geo.translate(0, .45, 0)
  const pos = geo.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    pos.setX(i, pos.getX(i) * (1 - y / .95))
    pos.setZ(i, y * y * .14)
  }
  geo.computeVertexNormals()
  return completeBloomAttributes(colored(geo, '#8b9b56'))
}

export function seededRandom(seed: number) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}
