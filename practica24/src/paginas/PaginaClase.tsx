import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useClase } from '../hooks/useClase.ts';
import { useSesion } from '../sesion/SesionContext.tsx';
import { useInscripciones } from '../estado/inscripciones.ts';
import { inscribirse } from '../servicios/gimnasio.ts';
import { mensajeDeError, urlImagen } from '../servicios/api.ts';
import { Cargando } from '../componentes/Cargando.tsx';
import { MensajeError } from '../componentes/MensajeError.tsx';

interface Aviso {
  tipo: 'exito' | 'error' | 'info';
  texto: string;
}

export default function PaginaClase() {
  const { id } = useParams();
  const { clase, cargando, error, reintentar } = useClase(Number(id));

  const navegar = useNavigate();

  const ubicacion = useLocation();
  const { usuario } = useSesion();
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const misInscripciones = useInscripciones((estado) => estado.lista);
  const cargarInscripciones = useInscripciones((estado) => estado.cargar);


  async function inscribir(horarioId: number) {
    if (!usuario) {
      navegar('/entrar', { state: { desde: ubicacion.pathname } });
      return;
    }
    try {
      await inscribirse(horarioId);
      setAviso({ tipo: 'exito', texto: '¡Listo! Ya estás inscrito. Lo verás en Mis inscripciones.' });
      navigator.vibrate?.(80);
      reintentar();
      cargarInscripciones();
    } catch (e) {
      setAviso({ tipo: 'error', texto: mensajeDeError(e, 'No se pudo completar la inscripción.') });
    }
  }

  async function compartir() {
    if (!clase) return;
    const datos = {
      title: clase.nombre,
      text: `${clase.nombre} en Gimnasio Titanes · ${clase.duracionMin} min`,
      url: window.location.href,
    };
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(datos);
        setAviso({ tipo: 'exito', texto: 'Clase compartida.' });
        return;
      } catch (error) {
        // Cancelar la hoja no debe copiar ni mostrar un error.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(datos.url);
      setAviso({ tipo: 'exito', texto: 'Enlace copiado. Pégalo donde quieras compartirlo.' });
    } catch {
      setAviso({ tipo: 'info', texto: `No se pudo copiar automáticamente. Copia este enlace: ${datos.url}` });
    }
  }

  if (cargando) return <Cargando />;
  if (error || !clase) return <MensajeError mensaje={error ?? 'No existe esa clase.'} onReintentar={reintentar} />;

  return (
    <>
      <Link to="/clases" className="detalle__volver">← Todas las clases</Link>
      <article className="detalle">
        <img className="detalle__imagen" src={urlImagen(clase.imagen)} alt={clase.nombre} />
        <div className="detalle__datos">
          <span className={`etiqueta etiqueta--${clase.categoria}`}>{clase.categoria}</span>
          <h1>{clase.nombre}</h1>
          <p className="pagina__bajada">{clase.descripcion} · {clase.duracionMin} min</p>
          <p>
            <button className="boton boton--secundario boton--chico" onClick={compartir}>
              Compartir
            </button>
          </p>
          <h2>Horarios</h2>
          {aviso && <p className={`aviso aviso--${aviso.tipo}`}>{aviso.texto}</p>}
          <ul className="horarios">
            {clase.horarios.map((h) => (
              <li key={h.id} className="horario">
                <div>
                  <div className="horario__dia">{h.dia} · {h.horaInicio}</div>
                  <div className="horario__meta">{h.entrenador} · {h.disponibles} de {h.cupoMaximo} lugares</div>
                </div>
                {misInscripciones.some((i) => i.horario.id === h.id) ? (
                  <span className="horario__inscrito">✓ Inscrito</span>
                ) : h.disponibles === 0 ? (
                  <span className="horario__lleno">Lleno</span>
                ) : (
                  <button className="boton boton--chico" onClick={() => inscribir(h.id)}>
                    Inscribirme
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </>
  );
}
