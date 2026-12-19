
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. ATUALIZAR TELA DE PRIMEIRO ACESSO (WIZARD)
// ==========================================

const oldTelaPrimeiroAcesso = `<!-- ESCOLHER MATRÍCULA (PRIMEIRO ACESSO) -->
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
    <input id="emMatricula" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="Ex: 2838" style="font-size:28px;text-align:center;letter-spacing:6px;">
    <div class="sub" style="margin-top:4px;">Escolha um número de 1 a 6 dígitos que você memorize fácil</div>
    <label>FUNÇÃO *</label>
    <select id="emRole">
      <option value="operario">Operário</option>
      <option value="supervisor">Supervisor</option>
    </select>
  </div>
  <button class="btn-big btn-orange" onclick="solicitarAprovacao()">
    <span class="ic" data-ic="send"></span>SOLICITAR APROVAÇÃO
  </button>
  <div class="sub" style="margin-top:8px;text-align:center;">
    Seu cadastro será enviado para o administrador aprovar.
  </div>
</div>`;

const newTelaPrimeiroAcesso = `<!-- WIZARD DE REGISTRO (PRIMEIRO ACESSO) -->
<div class="view" id="v-escolhermatricula">
  <div class="topbar">
    <button class="btn-mini" onclick="show('v-login')"><span class="ic" data-ic="back"></span>Voltar</button>
    <h1>Criar conta</h1>
  </div>

  <!-- Step indicator -->
  <div style="display:flex;gap:8px;margin-bottom:16px;">
    <div id="step1" style="flex:1;height:4px;background:var(--orange);border-radius:2px;"></div>
    <div id="step2" style="flex:1;height:4px;background:#e5e7eb;border-radius:2px;"></div>
    <div id="step3" style="flex:1;height:4px;background:#e5e7eb;border-radius:2px;"></div>
  </div>

  <!-- STEP 1: FOTO DE PERFIL -->
  <div id="wizardStep1">
    <div class="sub" style="text-align:center;margin-bottom:16px;">Passo 1 de 3 — Sua foto de perfil</div>
    <div style="text-align:center;margin-bottom:16px;">
      <div style="width:120px;height:120px;border-radius:50%;background:#e5e7eb;margin:0 auto;display:flex;align-items:center;justify-content:center;overflow:hidden;border:3px solid var(--border);" id="fotoPreviewContainer">
        <span class="ic" data-ic="camera" data-s="40" style="color:#9ca3af;"></span>
      </div>
      <img id="fotoPreview" style="display:none;width:120px;height:120px;border-radius:50%;object-fit:cover;margin:0 auto;border:3px solid var(--orange);">
    </div>
    <label style="text-align:center;">FOTO DE PERFIL * (obrigatória)</label>
    <input id="emFoto" type="file" accept="image/*" capture="user" style="display:none;">
    <button class="btn-big btn-gray" onclick="document.getElementById('emFoto').click()">
      <span class="ic" data-ic="camera"></span>TIRAR FOTO / ESCOLHER
    </button>
    <button class="btn-big btn-orange" style="margin-top:12px;" onclick="wizardNext(2)" id="btnStep1" disabled>
      PRÓXIMO <span class="ic" data-ic="back" style="transform:rotate(180deg);"></span>
    </button>
  </div>

  <!-- STEP 2: DADOS PESSOAIS -->
  <div id="wizardStep2" style="display:none;">
    <div class="sub" style="text-align:center;margin-bottom:16px;">Passo 2 de 3 — Seus dados</div>
    <div class="card">
      <label>NOME COMPLETO *</label>
      <input id="emNome" placeholder="Ex: Abner Gabriel Ribeiro Mendes" autocomplete="off">
      <label>ESCOLHA SUA MATRÍCULA *</label>
      <input id="emMatricula" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="Ex: 2838" style="font-size:28px;text-align:center;letter-spacing:6px;">
      <div class="sub" style="margin-top:4px;">Número de 2 a 6 dígitos</div>
      <label>FUNÇÃO *</label>
      <select id="emRole">
        <option value="operario">Operário</option>
        <option value="supervisor">Supervisor</option>
      </select>
    </div>
    <div style="display:flex;gap:10px;">
      <button class="btn-big btn-gray" style="flex:1;" onclick="wizardNext(1)">VOLTAR</button>
      <button class="btn-big btn-orange" style="flex:2;" onclick="wizardNext(3)">PRÓXIMO</button>
    </div>
  </div>

  <!-- STEP 3: CONFIRMAÇÃO -->
  <div id="wizardStep3" style="display:none;">
    <div class="sub" style="text-align:center;margin-bottom:16px;">Passo 3 de 3 — Confirmar</div>
    <div class="card" style="text-align:center;">
      <img id="confirmFoto" style="width:80px;height:80px;border-radius:50%;object-fit:cover;margin:0 auto 12px;border:3px solid var(--orange);">
      <div style="font-weight:bold;font-size:18px;" id="confirmNome">—</div>
      <div class="sub" id="confirmMatricula">—</div>
      <div class="sub" id="confirmRole">—</div>
    </div>
    <div style="display:flex;gap:10px;">
      <button class="btn-big btn-gray" style="flex:1;" onclick="wizardNext(2)">VOLTAR</button>
      <button class="btn-big btn-green" style="flex:2;" onclick="solicitarAprovacao()">
        <span class="ic" data-ic="send"></span>SOLICITAR APROVAÇÃO
      </button>
    </div>
    <div class="sub" style="margin-top:8px;text-align:center;">
      Seu cadastro será enviado para o administrador aprovar.
    </div>
  </div>
</div>`;

