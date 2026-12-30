import axios from 'axios'

const api = axios.create({
  baseURL: '',
  withCredentials: true,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const signup = (data) => api.post('/api/auth/signup', data)

export const login = (data) => api.post('/api/auth/login', data)

export const forgetPassword = (data) => api.post('/api/auth/forgetpassword', data)

export const verifyOtp = (data) => api.post('/api/auth/verifyotp', data)

export const resetPassword = (data) => api.post('/api/auth/resetPassword', data)

export const googleLogin = (data) => api.post('/api/auth/googleLogin', data)

export default api