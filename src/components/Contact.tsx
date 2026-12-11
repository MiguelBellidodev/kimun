import { ArrowUpRight, Clock, Mail, MapPin } from 'lucide-react'
import { CONTACTO, waLink } from '../lib/site'
import { WhatsAppIcon } from './icons'
import Reveal from './Reveal'

const MAPA = `https://maps.google.com/?q=${encodeURIComponent(`Paseo Sala 320, ${CONTACTO.direccion}`)}`

export default function Contact() {
  return (
    <section className="seccion contacto" id="contacto">
      <div className="contenedor contacto__interior">
        <Reveal>
          <span className="etiqueta">Contacto</span>
          <h2 className="titulo-seccion">
            Hablemos de
            <br />
            <span className="italica">tu familia</span>.
          </h2>
          <p className="contacto__lead">
            Contanos qué necesita tu hijo o hija. Coordinamos una entrevista sin compromiso
            y vemos juntos el mejor camino.
          </p>
          <div className="contacto__botones">
            <a
              className="boton boton--claro"
              href={waLink('Hola KIMÜN, quiero coordinar una entrevista.')}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon width="17" height="17" />
              Escribir por WhatsApp
              <ArrowUpRight size={16} />
            </a>
            <a className="boton boton--contorno" href={`mailto:${CONTACTO.email}`}>
              Enviar un correo
            </a>
          </div>
        </Reveal>

        <Reveal delay={140}>
          <div className="datos-contacto">
            <a
              className="dato"
              href={waLink('Hola KIMÜN, quiero más información.')}
              target="_blank"
              rel="noreferrer"
            >
              <span className="dato__icono">
                <WhatsAppIcon width="18" height="18" />
              </span>
              <div>
                <small>WhatsApp</small>
                <strong>{CONTACTO.telefono}</strong>
                <span>Respuesta en el día</span>
              </div>
            </a>

            <a className="dato" href={`mailto:${CONTACTO.email}`}>
              <span className="dato__icono">
                <Mail size={18} />
              </span>
              <div>
                <small>Email</small>
                <strong>{CONTACTO.email}</strong>
                <span>Consultas y documentos</span>
              </div>
            </a>

            <a className="dato" href={MAPA} target="_blank" rel="noreferrer">
              <span className="dato__icono">
                <MapPin size={18} />
              </span>
              <div>
                <small>Dirección</small>
                <strong>{CONTACTO.direccion}</strong>
                <span>Ver en el mapa</span>
              </div>
            </a>

            <div className="dato">
              <span className="dato__icono">
                <Clock size={18} />
              </span>
              <div>
                <small>Horarios</small>
                <strong>{CONTACTO.horarios[0]}</strong>
                <span>{CONTACTO.horarios[1]}</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
