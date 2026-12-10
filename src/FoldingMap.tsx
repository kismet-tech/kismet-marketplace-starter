import type { CSSProperties } from 'react'
import styles from './FoldingMap.module.css'

/** The three panels share one texture. Each outer panel pivots on its printed crease. */
export function FoldingMap({
  src,
  size = 32,
  label,
  className,
  style,
}: {
  src: string
  size?: number
  label?: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <span
      className={[styles.map, className].filter(Boolean).join(' ')}
      style={{ width: size, ...style }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-crew-tool="folding-map"
    >
      {(['middle', 'left', 'right'] as const).map(panel => (
        <span key={panel} className={styles[panel]}>
          <img src={src} alt="" draggable={false} />
        </span>
      ))}
    </span>
  )
}
