import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { waLink } from '../lib/site'
import { WhatsAppIcon } from './icons'

export default function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="hero__media">
        <img src="/img/hero.jpg" alt="Una acompañante ayuda a una niña con una actividad en una mesa" />
      </div>
      <div className="hero__velo" />

      <svg className="hero__sello" viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <path id="orbita" d="M70,70 m-54,0 a54,54 0 1,1 108,0 a54,54 0 1,1 -108,0" />
        </defs>
        <text>
          <textPath href="#orbita">APRENDER JUGANDO · ACOMPAÑAR · KIMÜN ·</textPath>
        </text>
        <circle className="hero__sello-centro" cx="70" cy="70" r="26" />
        <path
          d="M70 52.5l5 12 13 1.1-9.9 8.6 3 12.8-11.1-6.7-11.1 6.7 3-12.8-9.9-8.6 13-1.1z"
          fill="rgba(255,255,255,.72)"
        />
      </svg>

      <div className="contenedor hero__interior">
        <div>
          <span className="hero__etiqueta entrar">Acompañamiento educativo · Grupo KIMÜN</span>
          <h1 className="entrar">
            Vamos a aprender <em>jugando</em>
          </h1>
          <p className="hero__sub entrar">
            Acompañamos infancias desde el nivel inicial hasta el secundario, con un
            acompañamiento cercano y personalizado.
          </p>
          <div className="hero__acciones entrar">
            <a
              className="boton boton--claro"
              href={waLink('Hola KIMÜN, me gustaría coordinar una entrevista.')}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon width="17" height="17" />
              Coordinemos una entrevista
              <ArrowUpRight size={16} />
            </a>
            <a className="boton boton--contorno" href="#somos">
              Conocer KIMÜN
            </a>
          </div>
        </div>

        <aside className="hero__tarjeta entrar">
          <p>Edades y niveles</p>
          <div className="hero__niveles">
            <span>Nivel inicial</span>
            <span>Primaria</span>
            <span>Secundario</span>
          </div>
        </aside>
      </div>

      <a className="hero__scroll" href="#somos" aria-label="Bajar a la sección Somos KIMÜN">
        <span>Deslizá</span>
        <ArrowDown size={13} />
      </a>

      <svg className="hero__curva" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,64 C260,124 540,18 780,44 C1010,69 1240,120 1440,50 L1440,120 L0,120 Z" />
      </svg>
    </section>
  )
}
