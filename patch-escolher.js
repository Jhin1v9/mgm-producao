
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. TELA DE LOGIN: adicionar botão "Sou novo aqui"
// ==========================================

const oldLoginScreen2 = `<div class="sub" style="margin-top:16px">Quem está produzindo hoje?</div>
  <div id="userList"></div>
  <div class="card" style="margin-top:14px;">
    <label>OU digite sua matrícula:</label>
    <input id="matriculaInput" type="number" placeholder="Ex: 2838" style="font-size:24px;text-align:center;letter-spacing:4px;" onkeydown="if(event.key==='Enter')document.getElementById('btnLoginMatricula').click()">
    <button id="btnLoginMatricula" class="btn-big btn-green" onclick="loginPelaMatriculaInput()">
      <span class="ic" data-ic="check"></span>ENTRAR
    </button>
  </div>
  <button class="btn-big btn-orange" style="margin-top:10px" onclick="show('v-novousuario')">
    <span class="ic" data-ic="plus"></span>Novo usuário (Admin)
  </button>`;

const newLoginScreen2 = `<div class="sub" style="margin-top:16px">Quem está produzindo hoje?</div>
  <div id="userList"></div>
  <div class="card" style="margin-top:14px;">
    <label>OU digite sua matrícula:</label>
    <input id="matriculaInput" type="number" placeholder="Ex: 2838" style="font-size:24px;text-align:center;letter-spacing:4px;" onkeydown="if(event.key==='Enter')document.getElementById('btnLoginMatricula').click()">
    <button id="btnLoginMatricula" class="btn-big btn-green" onclick="loginPelaMatriculaInput()">
      <span class="ic" data-ic="check"></span>ENTRAR
    </button>
  </div>
  <button class="btn-big btn-gray" style="margin-top:10px" onclick="show('v-escolhermatricula')">
    <span class="ic" data-ic="user"></span>Primeiro acesso? Escolha sua matrícula
  </button>
  <button class="btn-big btn-orange" style="margin-top:10px" onclick="show('v-novousuario')">
    <span class="ic" data-ic="plus"></span>Novo usuário (Admin)
  </button>`;

if(s.includes(oldLoginScreen2)){
  s = s.replace(oldLoginScreen2, newLoginScreen2);
  console.log('PATCH 1 OK: botão primeiro acesso');
} else {
  console.log('PATCH 1: tela login não encontrada');
}

// ==========================================
// 2. NOVA TELA: ESCOLHER MATRÍCULA
// ==========================================

// Adicionar a nova view antes do fechamento do body
const oldViewsEnd = `<!-- ADMIN -->
<div class="view" id="v-admin">`;

const newViewsEnd = `<!-- ESCOLHER MATRÍCULA (PRIMEIRO ACESSO) -->
<div class="view" id="v-escolhermatricula">
  <div class="topbar">
    <button class="btn-mini" onclick="show('v-login')"><span class="ic" data-ic="back"></span>Voltar</button>
    <h1>Primeiro acesso</h1>
  </div>
  <div class="sub">Escolha seu número de matrícula. Este número será seu login único.</div>
  <div class="card">
    <label>NOME COMPLETO *</label>
    <input id="emNome" placeholder="Ex: Abner Gabriel Ribeiro Mendes" autocomplete="off">
    <label>ESCOLHA SUA MATRÍCULA *</label>
    <input id="emMatricula" type="number" maxlength="6" placeholder="Ex: 2838" style="font-size:28px;text-align:center;letter-spacing:6px;">
    <div class="sub" style="margin-top:4px;">Escolha um número de 1 a 6 dígitos que você memorize fácil</div>
    <label>FUNÇÃO *</label>
    <select id="emRole">
      <option value="operario">Operário</option>
      <option value="supervisor">Supervisor</option>
    </select>
  </div>
  <button class="btn-big btn-green" onclick="criarUsuarioComMatriculaEscolhida()">
    <span class="ic" data-ic="check"></span>CONFIRMAR MINHA MATRÍCULA
  </button>
</div>

<!-- ADMIN -->
<div class="view" id="v-admin">`;

if(s.includes(oldViewsEnd)){
  s = s.replace(oldViewsEnd, newViewsEnd);
  console.log('PATCH 2 OK: tela escolher matrícula');
} else {
  console.log('PATCH 2: views não encontradas');
}

// ==========================================
// 3. FUNÇÃO: CRIAR USUÁRIO COM MATRÍCULA ESCOLHIDA
// ==========================================

const oldBoot2 = `/* ================= BOOT ================= */`;

const newBoot2 = `async function criarUsuarioComMatriculaEscolhida(){
  const nome=document.getElementById('emNome').value.trim();
  const matricula=document.getElementById('emMatricula').value.trim();
  const role=document.getElementById('emRole').value;

  if(!nome){toast('Nome obrigatório');return}
  if(!matricula||matricula.length<1){toast('Escolha sua matrícula');return}
  if(matricula.length>6){toast('Matrícula deve ter no máximo 6 dígitos');return}

  const usuarios=await getUsuarios();
  if(usuarios.find(u=>u.nome.toLowerCase()===nome.toLowerCase())){toast('Nome já existe');return}
  if(usuarios.find(u=>u.matricula===matricula)){toast('Matrícula já usada. Escolha outra.');return}

  await dbPut('usuarios',{id:uuid(),nome,role,matricula,ativo:true,createdAt:Date.now()});
  toast('Matrícula '+matricula+' registrada!');vib(50);

  // Logar automaticamente
  pinBuf=matricula;
  await login();
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot2)){
  s = s.replace(oldBoot2, newBoot2);
  console.log('PATCH 3 OK: função criarUsuarioComMatriculaEscolhida');
} else {
  console.log('PATCH 3: boot não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH ESCOLHER MATRÍCULA COMPLETO!');
