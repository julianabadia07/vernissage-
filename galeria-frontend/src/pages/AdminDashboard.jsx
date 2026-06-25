import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { adminAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Users, LayoutGrid, LogOut, Plus, ToggleLeft, ToggleRight, Eye } from 'lucide-react'
import './Dashboard.css'
import './AdminDashboard.css'

const TABS = [
  { id: 'photographers', label: 'Fotógrafos', icon: Users },
  { id: 'photos', label: 'Todas las fotos', icon: LayoutGrid },
]

const STATUS_LABELS = { ACTIVE: 'Activa', SOLD: 'Vendida', RESERVED: 'Reservada', INACTIVE: 'Inactiva' }
const STATUS_OPTS = ['ACTIVE', 'RESERVED', 'SOLD', 'INACTIVE']

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const [tab, setTab] = useState('photographers')
  const [photographers, setPhotographers] = useState([])
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        const [pg, ph] = await Promise.all([
          adminAPI.getPhotographers(),
          adminAPI.getAllPhotos(),
        ])
        setPhotographers(pg)
        setPhotos(ph.content || ph)
      } catch {
        toast.error('Error cargando datos')
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  const toggleActive = async (id) => {
    try {
      const updated = await adminAPI.togglePhotographerActive(id)
      setPhotographers(prev => prev.map(p => p.id === id ? updated : p))
    } catch {
      toast.error('Error al cambiar estado')
    }
  }

  const changePhotoStatus = async (photoId, status) => {
    try {
      const updated = await adminAPI.updatePhotoStatus(photoId, status)
      setPhotos(prev => prev.map(p => p.id === photoId ? updated : p))
      toast.success('Estado actualizado')
    } catch {
      toast.error('Error al actualizar estado')
    }
  }

  return (
    <div className="dashboard">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <span className="sidebar-logo">◆</span>
          <span>Admin</span>
        </div>
        <nav className="sidebar-nav">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id}
              className={`sidebar-link ${tab === id ? 'sidebar-link--active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">A</div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{user?.name}</span>
              <span className="sidebar-user-role">Administrador</span>
            </div>
          </div>
          <button className="btn btn-ghost" onClick={logout}><LogOut size={16} /></button>
        </div>
      </aside>

      <main className="dashboard-main">

        {/* PHOTOGRAPHERS */}
        {tab === 'photographers' && (
          <div className="dash-section animate-fade-up">
            <div className="dash-header">
              <div>
                <h1 className="dash-title">Fotógrafos</h1>
                <p className="dash-subtitle">{photographers.length} registrados</p>
              </div>
              <button className="btn btn-gold" onClick={() => setShowCreateForm(!showCreateForm)}>
                <Plus size={16} /> Nuevo fotógrafo
              </button>
            </div>

            {showCreateForm && (
              <CreatePhotographerForm
                onSuccess={ph => {
                  setPhotographers(prev => [ph, ...prev])
                  setShowCreateForm(false)
                  toast.success('Fotógrafo creado')
                }}
                onCancel={() => setShowCreateForm(false)}
              />
            )}

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Fotógrafo</th>
                    <th>Email</th>
                    <th>Fotos</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [...Array(4)].map((_, i) => (
                      <tr key={i}>
                        {[...Array(5)].map((_, j) => (
                          <td key={j}><div className="skeleton" style={{ height: 16 }} /></td>
                        ))}
                      </tr>
                    ))
                  ) : photographers.map(ph => (
                    <tr key={ph.id}>
                      <td>
                        <div className="table-user">
                          {ph.profileImageUrl ? (
                            <img src={ph.profileImageUrl} alt={ph.name} className="table-avatar" />
                          ) : (
                            <div className="table-avatar-placeholder">{ph.name.charAt(0)}</div>
                          )}
                          <span className="table-name">{ph.name}</span>
                        </div>
                      </td>
                      <td><span className="table-muted">{ph.email}</span></td>
                      <td><span className="table-muted">{ph.photoCount}</span></td>
                      <td>
                        <span className={`badge ${ph.active ? 'badge-green' : 'badge-gray'}`}>
                          {ph.active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => toggleActive(ph.id)}
                          title={ph.active ? 'Desactivar' : 'Activar'}
                        >
                          {ph.active
                            ? <ToggleRight size={18} color="var(--gold)" />
                            : <ToggleLeft size={18} color="var(--text-muted)" />
                          }
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ALL PHOTOS */}
        {tab === 'photos' && (
          <div className="dash-section animate-fade-up">
            <div className="dash-header">
              <div>
                <h1 className="dash-title">Todas las fotografías</h1>
                <p className="dash-subtitle">{photos.length} obras en la exposición</p>
              </div>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Imagen</th>
                    <th>Título</th>
                    <th>Fotógrafo</th>
                    <th>Escaneos</th>
                    <th>Estado</th>
                    <th>Ver</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i}>
                        {[...Array(6)].map((_, j) => (
                          <td key={j}><div className="skeleton" style={{ height: 16 }} /></td>
                        ))}
                      </tr>
                    ))
                  ) : photos.map(photo => (
                    <tr key={photo.id}>
                      <td>
                        <img
                          src={photo.thumbnailUrl || photo.imageUrl}
                          alt={photo.title}
                          className="table-thumbnail"
                        />
                      </td>
                      <td><span className="table-name">{photo.title}</span></td>
                      <td><span className="table-muted">{photo.photographer?.name}</span></td>
                      <td><span className="table-muted">{photo.scanCount}</span></td>
                      <td>
                        <select
                          value={photo.status}
                          onChange={e => changePhotoStatus(photo.id, e.target.value)}
                          className="status-select"
                        >
                          {STATUS_OPTS.map(s => (
                            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        {photo.publicUrl && (
                          <a href={photo.publicUrl} target="_blank" rel="noopener noreferrer"
                            className="btn btn-ghost btn-sm" title="Ver pública">
                            <Eye size={15} />
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

function CreatePhotographerForm({ onSuccess, onCancel }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', bio: '', whatsapp: '', instagram: '' })
  const [saving, setSaving] = useState(false)
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      const result = await adminAPI.createPhotographer(form)
      onSuccess(result)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al crear fotógrafo')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="create-form-panel">
      <h3 className="create-form-title">Nuevo fotógrafo</h3>
      <form onSubmit={submit} className="form-grid-2" style={{ gap: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Nombre *</label>
          <input name="name" value={form.name} onChange={handle} className="form-input" required />
        </div>
        <div className="form-group">
          <label className="form-label">Email *</label>
          <input type="email" name="email" value={form.email} onChange={handle} className="form-input" required />
        </div>
        <div className="form-group">
          <label className="form-label">Contraseña *</label>
          <input type="password" name="password" value={form.password} onChange={handle} className="form-input" minLength={6} required />
        </div>
        <div className="form-group">
          <label className="form-label">WhatsApp</label>
          <input name="whatsapp" value={form.whatsapp} onChange={handle} className="form-input" placeholder="+1 234 567 8900" />
        </div>
        <div className="form-group">
          <label className="form-label">Instagram</label>
          <input name="instagram" value={form.instagram} onChange={handle} className="form-input" placeholder="@usuario" />
        </div>
        <div className="form-group" style={{ gridColumn: '1/-1' }}>
          <label className="form-label">Bio</label>
          <textarea name="bio" value={form.bio} onChange={handle} className="form-textarea" rows={2} />
        </div>
        <div className="modal-actions" style={{ gridColumn: '1/-1' }}>
          <button type="button" className="btn btn-outline" onClick={onCancel}>Cancelar</button>
          <button type="submit" className="btn btn-gold" disabled={saving}>
            {saving ? 'Creando...' : 'Crear fotógrafo'}
          </button>
        </div>
      </form>
    </div>
  )
}
