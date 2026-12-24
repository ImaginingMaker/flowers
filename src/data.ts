export const trees = [
  {
    id: 'fir', name: '经典冷杉', en: 'Classic Fir', latin: 'Abies nordmanniana',
    meaning: '温暖的守候与祝福', note: '愿这一树的光，照亮你的整个冬天。',
    poem: '把一整年的温柔，\n挂成枝头的一盏灯。',
    color: '#3f7a52', pale: '#eef4f6', season: '冬日', tag: '温暖的祝福',
  },
  {
    id: 'spruce', name: '雪松', en: 'Snow Spruce', latin: 'Picea pungens',
    meaning: '安静的陪伴与纯洁', note: '雪落无声，灯火替你守夜。',
    poem: '雪落在每一根枝上，\n把夜晚安静地收藏。',
    color: '#5a9691', pale: '#eef5f8', season: '冬日', tag: '安静的陪伴',
  },
  {
    id: 'pine', name: '金辉松', en: 'Golden Pine', latin: 'Pinus sylvestris',
    meaning: '细水长流的温暖', note: '一盏小灯，也能把冬夜点亮。',
    poem: '把细碎的暖意，\n点成满树金色的光。',
    color: '#9aa65a', pale: '#f8eed3', season: '冬日', tag: '细碎的暖意',
  },
  {
    id: 'berry', name: '莓果冷杉', en: 'Berry Fir', latin: 'Abies balsamea',
    meaning: '相聚的喜悦与甜蜜', note: '把想念，挂成满树红果。',
    poem: '把想念串成红果，\n挂在离你最近的枝头。',
    color: '#b84b50', pale: '#f6e2df', season: '冬日', tag: '相聚的甜蜜',
  },
] as const

export const flowers = [
  {
    id: 'tulip', name: '郁金香', en: 'Tulip', latin: 'Tulipa gesneriana',
    meaning: '温柔而坚定的爱', note: '每一次遇见，都是春天。',
    poem: '把未说出口的喜欢，\n藏进一朵温柔的春天。',
    color: '#d88b73', pale: '#f3e4d8', season: '春日', tag: '爱的告白',
  },
  {
    id: 'rose', name: '玫瑰', en: 'Rose', latin: 'Rosa × hybrida',
    meaning: '浪漫与热烈的爱', note: '你是我日复一日的心动。',
    poem: '世间有万千种浪漫，\n而我偏爱有你的那一种。',
    color: '#c87576', pale: '#f2dfe0', season: '初夏', tag: '心动如初',
  },
  {
    id: 'cosmos', name: '波斯菊', en: 'Cosmos', latin: 'Cosmos bipinnatus',
    meaning: '自由与美好的相遇', note: '风经过时，也带来了你。',
    poem: '愿你自由，愿你明亮，\n愿每一阵风都温柔地爱你。',
    color: '#d19a64', pale: '#f3e6cf', season: '夏秋', tag: '自由生长',
  },
  {
    id: 'daisy', name: '雏菊', en: 'Daisy', latin: 'Bellis perennis',
    meaning: '纯真与藏在心底的爱', note: '小小的喜欢，也会开出花。',
    poem: '幸福不必声势浩大，\n与你一起的日常，就很好。',
    color: '#b49d60', pale: '#eee9d7', season: '春日', tag: '日常的幸福',
  },
] as const

export type Tree = typeof trees[number]
export type Flower = typeof flowers[number]
export type Specimen = Tree | Flower
export type TreeId = Tree['id']
export type FlowerId = Flower['id']
export type SpecimenId = Specimen['id']
export type Mode = 'tree' | 'flower'

export const allSpecimens: readonly Specimen[] = [...trees, ...flowers]

export function isTreeId(id: SpecimenId): id is TreeId {
  return trees.some(tree => tree.id === id)
}
