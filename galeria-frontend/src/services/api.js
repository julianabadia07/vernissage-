import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
})

// Attach JWT token automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// =============================================
// AUTH
// =============================================
export const authAPI = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }).then(r => r.data.data),

  registerPhotographer: (data) =>
    api.post('/auth/register/photographer', data).then(r => r.data.data),
}

// =============================================
// PUBLIC (QR scan)
// =============================================
export const publicAPI = {
  getPhotoPortfolio: (photoId) =>
    api.get(`/public/foto/${photoId}`).then(r => r.data.data),

  sendInquiry: (photographerId, data) =>
    api.post(`/public/contact/${photographerId}`, data).then(r => r.data.data),
}

// =============================================
// PHOTOGRAPHER
// =============================================
export const photographerAPI = {
  getProfile: () =>
    api.get('/photographer/profile').then(r => r.data.data),

  updateProfile: (data) =>
    api.put('/photographer/profile', data).then(r => r.data.data),

  uploadProfileImage: (file) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/photographer/profile/image', form).then(r => r.data.data)
  },

  getPhotos: () =>
    api.get('/photographer/photos').then(r => r.data.data),

  uploadPhoto: (imageFile, data) => {
    const form = new FormData()
    form.append('image', imageFile)
    Object.entries(data).forEach(([k, v]) => v !== undefined && form.append(k, v))
    return api.post('/photographer/photos', form).then(r => r.data.data)
  },

  updatePhoto: (id, data) =>
    api.put(`/photographer/photos/${id}`, data).then(r => r.data.data),

  deletePhoto: (id) =>
    api.delete(`/photographer/photos/${id}`).then(r => r.data),

  regenerateQr: (id) =>
    api.post(`/photographer/photos/${id}/regenerate-qr`).then(r => r.data.data),

  getInquiries: () =>
    api.get('/photographer/inquiries').then(r => r.data.data),

  markInquiryRead: (id) =>
    api.patch(`/photographer/inquiries/${id}/read`).then(r => r.data),

  getInquiryStats: () =>
    api.get('/photographer/inquiries/stats').then(r => r.data.data),
}

// =============================================
// ADMIN
// =============================================
export const adminAPI = {
  getPhotographers: () =>
    api.get('/admin/photographers').then(r => r.data.data),

  createPhotographer: (data) =>
    api.post('/admin/photographers', data).then(r => r.data.data),

  togglePhotographerActive: (id) =>
    api.patch(`/admin/photographers/${id}/toggle-active`).then(r => r.data.data),

  getAllPhotos: (page = 0, size = 20) =>
    api.get('/admin/photos', { params: { page, size } }).then(r => r.data.data),

  getPhotographerPhotos: (id, page = 0) =>
    api.get(`/admin/photographers/${id}/photos`, { params: { page } }).then(r => r.data.data),

  updatePhotoStatus: (photoId, status) =>
    api.patch(`/admin/photos/${photoId}/status`, null, { params: { status } }).then(r => r.data.data),
}

export default api
