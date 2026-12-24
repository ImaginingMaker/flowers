import { useEffect, useRef, useState } from 'react'
import { homeCopy, openingLines, poemFor } from './poetry'
import type { Mode, SpecimenId } from './data'

interface Props { reading: boolean; flowerId: SpecimenId; mode: Mode; night: boolean; reduced: boolean }

export default function PoetryOverlay({ reading, flowerId, mode, night, reduced }: Props) {
  const target = `${reading}:${flowerId}:${night}`
  const [displayed, setDisplayed] = useState({ reading, flowerId, night, key: target })
  const [visible, setVisible] = useState(false)
  const frame = useRef(0)
  useEffect(() => {
    if (reduced) {
      setDisplayed({ reading, flowerId, night, key: target })
      setVisible(true)
      return
    }
    if (target === displayed.key) {
      frame.current = requestAnimationFrame(() => setVisible(true))
      return () => cancelAnimationFrame(frame.current)
    }
    setVisible(false)
    const timer = setTimeout(() => {
      setDisplayed({ reading, flowerId, night, key: target })
      frame.current = requestAnimationFrame(() => setVisible(true))
    }, 620)
    return () => { clearTimeout(timer); cancelAnimationFrame(frame.current) }
  }, [target, displayed.key, reading, flowerId, night, reduced])
  const poem = poemFor(displayed.flowerId)
  const copy = homeCopy[mode]
  return <div className={`poetry-overlay ${displayed.reading ? 'specimen-poetry' : 'meadow-poetry'} ${visible ? 'visible' : ''}`}
    data-view={displayed.reading ? 'text' : 'home'} data-state={visible ? 'visible' : 'fading'} aria-live="polite">
    <div className="margin-note left-note">{displayed.reading ? poem.margin : copy.leftMargin}</div>
    <div className="margin-note right-note">{displayed.reading ? <>MOVING WITH THE WIND.<br />OPENING IN ITS<br />OWN GOOD TIME.</> : copy.rightMargin}</div>
    <div className="poetry-copy">
      <span className="chapter-label">{displayed.reading ? poem.chapter : displayed.night ? copy.nightChapter : copy.dayChapter}</span>
      <h1>{displayed.reading ? poem.title : (displayed.night ? <>Under the same sky,<br /><em>dream a little.</em></> : openingLines[displayed.flowerId])}</h1>
      <p>{displayed.reading ? poem.note : 'Take your time. There is nowhere else to be.'}</p>
    </div>
  </div>
}
