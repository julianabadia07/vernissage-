import { useState } from 'react'
import { publicAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { MessageSquare, Send, Phone } from 'lucide-react'
import './ContactForm.css'

export default function ContactForm({
  photographerId, photoId, photoTitle,
  photographerName, photographerWhatsapp, onSuccess
}) {
  const [form, setForm] = useState({
    visitorName: '', visitorEmail: '', visitorPhone: '', message: ''
  })
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (!form.visitorName || !form.visitorEmail || !form.message) {
      toast.error('Completa los campos requeridos')
      return
    }
    setLoading(true)
    try {
      await publicAPI.sendInquiry(photographerId, { ...form, photoId })
      setSent(true)
      onSuccess?.()
      toast.success('¡Consulta enviada!')
    } catch {
      toast.error('Hubo un error. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="contact-success">
        <div className="contact-success-icon">✓</div>
        <h3>Consulta enviada</h3>
        <p>{photographerName} recibirá tu mensaje y te contactará a la brevedad.</p>
        {photographerWhatsapp && (
          <a
            href={`https://wa.me/${photographerWhatsapp.replace(/\D/g, '')}?text=Hola, me interesa la obra "${photoTitle}"`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-gold"
            style={{ marginTop: '1.5rem' }}
          >
            <Phone size={16} />
            Contactar por WhatsApp
          </a>
        )}
      </div>
    )
  }

  return (
    <div className="contact-form-wrap">
      <div className="contact-form-header">
        <MessageSquare size={20} color="var(--gold)" />
        <div>
          <h3 className="contact-form-title">Consultar por esta obra</h3>
          <p className="contact-form-subtitle">«{photoTitle}»</p>
        </div>
      </div>

      <form onSubmit={submit} className="contact-form">
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Nombre *</label>
            <input
              name="visitorName"
              value={form.visitorName}
              onChange={handle}
              className="form-input"
              placeholder="Tu nombre"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              name="visitorEmail"
              value={form.visitorEmail}
              onChange={handle}
              className="form-input"
              placeholder="tu@email.com"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Teléfono / WhatsApp</label>
          <input
            name="visitorPhone"
            value={form.visitorPhone}
            onChange={handle}
            className="form-input"
            placeholder="+1 234 567 8900"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Mensaje *</label>
          <textarea
            name="message"
            value={form.message}
            onChange={handle}
            className="form-textarea"
            placeholder="Cuéntame tu interés en esta obra, si tienes preferencias de tamaño, encuadre, etc."
            rows={4}
            required
          />
        </div>

        <button type="submit" className="btn btn-gold" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
          {loading ? 'Enviando...' : (
            <><Send size={15} /> Enviar consulta</>
          )}
        </button>

        {photographerWhatsapp && (
          <div className="contact-whatsapp-alt">
            <span>o contactar directamente por</span>
            <a
              href={`https://wa.me/${photographerWhatsapp.replace(/\D/g,'')}?text=Hola, vi tu obra "${photoTitle}" en la exposición y me interesa.`}
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-btn"
            >
              <Phone size={14} />
              WhatsApp
            </a>
          </div>
        )}
      </form>
    </div>
  )
}