if(s.includes(oldTelaPrimeiroAcesso)){
  s = s.replace(oldTelaPrimeiroAcesso, newTelaPrimeiroAcesso);
  console.log('PATCH 1 OK: wizard de registro com foto');
} else {
  console.log('PATCH 1: tela primeiro acesso não encontrada');
}

// ==========================================
// 2. FUNÇÕES DO WIZARD
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `/* ================= WIZARD DE REGISTRO ================= */
let wizardFoto=null;

function wizardNext(step){
  // Validar step 1 (foto obrigatória)
  if(step===2 && !wizardFoto){
    toast('Tire uma foto de perfil primeiro');
    return;
  }

  // Validar step 2 (nome e matrícula)
  if(step===3){
    const nome=document.getElementById('emNome').value.trim();
    const matricula=document.getElementById('emMatricula').value.trim();
    if(!nome){toast('Digite seu nome');return;}
    if(!matricula||matricula.length<2){toast('Escolha uma matrícula válida (2-6 dígitos)');return;}

    // Preencher confirmação
    document.getElementById('confirmFoto').src=wizardFoto;
    document.getElementById('confirmNome').textContent=nome;
    document.getElementById('confirmMatricula').textContent='Matrícula: '+matricula;
    document.getElementById('confirmRole').textContent=document.getElementById('emRole').value;
  }

  // Esconder todos os steps
  document.getElementById('wizardStep1').style.display='none';
  document.getElementById('wizardStep2').style.display='none';
  document.getElementById('wizardStep3').style.display='none';

  // Mostrar step atual
  document.getElementById('wizardStep'+step).style.display='block';

  // Atualizar indicador
  for(let i=1;i<=3;i++){
    const el=document.getElementById('step'+i);
    if(el) el.style.background = i<=step ? 'var(--orange)' : '#e5e7eb';
  }
}

// Preview da foto
document.addEventListener('DOMContentLoaded', () => {
  const fotoInput=document.getElementById('emFoto');
  if(fotoInput){
    fotoInput.addEventListener('change', async (e) => {
      const file=e.target.files[0];
      if(!file)return;

      // Comprimir foto
      const reader=new FileReader();
      reader.onload=(ev)=>{
        const img=new Image();
        img.onload=()=>{
          const canvas=document.createElement('canvas');
          const size=200; // 200x200 pra foto de perfil
          canvas.width=size;
          canvas.height=size;
          const ctx=canvas.getContext('2d');

          // Crop central quadrado
          const minDim=Math.min(img.width,img.height);
          const startX=(img.width-minDim)/2;
          const startY=(img.height-minDim)/2;
          ctx.drawImage(img,startX,startY,minDim,minDim,0,0,size,size);

          wizardFoto=canvas.toDataURL('image/jpeg',0.8);

          // Mostrar preview
          const preview=document.getElementById('fotoPreview');
          preview.src=wizardFoto;
          preview.style.display='block';
          document.getElementById('fotoPreviewContainer').style.display='none';
          document.getElementById('btnStep1').disabled=false;

          toast('Foto carregada!');
        };
        img.src=ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }
});

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 2 OK: funções do wizard');
} else {
  console.log('PATCH 2: boot não encontrado');
}

// ==========================================
// 3. ATUALIZAR solicitarAprovacao() PRA INCLUIR FOTO
// ==========================================

const oldSolicitar = `async function solicitarAprovacao(){
  const nome=document.getElementById('emNome').value.trim();
  let matricula=document.getElementById('emMatricula').value.trim();
  const role=document.getElementById('emRole').value;`;

const newSolicitar = `async function solicitarAprovacao(){
  const nome=document.getElementById('emNome').value.trim();
  let matricula=document.getElementById('emMatricula').value.trim();
  const role=document.getElementById('emRole').value;
  const foto=wizardFoto; // Foto do wizard

  if(!foto){
    toast('Foto de perfil é obrigatória');
    wizardNext(1);
    return;
  }`;

if(s.includes(oldSolicitar)){
  s = s.replace(oldSolicitar, newSolicitar);
  console.log('PATCH 3 OK: validar foto no solicitar');
}

// Incluir foto na solicitação
const oldDbPutSolicitacao = `  await dbPut('solicitacoes',{id:uuid(),nome,role,matricula,status:'pendente',createdAt:Date.now()});`;

const newDbPutSolicitacao = `  await dbPut('solicitacoes',{id:uuid(),nome,role,matricula,foto,status:'pendente',createdAt:Date.now()});`;

if(s.includes(oldDbPutSolicitacao)){
  s = s.replace(oldDbPutSolicitacao, newDbPutSolicitacao);
  console.log('PATCH 3b OK: foto na solicitação');
}

// ==========================================
// 4. ATUALIZAR aprovarSolicitacao() PRA INCLUIR FOTO
// ==========================================

const oldAprovar = `  // Criar usuário ativo
  await dbPut('usuarios',{id:uuid(),nome:sol.nome,role:sol.role,matricula:sol.matricula,ativo:true,createdAt:Date.now()});`;

const newAprovar = `  // Criar usuário ativo com foto
  await dbPut('usuarios',{id:uuid(),nome:sol.nome,role:sol.role,matricula:sol.matricula,foto:sol.foto||null,ativo:true,createdAt:Date.now()});`;

if(s.includes(oldAprovar)){
  s = s.replace(oldAprovar, newAprovar);
  console.log('PATCH 4 OK: foto no aprovar');
}

// ==========================================
// 5. MOSTRAR FOTO NA LISTA DE USUÁRIOS
// ==========================================

const oldUserCard = `'<div class="login-user" style="position:relative;" onclick="loginComMatricula(\'${u.matricula}\')">' + '\n' +
'      <div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>' + '\n' +
'      <div class="login-info">' + '\n' +
'        <div class="login-name">${u.nome}</div>' + '\n' +
'        <div class="login-role">${u.role} · Matrícula: ${u.matricula}</div>' + '\n' +
'      </div>' + '\n' +
'      <button onclick="event.stopPropagation();esquecerUsuario(\'${u.id}\')" style="position:absolute;top:8px;right:8px;background:#fee2e2;border:none;color:#dc2626;width:28px;height:28px;border-radius:50%;font-weight:bold;cursor:pointer;font-size:14px;line-height:1;">×</button>' + '\n' +
'      <span class="ic" data-ic="back" data-s="18" style="transform:rotate(180deg);margin-right:24px;"></span>' + '\n' +
'    </div>'`;

const newUserCard = `'<div class="login-user" style="position:relative;" onclick="loginComMatricula(\'${u.matricula}\')">' + '\n' +
'      ' + (u.foto ? '<img src="'+u.foto+'" style="width:44px;height:44px;border-radius:50%;object-fit:cover;flex:0 0 auto;">' : '<div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>') + '\n' +
'      <div class="login-info">' + '\n' +
'        <div class="login-name">${u.nome}</div>' + '\n' +
'        <div class="login-role">${u.role} · Matrícula: ${u.matricula}</div>' + '\n' +
'      </div>' + '\n' +
'      <button onclick="event.stopPropagation();esquecerUsuario(\'${u.id}\')" style="position:absolute;top:8px;right:8px;background:#fee2e2;border:none;color:#dc2626;width:28px;height:28px;border-radius:50%;font-weight:bold;cursor:pointer;font-size:14px;line-height:1;">×</button>' + '\n' +
'      <span class="ic" data-ic="back" data-s="18" style="transform:rotate(180deg);margin-right:24px;"></span>' + '\n' +
'    </div>'`;

if(s.includes(oldUserCard)){
  s = s.replace(oldUserCard, newUserCard);
  console.log('PATCH 5 OK: foto na lista de usuários');
}

// ==========================================
// 6. MOSTRAR FOTO NO CARD DO PARCEIRO
// ==========================================

const oldCardParceiro = `      <div>
        <div style="font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;">Parceiro de turno</div>
        <div style="font-weight:bold;font-size:16px;" id="parceiroNome">—</div>
        <div class="sub" id="parceiroInfo" style="margin:2px 0 0;">—</div>
      </div>`;

const newCardParceiro = `      <div style="display:flex;align-items:center;gap:10px;">
        <img id="parceiroFoto" style="width:44px;height:44px;border-radius:50%;object-fit:cover;display:none;">
        <div>
          <div style="font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;">Parceiro de turno</div>
          <div style="font-weight:bold;font-size:16px;" id="parceiroNome">—</div>
          <div class="sub" id="parceiroInfo" style="margin:2px 0 0;">—</div>
        </div>
      </div>`;

if(s.includes(oldCardParceiro)){
  s = s.replace(oldCardParceiro, newCardParceiro);
  console.log('PATCH 6 OK: foto no card do parceiro');
}

// Atualizar atualizarInfoParceiro pra mostrar foto
const oldAtualizarParceiro = `    document.getElementById('parceiroNome').textContent=p.nome;
    document.getElementById('parceiroInfo').textContent=p.role+' · Matrícula: '+p.matricula;`;

const newAtualizarParceiro = `    document.getElementById('parceiroNome').textContent=p.nome;
    document.getElementById('parceiroInfo').textContent=p.role+' · Matrícula: '+p.matricula;
    const fotoEl=document.getElementById('parceiroFoto');
    if(p.foto){
      fotoEl.src=p.foto;
      fotoEl.style.display='block';
    } else {
      fotoEl.style.display='none';
    }`;

if(s.includes(oldAtualizarParceiro)){
  s = s.replace(oldAtualizarParceiro, newAtualizarParceiro);
  console.log('PATCH 6b OK: foto do parceiro');
}

fs.writeFileSync(file, s);
console.log('PATCH FOTO PERFIL COMPLETO!');
