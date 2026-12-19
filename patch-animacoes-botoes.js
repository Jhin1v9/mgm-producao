
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Producao.vue';
let s = fs.readFileSync(file, 'utf8');

// Adicionar classes de animação aos botões
const oldBtnBoa = `<button @click="registrar('boa')" class="btn-boa" :disabled="emIntervalo">`;
const newBtnBoa = `<button @click="registrar('boa')" class="btn-boa btn-interactive hover-3d" :disabled="emIntervalo">`;

if(s.includes(oldBtnBoa)){
  s = s.replace(oldBtnBoa, newBtnBoa);
  console.log('PATCH 1 OK: btn-boa');
}

const oldBtnDefeito = `<button @click="registrar('defeito')" class="btn-defeito" :disabled="emIntervalo">`;
const newBtnDefeito = `<button @click="registrar('defeito')" class="btn-defeito btn-interactive hover-3d" :disabled="emIntervalo">`;

if(s.includes(oldBtnDefeito)){
  s = s.replace(oldBtnDefeito, newBtnDefeito);
  console.log('PATCH 2 OK: btn-defeito');
}

const oldBtnRetrabalho = `<button @click="registrar('retrabalho')" class="btn-retrabalho" :disabled="emIntervalo">`;
const newBtnRetrabalho = `<button @click="registrar('retrabalho')" class="btn-retrabalho btn-interactive hover-3d" :disabled="emIntervalo">`;

if(s.includes(oldBtnRetrabalho)){
  s = s.replace(oldBtnRetrabalho, newBtnRetrabalho);
  console.log('PATCH 3 OK: btn-retrabalho');
}

const oldBtnParada = `<button @click="registrar('parada')" class="btn-parada" :disabled="emIntervalo">`;
const newBtnParada = `<button @click="registrar('parada')" class="btn-parada btn-interactive hover-3d" :disabled="emIntervalo">`;

if(s.includes(oldBtnParada)){
  s = s.replace(oldBtnParada, newBtnParada);
  console.log('PATCH 4 OK: btn-parada');
}

const oldBtnIntervalo = `<button @click="toggleIntervalo" class="btn-intervalo" :class="{ ativo: emIntervalo }">`;
const newBtnIntervalo = `<button @click="toggleIntervalo" class="btn-intervalo btn-interactive" :class="{ ativo: emIntervalo }">`;

if(s.includes(oldBtnIntervalo)){
  s = s.replace(oldBtnIntervalo, newBtnIntervalo);
  console.log('PATCH 5 OK: btn-intervalo');
}

// Adicionar animação count-pop ao contador
const oldContador = `<span class="contador-numero">{{ contadores.boa }}</span>`;
const newContador = `<span class="contador-numero" :class="{ 'count-pop': animarContador }">{{ contadores.boa }}</span>`;

if(s.includes(oldContador)){
  s = s.replace(oldContador, newContador);
  console.log('PATCH 6 OK: contador animado');
}

// Adicionar estado de animação do contador
const oldState = `const contadores = ref({
  boa: 0,
  defeito: 0,
  retrabalho: 0,
  parada: 0
})`;

const newState = `const contadores = ref({
  boa: 0,
  defeito: 0,
  retrabalho: 0,
  parada: 0
})
const animarContador = ref(false)`;

if(s.includes(oldState)){
  s = s.replace(oldState, newState);
  console.log('PATCH 7 OK: estado animarContador');
}

// Atualizar função registrar pra animar contador
const oldRegistrar = `const confirmarRegistroDireto = (tipo) => {
  contadores.value[tipo]++
  if (tipo === 'boa') {
    producaoHoje.value++
  }
  mostrarToast('+1 ' + tipo.toUpperCase())

  // Vibração
  if (navigator.vibrate) navigator.vibrate(50)
}`;

const newRegistrar = `const confirmarRegistroDireto = (tipo) => {
  contadores.value[tipo]++
  if (tipo === 'boa') {
    producaoHoje.value++
    // Animar contador
    animarContador.value = true
    setTimeout(() => animarContador.value = false, 300)
  }
  mostrarToast('+1 ' + tipo.toUpperCase())

  // Vibração
  if (navigator.vibrate) navigator.vibrate(50)
}`;

if(s.includes(oldRegistrar)){
  s = s.replace(oldRegistrar, newRegistrar);
  console.log('PATCH 8 OK: registrar com animação');
}

fs.writeFileSync(file, s);
console.log('PATCH ANIMAÇÕES BOTÕES COMPLETO!');
