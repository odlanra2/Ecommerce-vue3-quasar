<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useCarritoStore } from '../stores/carrito'
import { useQuasar } from 'quasar'

const router = useRouter()
const carritoStore = useCarritoStore()
const $q = useQuasar()

function confirmarVaciar() {
  $q.dialog({
    title: 'Vaciar carrito',
    message: '¿Estás seguro de que quieres eliminar todos los productos?',
    cancel: { label: 'Cancelar', flat: true },
    ok: { label: 'Vaciar', color: 'negative' },
    persistent: true,
  }).onOk(() => {
    carritoStore.vaciarCarrito()
    $q.notify({ type: 'info', message: 'Carrito vaciado', icon: 'delete_sweep', position: 'top-right' })
  })
}

function eliminarItem(nombre: string, id: number) {
  carritoStore.quitarProducto(id)
  $q.notify({
    type: 'warning',
    message: `"${nombre}" eliminado`,
    icon: 'remove_shopping_cart',
    position: 'top-right',
    timeout: 1800,
  })
}

const IVA_PORCENTAJE = 0.19
const ENVIO_GRATIS_DESDE = 500000

const subtotal = carritoStore.totalPrecio
const iva = computed(() => carritoStore.totalPrecio * IVA_PORCENTAJE)
const envio = computed(() => (carritoStore.totalPrecio >= ENVIO_GRATIS_DESDE ? 0 : 15000))
const total = computed(() => carritoStore.totalPrecio + iva.value + envio.value)

import { computed } from 'vue'
</script>

