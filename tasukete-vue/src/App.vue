<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup>
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

body {
  font-family: Arial, Helvetica, sans-serif;
  background: #f5f6f8;
  color: #1c2330;
  min-height: 100vh;
  user-select: none;
  touch-action: pan-y;
  overflow-x: hidden;
  -webkit-text-size-adjust: 100%;
  -webkit-overflow-scrolling: touch;
}

button {
  font-family: inherit;
  border: none;
  cursor: pointer;
  font-weight: bold;
}

input, select {
  font-family: inherit;
}
</style>
