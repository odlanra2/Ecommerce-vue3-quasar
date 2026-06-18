<script setup lang="ts">
import { ref } from 'vue'
import { useCarritoStore } from '../stores/carrito'
import { useQuasar } from 'quasar'
import type { Producto } from '../types/carrito'
import {Allproductos} from '../data/datos'

const $q = useQuasar()
const carritoStore = useCarritoStore()

// ── Filtros ───────────────────────────────────────────────
const busqueda = ref('')
const categoriaSeleccionada = ref('Todos')
const ordenarPor = ref('nombre')

const categorias = ['Todos', 'Electrónica', 'Ropa', 'Hogar', 'Deportes', 'Libros']

// ── Catálogo de productos (mock data) ─────────────────────
const productos = ref<Producto[]>(Allproductos)

// ── Computed filtrado/ordenado ────────────────────────────
import { computed } from 'vue'

const productosFiltrados = computed(() => {
  let lista = productos.value

  if (categoriaSeleccionada.value !== 'Todos') {
    lista = lista.filter((p) => p.categoria === categoriaSeleccionada.value)
  }

  if (busqueda.value.trim()) {
    const q = busqueda.value.toLowerCase()
    lista = lista.filter(
      (p) => p.nombre.toLowerCase().includes(q) || p.descripcion.toLowerCase().includes(q)
    )
  }

  return [...lista].sort((a, b) => {
    if (ordenarPor.value === 'precio-asc') return a.precio - b.precio
    if (ordenarPor.value === 'precio-desc') return b.precio - a.precio
    return a.nombre.localeCompare(b.nombre)
  })
})

// ── Acciones ──────────────────────────────────────────────
const cantidades = ref<Record<number, number>>({})

function getCantidad(id: number) {
  return cantidades.value[id] ?? 1
}

function agregarAlCarrito(producto: Producto) {
  const cantidad = getCantidad(producto.id)
  carritoStore.agregarProducto(producto, cantidad)

  $q.notify({
    type: 'positive',
    message: `"${producto.nombre}" agregado al carrito`,
    caption: `${cantidad} unidad${cantidad > 1 ? 'es' : ''} · $${(producto.precio * cantidad).toLocaleString('es-CO')}`,
    icon: 'shopping_cart',
    position: 'top-right',
    timeout: 2500,
    actions: [{ label: 'Ver carrito', color: 'white', to: '/carrito' }],
  })
}

function enCarrito(id: number) {
  return carritoStore.items.some((i) => i.producto.id === id)
}
</script>