<template>
  <q-page class="q-pa-md">
    <!-- Encabezado -->
    <div class="row items-center q-mb-lg">
      <q-btn flat round icon="arrow_back" @click="router.back()" class="q-mr-sm" />
      <div>
        <h5 class="q-my-none text-weight-bold">
          <q-icon name="shopping_cart" class="q-mr-xs" />
          Mi Carrito
        </h5>
        <p class="text-grey-6 q-mb-none text-caption">
          {{ carritoStore.totalItems }} producto{{ carritoStore.totalItems !== 1 ? 's' : '' }}
        </p>
      </div>
      <q-space />
      <q-btn
        v-if="!carritoStore.estaVacio"
        flat
        color="negative"
        icon="delete_sweep"
        label="Vaciar"
        @click="confirmarVaciar"
        class="gt-xs"
        no-caps
      />
    </div>

    <!-- Carrito vacío -->
    <div v-if="carritoStore.estaVacio" class="text-center q-py-xl">
      <q-icon name="remove_shopping_cart" size="6rem" color="grey-3" />
      <h6 class="text-grey-5 q-mt-md q-mb-sm">Tu carrito está vacío</h6>
      <p class="text-grey-4 q-mb-lg">Agrega productos desde la tienda para comenzar.</p>
      <q-btn
        color="primary"
        unelevated
        label="Ir a productos"
        icon="storefront"
        to="/"
        no-caps
      />
    </div>

    <!-- Contenido del carrito -->
    <div v-else class="row q-col-gutter-lg">
      <!-- Lista de productos -->
      <div class="col-12 col-md-8">
        <q-card flat bordered class="q-mb-md">
          <q-list separator>
            <q-item
              v-for="item in carritoStore.items"
              :key="item.producto.id"
              class="q-py-md"
            >
              <!-- Imagen -->
              <q-item-section avatar>
                <q-avatar rounded size="72px">
                  <img :src="item.producto.imagen" :alt="item.producto.nombre" style="object-fit: cover" />
                </q-avatar>
              </q-item-section>

              <!-- Información -->
              <q-item-section>
                <q-item-label class="text-subtitle2 text-weight-bold">
                  {{ item.producto.nombre }}
                </q-item-label>
                <q-item-label caption class="q-mb-xs">
                  {{ item.producto.categoria }}
                </q-item-label>
                <q-item-label caption class="text-grey-5">
                  ${{ item.producto.precio.toLocaleString('es-CO') }} c/u
                </q-item-label>

                <!-- Control cantidad (móvil y escritorio) -->
                <div class="row items-center q-mt-sm" style="max-width: 140px">
                  <q-btn
                    round
                    unelevated
                    dense
                    icon="remove"
                    size="sm"
                    color="grey-3"
                    text-color="dark"
                    :disable="item.cantidad <= 1"
                    @click="carritoStore.cambiarCantidad(item.producto.id, item.cantidad - 1)"
                  />
                  <span class="col text-center text-subtitle2 text-weight-bold">
                    {{ item.cantidad }}
                  </span>
                  <q-btn
                    round
                    unelevated
                    dense
                    icon="add"
                    size="sm"
                    color="grey-3"
                    text-color="dark"
                    :disable="item.cantidad >= item.producto.stock"
                    @click="carritoStore.cambiarCantidad(item.producto.id, item.cantidad + 1)"
                  />
                </div>
              </q-item-section>

              <!-- Precio total del ítem -->
              <q-item-section side top class="items-end">
                <div class="text-subtitle1 text-weight-bold text-primary q-mb-sm">
                  ${{ (item.producto.precio * item.cantidad).toLocaleString('es-CO') }}
                </div>
                <q-btn
                  flat
                  round
                  dense
                  icon="close"
                  color="negative"
                  size="sm"
                  @click="eliminarItem(item.producto.nombre, item.producto.id)"
                >
                  <q-tooltip>Eliminar</q-tooltip>
                </q-btn>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>

        <!-- Continuar comprando -->
        <q-btn
          flat
          color="primary"
          icon="arrow_back"
          label="Seguir comprando"
          to="/"
          no-caps
        />
      </div>

      <!-- Resumen del pedido -->
      <div class="col-12 col-md-4">
        <q-card flat bordered class="resumen-card">
          <q-card-section>
            <div class="text-subtitle1 text-weight-bold q-mb-md">Resumen del pedido</div>

            <!-- Desglose de precios -->
            <div class="q-gutter-sm">
              <div class="row justify-between">
                <span class="text-grey-7">
                  Subtotal ({{ carritoStore.totalItems }} ítems)
                </span>
                <span>${{ carritoStore.totalPrecio.toLocaleString('es-CO') }}</span>
              </div>

              <div class="row justify-between">
                <span class="text-grey-7">IVA (19%)</span>
                <span>${{ iva.toLocaleString('es-CO', { maximumFractionDigits: 0 }) }}</span>
              </div>

              <div class="row justify-between items-center">
                <span class="text-grey-7">Envío</span>
                <span v-if="envio === 0" class="text-positive text-weight-medium">
                  <q-icon name="local_shipping" size="xs" /> Gratis
                </span>
                <span v-else>${{ envio.toLocaleString('es-CO') }}</span>
              </div>

              <!-- Banner envío gratis -->
              <q-banner
                v-if="envio > 0"
                dense
                rounded
                class="bg-blue-1 text-blue-8 q-mt-sm"
                style="font-size: 12px"
              >
                <template #avatar>
                  <q-icon name="local_shipping" color="blue-6" />
                </template>
                Agrega ${{ (ENVIO_GRATIS_DESDE - carritoStore.totalPrecio).toLocaleString('es-CO') }} más para envío gratis
              </q-banner>
            </div>

            <q-separator class="q-my-md" />

            <!-- Total -->
            <div class="row justify-between items-center q-mb-lg">
              <span class="text-subtitle1 text-weight-bold">Total</span>
              <span class="text-h5 text-primary text-weight-bold">
                ${{ total.toLocaleString('es-CO', { maximumFractionDigits: 0 }) }}
              </span>
            </div>

            <!-- Botón pagar -->
            <q-btn
              color="positive"
              unelevated
              class="full-width q-mb-sm"
              size="lg"
              icon="payment"
              label="Proceder al pago"
              no-caps
              to="/checkout"
            />

            <q-btn
              flat
              color="grey-7"
              class="full-width"
              label="Seguir comprando"
              no-caps
              to="/"
            />
          </q-card-section>

          <!-- Métodos de pago aceptados -->
          <q-separator />
          <q-card-section class="q-py-sm">
            <div class="text-caption text-grey-5 text-center q-mb-xs">Métodos de pago</div>
            <div class="row justify-center q-gutter-sm">
              <q-icon name="credit_card" size="sm" color="grey-5" />
              <q-icon name="account_balance" size="sm" color="grey-5" />
              <q-icon name="payments" size="sm" color="grey-5" />
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<style scoped>
.resumen-card {
  border-radius: 12px;
  position: sticky;
  top: 72px;
}
</style>