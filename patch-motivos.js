
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. STORE motivos_parada NO IndexedDB
// ==========================================

const oldStore = "if(!d.objectStoreNames.contains('turno_usuarios')) d.createObjectStore('turno_usuarios',{keyPath:'id'});";
const newStore = `if(!d.objectStoreNames.contains('turno_usuarios')) d.createObjectStore('turno_usuarios',{keyPath:'id'});
    if(!d.objectStoreNames.contains('motivos_parada')) d.createObjectStore('motivos_parada',{keyPath:'id'});`;

if(s.includes(oldStore) && !s.includes("createObjectStore('motivos_parada'")){
  s = s.replace(oldStore, newStore);
  console.log('PATCH 1 OK: store motivos_parada');
} else {
  console.log('PATCH 1: store já existe ou não encontrado');
}

// Incrementar versão do DB pra 6
const oldVersion = "indexedDB.open('tasukete',5)";
const newVersion = "indexedDB.open('tasukete',6)";
if(s.includes(oldVersion)){
  s = s.replace(oldVersion, newVersion);
  console.log('DB versão atualizada para 6');
}

// ==========================================
// 2. FUNÇÕES DE MOTIVOS
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `/* ================= MOTIVOS DE PARADA ================= */
async function getMotivosParada(){
  const motivos=await dbAll('motivos_parada');
  if(motivos.length===0){
    // Criar motivos padrão
    const padrao=[
      {id:uuid(),nome:'Ajuste de pontos',icone:'wrench',cor:'#f59e0b',ativo:true},
      {id:uuid(),nome:'Manutenção robô',icone:'settings',cor:'#dc2626',ativo:true},
      {id:uuid(),nome:'Falta de material',icone:'package',cor:'#3b82f6',ativo:true},
      {id:uuid(),nome:'Limpeza',icone:'brush',cor:'#10b981',ativo:true},
      {id:uuid(),nome:'Fio da solda enrolou',icone:'alert',cor:'#ef4444',ativo:true},
      {id:uuid(),nome:'Tocha desgastada',icone:'tool',cor:'#f97316',ativo:true},
      {id:uuid(),nome:'Outro',icone:'help',cor:'#6b7280',ativo:true}
    ];
    for(const m of padrao){
      await dbPut('motivos_parada',m);
    }
    return padrao;
  }
  return motivos.filter(m=>m.ativo);
}

async function cadastrarMotivoParada(nome,icone,cor){
  const motivo={id:uuid(),nome,icone:icone||'alert',cor:cor||#dc2626,ativo:true,createdAt:Date.now()};
  await dbPut('motivos_parada',motivo);
  await registrarLog('cadastro_motivo', sess.user.nome+' cadastrou motivo: '+nome, {motivo:nome});
  return motivo;
}

async function renderMotivosParada(){
  const motivos=await getMotivosParada();
  const select=document.getElementById('rMotivo');
  if(!select)return;

  select.innerHTML='<option value="">— selecionar —</option>'+
    motivos.map(m=>'<option value="'+m.nome+'">'+m.nome+'</option>').join('')+
    '<option value="__novo__">+ Cadastrar novo motivo...</option>';
}

async function handleNovoMotivo(){
  const select=document.getElementById('rMotivo');
  if(select.value==='__novo__'){
    const nome=prompt('Nome do novo motivo de parada:');
    if(nome&&nome.trim()){
      await cadastrarMotivoParada(nome.trim());
      await renderMotivosParada();
      select.value=nome.trim();
      toast('Motivo cadastrado: '+nome);
    } else {
      select.value='';
    }
  }
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 2 OK: funções de motivos');
} else {
  console.log('PATCH 2: boot não encontrado');
}

// ==========================================
// 3. ATUALIZAR SELECT DE MOTIVO NA TELA DE REGISTRO
// ==========================================

const oldMotivoSelect = `<select id="rMotivo">
        <option value="">— selecionar —</option>
        <option>Ajuste de pontos</option>
        <option>Manutencao robo</option>
        <option>Falta de material</option>
        <option>Limpeza</option>
        <option>Teste/ensaio</option>
        <option>Outro</option>
      </select>`;

const newMotivoSelect = `<select id="rMotivo" onchange="handleNovoMotivo()">
        <option value="">— selecionar —</option>
      </select>
      <div class="sub" style="margin-top:4px;">Selecione ou cadastre um novo motivo</div>`;

if(s.includes(oldMotivoSelect)){
  s = s.replace(oldMotivoSelect, newMotivoSelect);
  console.log('PATCH 3 OK: select de motivo atualizado');
} else {
  console.log('PATCH 3: select não encontrado');
}

// ==========================================
// 4. RENDERIZAR MOTIVOS AO ABRIR TELA DE PARADA
// ==========================================

const oldRegistrar = `function registrar(tipo){
  editReg={id:uuid(),tipo,pecaId:sess.peca.id,pecaNome:sess.peca.nome,
    robo:sess.robo,mesa:sess.mesa,turno:turnoAtual(),ts:Date.now(),dia:hoje(),
    userId:sess.user.id,userNome:sess.user.nome,
    foto:null,ponto:'',comentario:'',sync:'pendente'};`;

const newRegistrar = `async function registrar(tipo){
  editReg={id:uuid(),tipo,pecaId:sess.peca.id,pecaNome:sess.peca.nome,
    robo:sess.robo,mesa:sess.mesa,turno:turnoAtual(),ts:Date.now(),dia:hoje(),
    userId:sess.user.id,userNome:sess.user.nome,
    foto:null,ponto:'',comentario:'',sync:'pendente'};`;

if(s.includes(oldRegistrar)){
  s = s.replace(oldRegistrar, newRegistrar);
  console.log('PATCH 4a OK: registrar async');
}

const oldMotivoWrap = `  document.getElementById('rMotivoWrap').style.display=isPar?'block':'none';`;

const newMotivoWrap = `  document.getElementById('rMotivoWrap').style.display=isPar?'block':'none';
  if(isPar) await renderMotivosParada();`;

if(s.includes(oldMotivoWrap)){
  s = s.replace(oldMotivoWrap, newMotivoWrap);
  console.log('PATCH 4b OK: renderizar motivos ao abrir parada');
}

fs.writeFileSync(file, s);
console.log('PATCH MOTIVOS COMPLETO!');
