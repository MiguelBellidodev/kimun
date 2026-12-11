import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { NAV, waLink } from '../lib/site'
import { useScrollY } from '../lib/hooks'
import { WhatsAppIcon } from './icons'

export default function Nav() {
  const y = useScrollY()
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState('')

  useEffect(() => {
    const secciones = Array.from(document.querySelectorAll<HTMLElement>('section[id]'))
    if (!secciones.length) return
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setActivo(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    secciones.forEach((s) => obs.observe(s))
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = abierto ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAbierto(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [abierto])

  const pegada = y > 32 || abierto

  return (
    <>
      <header className={`nav${pegada ? ' pegada' : ''}`}>
        <div className="contenedor nav__interior">
          <a href="#inicio" className="marca" aria-label="KIMÜN, ir al inicio" onClick={() => setAbierto(false)}>
            KIM<span>Ü</span>N
          </a>

          <nav aria-label="Navegación principal">
            <ul className="nav__links">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="nav__link"
                    data-activo={activo === item.href.slice(1)}
                    onClick={() => setAbierto(false)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav__acciones">
            <a
              className="boton boton--contorno nav__cta"
              href={waLink('Hola KIMÜN, quiero saber más sobre el acompañamiento.')}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon width="16" height="16" />
              Hablemos
              <ArrowUpRight size={15} />
            </a>
            <button
              type="button"
              className="nav__menu"
              aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={abierto}
              onClick={() => setAbierto((v) => !v)}
            >
              {abierto ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div className={`movil${abierto ? ' abierto' : ''}`} aria-hidden={!abierto}>
        <nav aria-label="Navegación móvil">
          {NAV.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setAbierto(false)}
              style={{ transitionDelay: abierto ? `${120 + i * 55}ms` : '0ms' }}
              tabIndex={abierto ? 0 : -1}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="movil__pie">
          <span>Paseo Sala 320 · Argentina</span>
          <span>Lunes a viernes · 9 a 12 y 15 a 18</span>
          <a
            className="boton"
            href={waLink('Hola KIMÜN, quiero saber más sobre el acompañamiento.')}
            target="_blank"
            rel="noreferrer"
            tabIndex={abierto ? 0 : -1}
          >
            <WhatsAppIcon width="16" height="16" />
            Escribinos por WhatsApp
          </a>
        </div>
      </div>
    </>
  )
}
