import type { MouseEvent } from 'react'
import { BookOpen, Compass, Palette, type LucideIcon } from 'lucide-react'
import { OFRECEMOS } from '../lib/site'
import Reveal from './Reveal'

const ICONOS: Record<string, LucideIcon> = {
  libro: BookOpen,
  juego: Palette,
  brujula: Compass,
}

function seguir(e: MouseEvent<HTMLDivElement>) {
  const caja = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - caja.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - caja.top}px`)
}

export default function Offer() {
  return (
    <section className="seccion seccion--hueso" id="ofrecemos">
      <div className="contenedor">
        <div className="actividades__cabecera">
          <Reveal>
            <span className="etiqueta">Qué ofrecemos</span>
            <h2 className="titulo-seccion">
              Tres formas de
              <br />
              <span className="italica">acompañar</span>.
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="lead">
              Cada familia elige el punto de partida. Nosotros armamos el recorrido y lo
              ajustamos con el tiempo.
            </p>
          </Reveal>
        </div>

        <div className="cartas">
          {OFRECEMOS.map((item, i) => {
            const Icono = ICONOS[item.icono] ?? BookOpen
            return (
              <Reveal key={item.numero} delay={i * 110}>
                <div className="carta" onMouseMove={seguir}>
                  <div className="carta__top">
                    <span className="carta__icono">
                      <Icono size={22} />
                    </span>
                    <span className="carta__num">{item.numero}</span>
                  </div>
                  <h3>{item.titulo}</h3>
                  <p>{item.texto}</p>
                  <div className="carta__linea" />
                  <div className="carta__pie">Nivel inicial · Primaria · Secundario</div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
