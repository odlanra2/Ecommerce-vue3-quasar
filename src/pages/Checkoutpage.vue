<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCarritoStore } from '../stores/carrito'
import { useQuasar } from 'quasar'
import type { DatosCheckout } from '../types/carrito'

const router = useRouter()
const carritoStore = useCarritoStore()
const $q = useQuasar()

// Redirigir si el carrito está vacío
if (carritoStore.estaVacio) {
  router.replace('/productos')
}

// ── Pasos del checkout ────────────────────────────────────
const pasoActual = ref(1)
const pasos = [
  { numero: 1, titulo: 'Datos personales', icono: 'person' },
  { numero: 2, titulo: 'Envío', icono: 'local_shipping' },
  { numero: 3, titulo: 'Pago', icono: 'payment' },
]

// ── Formulario ────────────────────────────────────────────
const form = ref<DatosCheckout>({
  nombre: '',
  email: '',
  telefono: '',
  direccion: '',
  ciudad: '',
  codigoPostal: '',
  metodoPago: 'tarjeta',
  numeroTarjeta: '',
  vencimiento: '',
  cvv: '',
})

const aceptaTerminos = ref(false)
const procesando = ref(false)
const pedidoCompletado = ref(false)
const numeroPedido = ref('')

// ── Cálculos ──────────────────────────────────────────────
const IVA = 0.19
const ENVIO_GRATIS_DESDE = 500000

const subtotal = computed(() => carritoStore.totalPrecio)
const iva = computed(() => subtotal.value * IVA)
const envio = computed(() => (subtotal.value >= ENVIO_GRATIS_DESDE ? 0 : 15000))
const total = computed(() => subtotal.value + iva.value + envio.value)

// ── Validaciones ──────────────────────────────────────────
const pasoUnoValido = computed(() =>
  form.value.nombre.trim().length >= 3 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email) &&
  form.value.telefono.trim().length >= 7
)

const pasoDosValido = computed(() =>
  form.value.direccion.trim().length >= 5 &&
  form.value.ciudad.trim().length >= 2 &&
  form.value.codigoPostal.trim().length >= 4
)

const pasoTresValido = computed(() => {
  if (!aceptaTerminos.value) return false
  if (form.value.metodoPago === 'tarjeta') {
    return (
      (form.value.numeroTarjeta?.replace(/\s/g, '').length ?? 0) >= 16 &&
      (form.value.vencimiento?.length ?? 0) === 5 &&
      (form.value.cvv?.length ?? 0) >= 3
    )
  }
  return true
})

// ── Formateo tarjeta ──────────────────────────────────────
function formatearTarjeta(val: string) {
  const solo = val.replace(/\D/g, '').slice(0, 16)
  form.value.numeroTarjeta = solo.replace(/(.{4})/g, '$1 ').trim()
}

function formatearVencimiento(val: string) {
  const solo = val.replace(/\D/g, '').slice(0, 4)
  if (solo.length >= 2) {
    form.value.vencimiento = solo.slice(0, 2) + '/' + solo.slice(2)
  } else {
    form.value.vencimiento = solo
  }
}

// ── Envío del pedido ──────────────────────────────────────
async function confirmarPedido() {
  procesando.value = true

  // Simular llamada a API
  await new Promise((res) => setTimeout(res, 2200))

  numeroPedido.value = `ORD-${Date.now().toString().slice(-8)}`
  carritoStore.vaciarCarrito()
  procesando.value = false
  pedidoCompletado.value = true
}

function siguientePaso() {
  if (pasoActual.value < 3) pasoActual.value++
}

function pasoAnterior() {
  if (pasoActual.value > 1) pasoActual.value--
}
</script>

