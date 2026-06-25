import { useNavigate } from 'react-router-dom'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '1.5rem',
      background: '#080808', color: '#F0EDE6', textAlign: 'center', padding: '2rem'
    }}>
      <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '6rem', fontWeight: 300, color: '#C9A84C', lineHeight: 1 }}>
        404
      </span>
      <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300, fontSize: '1.8rem' }}>
        Página no encontrada
      </h2>
      <p style={{ color: '#A09A90', maxWidth: 320 }}>
        La página que buscas no existe o fue movida.
      </p>
      <button
        className="btn btn-outline"
        onClick={() => navigate(-1)}
      >
        ← Volver
      </button>
    </div>
  )
}
