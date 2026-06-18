<script setup lang="ts">
import { useRouter } from 'vue-router'

import { useCarritoStore } from '../stores/carrito'

const router = useRouter()

const carritoStore = useCarritoStore()


</script>

<template>
  <q-header elevated class="bg-primary text-white">
    <q-toolbar>
      <!-- Logo / título -->
      <q-avatar icon="storefront" class="q-mr-sm" />
      <q-toolbar-title>Ecommerce</q-toolbar-title>

      <!-- Navegación principal -->
     
      <q-btn flat label="Productos" to="/" icon="inventory_2" class="q-mr-sm" />
      <q-separator dark vertical inset class="q-mx-sm" />
      <!-- Botón carrito con badge -->
      <q-btn flat round icon="shopping_cart" to="/carrito" class="q-mr-sm">
        <q-badge
          v-if="carritoStore.totalItems > 0"
          color="negative"
          floating
          rounded
        >
          {{ carritoStore.totalItems > 99 ? '99+' : carritoStore.totalItems }}
        </q-badge>
        <q-tooltip>Carrito ({{ carritoStore.totalItems }} ítems)</q-tooltip>
      </q-btn>

      <!-- Mini-preview del carrito al hacer hover -->
      <q-menu
        anchor="bottom right"
        self="top right"
        :offset="[0, 8]"
        class="carrito-preview"
        touch-position
      >
        <q-card flat style="min-width: 280px; max-width: 340px">
          <q-card-section class="q-pb-sm">
            <div class="text-subtitle2 text-weight-bold">🛒 Tu carrito</div>
          </q-card-section>

          <q-separator />

          <q-card-section v-if="carritoStore.estaVacio" class="text-center text-grey q-py-md">
            <q-icon name="remove_shopping_cart" size="2rem" class="q-mb-sm" />
            <div>El carrito está vacío</div>
          </q-card-section>

          <q-list v-else separator dense style="max-height: 240px; overflow-y: auto">
            <q-item v-for="item in carritoStore.items" :key="item.producto.id">
              <q-item-section avatar>
                <q-avatar rounded size="36px">
                  <img :src="item.producto.imagen" :alt="item.producto.nombre" />
                </q-avatar>
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-caption text-weight-medium ellipsis">
                  {{ item.producto.nombre }}
                </q-item-label>
                <q-item-label caption>
                  {{ item.cantidad }} × ${{ item.producto.precio.toLocaleString('es-CO') }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <span class="text-caption text-weight-bold text-primary">
                  ${{ (item.producto.precio * item.cantidad).toLocaleString('es-CO') }}
                </span>
              </q-item-section>
            </q-item>
          </q-list>

          <q-separator v-if="!carritoStore.estaVacio" />

          <q-card-actions v-if="!carritoStore.estaVacio" class="q-pa-sm column q-gutter-xs">
            <div class="row justify-between items-center q-px-xs q-mb-xs">
              <span class="text-subtitle2">Total:</span>
              <span class="text-subtitle1 text-weight-bold text-primary">
                ${{ carritoStore.totalPrecio.toLocaleString('es-CO') }}
              </span>
            </div>
            <q-btn
              color="primary"
              unelevated
              label="Ver carrito"
              icon="shopping_cart"
              to="/carrito"
              class="full-width"
              size="sm"
            />
            <q-btn
              color="positive"
              unelevated
              label="Pagar ahora"
              icon="payment"
              to="/checkout"
              class="full-width"
              size="sm"
            />
          </q-card-actions>
        </q-card>
      </q-menu>

      <q-separator dark vertical inset class="q-mx-sm" />

    
    </q-toolbar>
  </q-header>
</template>

<style scoped>
.carrito-preview {
  border-radius: 8px !important;
}
</style>