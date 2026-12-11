import type { ReactNode } from 'react'
import { useInView } from '../lib/hooks'

type Props = {
  children: ReactNode
  delay?: number
  className?: string
}

export default function Reveal({ children, delay = 0, className = '' }: Props) {
  const { ref, visto } = useInView<HTMLDivElement>()
  return (
    <div
      ref={ref}
      data-visto={visto}
      className={`revelar ${className}`.trim()}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}
