<template>
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path v-for="(d, index) in paths[name]" :key="index" :d="d" />
  </svg>
</template>

<script setup lang="ts">
defineProps<{ name: keyof typeof paths }>();

const save = 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8';
// Feather-style outline icons.
const paths = {
  new: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6M12 12v6M9 15h6'],
  open: ['M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z'],
  save: [save],
  saveAs: ['M17 11V8l-5-5H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6M7 3v5h8M7 21v-6h4', 'M18 14v8M14 18h8'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5M12 15V3'],
  pdf: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6M8 13h8M8 17h8'],
  image: ['M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z', 'M8.5 7.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z', 'M21 15l-5-5L5 21'],
  table: ['M3 3h18v18H3z', 'M3 9h18M3 15h18M9 3v18M15 3v18'],
  help: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01'],
  keyboard: ['M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M6 9h.01M10 9h.01M14 9h.01M18 9h.01M7 15h10'],
  paneLeft: ['M3 3h18v18H3z', 'M9 3v18'],
  paneRight: ['M3 3h18v18H3z', 'M15 3v18'],
  close: ['M18 6L6 18M6 6l12 12'],
};
</script>

<style scoped>
.icon { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; vertical-align: middle; }
</style>
