// stores/carrito.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Producto, ItemCarrito } from '../types/carrito'

export const useCarritoStore = defineStore('carrito', () => {
  // ── Estado ────────────────────────────────────────────────
  const items = ref<ItemCarrito[]>([])

  // ── Getters ───────────────────────────────────────────────
  const totalItems = computed(() =>
    items.value.reduce((acc, item) => acc + item.cantidad, 0)
  )

  const totalPrecio = computed(() =>
    items.value.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0)
  )

  const estaVacio = computed(() => items.value.length === 0)

  // ── Acciones ──────────────────────────────────────────────
  function agregarProducto(producto: Producto, cantidad = 1) {
    const existente = items.value.find((i) => i.producto.id === producto.id)
    if (existente) {
      const nuevaCantidad = existente.cantidad + cantidad
      existente.cantidad = Math.min(nuevaCantidad, producto.stock)
    } else {
      items.value.push({ producto, cantidad: Math.min(cantidad, producto.stock) })
    }
  }

  function quitarProducto(productoId: number) {
    items.value = items.value.filter((i) => i.producto.id !== productoId)
  }

  function cambiarCantidad(productoId: number, cantidad: number) {
    const item = items.value.find((i) => i.producto.id === productoId)
    if (!item) return
    if (cantidad <= 0) {
      quitarProducto(productoId)
    } else {
      item.cantidad = Math.min(cantidad, item.producto.stock)
    }
  }

  function vaciarCarrito() {
    items.value = []
  }

  return {
    items,
    totalItems,
    totalPrecio,
    estaVacio,
    agregarProducto,
    quitarProducto,
    cambiarCantidad,
    vaciarCarrito,
  }
})