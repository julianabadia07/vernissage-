import { useState } from 'react'
import { photographerAPI } from '../../services/api'
import { X, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import './PhotoModal.css'

export default function EditPhotoModal({ photo, onClose, onSuccess }) {
  const [form, setForm] = useState({
    title: photo.title || '',
    description: photo.description || '',
    technique: photo.technique || '',
    dimensions: photo.dimensions || '',
    edition: photo.edition || '',
    price: photo.price || '',
    currency: photo.currency || 'USD',
    priceOnRequest: photo.priceOnRequest || false,
    status: photo.status || 'ACTIVE',
  })
  const [saving, setSaving] = useState(false)

  const handle = e => {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await photographerAPI.updatePhoto(photo.id, form)
      onSuccess(updated)
    } catch {
      toast.error('Error al guardar cambios')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel modal-panel--wide">
        <button className="modal-close" onClick={onClose}><X size={20} /></button>

        <h2 className="modal-title">Editar fotografía</h2>

        <form onSubmit={submit} className="upload-form">
          <div className="form-grid-2">
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Título *</label>
              <input name="title" value={form.title} onChange={handle} className="form-input" required />
            </div>

            <div className="form-group">
              <label className="form-label">Técnica</label>
              <input name="technique" value={form.technique} onChange={handle} className="form-input" />
            </div>

            <div className="form-group">
              <label className="form-label">Dimensiones</label>
              <input name="dimensions" value={form.dimensions} onChange={handle} className="form-input" />
            </div>

            <div className="form-group">
              <label className="form-label">Edición</label>
              <input name="edition" value={form.edition} onChange={handle} className="form-input" />
            </div>

            <div className="form-group">
              <label className="form-label">Estado</label>
              <select name="status" value={form.status} onChange={handle} className="form-select">
                <option value="ACTIVE">Activa</option>
                <option value="RESERVED">Reservada</option>
                <option value="SOLD">Vendida</option>
                <option value="INACTIVE">Inactiva</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Moneda</label>
              <select name="currency" value={form.currency} onChange={handle} className="form-select">
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="ARS">ARS</option>
                <option value="MXN">MXN</option>
                <option value="COP">COP</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Precio</label>
              <input
                name="price" type="number" value={form.price} onChange={handle}
                className="form-input" disabled={form.priceOnRequest}
              />
              <label className="checkbox-label">
                <input type="checkbox" name="priceOnRequest" checked={form.priceOnRequest} onChange={handle} />
                Precio a consultar
              </label>
            </div>

            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Descripción</label>
              <textarea name="description" value={form.description} onChange={handle}
                className="form-textarea" rows={3} />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-gold" disabled={saving}>
              {saving ? 'Guardando...' : <><Save size={15} /> Guardar cambios</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
