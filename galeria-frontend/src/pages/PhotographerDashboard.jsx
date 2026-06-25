import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { photographerAPI } from '../services/api'
import toast from 'react-hot-toast'
import {
  LayoutGrid, User, MessageSquare, LogOut,
  Plus, QrCode, Pencil, Trash2, Download,
  MoreVertical, Image, Eye
} from 'lucide-react'
import UploadPhotoModal from '../components/photo/UploadPhotoModal'
import EditPhotoModal from '../components/photo/EditPhotoModal'
import './Dashboard.css'

const TABS = [
  { id: 'photos', label: 'Mis fotos', icon: LayoutGrid },
  { id: 'inquiries', label: 'Consultas', icon: MessageSquare },
  { id: 'profile', label: 'Perfil', icon: User },
]

export default function PhotographerDashboard() {
  const { user, logout } = useAuth()
  const [tab, setTab] = useState('photos')
  const [photos, setPhotos] = useState([])
  const [inquiries, setInquiries] = useState([])
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showUpload, setShowUpload] = useState(false)
  const [editingPhoto, setEditingPhoto] = useState(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [p, i, pr, s] = await Promise.all([
        photographerAPI.getPhotos(),
        photographerAPI.getInquiries(),
        photographerAPI.getProfile(),
        photographerAPI.getInquiryStats(),
      ])
      setPhotos(p)
      setInquiries(i)
      setProfile(pr)
      setStats(s)
    } catch {
      toast.error('Error al cargar los datos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleDelete = async (photo) => {
    if (!confirm(`¿Eliminar "${photo.title}"? Esta acción no se puede deshacer.`)) return
    try {
      await photographerAPI.deletePhoto(photo.id)
      setPhotos(prev => prev.filter(p => p.id !== photo.id))
      toast.success('Foto eliminada')
    } catch {
      toast.error('Error al eliminar la foto')
    }
  }

  const handleRegenerateQr = async (photoId) => {
    try {
      const updated = await photographerAPI.regenerateQr(photoId)
      setPhotos(prev => prev.map(p => p.id === photoId ? updated : p))
      toast.success('QR regenerado')
    } catch {
      toast.error('Error al regenerar el QR')
    }
  }

  const handleMarkRead = async (inquiryId) => {
    try {
      await photographerAPI.markInquiryRead(inquiryId)
      setInquiries(prev => prev.map(i => i.id === inquiryId ? { ...i, status: 'READ' } : i))
    } catch {}
  }

  const pendingCount = inquiries.filter(i => i.status === 'PENDING').length

  return (
    <div className="dashboard">
      {/* ── Sidebar ── */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <span className="sidebar-logo">◆</span>
          <span>Galería</span>
        </div>

        <nav className="sidebar-nav">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`sidebar-link ${tab === id ? 'sidebar-link--active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {id === 'inquiries' && pendingCount > 0 && (
                <span className="sidebar-badge">{pendingCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {user?.name?.charAt(0) || 'F'}
            </div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{user?.name}</span>
              <span className="sidebar-user-role">Fotógrafo</span>
            </div>
          </div>
          <button className="btn btn-ghost" onClick={logout} title="Cerrar sesión">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="dashboard-main">

        {/* PHOTOS TAB */}
        {tab === 'photos' && (
          <div className="dash-section animate-fade-up">
            <div className="dash-header">
              <div>
                <h1 className="dash-title">Mis fotografías</h1>
                <p className="dash-subtitle">{photos.length} obras en tu portafolio</p>
              </div>
              <button className="btn btn-gold" onClick={() => setShowUpload(true)}>
                <Plus size={16} /> Subir foto
              </button>
            </div>

            {loading ? (
              <div className="photos-grid">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="skeleton" style={{ aspectRatio: '3/4', borderRadius: 8 }} />
                ))}
              </div>
            ) : photos.length === 0 ? (
              <div className="empty-state">
                <Image size={48} strokeWidth={1} color="var(--text-muted)" />
                <h3>Aún no tienes fotos</h3>
                <p>Sube tu primera fotografía para comenzar</p>
                <button className="btn btn-gold" onClick={() => setShowUpload(true)}>
                  <Plus size={16} /> Subir primera foto
                </button>
              </div>
            ) : (
              <div className="photos-grid">
                {photos.map(photo => (
                  <PhotoCard
                    key={photo.id}
                    photo={photo}
                    onEdit={() => setEditingPhoto(photo)}
                    onDelete={() => handleDelete(photo)}
                    onRegenerateQr={() => handleRegenerateQr(photo.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* INQUIRIES TAB */}
        {tab === 'inquiries' && (
          <div className="dash-section animate-fade-up">
            <div className="dash-header">
              <div>
                <h1 className="dash-title">Consultas recibidas</h1>
                <p className="dash-subtitle">
                  {pendingCount} sin leer · {inquiries.length} total
                </p>
              </div>
            </div>

            {inquiries.length === 0 ? (
              <div className="empty-state">
                <MessageSquare size={48} strokeWidth={1} color="var(--text-muted)" />
                <h3>Sin consultas aún</h3>
                <p>Cuando alguien escanee un QR y te contacte, aparecerá aquí</p>
              </div>
            ) : (
              <div className="inquiries-list">
                {inquiries.map(inquiry => (
                  <div
                    key={inquiry.id}
                    className={`inquiry-card ${inquiry.status === 'PENDING' ? 'inquiry-card--unread' : ''}`}
                    onClick={() => inquiry.status === 'PENDING' && handleMarkRead(inquiry.id)}
                  >
                    <div className="inquiry-header">
                      <div>
                        <span className="inquiry-name">{inquiry.visitorName}</span>
                        <span className="inquiry-email">{inquiry.visitorEmail}</span>
                      </div>
                      <div className="inquiry-meta">
                        <span className={`badge ${inquiry.status === 'PENDING' ? 'badge-gold' : 'badge-gray'}`}>
                          {inquiry.status === 'PENDING' ? 'Nuevo' : 'Leído'}
                        </span>
                        <span className="inquiry-date">
                          {new Date(inquiry.createdAt).toLocaleDateString('es', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                    </div>
                    <p className="inquiry-photo-ref">📷 {inquiry.photoTitle}</p>
                    <p className="inquiry-message">"{inquiry.message}"</p>
                    {inquiry.visitorPhone && (
                      <a
                        href={`https://wa.me/${inquiry.visitorPhone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inquiry-whatsapp"
                        onClick={e => e.stopPropagation()}
                      >
                        Responder por WhatsApp →
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {tab === 'profile' && profile && (
          <ProfileEditor
            profile={profile}
            onUpdate={updated => setProfile(updated)}
          />
        )}
      </main>

      {/* Modals */}
      {showUpload && (
        <UploadPhotoModal
          onClose={() => setShowUpload(false)}
          onSuccess={photo => {
            setPhotos(prev => [photo, ...prev])
            setShowUpload(false)
            toast.success('Foto subida correctamente')
          }}
        />
      )}
      {editingPhoto && (
        <EditPhotoModal
          photo={editingPhoto}
          onClose={() => setEditingPhoto(null)}
          onSuccess={updated => {
            setPhotos(prev => prev.map(p => p.id === updated.id ? updated : p))
            setEditingPhoto(null)
            toast.success('Foto actualizada')
          }}
        />
      )}
    </div>
  )
}

function PhotoCard({ photo, onEdit, onDelete, onRegenerateQr }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const STATUS_LABELS = { ACTIVE: 'Activa', SOLD: 'Vendida', RESERVED: 'Reservada', INACTIVE: 'Inactiva' }
  const STATUS_BADGES = { ACTIVE: 'badge-green', SOLD: 'badge-gold', RESERVED: 'badge-gray', INACTIVE: 'badge-gray' }

  return (
    <div className="photo-card">
      <div className="photo-card-image-wrap">
        <img src={photo.thumbnailUrl || photo.imageUrl} alt={photo.title} className="photo-card-image" />
        <div className="photo-card-overlay">
          <a href={photo.publicUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            <Eye size={14} /> Ver pública
          </a>
        </div>
        <span className={`badge ${STATUS_BADGES[photo.status]} photo-card-badge`}>
          {STATUS_LABELS[photo.status]}
        </span>
      </div>

      <div className="photo-card-body">
        <h4 className="photo-card-title">{photo.title}</h4>
        <p className="photo-card-meta">
          {photo.technique && `${photo.technique} · `}
          {photo.priceOnRequest ? 'Precio a consultar' :
            photo.price ? `${photo.currency} ${Number(photo.price).toLocaleString()}` : 'Sin precio'}
        </p>
        <p className="photo-card-scans">
          <Eye size={12} /> {photo.scanCount} escaneos
        </p>

        <div className="photo-card-actions">
          {photo.qrCodeUrl && (
            <a
              href={photo.qrCodeUrl}
              download={`qr-${photo.title}.png`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
              title="Descargar QR"
            >
              <Download size={14} /> QR
            </a>
          )}
          <button className="btn btn-outline btn-sm" onClick={onEdit} title="Editar">
            <Pencil size={14} />
          </button>
          <div className="photo-card-menu-wrap">
            <button className="btn btn-ghost btn-sm" onClick={() => setMenuOpen(!menuOpen)}>
              <MoreVertical size={14} />
            </button>
            {menuOpen && (
              <div className="dropdown-menu" onMouseLeave={() => setMenuOpen(false)}>
                <button className="dropdown-item" onClick={() => { onRegenerateQr(); setMenuOpen(false) }}>
                  <QrCode size={14} /> Regenerar QR
                </button>
                <button className="dropdown-item dropdown-item--danger" onClick={() => { onDelete(); setMenuOpen(false) }}>
                  <Trash2 size={14} /> Eliminar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ProfileEditor({ profile, onUpdate }) {
  const [form, setForm] = useState({
    name: profile.name || '',
    bio: profile.bio || '',
    phone: profile.phone || '',
    whatsapp: profile.whatsapp || '',
    instagram: profile.instagram || '',
    website: profile.website || '',
  })
  const [saving, setSaving] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await photographerAPI.updateProfile(form)
      onUpdate(updated)
      toast.success('Perfil actualizado')
    } catch {
      toast.error('Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="dash-section animate-fade-up">
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Mi perfil</h1>
          <p className="dash-subtitle">Esta información se muestra a los visitantes que escanean tus QRs</p>
        </div>
      </div>

      <form onSubmit={save} className="profile-form">
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Nombre *</label>
            <input name="name" value={form.name} onChange={handle} className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">WhatsApp</label>
            <input name="whatsapp" value={form.whatsapp} onChange={handle} className="form-input" placeholder="+1 234 567 8900" />
          </div>
          <div className="form-group">
            <label className="form-label">Instagram</label>
            <input name="instagram" value={form.instagram} onChange={handle} className="form-input" placeholder="@tuusuario" />
          </div>
          <div className="form-group">
            <label className="form-label">Sitio web</label>
            <input name="website" value={form.website} onChange={handle} className="form-input" placeholder="https://tu-sitio.com" />
          </div>
          <div className="form-group" style={{ gridColumn: '1/-1' }}>
            <label className="form-label">Biografía</label>
            <textarea name="bio" value={form.bio} onChange={handle} className="form-textarea" rows={4}
              placeholder="Cuéntale a los visitantes sobre tu trabajo y estilo fotográfico..." />
          </div>
        </div>
        <button type="submit" className="btn btn-gold" disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </form>
    </div>
  )
}
