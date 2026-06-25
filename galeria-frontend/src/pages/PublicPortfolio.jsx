import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { publicAPI } from '../services/api'
import ContactForm from '../components/contact/ContactForm'
import { Instagram, Globe, Phone, ChevronDown, X } from 'lucide-react'
import './PublicPortfolio.css'

export default function PublicPortfolio() {
  const { photoId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [showContact, setShowContact] = useState(false)

  useEffect(() => {
    publicAPI.getPhotoPortfolio(photoId)
      .then(setData)
      .catch(() => setError('No encontramos esta fotografía.'))
      .finally(() => setLoading(false))
  }, [photoId])

  if (loading) return <PortfolioSkeleton />
  if (error) return <ErrorState message={error} />

  const { scannedPhoto, photographer, portfolio } = data
  const displayPhoto = selectedPhoto || scannedPhoto

  return (
    <div className="portfolio-page">

      {/* ── Hero ── */}
      <section className="portfolio-hero">
        <div className="hero-image-wrap">
          <img
            src={displayPhoto.imageUrl}
            alt={displayPhoto.title}
            className={`hero-image ${selectedPhoto ? 'animate-fade-in' : 'reveal-photo'}`}
          />
          <div className="hero-vignette" />
        </div>

        <div className="hero-content container">
          <div className="hero-eyebrow animate-fade-up">
            <span className="gold-line" />
            Exposición fotográfica
          </div>

          <h1 className="hero-title animate-fade-up delay-1">
            {displayPhoto.title}
          </h1>

          {/* Solo edición en el hero */}
          {displayPhoto.edition && (
            <p className="hero-edition animate-fade-up delay-1">
              Edición {displayPhoto.edition}
            </p>
          )}

          {/* Precio destacado */}
          <div className="hero-price animate-fade-up delay-2">
            {displayPhoto.priceOnRequest ? (
              <span className="price-on-request">Precio a consultar</span>
            ) : displayPhoto.price ? (
              <span className="price-tag">
                {displayPhoto.currency || 'USD'} {Number(displayPhoto.price).toLocaleString()}
              </span>
            ) : null}
          </div>

          {/* Botones compactos */}
          <div className="hero-actions animate-fade-up delay-3">
            <button className="btn btn-gold" onClick={() => setShowContact(true)}>
              Consultar por esta obra
            </button>
            <a href="#portfolio" className="hero-link-btn">
              Ver portafolio ↓
            </a>
          </div>
        </div>

        <a href="#portfolio" className="scroll-hint" aria-label="Ver más">
          <ChevronDown size={18} />
        </a>
      </section>

      {/* ── Ficha técnica + descripción ── */}
      {(displayPhoto.technique || displayPhoto.dimensions || displayPhoto.description) && (
        <section className="photo-description container">
          {/* Ficha técnica */}
          {(displayPhoto.technique || displayPhoto.dimensions) && (
            <div className="photo-ficha">
              {displayPhoto.technique && (
                <div className="ficha-item">
                  <span className="ficha-label">Técnica</span>
                  <span className="ficha-value">{displayPhoto.technique}</span>
                </div>
              )}
              {displayPhoto.dimensions && (
                <div className="ficha-item">
                  <span className="ficha-label">Dimensiones</span>
                  <span className="ficha-value">{displayPhoto.dimensions}</span>
                </div>
              )}
              {displayPhoto.edition && (
                <div className="ficha-item">
                  <span className="ficha-label">Edición</span>
                  <span className="ficha-value">{displayPhoto.edition}</span>
                </div>
              )}
              {displayPhoto.price && !displayPhoto.priceOnRequest && (
                <div className="ficha-item">
                  <span className="ficha-label">Precio</span>
                  <span className="ficha-value" style={{ color: 'var(--gold)' }}>
                    {displayPhoto.currency} {Number(displayPhoto.price).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Descripción */}
          {displayPhoto.description && (
            <blockquote className="photo-quote">
              "{displayPhoto.description}"
            </blockquote>
          )}
        </section>
      )}

      {/* ── Fotógrafo ── */}
      <section className="photographer-section container">
        <div className="photographer-card">
          <div className="photographer-avatar-wrap">
            {photographer.profileImageUrl ? (
              <img src={photographer.profileImageUrl} alt={photographer.name} className="photographer-avatar" />
            ) : (
              <div className="photographer-avatar-placeholder">
                {photographer.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="photographer-info">
            <span className="photographer-label">Fotógrafo</span>
            <h2 className="photographer-name">{photographer.name}</h2>
            {photographer.bio && (
              <p className="photographer-bio">{photographer.bio}</p>
            )}
            <div className="photographer-links">
              {photographer.instagram && (
                <a href={`https://instagram.com/${photographer.instagram.replace('@','')}`}
                  target="_blank" rel="noopener noreferrer" className="social-link">
                  <Instagram size={14} />
                  <span>{photographer.instagram}</span>
                </a>
              )}
              {photographer.website && (
                <a href={photographer.website} target="_blank" rel="noopener noreferrer" className="social-link">
                  <Globe size={14} />
                  <span>Sitio web</span>
                </a>
              )}
              {photographer.whatsapp && (
                <a href={`https://wa.me/${photographer.whatsapp.replace(/\D/g,'')}`}
                  target="_blank" rel="noopener noreferrer" className="social-link whatsapp-link">
                  <Phone size={14} />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>
          </div>
          <button className="btn btn-gold photographer-cta" onClick={() => setShowContact(true)}>
            Contactar
          </button>
        </div>
      </section>

      {/* ── Portafolio ── */}
      <section className="portfolio-section" id="portfolio">
        <div className="container">
          <div className="section-header">
            <span className="gold-line" />
            <h2 className="section-title">Portafolio completo</h2>
            <p className="section-subtitle">{portfolio.length} obras de {photographer.name}</p>
          </div>

          <div className="portfolio-grid">
            {portfolio.map((photo, i) => (
              <button
                key={photo.id}
                className={`portfolio-item ${photo.id === displayPhoto.id ? 'portfolio-item--active' : ''}`}
                onClick={() => {
                  setSelectedPhoto(photo.id === scannedPhoto.id ? null : photo)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="portfolio-item-image-wrap">
                  <img
                    src={photo.thumbnailUrl || photo.imageUrl}
                    alt={photo.title}
                    loading="lazy"
                    className="portfolio-item-image"
                  />
                  <div className="portfolio-item-overlay">
                    <span className="portfolio-item-title">{photo.title}</span>
                    {photo.priceOnRequest ? (
                      <span className="portfolio-item-price">A consultar</span>
                    ) : photo.price ? (
                      <span className="portfolio-item-price">
                        {photo.currency} {Number(photo.price).toLocaleString()}
                      </span>
                    ) : null}
                  </div>
                </div>
                {photo.id === displayPhoto.id && (
                  <div className="portfolio-item-active-indicator" />
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-inner">
            <h2 className="cta-title">¿Te interesa esta obra?</h2>
            <p className="cta-text">
              Enviá tu consulta al fotógrafo y recibirás una respuesta a la brevedad.
            </p>
            <button className="btn btn-gold" onClick={() => setShowContact(true)}>
              Iniciar consulta de compra
            </button>
          </div>
        </div>
      </section>

      {/* ── Modal contacto ── */}
      {showContact && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowContact(false)}>
          <div className="modal-panel">
            <button className="modal-close" onClick={() => setShowContact(false)}>
              <X size={18} />
            </button>
            <ContactForm
              photographerId={photographer.id}
              photoId={displayPhoto.id}
              photoTitle={displayPhoto.title}
              photographerName={photographer.name}
              photographerWhatsapp={photographer.whatsapp}
              onSuccess={() => setShowContact(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function PortfolioSkeleton() {
  return (
    <div style={{ minHeight: '100vh', background: '#080808', padding: '2rem' }}>
      <div className="skeleton" style={{ height: '70vh', borderRadius: 8, marginBottom: '2rem' }} />
      <div className="container">
        <div className="skeleton" style={{ height: 32, width: '40%', marginBottom: '1rem' }} />
        <div className="skeleton" style={{ height: 24, width: '60%' }} />
      </div>
    </div>
  )
}

function ErrorState({ message }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '1rem',
      background: '#080808', color: '#F0EDE6', textAlign: 'center', padding: '2rem'
    }}>
      <span style={{ fontSize: '3rem' }}>📷</span>
      <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300, fontSize: '2rem' }}>
        Fotografía no encontrada
      </h2>
      <p style={{ color: '#A09A90' }}>{message}</p>
    </div>
  )
}