<template>
  <q-page class="q-pa-md">
    <!-- Encabezado de sección -->
    <div class="row items-center q-mb-md">
      <div>
        <h5 class="q-my-none text-weight-bold">Nuestros Productos</h5>
        <p class="text-grey-6 q-mb-none text-caption">
          {{ productosFiltrados.length }} productos encontrados
        </p>
      </div>
      <q-space />
      <q-btn
        flat
        color="primary"
        icon="shopping_cart"
        label="Ver carrito"
        to="/carrito"
        class="gt-xs"
      >
        <q-badge v-if="carritoStore.totalItems > 0" color="negative" floating rounded>
          {{ carritoStore.totalItems }}
        </q-badge>
      </q-btn>
    </div>

    <!-- Barra de filtros -->
    <q-card flat bordered class="q-mb-lg">
      <q-card-section>
        <div class="row q-col-gutter-sm items-end">
          <!-- Búsqueda -->
          <div class="col-12 col-sm-4">
            <q-input
              v-model="busqueda"
              dense
              outlined
              clearable
              placeholder="Buscar productos..."
              label="Buscar"
            >
              <template #prepend>
                <q-icon name="search" />
              </template>
            </q-input>
          </div>

          <!-- Categorías -->
          <div class="col-12 col-sm-5">
            <q-btn-toggle
              v-model="categoriaSeleccionada"
              dense
              unelevated
              no-caps
              toggle-color="primary"
              :options="categorias.map((c) => ({ label: c, value: c }))"
              class="categoria-toggle"
            />
          </div>

          <!-- Ordenar -->
          <div class="col-12 col-sm-3">
            <q-select
              v-model="ordenarPor"
              dense
              outlined
              label="Ordenar por"
              :options="[
                { label: 'Nombre A-Z', value: 'nombre' },
                { label: 'Menor precio', value: 'precio-asc' },
                { label: 'Mayor precio', value: 'precio-desc' },
              ]"
              emit-value
              map-options
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Grid de productos -->
    <div v-if="productosFiltrados.length === 0" class="text-center q-py-xl">
      <q-icon name="search_off" size="4rem" color="grey-4" />
      <p class="text-grey-5 q-mt-md">No se encontraron productos para tu búsqueda.</p>
    </div>

    <div class="row q-col-gutter-md">
      <div
        v-for="producto in productosFiltrados"
        :key="producto.id"
        class="col-12 col-sm-6 col-md-4 col-lg-3"
      >
        <q-card flat bordered class="producto-card full-height column">
          <!-- Imagen -->
          <div class="producto-imagen-wrapper">
            <q-img
              :src="producto.imagen"
              :alt="producto.nombre"
              height="200px"
              fit="cover"
              class="producto-imagen"
            >
              <template #error>
                <div class="absolute-full flex flex-center bg-grey-2">
                  <q-icon name="image_not_supported" size="3rem" color="grey-4" />
                </div>
              </template>
            </q-img>

            <!-- Badge categoría -->
            <q-badge
              color="primary"
              class="categoria-badge"
              rounded
            >
              {{ producto.categoria }}
            </q-badge>

            <!-- Badge en carrito -->
            <q-badge v-if="enCarrito(producto.id)" color="positive" class="carrito-badge" rounded>
              <q-icon name="check" size="xs" class="q-mr-xs" />En carrito
            </q-badge>
          </div>

          <q-card-section class="q-pb-xs col">
            <div class="text-subtitle1 text-weight-bold ellipsis-2-lines q-mb-xs">
              {{ producto.nombre }}
            </div>
            <div class="text-caption text-grey-6 ellipsis-2-lines">
              {{ producto.descripcion }}
            </div>
          </q-card-section>

          <q-card-section class="q-pt-xs q-pb-sm">
            <div class="row items-center justify-between">
              <div class="text-h6 text-primary text-weight-bold">
                ${{ producto.precio.toLocaleString('es-CO') }}
              </div>
              <div class="text-caption" :class="producto.stock <= 5 ? 'text-negative' : 'text-grey-5'">
                <q-icon :name="producto.stock <= 5 ? 'warning' : 'inventory'" size="xs" />
                {{ producto.stock <= 5 ? `¡Solo ${producto.stock}!` : `${producto.stock} disp.` }}
              </div>
            </div>
          </q-card-section>

          <!-- Selector de cantidad + botón -->
          <q-card-actions class="q-pa-sm q-pt-none">
            <div class="row q-col-gutter-xs full-width">
              <!-- Control de cantidad -->
              <div class="col-5">
                <div class="row items-center cantidad-control">
                  <q-btn
                    round
                    flat
                    dense
                    icon="remove"
                    size="xs"
                    :disable="getCantidad(producto.id) <= 1"
                    @click="cantidades[producto.id] = Math.max(1, getCantidad(producto.id) - 1)"
                  />
                  <span class="text-center col text-subtitle2 text-weight-medium">
                    {{ getCantidad(producto.id) }}
                  </span>
                  <q-btn
                    round
                    flat
                    dense
                    icon="add"
                    size="xs"
                    :disable="getCantidad(producto.id) >= producto.stock"
                    @click="cantidades[producto.id] = Math.min(producto.stock, getCantidad(producto.id) + 1)"
                  />
                </div>
              </div>

              <!-- Botón agregar -->
              <div class="col-7">
                <q-btn
                  :color="enCarrito(producto.id) ? 'positive' : 'primary'"
                  unelevated
                  class="full-width"
                  :icon="enCarrito(producto.id) ? 'check_circle' : 'add_shopping_cart'"
                  :label="enCarrito(producto.id) ? 'Agregar más' : 'Agregar'"
                  size="sm"
                  no-caps
                  @click="agregarAlCarrito(producto)"
                />
              </div>
            </div>
          </q-card-actions>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<style scoped>
.producto-card {
  border-radius: 12px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  overflow: hidden;
}

.producto-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12) !important;
}

.producto-imagen-wrapper {
  position: relative;
}

.producto-imagen {
  border-radius: 0;
}

.categoria-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  font-size: 10px;
}

.carrito-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 10px;
}

.cantidad-control {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 2px 4px;
  background: #fafafa;
}

.categoria-toggle {
  flex-wrap: wrap;
  gap: 4px;
}

.ellipsis-2-lines {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>