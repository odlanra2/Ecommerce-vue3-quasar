// src/services/apiFetch.ts

const BASE_URL = 'https://jsonplaceholder.typicode.com'

export const authServiceFetch = {
  // Asegúrate de que el nombre sea exactamente este
  async obtenerPerfilUsuario(id: number) {
    const respuesta = await fetch(`${BASE_URL}/users/${id}`)
    if (!respuesta.ok) {
      throw new Error(`Error en Fetch: ${respuesta.status}`)
    }
    return await respuesta.json()
  },

  async simularLogin(correo: string, clave: string) {
    if (correo === 'admin@correo.com' && clave === '123456') {
      return {
        success: true,
        token: 'jwt_token_secreto_generado_2026'
      }
    }
    throw new Error('Credenciales incorrectas. Usa: admin@correo.com / 123456')
  },

  async guardar(post:any){
    const respuesta = await fetch(`${BASE_URL}/users/`,{
           method: 'POST',
           body: post,
           headers: {
            "Content-Type": "application/json",
           },
    })
     if (!respuesta.ok) {
      throw new Error(`Error en Fetch: ${respuesta.status}`)

    }
     return await respuesta.json()
  }
}
