// types/carrito.ts

export interface Producto {
  id: number
  nombre: string
  precio: number
  descripcion: string
  imagen: string
  categoria: string
  stock: number
}

export interface ItemCarrito {
  producto: Producto
  cantidad: number
}

export interface DatosCheckout {
  nombre: string
  email: string
  telefono: string
  direccion: string
  ciudad: string
  codigoPostal: string
  metodoPago: 'tarjeta' | 'efectivo' | 'transferencia'
  numeroTarjeta?: string
  vencimiento?: string
  cvv?: string
}