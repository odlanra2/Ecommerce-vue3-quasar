
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
    {
        path: '/',
        name: 'Productos',
        component: () => import('../pages/ProductosPage.vue'),
        meta: { titulo: 'Productos' },
    },
    {
          path: '/carrito',
          name: 'Carrito',
          component: () => import('../pages/CarritoPage.vue'),
          meta: { titulo: 'Mi Carrito' },
    },
    {
          path: '/checkout',
          name: 'Checkout',
          component: () => import('../pages/CheckoutPage.vue'),
          meta: { titulo: 'Finalizar Compra' },
    },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// GUARD DE SEGURIDAD: Revisa el token antes de cambiar de pantalla


export default router
