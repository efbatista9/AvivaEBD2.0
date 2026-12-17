/* AvivaEBD - Mural, planejamento e materiais de apoio */
(function(){
  const COL = 'avivaebd_mural';
  let registros = [];
  let aba = 'avisos';
  let filtro = 'todos';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const user = () => (typeof CURRENT_USER !== 'undefined' && CURRENT_USER) ? CURRENT_USER : (window.CURRENT_USER || {});
  const admin = () => user().nivel === 'Administrador';
  const sup = () => user().nivel === 'Superintendente';
  const prof = () => user().nivel === 'Professor';
  const aluno = () => user().nivel === 'Aluno';
  const cong = () => user().congregacao || '';
  const turmaUser = () => String(user().turmaId || user().turma || '');
  function visivel(r){
    if(r.status === 'rascunho') return admin() || (sup() && r.congregacao === cong()) || (prof() && r.turmaId === turmaUser());
    if(r.inicio && r.inicio > dataLocalHoje()) return false;
    if(r.fim && r.fim < dataLocalHoje()) return false;
    if(r.publico === 'professores' && aluno()) return false;
    if(r.publico === 'alunos' && !aluno()) return false;
    if(r.congregacao && r.congregacao !== 'Todas' && r.congregacao !== cong()) return false;
    if(r.turmaId && r.turmaId !== turmaUser()) return false;
    return true;
  }
  function podeEditar(r){
    if(admin()) return true;
    if(sup()) return !r || !r.congregacao || r.congregacao === cong();
    if(prof()) return !r || (!r.congregacao || r.congregacao === cong()) && (!r.turmaId || r.turmaId === turmaUser()) && r.tipo !== 'aviso-global';
    return false;
  }
  async function carregar(){
    registros = [];
    try{
      if(typeof initFirebaseAviva === 'function' && initFirebaseAviva() && typeof firestoreDb !== 'undefined' && firestoreDb){
        let consulta = firestoreDb.collection(COL);
        if (!admin()) consulta = consulta.where('status', '==', 'publicado');
        const snap = await consulta.get();
        snap.forEach(d => registros.push({...d.data(), id:d.id}));
      } else {
        registros = JSON.parse(localStorage.getItem('avivaebd_mural_local') || '[]');
      }
    }catch(e){ console.warn('Mural carregar',e); registros=JSON.parse(localStorage.getItem('avivaebd_mural_local')||'[]'); }
    registros.sort((a,b)=>String(b.criadoEm||b.data||'').localeCompare(String(a.criadoEm||a.data||'')));
  }
  async function salvar(r){
    r.atualizadoEm = new Date().toISOString();
    if(!r.criadoEm) r.criadoEm = r.atualizadoEm;
    try{
      if(typeof initFirebaseAviva === 'function' && initFirebaseAviva() && window.firestoreDb){
        const ref = r.id ? firestoreDb.collection(COL).doc(r.id) : firestoreDb.collection(COL).doc();
        r.id = ref.id; await ref.set(r); 
      }else{
        const idx=registros.findIndex(x=>x.id===r.id);
        if(idx>=0) registros[idx]=r; else {r.id='local-'+Date.now();registros.unshift(r);}
        localStorage.setItem('avivaebd_mural_local',JSON.stringify(registros));
      }
      await carregar(); toast('Registro salvo no Mural do AvivaEBD.','success'); mostrarTela('pedagogia');
    }catch(e){ console.error(e); toast('Não foi possível salvar. Verifique Firebase e permissões.','error'); }
  }
  async function apagar(id){
    if(!confirm('Excluir este registro do Mural?')) return;
    try{ if(typeof initFirebaseAviva==='function' && initFirebaseAviva() && window.firestoreDb) await firestoreDb.collection(COL).doc(id).delete();
      registros=registros.filter(x=>x.id!==id); localStorage.setItem('avivaebd_mural_local',JSON.stringify(registros));
      toast('Registro excluído.','success'); mostrarTela('pedagogia');
    }catch(e){toast('Não foi possível excluir.','error');}
  }
  function baixarAnexo(r){
    if(!r.anexo || !r.anexo.data) return;
    const a=document.createElement('a');a.href=r.anexo.data;a.download=r.anexo.nome||'anexo-avivaebd';a.click();
  }
  function abrirForm(id){
    const r=registros.find(x=>x.id===id)||{};
    if(!podeEditar(r)){toast('Você não tem permissão para editar este item.','error');return;}
    const congregacoes=(DB.congregacoes||[]).map(c=>c.nome);
    const turmas=(DB.turmas||[]).filter(t=>admin() ? true : sup() ? t.congregacao===cong() : prof() ? String(t.id)===turmaUser() && t.congregacao===cong() : false);
    const cOpts=(admin()?['Todas',...congregacoes]:[cong()]).map(c=>'<option '+(r.congregacao===c?'selected':'')+'>'+esc(c)+'</option>').join('');
    const turmaDoProfessor=prof()?turmas.find(t=>String(t.id)===turmaUser() || t.nome===turmaUser()):null;
    const tLista=prof()?(turmaDoProfessor?[turmaDoProfessor.nome]:[]):['Todas as turmas',...turmas.map(t=>t.nome)];
    const tOpts=tLista.map(t=>'<option '+(r.turma===t || (prof() && turmaDoProfessor && turmaDoProfessor.nome===t)?'selected':'')+'>'+esc(t)+'</option>').join('');
    abrirModal(r.id?'Editar planejamento / aviso':'Novo aviso / planejamento',`
      <div class="space-y-3 text-sm">
      <label class="block">Tipo<select id="mur-tipo" class="w-full border rounded-lg p-2 mt-1"><option value="aviso" ${r.tipo==='aviso'?'selected':''}>Aviso / comunicado</option><option value="aula" ${r.tipo==='aula'?'selected':''}>Plano de aula / escala</option><option value="material" ${r.tipo==='material'?'selected':''}>Material de apoio do professor</option></select></label>
      <label class="block">Título<input id="mur-titulo" class="w-full border rounded-lg p-2 mt-1" value="${esc(r.titulo||'')}" maxlength="120" required></label>
      <label class="block">Categoria<select id="mur-cat" class="w-full border rounded-lg p-2 mt-1"><option>Geral</option><option>Calendário</option><option>Evento</option><option>Início / término de trimestre</option><option>Escala de professores</option><option>Material didático</option><option>Atividade</option></select></label>
      <label class="block">Lição / tema da aula<input id="mur-licao" class="w-full border rounded-lg p-2 mt-1" value="${esc(r.licao||'')}" placeholder="Ex.: Lição 3 — O poder da oração"></label>
      <label class="block">Referência bíblica<input id="mur-referencia" class="w-full border rounded-lg p-2 mt-1" value="${esc(r.referenciaBiblica||'')}" placeholder="Ex.: Atos 2:1-4"></label>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2"><label>Professor responsável<input id="mur-professor" class="w-full border rounded-lg p-2 mt-1" value="${esc(r.professorResponsavel||'')}"></label><label>Professor substituto<input id="mur-substituto" class="w-full border rounded-lg p-2 mt-1" value="${esc(r.professorSubstituto||'')}" placeholder="Preencher quando houver substituição"></label></div>
      <label class="block">Descrição / observações da turma<textarea id="mur-desc" rows="4" class="w-full border rounded-lg p-2 mt-1">${esc(r.descricao||'')}</textarea></label>
      <div class="grid grid-cols-2 gap-2"><label>Exibir a partir de<input id="mur-inicio" type="date" class="w-full border rounded-lg p-2 mt-1" value="${esc(r.inicio||dataLocalHoje())}"></label><label>Validade / término<input id="mur-fim" type="date" class="w-full border rounded-lg p-2 mt-1" value="${esc(r.fim||'')}"></label></div>
      <label class="block">Congregação<select id="mur-cong" class="w-full border rounded-lg p-2 mt-1" ${(!admin()&&!sup())?'disabled':''}>${cOpts}</select></label>
      <label class="block">Turma<select id="mur-turma" class="w-full border rounded-lg p-2 mt-1" ${prof()?"disabled":""}>${prof()?"":'<option value="">Todas as turmas</option>'}${tOpts}</select></label>
      <label class="block">Público<select id="mur-publico" class="w-full border rounded-lg p-2 mt-1"><option value="todos">Toda a EBD</option><option value="professores">Somente professores</option><option value="alunos">Somente alunos</option></select></label>
      <label class="block">Anexo PDF ou imagem (até 450 KB)<input id="mur-file" type="file" accept=".pdf,image/*" class="w-full border rounded-lg p-2 mt-1"></label>
      ${r.anexo?'<p class="text-xs text-emerald-700">Anexo atual: '+esc(r.anexo.nome)+' (novo arquivo substitui)</p>':''}
      <label class="flex gap-2 items-center"><input id="mur-rascunho" type="checkbox" ${r.status==='rascunho'?'checked':''}> Salvar como rascunho (não publicar)</label>
      <p class="text-xs text-slate-500">Avisos vencidos saem da lista ativa automaticamente, mas permanecem no histórico.</p></div>`,
      '<button onclick="salvarRegistroMural(\''+esc(r.id||'')+'\')" class="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold">Salvar</button><button onclick="fecharModal()" class="px-4 py-2 border rounded-lg">Cancelar</button>');
    document.getElementById('mur-cat').value=r.categoria||'Geral';
    document.getElementById('mur-publico').value=r.publico||'todos';
    document.getElementById('mur-turma').dataset.turmaId=r.turmaId||'';
  }
  window.salvarRegistroMural=async function(id){
    const titulo=document.getElementById('mur-titulo').value.trim();
    if(!titulo){toast('Informe o título.','error');return;}
    const turmaNome=document.getElementById('mur-turma').value;
    const turma=prof()?(DB.turmas||[]).find(t=>(String(t.id)===turmaUser() || t.nome===turmaUser()) && t.congregacao===cong()):(DB.turmas||[]).find(t=>t.nome===turmaNome && t.congregacao===document.getElementById('mur-cong').value);
    const r=registros.find(x=>x.id===id)||{};
    Object.assign(r,{tipo:document.getElementById('mur-tipo').value,titulo,categoria:document.getElementById('mur-cat').value,licao:document.getElementById('mur-licao').value.trim(),referenciaBiblica:document.getElementById('mur-referencia').value.trim(),professorResponsavel:document.getElementById('mur-professor').value.trim(),professorSubstituto:document.getElementById('mur-substituto').value.trim(),descricao:document.getElementById('mur-desc').value,
      inicio:document.getElementById('mur-inicio').value,fim:document.getElementById('mur-fim').value,congregacao:document.getElementById('mur-cong').value,
      turma:prof()?(turma?turma.nome:turmaNome):(turmaNome==='Todas as turmas'?'':turmaNome),turmaId:turma?String(turma.id):'',publico:document.getElementById('mur-publico').value,
      status:document.getElementById('mur-rascunho').checked?'rascunho':'publicado',autor:user().nome||'',autorNivel:user().nivel||''});
    const f=document.getElementById('mur-file').files[0];
    if(f){if(f.size>450*1024){toast('Anexo maior que 450 KB. Reduza o arquivo antes de enviar.','error');return;}
      if(!f.type.startsWith('image/')&&f.type!=='application/pdf'){toast('Escolha somente PDF ou imagem.','error');return;}
      r.anexo=await new Promise((resolve,reject)=>{const rd=new FileReader();rd.onload=()=>resolve({nome:f.name,tipo:f.type,data:rd.result});rd.onerror=reject;rd.readAsDataURL(f);});
    }
    fecharModal();await salvar(r);
  };
  window.renderPedagogia=async function(el){
    await carregar();
    const ativos=registros.filter(visivel), itens=filtro==='todos'?ativos:ativos.filter(r=>r.tipo===filtro);
    el.innerHTML=`<div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5"><div><h2 class="text-xl font-bold">Mural de Avisos & Gestão Pedagógica</h2><p class="text-sm text-slate-500">Comunicados, calendário, plano de aula, escala e materiais.</p></div>${podeEditar(null)?'<button onclick="abrirFormMural()" class="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold"><i class="fas fa-plus mr-2"></i>Novo registro</button>':''}</div>
    <div class="flex flex-wrap gap-2 mb-4">${[['todos','Tudo'],['aviso','Avisos'],['aula','Plano de aula / escala'],['material','Material do professor']].map(([v,l])=>'<button onclick="filtrarMural(\''+v+'\')" class="px-3 py-2 rounded-lg text-sm '+(filtro===v?'bg-primary-700 text-white':'bg-white border')+'">'+l+'</button>').join('')}</div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5"><div class="bg-white border rounded-xl p-4"><p class="text-xs text-slate-500">Avisos ativos</p><p class="text-2xl font-bold text-primary-700">${ativos.filter(x=>x.tipo==='aviso').length}</p></div><div class="bg-white border rounded-xl p-4"><p class="text-xs text-slate-500">Planos / escalas</p><p class="text-2xl font-bold text-emerald-700">${ativos.filter(x=>x.tipo==='aula').length}</p></div><div class="bg-white border rounded-xl p-4"><p class="text-xs text-slate-500">Materiais de apoio</p><p class="text-2xl font-bold text-amber-700">${ativos.filter(x=>x.tipo==='material').length}</p></div></div>
    <div class="space-y-3">${itens.map(r=>'<article class="bg-white border rounded-xl p-5 shadow-sm"><div class="flex flex-wrap gap-2 items-center mb-2"><span class="text-xs bg-primary-50 text-primary-800 px-2 py-1 rounded">'+esc(r.categoria||r.tipo)+'</span><span class="text-xs text-slate-500">'+esc(r.congregacao||'Todas as congregações')+(r.turma?' · '+esc(r.turma):'')+'</span><span class="text-xs text-slate-500">'+(r.inicio?'Exibição: '+esc(r.inicio):'')+(r.fim?' · até '+esc(r.fim):'')+'</span></div><h3 class="font-bold text-lg">'+esc(r.titulo)+'</h3>'+(r.licao?'<p class="text-sm font-semibold mt-2">Lição: '+esc(r.licao)+'</p>':'')+(r.referenciaBiblica?'<p class="text-sm text-slate-600">Referência bíblica: '+esc(r.referenciaBiblica)+'</p>':'')+(r.professorResponsavel?'<p class="text-sm text-slate-600">Professor: '+esc(r.professorResponsavel)+'</p>':'')+(r.professorSubstituto?'<p class="text-sm text-amber-700 font-semibold">Substituto: '+esc(r.professorSubstituto)+'</p>':'')+'<p class="text-sm text-slate-600 mt-2 whitespace-pre-wrap">'+esc(r.descricao||'')+'</p>'+(r.anexo?'<button onclick="baixarAnexoMural(\''+r.id+'\')" class="mt-3 text-sm text-primary-700 font-semibold"><i class="fas fa-paperclip mr-1"></i>Abrir / baixar '+esc(r.anexo.nome)+'</button>':'')+'<div class="mt-3 flex flex-wrap items-center justify-between text-xs text-slate-400"><span>Publicado por '+esc(r.autor||'Equipe EBD')+'</span>'+(podeEditar(r)?'<span class="flex gap-3"><button onclick="editarMural(\''+r.id+'\')" class="text-primary-700">Editar</button><button onclick="excluirMural(\''+r.id+'\')" class="text-rose-600">Excluir</button></span>':'')+'</div></article>').join('')||'<div class="bg-white border rounded-xl p-8 text-center text-slate-500">Nenhum comunicado ou material ativo para este público.</div>'}</div>
    <p class="text-xs text-slate-400 mt-5">O histórico de registros fica disponível aos responsáveis. Os anexos são armazenados no Firestore junto ao aviso (limite de 450 KB por arquivo).</p>`;
  };
  window.abrirFormMural=()=>abrirForm('');
  window.abrirFormMuralRegistro=abrirForm;
  window.filtrarMural=v=>{filtro=v;mostrarTela('pedagogia');};
  window.editarMural=id=>abrirForm(id);
  window.excluirMural=apagar;
  window.baixarAnexoMural=id=>baixarAnexo(registros.find(x=>x.id===id)||{});
  window.carregarMural=carregar;
  window.renderPedagogiaAluno=function(el){window.renderPedagogia(el);};
})();
