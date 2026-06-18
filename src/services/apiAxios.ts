// src/services/apiAxios.ts
import axios from 'axios'
import router from '../router' // Importamos el router para redirigir si el token expira
import { useAuthStore } from '../stores/auth' // Importamos la tienda de Pinia

const clienteAxios = axios.create({
  baseURL: 'https://typicode.com',
  headers: {
    'Content-Type': 'application/json'
  }
})

// 1. INTERCEPTOR DE PETICIÓN: Añadir el token automáticamente a todas las salidas
clienteAxios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('user_token')
    
    if (token && config.headers) {
      // Inyectamos el formato estándar Bearer Token
      config.headers.Authorization = `Bearer ${token}`
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 2. INTERCEPTOR DE RESPUESTA: Capturar fallos globales (como sesiones expiradas)
clienteAxios.interceptors.response.use(
  (response) => response, // Si la API responde bien (200, 201), pasa de largo de forma normal
  (error) => {
    // Si el servidor nos dice que el token no es válido o ya caducó (Error 401)
    if (error.response && error.response.status === 401) {
      console.warn('Sesión expirada detectada por el interceptor.')
      
      const authStore = useAuthStore()
      authStore.cerrarSesion() // Borramos los datos de Pinia y localStorage
      
      router.push('/login') // Forzamos la expulsión del usuario al Login
    }
    
    return Promise.reject(error)
  }
)

// Exportamos las peticiones normales, las cuales ahora ya van protegidas por la aduana de arriba
export const tareasServiceAxios = {
  async obtenerPrimerasTareas() {
    const respuesta = await clienteAxios.get('/todos')
    return respuesta.data.slice(0, 5)
  },
  
  async crearTareaEnServidor(titulo: string) {
    const respuesta = await clienteAxios.post('/todos', { title: titulo, completed: false })
    return respuesta.data
  }
}
