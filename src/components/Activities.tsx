import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { GALERIA } from '../lib/site'
import Reveal from './Reveal'

export default function Activities() {
  const [indice, setIndice] = useState<number | null>(null)
  const abierto = indice !== null

  const mover = useCallback((paso: number) => {
    setIndice((i) => (i === null ? i : (i + paso + GALERIA.length) % GALERIA.length))
  }, [])

  useEffect(() => {
    if (!abierto) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIndice(null)
      if (e.key === 'ArrowRight') mover(1)
      if (e.key === 'ArrowLeft') mover(-1)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [abierto, mover])

  const foto = indice === null ? null : GALERIA[indice]

  return (
    <section className="seccion seccion--hueso" id="actividades">
      <div className="contenedor">
        <div className="actividades__cabecera">
          <Reveal>
            <span className="etiqueta">Nuestras actividades</span>
            <h2 className="titulo-seccion">
              Aprender también
              <br />
              es <span className="italica">jugar</span>.
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="lead">
              Talleres, tareas y salidas. Cada encuentro mezcla juego y aprendizaje para
              que las ganas no se apaguen.
            </p>
          </Reveal>
        </div>

        <div className="galeria">
          {GALERIA.map((item, i) => (
            <Reveal key={item.src} delay={i * 90} className={`foto-celda ${item.clase}`}>
              <button
                type="button"
                className="foto"
                onClick={() => setIndice(i)}
                aria-label={`Ampliar foto: ${item.titulo}`}
              >
                <img src={item.src} alt={item.alt} loading="lazy" />
                <span className="foto__mas" aria-hidden="true">
                  <Maximize2 size={15} />
                </span>
                <span className="foto__pie">
                  <strong>{item.titulo}</strong>
                  <span>{item.meta}</span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {foto && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Foto: ${foto.titulo}`}
          onClick={() => setIndice(null)}
        >
          <button
            type="button"
            className="lightbox__cerrar"
            aria-label="Cerrar"
            onClick={() => setIndice(null)}
          >
            <X size={20} />
          </button>
          <button
            type="button"
            className="lightbox__flecha lightbox__flecha--prev"
            aria-label="Foto anterior"
            onClick={(e) => {
              e.stopPropagation()
              mover(-1)
            }}
          >
            <ChevronLeft size={20} />
          </button>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={foto.src} alt={foto.alt} />
            <figcaption>
              <strong>{foto.titulo}</strong>
              <em>{foto.meta}</em>
            </figcaption>
          </figure>
          <button
            type="button"
            className="lightbox__flecha lightbox__flecha--next"
            aria-label="Foto siguiente"
            onClick={(e) => {
              e.stopPropagation()
              mover(1)
            }}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </section>
  )
}
