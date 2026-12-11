import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import Reveal from './Reveal'
import { useInView, useReducedMotion } from '../lib/hooks'

function Contador({ hasta, sufijo = '' }: { hasta: number; sufijo?: string }) {
  const { ref, visto } = useInView<HTMLSpanElement>(0.5)
  const [valor, setValor] = useState(0)
  const [forzado, setForzado] = useState(false)
  const reducido = useReducedMotion()

  useEffect(() => {
    const t = window.setTimeout(() => setForzado(true), 2500)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!visto && !forzado) return
    if (reducido) {
      setValor(hasta)
      return
    }
    const inicio = performance.now()
    const dur = 1400
    const timer = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - inicio) / dur)
      const suave = 1 - Math.pow(1 - t, 3)
      setValor(Math.round(hasta * suave))
      if (t >= 1) window.clearInterval(timer)
    }, 30)
    return () => window.clearInterval(timer)
  }, [visto, forzado, hasta, reducido])

  return (
    <span ref={ref} className="cuenta">
      {valor}
      {sufijo}
    </span>
  )
}

export default function About() {
  return (
    <section className="seccion" id="somos">
      <div className="contenedor somos">
        <Reveal>
          <div className="somos__visual">
            <div className="somos__marco">
              <img src="/img/equipo.jpg" alt="El equipo de acompañantes de KIMÜN sentado al aire libre" />
            </div>
            <div className="somos__insignia">
              <Sparkles size={22} />
              <p>
                <strong>Desde el inicio</strong>
                Hasta el secundario, sin saltos.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="somos__texto">
          <Reveal>
            <span className="etiqueta">Somos KIMÜN</span>
            <h2 className="titulo-seccion">
              Un equipo que
              <br />
              <span className="italica">acompaña</span>.
            </h2>
          </Reveal>

          <Reveal delay={120}>
            <p>
              ¡Hola a todos! Somos KIMÜN, un grupo que se propone el desafío de acompañar
              infancias desde el nivel inicial hasta el secundario. Damos la posibilidad de
              un acompañamiento personalizado, atento a cada proceso.
            </p>
            <p>
              Creemos que se aprende en el camino: con juego, con escucha y con tiempo.
              Somos Mara, Juli, Natalia y Greta, y somos Kimün.
            </p>
          </Reveal>

          <Reveal delay={200}>
            <div className="firmas" aria-label="Equipo KIMÜN">
              {['Mara', 'Juli', 'Natalia', 'Greta'].map((nombre) => (
                <span className="firma" key={nombre}>
                  {nombre}
                </span>
              ))}
            </div>

            <div className="datos">
              <div>
                <div className="datos__num">
                  <Contador hasta={3} />
                </div>
                <span className="datos__label">Niveles educativos</span>
              </div>
              <div>
                <div className="datos__num">
                  <Contador hasta={5} />
                </div>
                <span className="datos__label">Días por semana</span>
              </div>
              <div>
                <div className="datos__num">
                  <Contador hasta={100} sufijo="%" />
                </div>
                <span className="datos__label">Personalizado</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
