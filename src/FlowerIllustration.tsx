import { isTreeId } from './data'
import type { SpecimenId, TreeId } from './data'

interface TreeMark {
  top: string
  middle: string
  bottom: string
  snow: string
  star: string
  ornaments: string[]
  widths: [number, number, number]
}

const treeMarks: Record<TreeId, TreeMark> = {
  fir: {
    top: '#3F7A52', middle: '#356B47', bottom: '#2B5B3D', snow: '#EAF2F5', star: '#F2C96B',
    ornaments: ['#D9534B', '#F2C96B', '#FFF1D2', '#9EC6E2'], widths: [19, 22, 28],
  },
  spruce: {
    top: '#6AA39A', middle: '#4E8880', bottom: '#3A6F68', snow: '#F2F8FA', star: '#E6F2FA',
    ornaments: ['#EAF3F8', '#9EC6E2', '#F2C96B', '#FFFFFF'], widths: [15, 18, 23],
  },
  pine: {
    top: '#9AA65A', middle: '#7C8C46', bottom: '#5E7034', snow: '#F5F0DC', star: '#F5CE62',
    ornaments: ['#F2C96B', '#FFF1D2', '#E7B25C', '#FFD98A'], widths: [21, 26, 32],
  },
  berry: {
    top: '#4F8563', middle: '#3A6C4F', bottom: '#2B563D', snow: '#EEF4F6', star: '#F5D6A2',
    ornaments: ['#C93E46', '#E0685E', '#F2C96B', '#FFF1D2'], widths: [19, 23, 29],
  },
}

// Small original botanical vector marks for navigation; the main specimens are 3D meshes.
export default function FlowerIllustration({ id, className = '' }: { id: SpecimenId; className?: string }) {
  const tree = isTreeId(id) ? treeMarks[id] : null
  return <svg className={className} viewBox="0 0 80 100" fill="none" aria-hidden="true">
    {!tree && <>
      <path d="M41 89C40 73 39 58 40 36" stroke="#82906A" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M40 76C25 76 18 59 20 50C34 56 39 65 40 76Z" fill="#97A17B" />
      <path d="M40 68C54 66 62 51 60 44C47 50 42 58 40 68Z" fill="#B3BB91" />
    </>}
    {tree && <>
      <rect x="36.5" y="79" width="7" height="13" rx="1.5" fill="#7A5237" />
      <path d={`M40 26L${40 + tree.widths[1]} 54H${40 - tree.widths[1]}L40 26Z`} fill={tree.middle} />
      <path d={`M40 44L${40 + tree.widths[2]} 76H${40 - tree.widths[2]}L40 44Z`} fill={tree.bottom} />
      <path d={`M40 10L${40 + tree.widths[0]} 39H${40 - tree.widths[0]}L40 10Z`} fill={tree.top} />
      <path d="M40 10L48.5 24.5C45 26 42.5 26.2 40 26.2C37.5 26.2 35 26 31.5 24.5L40 10Z" fill={tree.snow} opacity=".9" />
      <path d="M40 2L43 9L50.5 9.5L44.5 14L46.5 21L40 17L33.5 21L35.5 14L29.5 9.5L37 9L40 2Z" fill={tree.star} />
      <circle cx="34" cy="34" r="2.5" fill={tree.ornaments[0]} />
      <circle cx="46" cy="32" r="2.2" fill={tree.ornaments[2]} />
      <circle cx="27" cy="51" r="2.8" fill={tree.ornaments[1]} />
      <circle cx="42" cy="48" r="2.4" fill={tree.ornaments[0]} />
      <circle cx="53" cy="55" r="2.2" fill={tree.ornaments[2]} />
      <circle cx="24" cy="68" r="2.8" fill={tree.ornaments[0]} />
      <circle cx="38" cy="65" r="2.4" fill={tree.ornaments[1]} />
      <circle cx="55" cy="70" r="2.6" fill={tree.ornaments[3]} />
    </>}
    {id === 'tulip' && <>
      <path d="M21 21C22 10 28 9 35 20L40 10L48 21C58 9 62 17 60 28C60 45 48 51 40 51C28 51 19 41 21 21Z" fill="#E5A087" />
      <path d="M21 21C36 22 43 33 40 51C29 49 21 42 21 21Z" fill="#D58872" />
      <path d="M60 21C49 23 41 36 40 51C52 50 62 42 60 21Z" fill="#EDB29A" />
    </>}
    {id === 'rose' && <>
      <path d="M40 10C50 8 53 16 59 19C69 25 66 39 58 43C54 54 34 55 27 48C15 46 14 29 22 24C24 13 33 11 40 10Z" fill="#D28A89" />
      <path d="M25 26C41 20 47 29 49 42C38 49 26 42 25 26Z" fill="#C37577" />
      <path d="M37 17C54 15 60 25 54 34C46 20 36 33 34 38C27 29 31 21 37 17Z" fill="#E7AAA0" />
      <path d="M40 25C47 22 50 29 44 35C37 37 33 31 40 25Z" fill="#B9656A" />
    </>}
    {(id === 'cosmos' || id === 'daisy') && <>
      {Array.from({ length: id === 'daisy' ? 12 : 8 }, (_, i) => <ellipse key={i}
        cx="40" cy="20" rx={id === 'daisy' ? 5 : 8} ry="14"
        fill={id === 'daisy' ? (i % 2 ? '#EEE4C9' : '#FFFAE9') : (i % 2 ? '#E0A974' : '#EFC497')}
        transform={`rotate(${i * (id === 'daisy' ? 30 : 45)} 40 33)`} />)}
      <circle cx="40" cy="33" r="8" fill="#BD914C" /><circle cx="38" cy="31" r="5" fill="#DBB562" />
    </>}
  </svg>
}
