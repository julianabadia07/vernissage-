import { useState, useRef } from 'react'
import { photographerAPI } from '../../services/api'
import { Upload, X, Image } from 'lucide-react'
import toast from 'react-hot-toast'
import './PhotoModal.css'

export default function UploadPhotoModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', technique: '',
    dimensions: '', edition: '', price: '',
    currency: 'USD', priceOnRequest: false
  })
  const inputRef = useRef()

  const handleFile = e => {
    const f = e.target.files[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const handle = e => {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = async e => {
    e.preventDefault()
    if (!file) { toast.error('Selecciona una imagen'); return }
    if (!form.title) { toast.error('El título es requerido'); return }
    setLoading(true)
    try {
      const data = {
        ...form,
        price: form.priceOnRequest ? undefined : form.price || undefined,
      }
      const photo = await photographerAPI.uploadPhoto(file, data)
      onSuccess(photo)
    } catch {
      toast.error('Error al subir la foto')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel modal-panel--wide">
        <button className="modal-close" onClick={onClose}><X size={20} /></button>

        <h2 className="modal-title">Subir fotografía</h2>
        <p className="modal-subtitle">Se generará un código QR automáticamente al guardar</p>

        <form onSubmit={submit} className="upload-form">
          {/* Image picker */}
          <div
            className={`image-drop-zone ${preview ? 'image-drop-zone--filled' : ''}`}
            onClick={() => inputRef.current?.click()}
          >
            {preview ? (
              <img src={preview} alt="Preview" className="image-preview" />
            ) : (
              <div className="image-drop-placeholder">
                <Upload size={32} strokeWidth={1} color="var(--text-muted)" />
                <span>Haz clic o arrastra tu imagen aquí</span>
                <span className="image-drop-hint">JPG, PNG, WEBP · Máx 20MB</span>
              </div>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            style={{ display: 'none' }}
          />

          <div className="form-grid-2">
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Título *</label>
              <input name="title" value={form.title} onChange={handle} className="form-input"
                placeholder="Nombre de la obra" required />
            </div>

            <div className="form-group">
              <label className="form-label">Técnica</label>
              <input name="technique" value={form.technique} onChange={handle} className="form-input"
                placeholder="Fotografía digital, análoga..." />
            </div>

            <div className="form-group">
              <label className="form-label">Dimensiones</label>
              <input name="dimensions" value={form.dimensions} onChange={handle} className="form-input"
                placeholder="60 x 90 cm" />
            </div>

            <div className="form-group">
              <label className="form-label">Edición</label>
              <input name="edition" value={form.edition} onChange={handle} className="form-input"
                placeholder="1/10" />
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

            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Precio</label>
              <input
                name="price" type="number" value={form.price} onChange={handle}
                className="form-input" placeholder="0.00"
                disabled={form.priceOnRequest}
              />
              <label className="checkbox-label">
                <input
                  type="checkbox" name="priceOnRequest"
                  checked={form.priceOnRequest} onChange={handle}
                />
                Precio a consultar
              </label>
            </div>

            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Descripción</label>
              <textarea
                name="description" value={form.description} onChange={handle}
                className="form-textarea" rows={3}
                placeholder="Historia o contexto de la obra..."
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-gold" disabled={loading}>
              {loading ? 'Subiendo...' : <><Upload size={15} /> Subir y generar QR</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
