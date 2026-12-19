const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. SUBSTITUIR TELA DE PRIMEIRO ACESSO POR WIZARD
// ==========================================

const inicioWizard = s.indexOf('<!-- ESCOLHER MATRÍCULA (PRIMEIRO ACESSO) -->');
const fimWizard = s.indexOf('<!-- ADMIN -->');

if(inicioWizard !== -1 && fimWizard !== -1){
  const novoWizard = `<!-- WIZARD DE REGISTRO (PRIMEIRO ACESSO) -->
<div class="view" id="v-escolhermatricula">
  <div class="topbar">
    <button class="btn-mini" onclick="show('v-login')"><span class="ic" data-ic="back"></span>Voltar</button>
    <h1>Criar conta</h1>
  </div>

  <div style="display:flex;gap:8px;margin-bottom:16px;">
    <div id="step1" style="flex:1;height:4px;background:var(--orange);border-radius:2px;"></div>
    <div id="step2" style="flex:1;height:4px;background:#e5e7eb;border-radius:2px;"></div>
    <div id="step3" style="flex:1;height:4px;background:#e5e7eb;border-radius:2px;"></div>
  </div>

  <div id="wizardStep1">
    <div class="sub" style="text-align:center;margin-bottom:16px;">Passo 1 de 3 — Sua foto de perfil</div>
    <div style="text-align:center;margin-bottom:16px;">
      <div style="width:120px;height:120px;border-radius:50%;background:#e5e7eb;margin:0 auto;display:flex;align-items:center;justify-content:center;overflow:hidden;border:3px solid var(--border);" id="fotoPreviewContainer">
        <span style="font-size:40px;color:#9ca3af;">📷</span>
      </div>
      <img id="fotoPreview" style="display:none;width:120px;height:120px;border-radius:50%;object-fit:cover;margin:0 auto;border:3px solid var(--orange);">
    </div>
    <label style="text-align:center;">FOTO DE PERFIL * (obrigatória)</label>
    <input id="emFoto" type="file" accept="image/*" capture="user" style="display:none;">
    <button class="btn-big btn-gray" onclick="document.getElementById('emFoto').click()">
      📷 TIRAR FOTO / ESCOLHER
    </button>
    <button class="btn-big btn-orange" style="margin-top:12px;" onclick="wizardNext(2)" id="btnStep1" disabled>
      PRÓXIMO →
    </button>
  </div>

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
        ✓ SOLICITAR APROVAÇÃO
      </button>
    </div>
    <div class="sub" style="margin-top:8px;text-align:center;">
      Seu cadastro será enviado para o administrador aprovar.
    </div>
  </div>
</div>

`;

  s = s.slice(0, inicioWizard) + novoWizard + s.slice(fimWizard);
  console.log('PATCH 1 OK: wizard de registro');
} else {
  console.log('PATCH 1: wizard não encontrado');
}

// ==========================================
// 2. ADICIONAR FUNÇÕES DO WIZARD
// ==========================================

const bootIdx = s.indexOf('/* ================= BOOT ================= */');
if(bootIdx !== -1){
  const funcoesWizard = `/* ================= WIZARD DE REGISTRO ================= */
let wizardFoto=null;

function wizardNext(step){
  if(step===2 && !wizardFoto){
    toast('Tire uma foto de perfil primeiro');
    return;
  }

  if(step===3){
    const nome=document.getElementById('emNome').value.trim();
    const matricula=document.getElementById('emMatricula').value.trim();
    if(!nome){toast('Digite seu nome');return;}
    if(!matricula||matricula.length<2){toast('Escolha uma matrícula válida (2-6 dígitos)');return;}

    document.getElementById('confirmFoto').src=wizardFoto;
    document.getElementById('confirmNome').textContent=nome;
    document.getElementById('confirmMatricula').textContent='Matrícula: '+matricula;
    document.getElementById('confirmRole').textContent=document.getElementById('emRole').value;
  }

  document.getElementById('wizardStep1').style.display='none';
  document.getElementById('wizardStep2').style.display='none';
  document.getElementById('wizardStep3').style.display='none';
  document.getElementById('wizardStep'+step).style.display='block';

  for(let i=1;i<=3;i++){
    const el=document.getElementById('step'+i);
    if(el) el.style.background = i<=step ? 'var(--orange)' : '#e5e7eb';
  }
}

// Preview da foto
setTimeout(() => {
  const fotoInput=document.getElementById('emFoto');
  if(fotoInput){
    fotoInput.addEventListener('change', (e) => {
      const file=e.target.files[0];
      if(!file)return;

      const reader=new FileReader();
      reader.onload=(ev)=>{
        const img=new Image();
        img.onload=()=>{
          const canvas=document.createElement('canvas');
          const size=200;
          canvas.width=size;
          canvas.height=size;
          const ctx=canvas.getContext('2d');

          const minDim=Math.min(img.width,img.height);
          const startX=(img.width-minDim)/2;
          const startY=(img.height-minDim)/2;
          ctx.drawImage(img,startX,startY,minDim,minDim,0,0,size,size);

          wizardFoto=canvas.toDataURL('image/jpeg',0.8);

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
}, 100);

/* ================= BOOT ================= */`;

  s = s.slice(0, bootIdx) + funcoesWizard + s.slice(bootIdx);
  console.log('PATCH 2 OK: funções do wizard');
}

// ==========================================
// 3. ATUALIZAR solicitarAprovacao() PRA INCLUIR FOTO
// ==========================================

const solicitarIdx = s.indexOf('async function solicitarAprovacao(){');
if(solicitarIdx !== -1){
  // Adicionar validação de foto no início da função
  const oldInicio = `async function solicitarAprovacao(){
  const nome=document.getElementById('emNome').value.trim();`;

  const newInicio = `async function solicitarAprovacao(){
  if(!wizardFoto){
    toast('Foto de perfil é obrigatória');
    wizardNext(1);
    return;
  }

  const nome=document.getElementById('emNome').value.trim();`;

  if(s.includes(oldInicio)){
    s = s.replace(oldInicio, newInicio);
    console.log('PATCH 3 OK: validação de foto');
  }

  // Adicionar foto no dbPut
  const oldDbPut = `await dbPut('solicitacoes',{id:uuid(),nome,role,matricula,status:'pendente',createdAt:Date.now()});`;
  const newDbPut = `await dbPut('solicitacoes',{id:uuid(),nome,role,matricula,foto:wizardFoto,status:'pendente',createdAt:Date.now()});`;

  if(s.includes(oldDbPut)){
    s = s.replace(oldDbPut, newDbPut);
    console.log('PATCH 3b OK: foto na solicitação');
  }
}

// ==========================================
// 4. ATUALIZAR aprovarSolicitacao() PRA INCLUIR FOTO
// ==========================================

const oldAprovar = `await dbPut('usuarios',{id:uuid(),nome:sol.nome,role:sol.role,matricula:sol.matricula,ativo:true,createdAt:Date.now()});`;
const newAprovar = `await dbPut('usuarios',{id:uuid(),nome:sol.nome,role:sol.role,matricula:sol.matricula,foto:sol.foto||null,ativo:true,createdAt:Date.now()});`;

if(s.includes(oldAprovar)){
  s = s.replace(oldAprovar, newAprovar);
  console.log('PATCH 4 OK: foto no aprovar');
}

fs.writeFileSync(file, s);
console.log('PATCH WIZARD COMPLETO!');
