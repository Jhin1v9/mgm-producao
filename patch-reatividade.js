
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// Trocar ref por reactive para equipe (arrays com reactive são mais confiáveis)
const oldEquipe = `const equipe = ref([])`;
const newEquipe = `const equipe = reactive([])`;

if (s.includes(oldEquipe)) {
  s = s.replace(oldEquipe, newEquipe);
  console.log('PATCH 1 OK: equipe reactive');
}

// Garantir import de reactive
if (s.includes("import { ref, computed, onMounted } from 'vue'") && !s.includes('reactive')) {
  s = s.replace("import { ref, computed, onMounted } from 'vue'", "import { ref, reactive, computed, onMounted } from 'vue'");
  console.log('PATCH 2 OK: import reactive');
}

// No onMounted, usar push em vez de atribuição direta
const oldPopulate = `    equipe.value = usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    }))
    console.log('[WS] equipe.value populado:', equipe.value.length)`;

const newPopulate = `    equipe.length = 0
    equipe.push(...usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    })))
    console.log('[WS] equipe populado:', equipe.length)`;

if (s.includes(oldPopulate)) {
  s = s.replace(oldPopulate, newPopulate);
  console.log('PATCH 3 OK: populate com push');
}

// No catch, também limpar com length
const oldCatch = `    equipe.value = []`;
const newCatch = `    equipe.length = 0`;

if (s.includes(oldCatch)) {
  s = s.replace(oldCatch, newCatch);
  console.log('PATCH 4 OK: catch com length');
}

fs.writeFileSync(f, s);
console.log('PATCHES REATIVIDADE OK');
