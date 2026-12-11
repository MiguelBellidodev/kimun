import { NAV } from '../lib/site'

export default function Footer() {
  const anio = new Date().getFullYear()
  return (
    <footer className="pie">
      <div className="contenedor pie__interior">
        <div>
          <div className="pie__marca">
            KIMÜN<span>·</span>
          </div>
          <p style={{ margin: '8px 0 0' }}>Acompañamiento educativo, de inicial a secundario.</p>
        </div>

        <nav aria-label="Enlaces del pie">
          {NAV.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div>© {anio} KIMÜN · Desarrollado por Wegoo.dev</div>
      </div>
    </footer>
  )
}
