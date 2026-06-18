<script setup lang="ts">
import MenuNavegacion from './components/MenuNavegacion.vue'


</script>

<template>
  <!-- q-layout view configura el comportamiento de scroll de las barras -->
  <q-layout view="lHh Lpr lFf">
    <MenuNavegacion  />

    <!-- q-page-container ajusta el espacio para que el contenido no quede tapado por la barra -->
    <q-page-container>
      <RouterView />
    </q-page-container>
  </q-layout>
</template>

<style>
/* Ya puedes borrar los estilos personalizados de body de antes; Quasar inyecta los suyos */
</style>
