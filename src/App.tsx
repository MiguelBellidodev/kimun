import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Activities from './components/Activities'
import Voices from './components/Voices'
import Offer from './components/Offer'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { WhatsAppIcon } from './components/icons'
import { waLink } from './lib/site'
import { useProgress } from './lib/hooks'

const PALABRAS = [
  'Apoyo escolar',
  'Juego',
  'Lectura',
  'Arte',
  'Escucha',
  'Nivel inicial',
  'Primaria',
  'Secundario',
  'Acompañamiento personalizado',
]

function Cinta() {
  return (
    <div className="cinta" aria-label="Lo que hacemos en KIMÜN">
      {[0, 1].map((copia) => (
        <div className="cinta__pista" key={copia} aria-hidden={copia === 1}>
          {PALABRAS.map((palabra) => (
            <span key={palabra}>
              {palabra}
              <i />
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

export default function App() {
  const progreso = useProgress()

  return (
    <>
      <div className="progreso-barra" style={{ transform: `scaleX(${progreso})` }} aria-hidden="true" />
      <Nav />

      <main>
        <Hero />
        <Cinta />
        <About />
        <Activities />
        <Voices />
        <Offer />
        <Contact />
      </main>

      <Footer />

      <a
        className="wa"
        href={waLink('Hola KIMÜN, quiero más información sobre el acompañamiento.')}
        target="_blank"
        rel="noreferrer"
        aria-label="Escribinos por WhatsApp"
      >
        <WhatsAppIcon width="26" height="26" />
      </a>
    </>
  )
}
