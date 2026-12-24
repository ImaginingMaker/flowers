import type { ReactNode } from 'react'
import type { Mode, SpecimenId } from './data'

export const openingLines: Record<SpecimenId, ReactNode> = {
  fir: <>A little light,<br /><em>a little wonder.</em></>,
  spruce: <>Quiet snow,<br /><em>softly falling.</em></>,
  pine: <>Warm lights,<br /><em>long winter nights.</em></>,
  berry: <>A little red,<br /><em>a little joy.</em></>,
  tulip: <>Somewhere,<br /><em>spring never ends.</em></>,
  rose: <>A little wild.<br /><em>A little in love.</em></>,
  cosmos: <>Where the wind goes,<br /><em>we follow.</em></>,
  daisy: <>There is magic<br /><em>in the ordinary.</em></>,
}

export interface Poem {
  chapter: string
  title: ReactNode
  note: string
  margin: ReactNode
}

const treePoems: Record<string, Poem> = {
  fir: {
    chapter: 'A QUIET WINTER EVENING',
    title: <><span className="poem-title"><em>Glow.</em></span><span>How a little <em>tree</em></span><span>keeps the winter <em>warm.</em></span></>,
    note: 'A small light. Shining, all on its own.',
    margin: <>BRANCH BY BRANCH.<br />A LITTLE PIECE<br />OF WINTER.</>,
  },
  spruce: {
    chapter: 'A HUSH OF FALLING SNOW',
    title: <><span className="poem-title"><em>Hush.</em></span><span>How the first <em>snow</em></span><span>settles on every <em>branch.</em></span></>,
    note: 'A soft quiet. Resting, all on its own.',
    margin: <>FLAKE BY FLAKE.<br />A LITTLE PIECE<br />OF CALM.</>,
  },
  pine: {
    chapter: 'A WARM GOLDEN NIGHT',
    title: <><span className="poem-title"><em>Warm.</em></span><span>How a few <em>small lights</em></span><span>turn night into <em>home.</em></span></>,
    note: 'A gentle warmth. Glowing, all on its own.',
    margin: <>LIGHT BY LIGHT.<br />A LITTLE PIECE<br />OF HOME.</>,
  },
  berry: {
    chapter: 'A GATHERING OF JOY',
    title: <><span className="poem-title"><em>Gather.</em></span><span>How a little <em>red</em></span><span>keeps the season <em>bright.</em></span></>,
    note: 'A sweet memory. Kept, all on its own.',
    margin: <>BERRY BY BERRY.<br />A LITTLE PIECE<br />OF CHEER.</>,
  },
}

const flowerPoem: Poem = {
  chapter: 'THE QUIET BEGINNING',
  title: <><span className="poem-title"><em>Bloom.</em></span><span>How a <em>flower</em> grows</span><span>out of <em>pure math.</em></span></>,
  note: 'A small wonder. Unfolding, all on its own.',
  margin: <>PETAL BY PETAL.<br />A LITTLE PIECE<br />OF SPRING.</>,
}

export function poemFor(id: SpecimenId): Poem {
  return treePoems[id] ?? flowerPoem
}

export const homeCopy: Record<Mode, {
  dayChapter: string
  nightChapter: string
  leftMargin: ReactNode
  rightMargin: ReactNode
  wordmark: string
}> = {
  tree: {
    dayChapter: 'A LITTLE WINTER GLOW',
    nightChapter: 'UNDER A WINTER MOON',
    leftMargin: <>A SMALL TREE.<br />MADE OF ORDINARY<br />LITTLE LIGHTS.</>,
    rightMargin: <>SNOWFALL, WARM LIGHTS,<br />AND NOWHERE ELSE<br />YOU NEED TO BE.</>,
    wordmark: 'A LITTLE WORLD OF WINTER',
  },
  flower: {
    dayChapter: 'A MOMENT IN BLOOM',
    nightChapter: 'UNDER A TENDER MOON',
    leftMargin: <>A SMALL WORLD.<br />MADE OF ORDINARY<br />LITTLE WONDERS.</>,
    rightMargin: <>SUNLIGHT, PETALS,<br />AND NOWHERE ELSE<br />YOU NEED TO BE.</>,
    wordmark: 'A LITTLE WORLD OF FLOWERS',
  },
}
