import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { VOCES, waLink } from '../lib/site'
import Reveal from './Reveal'
import { useReducedMotion } from '../lib/hooks'

export default function Voices() {
  const [i, setI] = useState(0)
  const [pausa, setPausa] = useState(false)
  const reducido = useReducedMotion()
  const voz = VOCES[i]

  useEffect(() => {
    if (pausa || reducido) return
    const t = window.setInterval(() => setI((v) => (v + 1) % VOCES.length), 7000)
    return () => window.clearInterval(t)
  }, [pausa, reducido])

  const mover = (paso: number) => {
    setI((v) => (v + paso + VOCES.length) % VOCES.length)
    setPausa(true)
  }

  return (
    <section className="seccion" id="voces">
      <div className="contenedor voces">
        <Reveal>
          <div
            className="voces__panel"
            onMouseEnter={() => setPausa(true)}
            onMouseLeave={() => setPausa(false)}
            onFocus={() => setPausa(true)}
            onBlur={() => setPausa(false)}
            aria-roledescription="carrusel"
            aria-label="Qué dicen nuestros niños"
          >
            <div aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div
                  key={voz.nombre}
                  initial={reducido ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducido ? undefined : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="voces__cita">«{voz.texto}»</p>
                  <div className="voces__autor">
                    <span className="voces__avatar" data-tono={voz.tono} aria-hidden="true">
                      {voz.inicial}
                    </span>
                    <div>
                      <strong>{voz.nombre}</strong>
                      <span>{voz.edad}</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="voces__mandos">
              <button type="button" className="voces__flecha" aria-label="Testimonio anterior" onClick={() => mover(-1)}>
                <ArrowLeft size={16} />
              </button>
              <button type="button" className="voces__flecha" aria-label="Testimonio siguiente" onClick={() => mover(1)}>
                <ArrowRight size={16} />
              </button>
              <div className="voces__puntos">
                {VOCES.map((v, n) => (
                  <button
                    key={v.nombre}
                    type="button"
                    className="voces__punto"
                    data-on={n === i}
                    aria-label={`Ver testimonio de ${v.nombre}`}
                    aria-current={n === i}
                    onClick={() => {
                      setI(n)
                      setPausa(true)
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={140} className="voces__lateral">
          <span className="etiqueta">Qué dicen nuestros niños</span>
          <h2 className="titulo-seccion">
            La voz
            <br />
            de <span className="italica">ellos</span>.
          </h2>
          <p>
            Nada cuenta mejor el día a día de KIMÜN que las palabras de quienes lo viven.
          </p>
          <a
            href={waLink('Hola KIMÜN, quiero conocer el espacio para mi hijo/a.')}
            target="_blank"
            rel="noreferrer"
            style={{ display: 'inline-flex', marginTop: 26, alignItems: 'center', gap: 10, fontSize: 12, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--terra-hondo)' }}
          >
            Sumate a KIMÜN
            <ArrowRight size={15} />
          </a>
        </Reveal>
      </div>
    </section>
  )
}