<template>
  <q-page class="q-pa-md">
    <!-- Éxito -->
    <div v-if="pedidoCompletado" class="text-center q-py-xl">
      <q-icon name="check_circle" size="6rem" color="positive" />
      <h5 class="text-weight-bold q-mt-md q-mb-sm">¡Pedido confirmado!</h5>
      <p class="text-grey-6 q-mb-xs">Tu número de pedido es:</p>
      <q-chip color="primary" text-color="white" icon="tag" class="text-h6 q-mb-lg">
        {{ numeroPedido }}
      </q-chip>
      <p class="text-grey-6 q-mb-lg">
        Recibirás una confirmación en <strong>{{ form.email }}</strong>
      </p>
      <div class="row justify-center q-gutter-sm">
        <q-btn color="primary" unelevated label="Seguir comprando" icon="storefront" to="/productos" no-caps />
        <q-btn flat color="grey-7" label="Ir al inicio" icon="home" to="/dashboard" no-caps />
      </div>
    </div>

    <!-- Formulario de checkout -->
    <div v-else>
      <!-- Encabezado -->
      <div class="row items-center q-mb-lg">
        <q-btn flat round icon="arrow_back" @click="router.back()" class="q-mr-sm" />
        <div>
          <h5 class="q-my-none text-weight-bold">Finalizar compra</h5>
          <p class="text-grey-6 q-mb-none text-caption">Paso {{ pasoActual }} de 3</p>
        </div>
      </div>

      <!-- Stepper visual -->
      <div class="row q-mb-xl q-gutter-none">
        <div
          v-for="paso in pasos"
          :key="paso.numero"
          class="col row items-center"
        >
          <div class="column items-center" style="flex: 1">
            <q-avatar
              :color="pasoActual >= paso.numero ? 'primary' : 'grey-3'"
              :text-color="pasoActual >= paso.numero ? 'white' : 'grey-5'"
              size="40px"
              class="step-avatar"
            >
              <q-icon
                :name="pasoActual > paso.numero ? 'check' : paso.icono"
                size="sm"
              />
            </q-avatar>
            <div
              class="text-caption q-mt-xs text-center"
              :class="pasoActual >= paso.numero ? 'text-primary text-weight-bold' : 'text-grey-5'"
            >
              {{ paso.titulo }}
            </div>
          </div>

          <!-- Línea conectora -->
          <div
            v-if="paso.numero < 3"
            class="step-line"
            :class="pasoActual > paso.numero ? 'step-line--active' : ''"
          />
        </div>
      </div>

      <div class="row q-col-gutter-lg">
        <!-- Formulario -->
        <div class="col-12 col-md-7">

          <!-- Paso 1: Datos personales -->
          <q-card v-if="pasoActual === 1" flat bordered>
            <q-card-section>
              <div class="text-subtitle1 text-weight-bold q-mb-md">
                <q-icon name="person" class="q-mr-xs" /> Datos personales
              </div>

              <div class="q-gutter-md">
                <q-input
                  v-model="form.nombre"
                  outlined
                  label="Nombre completo *"
                  hint="Tal como aparece en tu documento"
                  :rules="[(v) => v.trim().length >= 3 || 'Mínimo 3 caracteres']"
                >
                  <template #prepend><q-icon name="badge" /></template>
                </q-input>

                <q-input
                  v-model="form.email"
                  outlined
                  type="email"
                  label="Correo electrónico *"
                  :rules="[
                    (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Correo no válido',
                  ]"
                >
                  <template #prepend><q-icon name="email" /></template>
                </q-input>

                <q-input
                  v-model="form.telefono"
                  outlined
                  type="tel"
                  label="Teléfono / Celular *"
                  mask="### ### ####"
                  :rules="[(v) => v.replace(/\s/g, '').length >= 7 || 'Teléfono no válido']"
                >
                  <template #prepend><q-icon name="phone" /></template>
                </q-input>
              </div>
            </q-card-section>
          </q-card>

          <!-- Paso 2: Envío -->
          <q-card v-if="pasoActual === 2" flat bordered>
            <q-card-section>
              <div class="text-subtitle1 text-weight-bold q-mb-md">
                <q-icon name="local_shipping" class="q-mr-xs" /> Dirección de envío
              </div>

              <div class="q-gutter-md">
                <q-input
                  v-model="form.direccion"
                  outlined
                  label="Dirección *"
                  hint="Calle, número, apartamento, barrio"
                  :rules="[(v) => v.trim().length >= 5 || 'Dirección requerida']"
                >
                  <template #prepend><q-icon name="home" /></template>
                </q-input>

                <div class="row q-col-gutter-sm">
                  <div class="col-8">
                    <q-input
                      v-model="form.ciudad"
                      outlined
                      label="Ciudad *"
                      :rules="[(v) => v.trim().length >= 2 || 'Ciudad requerida']"
                    >
                      <template #prepend><q-icon name="location_city" /></template>
                    </q-input>
                  </div>
                  <div class="col-4">
                    <q-input
                      v-model="form.codigoPostal"
                      outlined
                      label="Código postal *"
                      mask="######"
                      :rules="[(v) => v.length >= 4 || 'Inválido']"
                    >
                    </q-input>
                  </div>
                </div>

                <!-- Tipo de envío -->
                <div>
                  <div class="text-caption text-grey-6 q-mb-sm">Tipo de envío</div>
                  <div class="row q-gutter-sm">
                    <q-card flat bordered class="col envio-opcion envio-opcion--activa">
                      <q-card-section class="q-pa-sm">
                        <div class="row items-center">
                          <q-icon name="local_shipping" color="primary" class="q-mr-sm" />
                          <div>
                            <div class="text-caption text-weight-bold">Estándar 3-5 días</div>
                            <div class="text-caption text-positive">
                              {{ subtotal >= ENVIO_GRATIS_DESDE ? 'Gratis' : '$15.000' }}
                            </div>
                          </div>
                        </div>
                      </q-card-section>
                    </q-card>
                    <q-card flat bordered class="col envio-opcion">
                      <q-card-section class="q-pa-sm">
                        <div class="row items-center">
                          <q-icon name="bolt" color="warning" class="q-mr-sm" />
                          <div>
                            <div class="text-caption text-weight-bold">Express 1-2 días</div>
                            <div class="text-caption">$35.000</div>
                          </div>
                        </div>
                      </q-card-section>
                    </q-card>
                  </div>
                </div>
              </div>
            </q-card-section>
          </q-card>

          <!-- Paso 3: Pago -->
          <q-card v-if="pasoActual === 3" flat bordered>
            <q-card-section>
              <div class="text-subtitle1 text-weight-bold q-mb-md">
                <q-icon name="payment" class="q-mr-xs" /> Método de pago
              </div>

              <!-- Selector de método -->
              <q-option-group
                v-model="form.metodoPago"
                inline
                class="q-mb-md"
                :options="[
                  { label: 'Tarjeta', value: 'tarjeta' },
                  { label: 'Transferencia', value: 'transferencia' },
                  { label: 'Efectivo (contraentrega)', value: 'efectivo' },
                ]"
              />

              <!-- Tarjeta -->
              <div v-if="form.metodoPago === 'tarjeta'" class="q-gutter-md">
                <q-input
                  v-model="form.numeroTarjeta"
                  outlined
                  label="Número de tarjeta *"
                  maxlength="19"
                  @update:model-value="formatearTarjeta"
                  :rules="[(v) => (v ?? '').replace(/\s/g, '').length >= 16 || 'Número inválido']"
                >
                  <template #prepend><q-icon name="credit_card" /></template>
                </q-input>

                <div class="row q-col-gutter-sm">
                  <div class="col-6">
                    <q-input
                      v-model="form.vencimiento"
                      outlined
                      label="Vencimiento MM/AA *"
                      maxlength="5"
                      @update:model-value="formatearVencimiento"
                      :rules="[(v) => (v ?? '').length === 5 || 'Formato MM/AA']"
                    >
                      <template #prepend><q-icon name="event" /></template>
                    </q-input>
                  </div>
                  <div class="col-6">
                    <q-input
                      v-model="form.cvv"
                      outlined
                      label="CVV *"
                      type="password"
                      maxlength="4"
                      mask="####"
                      :rules="[(v) => (v ?? '').length >= 3 || 'CVV inválido']"
                    >
                      <template #prepend><q-icon name="lock" /></template>
                    </q-input>
                  </div>
                </div>
              </div>

              <!-- Transferencia -->
              <q-banner v-if="form.metodoPago === 'transferencia'" rounded class="bg-blue-1 text-blue-9">
                <template #avatar><q-icon name="account_balance" color="blue" /></template>
                Te enviaremos los datos bancarios al correo ingresado para completar la transferencia.
              </q-banner>

              <!-- Efectivo -->
              <q-banner v-if="form.metodoPago === 'efectivo'" rounded class="bg-green-1 text-green-9">
                <template #avatar><q-icon name="payments" color="green" /></template>
                Pagas directamente al mensajero al recibir tu pedido. Asegúrate de tener el monto exacto.
              </q-banner>

              <!-- Términos y condiciones -->
              <div class="q-mt-lg">
                <q-checkbox v-model="aceptaTerminos" color="primary">
                  <span class="text-caption">
                    Acepto los
                    <a href="#" class="text-primary">términos y condiciones</a>
                    y la
                    <a href="#" class="text-primary">política de privacidad</a>
                  </span>
                </q-checkbox>
              </div>
            </q-card-section>
          </q-card>

          <!-- Navegación entre pasos -->
          <div class="row justify-between q-mt-md">
            <q-btn
              v-if="pasoActual > 1"
              flat
              color="grey-7"
              icon="arrow_back"
              label="Anterior"
              no-caps
              @click="pasoAnterior"
            />
            <q-space />

            <q-btn
              v-if="pasoActual < 3"
              color="primary"
              unelevated
              icon-right="arrow_forward"
              label="Siguiente"
              no-caps
              :disable="
                (pasoActual === 1 && !pasoUnoValido) ||
                (pasoActual === 2 && !pasoDosValido)
              "
              @click="siguientePaso"
            />

            <q-btn
              v-if="pasoActual === 3"
              color="positive"
              unelevated
              icon="check_circle"
              label="Confirmar pedido"
              no-caps
              :disable="!pasoTresValido"
              :loading="procesando"
              @click="confirmarPedido"
            >
              <template #loading>
                <q-spinner-dots />
              </template>
            </q-btn>
          </div>
        </div>

        <!-- Resumen lateral -->
        <div class="col-12 col-md-5">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-subtitle1 text-weight-bold q-mb-md">Resumen del pedido</div>

              <q-list separator dense>
                <q-item v-for="item in carritoStore.items" :key="item.producto.id" class="q-px-none">
                  <q-item-section avatar>
                    <q-avatar rounded size="42px">
                      <img :src="item.producto.imagen" style="object-fit: cover" />
                    </q-avatar>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="text-caption text-weight-medium ellipsis">
                      {{ item.producto.nombre }}
                    </q-item-label>
                    <q-item-label caption class="text-grey-5">× {{ item.cantidad }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <span class="text-caption text-weight-bold">
                      ${{ (item.producto.precio * item.cantidad).toLocaleString('es-CO') }}
                    </span>
                  </q-item-section>
                </q-item>
              </q-list>

              <q-separator class="q-my-md" />

              <div class="q-gutter-xs">
                <div class="row justify-between text-caption">
                  <span class="text-grey-7">Subtotal</span>
                  <span>${{ subtotal.toLocaleString('es-CO') }}</span>
                </div>
                <div class="row justify-between text-caption">
                  <span class="text-grey-7">IVA (19%)</span>
                  <span>${{ iva.toLocaleString('es-CO', { maximumFractionDigits: 0 }) }}</span>
                </div>
                <div class="row justify-between text-caption">
                  <span class="text-grey-7">Envío</span>
                  <span :class="envio === 0 ? 'text-positive' : ''">
                    {{ envio === 0 ? 'Gratis' : '$' + envio.toLocaleString('es-CO') }}
                  </span>
                </div>
              </div>

              <q-separator class="q-my-md" />

              <div class="row justify-between items-center">
                <span class="text-subtitle2 text-weight-bold">Total a pagar</span>
                <span class="text-h6 text-primary text-weight-bold">
                  ${{ total.toLocaleString('es-CO', { maximumFractionDigits: 0 }) }}
                </span>
              </div>
            </q-card-section>

            <!-- Garantías -->
            <q-separator />
            <q-card-section class="q-py-sm">
              <div class="row q-gutter-sm justify-center">
                <div class="column items-center text-center" style="flex: 1">
                  <q-icon name="verified_user" color="positive" size="sm" />
                  <div class="text-caption text-grey-5" style="font-size: 10px">Compra segura</div>
                </div>
                <div class="column items-center text-center" style="flex: 1">
                  <q-icon name="replay" color="primary" size="sm" />
                  <div class="text-caption text-grey-5" style="font-size: 10px">30 días devol.</div>
                </div>
                <div class="column items-center text-center" style="flex: 1">
                  <q-icon name="support_agent" color="warning" size="sm" />
                  <div class="text-caption text-grey-5" style="font-size: 10px">Soporte 24/7</div>
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<style scoped>
.step-avatar {
  transition: all 0.3s ease;
}

.step-line {
  flex: 1;
  height: 2px;
  background: #e0e0e0;
  margin: 0 8px;
  margin-bottom: 20px;
  transition: background 0.3s ease;
}

.step-line--active {
  background: var(--q-primary);
}

.envio-opcion {
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.2s;
}

.envio-opcion--activa {
  border-color: var(--q-primary) !important;
  background: rgba(25, 118, 210, 0.04);
}

.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>