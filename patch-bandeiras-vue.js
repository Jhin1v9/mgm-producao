
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let s = fs.readFileSync(file, 'utf8');

// Substituir o seletor de idiomas por versão com SVGs
const oldSelector = `      <!-- Seletor de idiomas -->
      <div class="lang-selector">
        <button 
          v-for="lang in ['pt', 'es', 'ca']" 
          :key="lang"
          @click="setLang(lang)"
          :class="{ active: currentLang === lang }"
          class="lang-btn"
        >
          {{ lang.toUpperCase() }}
        </button>
      </div>`;

const newSelector = `      <!-- Seletor de idiomas com bandeiras -->
      <div class="lang-selector">
        <button 
          @click="setLang('pt')"
          :class="{ active: currentLang === 'pt' }"
          class="lang-btn"
          title="Português"
        >
          <svg width="28" height="20" viewBox="0 0 28 20">
            <rect width="28" height="20" fill="#009C3B"/>
            <polygon points="14,4 24,10 14,16 4,10" fill="#FFDF00"/>
            <circle cx="14" cy="10" r="4" fill="#002776"/>
          </svg>
        </button>
        <button 
          @click="setLang('es')"
          :class="{ active: currentLang === 'es' }"
          class="lang-btn"
          title="Español"
        >
          <svg width="28" height="20" viewBox="0 0 28 20">
            <rect width="28" height="20" fill="#AA151B"/>
            <rect y="5" width="28" height="10" fill="#F1BF00"/>
          </svg>
        </button>
        <button 
          @click="setLang('ca')"
          :class="{ active: currentLang === 'ca' }"
          class="lang-btn"
          title="Català"
        >
          <svg width="28" height="20" viewBox="0 0 810 540" preserveAspectRatio="xMidYMid meet">
            <rect width="810" height="540" fill="#FCDD09"/>
            <rect y="0" width="810" height="60" fill="#DA121A"/>
            <rect y="120" width="810" height="60" fill="#DA121A"/>
            <rect y="240" width="810" height="60" fill="#DA121A"/>
            <rect y="360" width="810" height="60" fill="#DA121A"/>
            <rect y="480" width="810" height="60" fill="#DA121A"/>
          </svg>
        </button>
      </div>`;

if(s.includes(oldSelector)){
  s = s.replace(oldSelector, newSelector);
  console.log('PATCH 1 OK: bandeiras SVG adicionadas');
} else {
  console.log('PATCH 1: seletor não encontrado');
}

// Atualizar estilos dos botões
const oldStyle = `.lang-btn {
  padding: 8px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-size: 12px;
  font-weight: bold;
}`;

const newStyle = `.lang-btn {
  padding: 6px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lang-btn svg {
  display: block;
  border-radius: 2px;
}`;

if(s.includes(oldStyle)){
  s = s.replace(oldStyle, newStyle);
  console.log('PATCH 2 OK: estilos atualizados');
}

fs.writeFileSync(file, s);
console.log('PATCH BANDEIRAS VUE COMPLETO!');
