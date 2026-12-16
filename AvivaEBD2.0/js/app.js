// AvivaEBD / IEAB - Lógica principal

/** Data local YYYY-MM-DD (não usa UTC — evita virar o dia às 21h no Brasil) */
function dataLocalHoje() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}


let currentTela = 'dashboard';

document.addEventListener('click', function(ev) {
  const dl = ev.target.closest && ev.target.closest('[data-atv-dl]');
  if (dl) { ev.preventDefault(); baixarAtividadeAluno(dl.getAttribute('data-atv-dl')); return; }
  const del = ev.target.closest && ev.target.closest('[data-atv-del]');
  if (del) { ev.preventDefault(); excluirAtividadeAluno(del.getAttribute('data-atv-del')); return; }
});

let charts = {};

function normalizarNomeLogin(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/** Remove de/da/do/dos/das/e do nome para login mais fácil */
function nomeSemParticulas(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\b(de|da|do|das|dos|e)\b/g, ' ')
    .replace(/[^a-z0-9]/g, '');
}

/** E-mail de login sugerido a partir do nome cadastrado */
function emailLoginAluno(nome) {
  const base = normalizarNomeLogin(nome);
  return base ? (base + '@ieab.com') : '';
}

function buscarAlunoPorEmail(email) {
  email = String(email || '').trim().toLowerCase();
  if (!email.endsWith('@ieab.com')) return null;
  const local = email.split('@')[0] || '';
  const chave = normalizarNomeLogin(local);
  if (!chave) return null;
  const chavePart = nomeSemParticulas(local);
  const alunos = DB.alunos || [];

  // 1) nome completo colado (ex: danilodesouzabatista)
  let a = alunos.find(x => normalizarNomeLogin(x.nome) === chave);
  if (a) return a;

  // 2) pontos/underscores no e-mail
  const chave2 = normalizarNomeLogin(local.replace(/[._]/g, ' '));
  a = alunos.find(x => normalizarNomeLogin(x.nome) === chave2);
  if (a) return a;

  // 3) sem partículas de/da/do (ex: danilosouzabatista)
  a = alunos.find(x => nomeSemParticulas(x.nome) === chave || nomeSemParticulas(x.nome) === chavePart);
  if (a) return a;

  // 4) primeiro + último nome (ex: danilobatista)
  a = alunos.find(x => {
    const parts = String(x.nome || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length < 2) return normalizarNomeLogin(x.nome) === chave;
    const fl = normalizarNomeLogin(parts[0] + parts[parts.length - 1]);
    const fl2 = nomeSemParticulas(parts[0] + ' ' + parts[parts.length - 1]);
    return fl === chave || fl === chave2 || fl2 === chave || fl2 === chavePart;
  });
  if (a) return a;

  // 5) começa com o que digitou (mín. 6 letras) — evita conflito com nomes curtos
  if (chave.length >= 6) {
    a = alunos.find(x => {
      const n = normalizarNomeLogin(x.nome);
      return n.indexOf(chave) === 0 || chave.indexOf(n) === 0;
    });
    if (a) return a;
  }
  return null;
}

function aplicarMenuPorNivel(user) {
  const isAluno = user && user.nivel === 'Aluno';
  document.querySelectorAll('.sidebar-link').forEach(function(link) {
    const tela = link.dataset.tela;
    if (!tela) return;
    if (isAluno) {
      const ok = (tela === 'meu-painel' || tela === 'minha-presenca' || tela === 'minhas-atividades' || tela === 'pedagogia' || tela === 'biblia' || tela === 'suporte');
      link.classList.toggle('hidden', !ok);
      link.style.display = ok ? '' : 'none';
    } else {
      // esconde menus exclusivos de aluno
      if (tela === 'meu-painel' || tela === 'minha-presenca' || tela === 'minhas-atividades') {
        link.classList.add('hidden');
        link.style.display = 'none';
        return;
      }
      link.classList.remove('hidden');
      link.style.display = '';
      // Professores não administram cadastros de turmas nem filiais.
      if (user.nivel === 'Professor' && tela === 'turmas') {
        link.classList.add('hidden');
        link.style.display = 'none';
        return;
      }
      // admin only
      if (tela === 'usuarios' || tela === 'filiais') {
        const adm = user.nivel === 'Administrador';
        link.classList.toggle('hidden', !adm);
        link.style.display = adm ? '' : 'none';
      }
    }
  });
}

function montarUserAluno(aluno, email) {
  return {
    id: 'aluno-' + aluno.id,
    nome: aluno.nome,
    email: email,
    senha: 'aluno123',
    nivel: 'Aluno',
    congregacao: aluno.congregacao || '',
    alunoId: aluno.id,
    turma: aluno.turma || ''
  };
}

function concluirLogin(user) {
  CURRENT_USER = user;
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  FILTRO_CONG_ADMIN = 'Todas';
  try { localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB)); } catch (e) {}
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  document.getElementById('user-name').textContent = user.nome;
  document.getElementById('user-role').textContent = user.nivel === 'Aluno'
    ? ('Aluno — ' + (user.turma || '') + (user.congregacao ? ' · ' + user.congregacao : ''))
    : (user.nivel + (user.congregacao && user.congregacao !== 'Todas' ? ' — ' + user.congregacao : ''));
  document.getElementById('user-avatar').textContent = user.nome.charAt(0).toUpperCase();
  document.getElementById('congregacao-label').textContent = user.nivel === 'Aluno'
    ? (user.congregacao || 'Aluno')
    : (user.congregacao === 'Todas' ? 'Todas as Congregações' : user.congregacao);

  aplicarMenuPorNivel(user);

  const go = function() {
    if (user.nivel === 'Aluno') {
      mostrarTela('meu-painel');
      toast('Bem-vindo(a), ' + user.nome + '! Área do aluno.', 'success');
    } else {
      mostrarTela('dashboard');
      if (user.nivel === 'Administrador') {
        toast('Bem-vindo(a), Assessoria Cristã!', 'success');
      } else {
        toast('Bem-vindo(a), ' + user.nome + '!', 'success');
      }
    }
  };

  if (user.nivel === 'Professor') {
    if (typeof escutarDadosTurmaProfessor === 'function') escutarDadosTurmaProfessor().catch(function(e) { console.warn('Escuta da turma:', e); });
    go();
  } else if (user.nivel === 'Superintendente') {
    if (typeof escutarDadosCongregacaoSuperintendente === 'function') escutarDadosCongregacaoSuperintendente().catch(function(e) { console.warn('Escuta congregação:', e); });
    go();
  } else if (typeof puxarNuvem === 'function') {
    toast('Sincronizando dados...', 'info');
    puxarNuvem().then(function() {
      if (typeof iniciarEscutaFirestore === 'function') iniciarEscutaFirestore();
      // se for aluno, atualiza turma/cong caso a nuvem tenha mudado
      if (user.nivel === 'Aluno' && user.alunoId) {
        const a = (DB.alunos || []).find(function(x) { return Number(x.id) === Number(user.alunoId); });
        if (a) {
          user.nome = a.nome;
          user.turma = a.turma || user.turma;
          user.congregacao = a.congregacao || user.congregacao;
          CURRENT_USER = user;
          document.getElementById('user-name').textContent = user.nome;
          document.getElementById('user-role').textContent = 'Aluno — ' + (user.turma || '') + (user.congregacao ? ' · ' + user.congregacao : '');
        }
      }
      go();
    }).catch(go);
  } else {
    go();
  }
}

async function fazerLogin() {
  const email = (document.getElementById('login-email').value || '').trim().toLowerCase();
  const senha = document.getElementById('login-senha').value || '';
  const btn = document.querySelector('#login-screen button[onclick*="fazerLogin"]');
  if (btn) btn.disabled = true;

  try {
    if (!email || !senha) {
      toast('Informe e-mail e senha.', 'error');
      return;
    }
    // Preserva o acesso legado dos alunos: contas de aluno usam o cadastro local
    // e não são contas de equipe/professores do Firebase Authentication.
    if (senha === 'aluno123') {
      const aluno = buscarAlunoPorEmail(email);
      if (aluno) {
        concluirLogin(montarUserAluno(aluno, email));
        return;
      }
    }

    // Inicializa o Firebase antes de verificar o Auth.
    // O SDK pode estar carregado, mas firebase.apps ainda vazio até initFirebaseAviva().
    const firebaseDisponivel =
      typeof firebase !== 'undefined' &&
      typeof firebase.auth === 'function' &&
      typeof initFirebaseAviva === 'function' &&
      initFirebaseAviva();

    if (!firebaseDisponivel) {
      toast('Não foi possível inicializar o Firebase. Verifique a internet e tente novamente.', 'error');
      return;
    }

    // Contas administrativas e de professores devem existir no Firebase Authentication.
    const cred = await firebase.auth().signInWithEmailAndPassword(email, senha);
    const authUser = cred.user;
    if (!authUser || !authUser.email) throw new Error('Conta Firebase sem e-mail válido.');

    if (authUser.email.toLowerCase() === 'admin@ieab.com') {
      concluirLogin({
        id: authUser.uid,
        uid: authUser.uid,
        nome: 'Assessoria Cristã',
        email: authUser.email,
        nivel: 'Administrador',
        congregacao: 'Todas',
        authProvider: 'firebase'
      });
      return;
    }

    // Perfil individual: documento avivaebd_usuarios/{UID}, criado pela Assessoria.
    const perfilSnap = await firebase.firestore().collection('avivaebd_usuarios').doc(authUser.uid).get();
    if (!perfilSnap.exists) {
      await firebase.auth().signOut();
      toast('Conta autenticada, mas ainda sem perfil de acesso. Peça à Assessoria para vincular sua turma.', 'error');
      return;
    }
    const perfil = perfilSnap.data() || {};
    if (!perfil.ativo || String(perfil.email || '').toLowerCase() !== authUser.email.toLowerCase() || !perfil.congregacao) {
      await firebase.auth().signOut(); toast('Perfil incompleto ou desativado. Procure a Assessoria.', 'error'); return;
    }
    if (perfil.nivel === 'Professor') {
      if (!perfil.turmaId || !perfil.turma) { await firebase.auth().signOut(); toast('Perfil de professor sem turma vinculada.', 'error'); return; }
      const user = {id:authUser.uid,uid:authUser.uid,nome:perfil.nome||authUser.displayName||authUser.email.split('@')[0],email:authUser.email,nivel:'Professor',congregacao:perfil.congregacao,turma:perfil.turma,turmaId:String(perfil.turmaId),ativo:true,authProvider:'firebase'};
      await carregarDadosDaTurmaProfessor(perfil); concluirLogin(user); return;
    }
    if (perfil.nivel === 'Superintendente') {
      const chave = chaveCongregacaoAviva(perfil.congregacao);
      if (!perfil.congregacaoId || perfil.congregacaoId !== chave) { await firebase.auth().signOut(); toast('Vínculo de congregação inválido.', 'error'); return; }
      await carregarDadosDaCongregacaoSuperintendente(perfil);
      concluirLogin({id:authUser.uid,uid:authUser.uid,nome:perfil.nome||authUser.displayName||authUser.email.split('@')[0],email:authUser.email,nivel:'Superintendente',congregacao:perfil.congregacao,congregacaoId:perfil.congregacaoId,ativo:true,authProvider:'firebase'});
      return;
    }
    await firebase.auth().signOut(); toast('Este usuário não possui um nível de acesso autorizado.', 'error');
  } catch (e) {
    console.error('Falha no login Firebase:', e);
    const msg = e && e.code === 'auth/invalid-credential'
      ? 'E-mail ou senha incorretos.'
      : e && e.code === 'auth/network-request-failed'
        ? 'Sem conexão com a internet. Tente novamente.'
        : 'Não foi possível entrar. Confira o cadastro no Firebase Authentication.';
    toast(msg, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function fazerLogout() {
  CURRENT_USER = null;
  try {
    if (typeof firebase !== 'undefined' && firebase.apps.length && firebase.auth) {
      await firebase.auth().signOut();
    }
  } catch (e) { console.warn('Logout Firebase:', e); }
  if (typeof unsubConfig === 'function') { try { unsubConfig(); } catch (e) {} }
  if (typeof unsubChamadas === 'function') { try { unsubChamadas(); } catch (e) {} }
  document.getElementById('app').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  toast('Sessão encerrada', 'info');
}

document.querySelectorAll('.sidebar-link').forEach(link => {
  link.addEventListener('click', e => { e.preventDefault(); if (link.dataset.tela) mostrarTela(link.dataset.tela); });
});

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('-translate-x-full');
  document.getElementById('sidebar-overlay').classList.toggle('hidden');
}

function mostrarTela(tela) {
  if (CURRENT_USER && CURRENT_USER.nivel === 'Aluno') {
    const permitidas = ['meu-painel', 'minha-presenca', 'minhas-atividades', 'pedagogia', 'biblia', 'suporte'];
    if (permitidas.indexOf(tela) < 0) tela = 'meu-painel';
  }
  currentTela = tela;
  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
  const active = document.querySelector('[data-tela="' + tela + '"]');
  if (active) active.classList.add('active');
  if (window.innerWidth < 1024) {
    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.add('hidden');
  }
  const titles = {
    'meu-painel': ['Meu painel', 'Área do aluno'], 'minha-presenca': ['Minha presença', 'Histórico de aulas'], 'minhas-atividades': ['Minhas atividades', 'Baixar arquivos'], pedagogia: ['Mural & Planejamento', 'Avisos, escalas e materiais de apoio'], biblia: ['Bíblia Sagrada', 'Leitura e pesquisa bíblica'], 'atividades-aluno': ['Atividades do aluno', 'Importar e enviar'], dashboard: ['Dashboard', 'Visão geral'], chamada: ['Chamada Digital', 'Presença e Atividades'],
    turmas: ['Cadastro de Turmas', 'Por faixa etária e congregação'], alunos: ['Cadastro de Alunos', 'Registro completo'],
    colaboradores: ['Colaboradores', 'Professores e equipe'], visitantes: ['Visitantes', 'Registro de visitantes'],
    avaliacoes: ['Avaliações', 'Presença e Atividades'], relatorios: ['Relatórios', 'Semanais e por congregação'],
    certificados: ['Certificados', 'Gere certificados PDF'], aniversariantes: ['Aniversariantes', 'Semana e mês'],
    faltas: ['Faltas Consecutivas', 'Acompanhe e incentive'], filiais: ['Filiais', 'Sede, Pedreira e São José'],
    usuarios: ['Usuários', 'Níveis de permissão'], exportar: ['Exportar', 'PDF e Excel'],
    whatsapp: ['WhatsApp', 'Mensagens'], historico: ['Histórico', 'Desempenho do aluno'], suporte: ['Suporte', 'Visão cristã']
  };
  const pair = titles[tela] || [tela, ''];
  document.getElementById('page-title').textContent = pair[0];
  document.getElementById('page-subtitle').textContent = pair[1];
  const content = document.getElementById('content');
  content.innerHTML = '';
  // Bloquear telas restritas ao Administrador e manutenção de turmas para professores.
  if (((tela === 'usuarios' || tela === 'filiais') && (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador')) ||
      (tela === 'turmas' && CURRENT_USER && CURRENT_USER.nivel === 'Professor')) {
    toast('Acesso restrito à Assessoria Cristã', 'error');
    mostrarTela('dashboard');
    return;
  }
  const map = { dashboard: renderDashboard, 'meu-painel': renderMeuPainelAluno, 'minha-presenca': renderMinhaPresencaAluno, 'minhas-atividades': renderMinhasAtividadesAluno, 'atividades-aluno': renderAtividadesProfessor, chamada: renderChamada, turmas: renderTurmas, alunos: renderAlunos,
    colaboradores: renderColaboradores, visitantes: renderVisitantes, avaliacoes: renderAvaliacoes,
    relatorios: renderRelatorios, certificados: renderCertificados, aniversariantes: renderAniversariantes,
    faltas: renderFaltas, filiais: renderFiliais, usuarios: renderUsuarios, exportar: renderExportar,
    whatsapp: renderWhatsApp, historico: renderHistorico, suporte: renderSuporte, pedagogia: renderPedagogia, biblia: renderBiblia };
  if (map[tela]) map[tela](content);
  if ((tela === 'dashboard' || tela === 'meu-painel') && typeof renderDestaquesMural === 'function') renderDestaquesMural(content);
}

function toast(msg, type) {
  type = type || 'success';
  const el = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  document.getElementById('toast-icon').className = type === 'success' ? 'fas fa-check-circle text-green-400' : type === 'error' ? 'fas fa-times-circle text-red-400' : 'fas fa-info-circle text-blue-400';
  el.classList.remove('translate-y-24', 'opacity-0');
  setTimeout(() => el.classList.add('translate-y-24', 'opacity-0'), 3200);
}

function abrirModal(title, body, footer) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-footer').innerHTML = footer;
  const m = document.getElementById('modal');
  m.classList.remove('hidden'); m.classList.add('flex');
}
function fecharModal() {
  const m = document.getElementById('modal');
  m.classList.add('hidden'); m.classList.remove('flex');
}

function card(t, v, i, c) {
  c = c || 'primary';
  const cols = { primary: 'from-primary-500 to-primary-700', green: 'from-emerald-500 to-emerald-700', amber: 'from-amber-500 to-amber-700', purple: 'from-violet-500 to-violet-700' };
  return `<div class="bg-white rounded-xl shadow-sm border p-5 card-hover"><div class="flex justify-between"><div><p class="text-sm text-slate-500">${t}</p><p class="text-2xl font-bold mt-1">${v}</p></div><div class="w-11 h-11 rounded-xl bg-gradient-to-br ${cols[c]||cols.primary} flex items-center justify-center text-white"><i class="fas ${i}"></i></div></div></div>`;
}
function btn(t, o, c, i) {
  c = c || 'primary'; i = i || '';
  const cols = { primary: 'bg-primary-600 hover:bg-primary-700 text-white', green: 'bg-emerald-600 hover:bg-emerald-700 text-white', outline: 'border border-slate-300 hover:bg-slate-50 text-slate-700', red: 'bg-rose-600 hover:bg-rose-700 text-white' };
  return `<button onclick="${o}" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${cols[c]}">${i?`<i class="fas ${i}"></i>`:''}${t}</button>`;
}
function table(h, r) {
  return `<div class="overflow-x-auto bg-white rounded-xl shadow-sm border"><table class="w-full text-sm"><thead class="bg-slate-50 border-b"><tr>${h.map(x=>`<th class="text-left px-4 py-3 font-semibold text-slate-600">${x}</th>`).join('')}</tr></thead><tbody class="divide-y">${r.map(row=>`<tr class="hover:bg-slate-50">${row.map(c=>`<td class="px-4 py-3">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function selectCong(id, sel) {
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  let opts = DB.congregacoes || [];
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador') {
    opts = opts.filter(c => !CURRENT_USER || c.nome === CURRENT_USER.congregacao || CURRENT_USER.congregacao === 'Todas');
  }
  if (!opts.length) opts = DEFAULT_DB.congregacoes;
  return `<select id="${id||'f-cong'}" class="w-full px-3 py-2 border rounded-lg text-sm">${opts.map(c=>`<option value="${c.nome}" ${c.nome===sel?'selected':''}>${c.nome}</option>`).join('')}</select>`;
}

function barraFiltroCongregacao() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador') return '';
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  const atual = FILTRO_CONG_ADMIN || 'Todas';
  const botoes = ['Todas'].concat((DB.congregacoes || []).map(c => c.nome));
  return `<div class="bg-white rounded-xl shadow-sm border p-3 mb-4 flex flex-wrap items-center gap-2">
    <span class="text-sm font-medium text-slate-600 mr-1"><i class="fas fa-filter mr-1"></i>Congregação:</span>
    ${botoes.map(n => `<button onclick="setFiltroCongAdmin('${n}')" class="px-3 py-1.5 rounded-lg text-xs font-medium ${atual===n?'bg-primary-600 text-white':'bg-slate-100 text-slate-700 hover:bg-slate-200'}">${n}</button>`).join('')}
  </div>`;
}


function abrirEncerrarAno() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador') {
    toast('Apenas a Assessoria Cristã pode encerrar o período.', 'error');
    return;
  }
  const ano = new Date().getFullYear();
  abrirModal(
    'Encerrar ano / começar novo período',
    `<div class="space-y-3 text-sm text-slate-700">
      <p class="font-medium text-rose-700"><i class="fas fa-exclamation-triangle mr-1"></i> Esta ação não pode ser desfeita neste aparelho (guarde o backup).</p>
      <p>O app vai:</p>
      <ol class="list-decimal ml-5 space-y-1">
        <li><b>Gerar PDF completo</b> do período: presença, atividades, alunos, turmas, colaboradores, visitantes e destaques.</li>
        <li><b>Baixar backup JSON</b> (arquivo técnico para restaurar se precisar).</li>
        <li><b>Zerar</b> pontos, faltas, histórico de faltas e chamadas.</li>
        <li><b>Manter</b> cadastros: alunos, turmas, colaboradores, congregações e usuários.</li>
      </ol>
      <p class="text-xs text-slate-500">Ideal para iniciar ${ano + 1} (ou um novo semestre) sem perder a lista de pessoas.</p>
      <label class="flex items-start gap-2 mt-2 p-3 bg-slate-50 rounded-lg border">
        <input type="checkbox" id="encerrar-confirmar" class="mt-0.5 rounded text-rose-600" />
        <span>Confirmo que quero encerrar o período atual e começar do zero (após o backup).</span>
      </label>
    </div>`,
    `<button onclick="confirmarEncerrarAno()" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white"><i class="fas fa-calendar-times"></i> Gerar PDF + backup e zerar período</button>
     <button onclick="fecharModal()" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm border border-slate-300 hover:bg-slate-50">Cancelar</button>`
  );
}

function confirmarEncerrarAno() {
  const chk = document.getElementById('encerrar-confirmar');
  if (!chk || !chk.checked) {
    toast('Marque a confirmação antes de continuar.', 'error');
    return;
  }
  try {
    if (typeof encerrarPeriodoComBackup === 'function') {
      encerrarPeriodoComBackup();
    } else {
      toast('Função de encerrar período indisponível.', 'error');
      return;
    }
    fecharModal();
    if (typeof mostrarTela === 'function') mostrarTela('dashboard');
  } catch (e) {
    console.error(e);
    toast('Erro ao encerrar período: ' + (e.message || 'falha'), 'error');
  }
}


function obterAlunoLogado() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Aluno') return null;
  const id = CURRENT_USER.alunoId;
  return (DB.alunos || []).find(a => a.id === id) || null;
}

function historicoAlunoChamadas(alunoId) {
  const hist = [];
  let presentes = 0, ausentes = 0, comAtiv = 0;
  (DB.chamadas || []).forEach(function(ch) {
    const reg = (ch.registros || []).find(r => Number(r.alunoId) === Number(alunoId));
    if (!reg) return;
    if (reg.presente) presentes++;
    else ausentes++;
    if (reg.atividades) comAtiv++;
    hist.push({
      data: ch.data || '',
      turma: ch.turmaNome || '',
      congregacao: ch.congregacao || '',
      presente: !!reg.presente,
      atividades: !!reg.atividades,
      materia: reg.aula || ch.materia || reg.materia || '',
      aula: reg.aula || '',
      nota: (reg.nota != null && reg.nota !== '' ? reg.nota : (ch.notaAtividade != null ? ch.notaAtividade : null))
    });
  });
  hist.sort(function(a, b) { return String(b.data).localeCompare(String(a.data)); });
  return { hist: hist, presentes: presentes, ausentes: ausentes, comAtiv: comAtiv };
}

function renderMeuPainelAluno(el) {
  const aluno = obterAlunoLogado();
  if (!aluno) {
    el.innerHTML = '<div class="bg-white rounded-xl border p-8 text-center text-slate-500">Aluno não encontrado no cadastro.</div>';
    return;
  }
  const st = historicoAlunoChamadas(aluno.id);
  el.innerHTML = `
    <div class="bg-gradient-to-r from-primary-700 to-primary-900 text-white rounded-xl p-6 mb-6">
      <p class="text-sm text-primary-100">Área do aluno</p>
      <h2 class="text-2xl font-bold mt-1">${aluno.nome}</h2>
      <p class="text-sm text-primary-100 mt-1">Turma: <b>${aluno.turma || '—'}</b> · ${aluno.congregacao || ''}</p>
    </div>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-white rounded-xl border p-4 text-center"><p class="text-2xl font-bold text-primary-700">${aluno.pontos || 0}</p><p class="text-xs text-slate-500">Pontos</p></div>
      <div class="bg-white rounded-xl border p-4 text-center"><p class="text-2xl font-bold text-emerald-600">${st.presentes}</p><p class="text-xs text-slate-500">Presenças</p></div>
      <div class="bg-white rounded-xl border p-4 text-center"><p class="text-2xl font-bold text-rose-600">${Math.max(aluno.faltas || 0, st.ausentes)}</p><p class="text-xs text-slate-500">Faltas</p></div>
      <div class="bg-white rounded-xl border p-4 text-center"><p class="text-2xl font-bold text-amber-600">${st.comAtiv}</p><p class="text-xs text-slate-500">Atividades feitas</p></div>
    </div>
    <div class="bg-white rounded-xl border p-5">
      <h3 class="font-semibold mb-3">Últimas matérias / temas de aula</h3>
      ${st.hist.filter(h => h.materia).slice(0, 8).length ? `
        <ul class="space-y-2 text-sm">
          ${st.hist.filter(h => h.materia).slice(0, 8).map(h => `
            <li class="flex justify-between gap-3 border-b pb-2">
              <span><b>${h.materia}</b><br><span class="text-xs text-slate-500">${h.data} · ${h.turma}</span></span>
              <span class="text-xs text-right ${h.atividades ? 'text-emerald-600' : 'text-slate-400'}">${h.atividades ? 'Fez atividade' : 'Sem atividade'}${h.nota != null && h.nota !== '' ? '<br><b class="text-primary-700">Nota: ' + h.nota + '</b>' : ''}</span>
            </li>
          `).join('')}
        </ul>
      ` : '<p class="text-sm text-slate-500">Ainda não há matéria registrada nas chamadas. O professor preenche na Chamada Digital.</p>'}
      <div class="mt-4">${btn('Ver minha presença completa', "mostrarTela('minha-presenca')", 'primary', 'fa-clipboard-list')} ${btn('Minhas atividades', "mostrarTela('minhas-atividades')", 'green', 'fa-download')}</div>
    </div>`;
}

function renderMinhaPresencaAluno(el) {
  const aluno = obterAlunoLogado();
  if (!aluno) {
    el.innerHTML = '<div class="bg-white rounded-xl border p-8 text-center text-slate-500">Aluno não encontrado.</div>';
    return;
  }
  const st = historicoAlunoChamadas(aluno.id);
  el.innerHTML = `
    <div class="bg-white rounded-xl border p-5 mb-4">
      <h3 class="font-semibold text-lg">${aluno.nome}</h3>
      <p class="text-sm text-slate-500">Turma: ${aluno.turma || '—'} · ${aluno.congregacao || ''}</p>
      <p class="text-sm mt-2">Presenças: <b class="text-emerald-700">${st.presentes}</b> · Faltas (chamadas): <b class="text-rose-600">${st.ausentes}</b> · Atividades: <b class="text-amber-600">${st.comAtiv}</b> · Pontos: <b class="text-primary-700">${aluno.pontos || 0}</b></p>
    </div>
    ${st.hist.length ? table(
      ['Data', 'Turma', 'Presença', 'Atividade', 'Matéria / tema', 'Nota'],
      st.hist.map(h => [
        h.data || '—',
        h.turma || '—',
        h.presente ? '<span class="text-emerald-600 font-medium">Presente</span>' : '<span class="text-rose-600 font-medium">Ausente</span>',
        h.atividades ? '<span class="text-emerald-600">Sim</span>' : '<span class="text-slate-400">Não</span>',
        h.materia ? h.materia : '<span class="text-slate-400">—</span>',
        (h.nota != null && h.nota !== '') ? ('<b class="text-primary-700">' + h.nota + '</b>') : '<span class="text-slate-400">—</span>'
      ])
    ) : '<div class="bg-white rounded-xl border p-8 text-center text-slate-500">Nenhuma chamada registrada ainda para você.</div>'}`;
}


function atividadesDoAluno(alunoId) {
  return (DB.atividadesAluno || [])
    .filter(function(a) { return Number(a.alunoId) === Number(alunoId); })
    .sort(function(a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); });
}

function baixarAtividadeAluno(id) {
  const atv = (DB.atividadesAluno || []).find(function(a) { return String(a.id) === String(id); });
  if (!atv) return toast('Atividade não encontrada', 'error');
  if (atv.linkExterno) {
    window.open(atv.linkExterno, '_blank');
    return;
  }
  if (!atv.arquivoBase64) {
    try { atv.arquivoBase64 = localStorage.getItem('avivaebd_atv_file_' + id) || ''; } catch (e) {}
  }
  if (!atv.arquivoBase64) return toast('Arquivo não disponível para download', 'error');
  try {
    const mime = atv.arquivoMime || 'application/octet-stream';
    const bin = atob(atv.arquivoBase64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    const blob = new Blob([arr], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = atv.arquivoNome || ('atividade_' + id + '.pdf');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
    toast('Download iniciado', 'success');
  } catch (e) {
    console.warn(e);
    toast('Falha ao baixar o arquivo', 'error');
  }
}

function excluirAtividadeAluno(id) {
  if (!confirm('Excluir esta atividade?')) return;
  DB.atividadesAluno = (DB.atividadesAluno || []).filter(function(a) { return String(a.id) !== String(id); });
  salvarDB();
  if (typeof pushAtividadeFirestore === 'function' && typeof firebaseConfigOk === 'function' && firebaseConfigOk()) {
    // marca exclusão simples: re-sync full list on next sync; optional delete doc
    try {
      if (typeof initFirebaseAviva === 'function' && initFirebaseAviva() && firestoreDb) {
        firestoreDb.collection('avivaebd_atividades').doc(String(id)).delete().catch(function() {});
      }
    } catch (e) {}
  }
  mostrarTela('atividades-aluno');
  toast('Atividade excluída', 'success');
}

function abrirFormAtividadeAluno() {
  const alunos = filtrarPorCongregacao(DB.alunos || []).slice().sort(function(a, b) {
    return String(a.nome).localeCompare(String(b.nome), 'pt-BR');
  });
  if (!alunos.length) return toast('Cadastre alunos antes', 'error');
  const opts = alunos.map(function(a) {
    return '<option value="' + a.id + '">' + a.nome + ' — ' + (a.turma || '') + ' (' + (a.congregacao || '') + ')</option>';
  }).join('');
  abrirModal(
    'Importar atividade do aluno',
    '<div class="space-y-3 text-sm">' +
      '<div><label class="font-medium">Aluno</label>' +
        '<select id="atv-aluno" class="w-full mt-1 px-3 py-2 border rounded-lg">' + opts + '</select></div>' +
      '<div><label class="font-medium">Título da atividade</label>' +
        '<input id="atv-titulo" class="w-full mt-1 px-3 py-2 border rounded-lg" placeholder="Ex.: Lição 3 — Questionário" /></div>' +
      '<div><label class="font-medium">Observação (opcional)</label>' +
        '<textarea id="atv-obs" class="w-full mt-1 px-3 py-2 border rounded-lg" rows="2" placeholder="Instruções para o aluno"></textarea></div>' +
      '<div><label class="font-medium">Arquivo (PDF, imagem ou documento)</label>' +
        '<input id="atv-arquivo" type="file" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx,image/*" class="w-full mt-1 text-sm" /></div>' +
      '<p class="text-xs text-slate-500">Tamanho recomendado até 1,5 MB. O aluno poderá baixar ao entrar na conta.</p>' +
    '</div>',
    '<button type="button" onclick="fecharModal()" class="px-4 py-2 rounded-lg border text-sm">Cancelar</button>' +
    '<button type="button" id="btn-salvar-atv" onclick="salvarAtividadeAluno()" class="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium">Salvar e enviar</button>'
  );
}

function salvarAtividadeAluno() {
  try {
    const btn = document.getElementById('btn-salvar-atv');
    if (btn) { btn.disabled = true; btn.textContent = 'Salvando...'; }

    const alunoId = document.getElementById('atv-aluno') && document.getElementById('atv-aluno').value;
    const aluno = (DB.alunos || []).find(function(a) { return String(a.id) === String(alunoId); });
    if (!aluno) {
      if (btn) { btn.disabled = false; btn.textContent = 'Salvar e enviar'; }
      return toast('Selecione o aluno', 'error');
    }
    const titulo = ((document.getElementById('atv-titulo') && document.getElementById('atv-titulo').value) || '').trim();
    if (!titulo) {
      if (btn) { btn.disabled = false; btn.textContent = 'Salvar e enviar'; }
      return toast('Informe o título', 'error');
    }
    const obs = ((document.getElementById('atv-obs') && document.getElementById('atv-obs').value) || '').trim();
    const fileInput = document.getElementById('atv-arquivo');
    const file = fileInput && fileInput.files && fileInput.files[0];
    if (!file) {
      if (btn) { btn.disabled = false; btn.textContent = 'Salvar e enviar'; }
      return toast('Selecione o arquivo da atividade', 'error');
    }
    if (file.size > 1.5 * 1024 * 1024) {
      if (btn) { btn.disabled = false; btn.textContent = 'Salvar e enviar'; }
      return toast('Arquivo muito grande (máx. 1,5 MB). Compacte o PDF ou use imagem menor.', 'error');
    }

    const reader = new FileReader();
    reader.onerror = function() {
      if (btn) { btn.disabled = false; btn.textContent = 'Salvar e enviar'; }
      toast('Falha ao ler o arquivo', 'error');
    };
    reader.onload = function() {
      try {
        const result = String(reader.result || '');
        const base64 = result.indexOf(',') >= 0 ? result.split(',')[1] : result;
        if (!DB.atividadesAluno) DB.atividadesAluno = [];
        if (!DB.nextIds) DB.nextIds = {};
        if (!DB.nextIds.atividadesAluno) DB.nextIds.atividadesAluno = 1;
        const id = DB.nextIds.atividadesAluno++;
        const atv = {
          id: id,
          alunoId: aluno.id,
          alunoNome: aluno.nome,
          turma: aluno.turma || '',
          congregacao: aluno.congregacao || '',
          titulo: titulo,
          observacao: obs,
          linkExterno: '',
          arquivoNome: file.name,
          arquivoMime: file.type || 'application/octet-stream',
          arquivoBase64: base64,
          arquivoTamanho: file.size,
          criadoEm: new Date().toISOString(),
          criadoPor: (CURRENT_USER && CURRENT_USER.nome) || 'Professor'
        };
        DB.atividadesAluno.push(atv);
        try {
          localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB));
        } catch (qe) {
          // quota: tenta guardar arquivo à parte e metadados no DB
          DB.atividadesAluno = DB.atividadesAluno.filter(function(x) { return String(x.id) !== String(id); });
          const leve = Object.assign({}, atv, { arquivoBase64: '' });
          try { localStorage.setItem('avivaebd_atv_file_' + id, base64); } catch (e2) {
            toast('Sem espaço no aparelho para este arquivo. Use um PDF menor.', 'error');
            if (btn) { btn.disabled = false; btn.textContent = 'Salvar e enviar'; }
            return;
          }
          DB.atividadesAluno.push(leve);
          try {
            localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB));
          } catch (e3) {
            toast('Sem espaço para salvar. Libere memória do navegador.', 'error');
            if (btn) { btn.disabled = false; btn.textContent = 'Salvar e enviar'; }
            return;
          }
          atv.arquivoBase64 = base64; // mantém em memória para download nesta sessão
        }
        // sync nuvem em segundo plano (não bloqueia)
        if (typeof sincronizarNuvem === 'function') {
          try { sincronizarNuvem(); } catch (e) {}
        }
        if (typeof pushAtividadeFirestore === 'function') {
          pushAtividadeFirestore(atv).catch(function(e) { console.warn('push atv', e); });
        }
        fecharModal();
        mostrarTela('atividades-aluno');
        toast('Atividade salva para ' + aluno.nome, 'success');
      } catch (err) {
        console.warn(err);
        toast('Erro ao salvar: ' + (err.message || err), 'error');
        if (btn) { btn.disabled = false; btn.textContent = 'Salvar e enviar'; }
      }
    };
    reader.readAsDataURL(file);
  } catch (err) {
    console.warn(err);
    toast('Erro: ' + (err.message || err), 'error');
  }
}

function renderAtividadesProfessor(el) {
  if (!Array.isArray(DB.atividadesAluno)) DB.atividadesAluno = [];
  let lista = DB.atividadesAluno.slice().sort(function(a, b) {
    return String(b.criadoEm || '').localeCompare(String(a.criadoEm || ''));
  });
  if (CURRENT_USER && CURRENT_USER.nivel !== 'Administrador' && CURRENT_USER.congregacao && CURRENT_USER.congregacao !== 'Todas') {
    lista = lista.filter(function(a) { return a.congregacao === CURRENT_USER.congregacao; });
  }
  el.innerHTML = `
    <div class="flex flex-wrap justify-between gap-3 mb-4">
      <p class="text-sm text-slate-600">Importe a atividade (PDF/arquivo ou link). O aluno vê e baixa ao entrar na conta.</p>
      ${btn('Importar atividade', 'abrirFormAtividadeAluno()', 'primary', 'fa-file-upload')}
    </div>
    ${lista.length ? table(
      ['Data', 'Aluno', 'Turma', 'Título', 'Arquivo', 'Ações'],
      lista.map(function(a) {
        const data = a.criadoEm ? new Date(a.criadoEm).toLocaleString('pt-BR') : '—';
        const arq = a.arquivoNome ? a.arquivoNome : (a.linkExterno ? 'Link externo' : '—');
        return [
          data,
          '<b>' + (a.alunoNome || '') + '</b><br><span class="text-xs text-slate-500">' + (a.congregacao || '') + '</span>',
          a.turma || '—',
          a.titulo || '—',
          '<span class="text-xs">' + arq + '</span>',
          '<button type="button" data-atv-dl="' + a.id + '" class="btn-atv-dl text-primary-600 text-sm mr-2">Baixar</button> <button type="button" data-atv-del="' + a.id + '" class="btn-atv-del text-rose-600 text-sm">Excluir</button>'
        ];
      })
    ) : '<div class="bg-white rounded-xl border p-8 text-center text-slate-500">Nenhuma atividade importada ainda.</div>'}`;
}

function renderMinhasAtividadesAluno(el) {
  const aluno = obterAlunoLogado();
  if (!aluno) {
    el.innerHTML = '<div class="bg-white rounded-xl border p-8 text-center text-slate-500">Aluno não encontrado.</div>';
    return;
  }
  const lista = atividadesDoAluno(aluno.id);
  el.innerHTML = `
    <div class="bg-white rounded-xl border p-5 mb-4">
      <h3 class="font-semibold text-lg">${aluno.nome}</h3>
      <p class="text-sm text-slate-500">Turma: ${aluno.turma || '—'} · ${aluno.congregacao || ''}</p>
      <p class="text-sm mt-1">Suas atividades enviadas pelo professor. Clique em <b>Baixar</b> para salvar no aparelho.</p>
    </div>
    ${lista.length ? table(
      ['Data', 'Título', 'Observação', 'Arquivo', ''],
      lista.map(function(a) {
        const data = a.criadoEm ? new Date(a.criadoEm).toLocaleString('pt-BR') : '—';
        const arq = a.arquivoNome || (a.linkExterno ? 'Abrir link' : '—');
        return [
          data,
          '<b>' + (a.titulo || '') + '</b>',
          a.observacao || '—',
          '<span class="text-xs">' + arq + '</span>',
          '<button type="button" data-atv-dl="' + a.id + '" class="btn-atv-dl inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-600 text-white text-sm"><i class="fas fa-download"></i> Baixar</button>'
        ];
      })
    ) : '<div class="bg-white rounded-xl border p-8 text-center text-slate-500">Nenhuma atividade disponível ainda.</div>'}`;
}

function renderDashboard(el) {
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  const al = filtrarPorCongregacao(DB.alunos), tu = filtrarPorCongregacao(DB.turmas), co = filtrarPorCongregacao(DB.colaboradores), vi = filtrarPorCongregacao(DB.visitantes);
  const isAdmin = CURRENT_USER && CURRENT_USER.nivel === 'Administrador';
  const bannerAdmin = isAdmin ? `
    <div class="bg-gradient-to-r from-primary-600 to-primary-800 text-white rounded-xl p-5 mb-6 shadow-sm">
      <div class="flex flex-col gap-4">
        <div>
          <p class="font-semibold text-lg"><i class="fas fa-cloud-upload-alt mr-2"></i>Configuração central (Assessoria Cristã)</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="exportarConfiguracao()" class="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-400 text-primary-900 font-semibold text-sm rounded-lg hover:bg-amber-300">
            <i class="fas fa-file-export"></i> Publicar configurações
          </button>
          <button onclick="abrirImportarConfig()" class="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-400 text-primary-900 font-semibold text-sm rounded-lg hover:bg-emerald-300">
            <i class="fas fa-file-import"></i> Importar neste aparelho
          </button>
          <button onclick="forcarSincronizacao()" class="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-primary-800 font-medium text-sm rounded-lg hover:bg-primary-50">
            <i class="fas fa-sync-alt"></i> Sincronizar Firebase
          </button>
          <button onclick="abrirEncerrarAno()" class="inline-flex items-center gap-2 px-4 py-2.5 bg-rose-500 text-white font-semibold text-sm rounded-lg hover:bg-rose-600">
            <i class="fas fa-calendar-times"></i> Encerrar ano / novo período
          </button>
        </div>
      </div>
    </div>` : `
    <div class="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-4 mb-6">
      <p class="text-sm mb-3"><i class="fas fa-cloud-download-alt mr-2 text-emerald-600"></i>Recebeu o arquivo de configuração da Assessoria Cristã? Importe abaixo para carregar alunos, turmas e colaboradores.</p>
      <div class="flex flex-wrap gap-2">
        <button onclick="abrirImportarConfig()" class="inline-flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700">
          <i class="fas fa-file-import"></i> Importar configurações
        </button>
        <button onclick="forcarSincronizacao()" class="inline-flex items-center gap-2 px-3 py-2 bg-white border border-emerald-300 text-emerald-800 text-xs font-medium rounded-lg hover:bg-emerald-50">
          <i class="fas fa-sync-alt"></i> Tentar nuvem
        </button>
      </div>
    </div>`;

  el.innerHTML = bannerAdmin + barraFiltroCongregacao() + `
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">${card('Alunos',al.length,'fa-user-graduate')}${card('Turmas',tu.length,'fa-users','green')}${card('Colaboradores',co.length,'fa-chalkboard-teacher','amber')}${card('Chamadas', (DB.chamadas||[]).length, 'fa-clipboard-check', 'purple')}</div>
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6"><div class="lg:col-span-2 bg-white rounded-xl shadow-sm border p-5"><h3 class="font-semibold mb-4">Presença (6 semanas)</h3><canvas id="chartPresenca" height="200"></canvas></div>
  <div class="bg-white rounded-xl shadow-sm border p-5"><h3 class="font-semibold mb-4">Por Congregação</h3><canvas id="chartDept" height="200"></canvas></div></div>`;
  setTimeout(() => {
    if (charts.presenca) charts.presenca.destroy();
    charts.presenca = new Chart(document.getElementById('chartPresenca'), { type:'line', data:{ labels:['S1','S2','S3','S4','S5','S6'], datasets:[{ data:[82,85,78,91,88,94], borderColor:'#0284c7', backgroundColor:'rgba(2,132,199,0.1)', fill:true, tension:0.4 }] }, options:{ responsive:true, plugins:{legend:{display:false}}, scales:{y:{min:50,max:100}} } });
    const cont = {}; al.forEach(a => cont[a.congregacao]=(cont[a.congregacao]||0)+1);
    if (charts.dept) charts.dept.destroy();
    charts.dept = new Chart(document.getElementById('chartDept'), { type:'doughnut', data:{ labels:Object.keys(cont), datasets:[{ data:Object.values(cont), backgroundColor:['#0ea5e9','#10b981','#f59e0b'] }] }, options:{ responsive:true, plugins:{legend:{position:'bottom'}} } });
  }, 80);
}

function renderChamada(el) {
  const turmas = filtrarPorCongregacao(DB.turmas);
  el.innerHTML = `<div class="bg-white rounded-xl shadow-sm border p-4 sm:p-5 mb-4 sm:mb-6"><div class="flex flex-wrap gap-3 sm:gap-4 items-end">
  <div><label class="text-sm font-medium">Turma / Faixa etária</label><select id="chamada-turma" class="block mt-1 px-3 py-2 border rounded-lg text-sm" onchange="carregarListaChamada()">${turmas.map(t=>`<option value="${t.id}">${t.nome} — ${t.faixa || ''} (${t.congregacao})</option>`).join('')}</select></div>
  <div><label class="text-sm font-medium">Data</label><input id="chamada-data" type="date" value="${dataLocalHoje()}" class="block mt-1 px-3 py-2 border rounded-lg text-sm" onchange="carregarListaChamada()" /></div>
  <div><label class="text-sm font-medium">Visitantes nesta faixa</label>
    <select id="chamada-visitantes" class="block mt-1 px-3 py-2 border rounded-lg text-sm min-w-[100px]"><option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option><option value="10">10</option><option value="11">11</option><option value="12">12</option><option value="13">13</option><option value="14">14</option><option value="15">15</option><option value="16">16</option><option value="17">17</option><option value="18">18</option><option value="19">19</option><option value="20">20</option><option value="21">21</option><option value="22">22</option><option value="23">23</option><option value="24">24</option><option value="25">25</option><option value="26">26</option><option value="27">27</option><option value="28">28</option><option value="29">29</option><option value="30">30</option></select>
  </div>
  ${btn('Salvar Chamada','salvarChamada()','green','fa-save')}
  ${btn('Exportar PDF','exportarChamadaPDF()','outline','fa-file-pdf')}</div>
</div><div id="lista-chamada" class="mt-4"></div>`;
  carregarListaChamada();
}

/** aniversario no formato DD/MM ou DD/MM/AAAA ou YYYY-MM-DD */
function isAniversarioNaData(aniversario, dataRef) {
  if (!aniversario) return false;
  const ref = dataRef || dataLocalHoje();
  let dia = '', mes = '';
  const s = String(aniversario).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    // YYYY-MM-DD
    mes = s.slice(5, 7);
    dia = s.slice(8, 10);
  } else {
    const parts = s.split(/[\/\-.]/);
    if (parts.length >= 2) {
      dia = parts[0].padStart(2, '0');
      mes = parts[1].padStart(2, '0');
    }
  }
  if (!dia || !mes) return false;
  const refDia = ref.slice(8, 10);
  const refMes = ref.slice(5, 7);
  return dia === refDia && mes === refMes;
}

function carregarListaChamada() {
  const tid = document.getElementById('chamada-turma')?.value;
  const turma = DB.turmas.find(t => t.id == tid);
  const dataStr = document.getElementById('chamada-data')?.value || dataLocalHoje();
  const alunos = filtrarPorCongregacao(DB.alunos).filter(a => a.turma === turma?.nome && a.congregacao === turma?.congregacao);
  const el = document.getElementById('lista-chamada');
  if (!el) return;

  // restaura contagem de visitantes salva para esta turma+data
  if (!DB.chamadas) DB.chamadas = [];
  const salva = DB.chamadas.find(c => String(c.turmaId) === String(tid) && c.data === dataStr);
  const selVis = document.getElementById('chamada-visitantes');
  if (selVis) selVis.value = String(salva && salva.visitantes != null ? salva.visitantes : 0);

  if (!alunos.length) {
    el.innerHTML = '<div class="bg-white rounded-xl p-8 text-center text-slate-500">Nenhum aluno nesta turma. Você ainda pode registrar os visitantes acima e salvar.</div>';
    return;
  }
  const faixaLabel = turma?.faixa ? ' · ' + turma.faixa : '';
  const aniversariantesHoje = alunos.filter(a => isAniversarioNaData(a.aniversario, dataStr));
  el.innerHTML = `<div class="bg-white rounded-xl shadow-sm border overflow-hidden">
  <div class="px-4 py-3 bg-slate-50 border-b flex flex-wrap items-center justify-between gap-2">
    <span class="font-semibold">Chamada — ${turma?.nome || ''}${faixaLabel} (${turma?.congregacao || ''})</span>
    <span class="text-xs text-slate-500">Visitantes contados no campo acima</span>
  </div>
  ${aniversariantesHoje.length ? `<div class="px-4 py-2 bg-rose-50 border-b border-rose-100 text-sm text-rose-700 font-medium"><i class="fas fa-birthday-cake mr-1"></i> Aniversariante(s) nesta data: <b>${aniversariantesHoje.map(x=>x.nome).join(', ')}</b></div>` : ''}
  <div class="divide-y">${alunos.map(a => {
    const aniv = isAniversarioNaData(a.aniversario, dataStr);
    const regSalvo = salva && Array.isArray(salva.registros) ? salva.registros.find(r => Number(r.alunoId) === Number(a.id)) : null;
    const aulaVal = (regSalvo && regSalvo.aula) ? String(regSalvo.aula).replace(/"/g, '&quot;') : '';
    const notaVal = (regSalvo && regSalvo.nota != null && regSalvo.nota !== '') ? regSalvo.nota : '';
    const presChecked = regSalvo ? (regSalvo.presente !== false) : true;
    const ativChecked = regSalvo ? !!regSalvo.atividades : false;
    return `<div class="px-4 py-3 flex flex-wrap items-center gap-3 ${aniv ? 'bg-rose-50' : ''}" data-aluno-id="${a.id}">
  <div class="flex items-center gap-3 min-w-[140px]">
    <div class="w-9 h-9 rounded-full ${aniv ? 'bg-rose-200 text-rose-800' : 'bg-primary-100 text-primary-700'} flex items-center justify-center font-bold text-sm">${(a.nome||'?')[0]}</div>
    <span class="font-medium text-sm ${aniv ? 'text-red-600 font-bold' : ''}">${a.nome}${aniv ? ' 🎂' : ''}</span>
  </div>
  <label class="flex items-center gap-1.5 text-sm"><input type="checkbox" class="chk-p rounded text-primary-600" ${presChecked ? 'checked' : ''} /> Presença</label>
  <label class="flex items-center gap-1.5 text-sm"><input type="checkbox" class="chk-a rounded text-primary-600" ${ativChecked ? 'checked' : ''} /> Atividades</label>
  <label class="flex items-center gap-1 text-sm"><span class="text-slate-500">Aula</span>
    <input type="text" class="inp-aula px-2 py-1 border rounded-lg text-sm w-28 sm:w-36" placeholder="Aula" value="${aulaVal}" />
  </label>
  <label class="flex items-center gap-1 text-sm"><span class="text-slate-500">Nota</span>
    <input type="number" min="0" max="10" step="0.5" class="inp-nota px-2 py-1 border rounded-lg text-sm w-16" placeholder="0-10" value="${notaVal}" />
  </label>
  <span class="ml-auto text-xs font-medium px-2 py-1 rounded-full ${aniv ? 'bg-rose-100 text-rose-700' : 'bg-primary-50 text-primary-700'} pts">1 pt</span></div>`;
  }).join('')}</div></div>`;
  el.querySelectorAll('[data-aluno-id]').forEach(row => {
    const upd = () => { const p = row.querySelector('.chk-p').checked; const a = row.querySelector('.chk-a').checked; const pontos = p ? 1 + (a ? 1 : 0) : 0; row.querySelector('.pts').textContent = pontos+' pt'+(pontos!==1?'s':''); };
    row.querySelectorAll('input.chk-p, input.chk-a').forEach(i => i.addEventListener('change', upd));
    upd();
  });
}
function salvarChamada() {
  const tid = document.getElementById('chamada-turma')?.value;
  const turma = DB.turmas.find(t => t.id == tid);
  const dataStr = document.getElementById('chamada-data')?.value || dataLocalHoje();
  const visitantes = parseInt(document.getElementById('chamada-visitantes')?.value || '0', 10) || 0;
  const registros = [];
  document.querySelectorAll('#lista-chamada [data-aluno-id]').forEach(row => {
    const aluno = DB.alunos.find(a => a.id === +row.dataset.alunoId);
    if (!aluno) return;
    const presente = !!(row.querySelector('.chk-p') && row.querySelector('.chk-p').checked);
    const atividades = !!(row.querySelector('.chk-a') && row.querySelector('.chk-a').checked);
    // Pontuação será atualizada por diferença após comparar com a chamada anterior.
    // Falta vale zero; atividade só pontua quando o aluno está presente.

    const aula = (row.querySelector('.inp-aula')?.value || '').trim();
    let nota = row.querySelector('.inp-nota')?.value;
    if (nota === '' || nota == null) nota = null;
    else {
      nota = parseFloat(nota);
      if (isNaN(nota)) nota = null;
      else { if (nota < 0) nota = 0; if (nota > 10) nota = 10; }
    }
    registros.push({ alunoId: aluno.id, nome: aluno.nome, presente, atividades, aula, nota });
  });

  if (!DB.chamadas) DB.chamadas = [];
  const idx = DB.chamadas.findIndex(c => String(c.turmaId) === String(tid) && c.data === dataStr);
  const chamadaAnterior = idx >= 0 ? DB.chamadas[idx] : null;
  const pontuacaoAnterior = new Map();
  (chamadaAnterior && chamadaAnterior.registros || []).forEach(r => {
    pontuacaoAnterior.set(String(r.alunoId), r.presente ? 1 + (r.atividades ? 1 : 0) : 0);
  });
  // resumo opcional a partir das aulas/notas dos alunos
  const comAula = registros.filter(r => r.aula);
  const comNota = registros.filter(r => r.nota != null);
  const materiaResumo = comAula.length ? comAula[0].aula : '';
  const notaResumo = comNota.length ? comNota[0].nota : null;
  const registro = {
    turmaId: tid,
    turmaNome: turma ? turma.nome : '',
    faixa: turma ? (turma.faixa || '') : '',
    congregacao: turma ? turma.congregacao : '',
    data: dataStr,
    visitantes: visitantes,
    materia: materiaResumo,
    notaAtividade: notaResumo,
    registros: registros,
    salvoEm: new Date().toISOString()
  };
  if (idx >= 0) DB.chamadas[idx] = registro;
  else DB.chamadas.push(registro);

  // Atualiza somente a diferença da chamada editada: salvar novamente não duplica pontos.
  registros.forEach(r => {
    const aluno = DB.alunos.find(a => String(a.id) === String(r.alunoId));
    if (!aluno) return;
    const anterior = pontuacaoAnterior.get(String(r.alunoId)) || 0;
    const atual = r.presente ? 1 + (r.atividades ? 1 : 0) : 0;
    aluno.pontos = Math.max(0, (Number(aluno.pontos) || 0) + atual - anterior);
  });

  // Recalcula a sequência atual de faltas usando as chamadas gravadas.
  DB.alunos.forEach(aluno => {
    const historico = (DB.chamadas || []).map(ch => ({
      data: ch.data || '',
      registro: (ch.registros || []).find(r => String(r.alunoId) === String(aluno.id))
    })).filter(x => x.registro).sort((x, y) => String(x.data).localeCompare(String(y.data)));
    if (!historico.length) return; // preserva dados históricos antigos sem chamadas disponíveis
    let sequencia = 0, ultima = '';
    historico.forEach(x => {
      if (x.registro.presente) sequencia = 0;
      else { sequencia++; ultima = x.data; }
    });
    aluno.faltas = sequencia;
    aluno.ultimaFalta = sequencia ? ultima : '';
    const datasComRegistro = new Set(historico.map(x => x.data));
    const faltasAntigas = (aluno.historicoFaltas || []).filter(d => !datasComRegistro.has(d));
    aluno.historicoFaltas = Array.from(new Set(faltasAntigas.concat(historico.filter(x => !x.registro.presente).map(x => x.data))));
  });

  salvarDB();
  // Envia esta chamada na hora para o Admin / outras congregações (Firebase)
  var firebaseOk = (typeof firebaseConfigOk === 'function' && firebaseConfigOk());
  if (firebaseOk && typeof pushChamadaFirestore === 'function') {
    pushChamadaFirestore(registro).catch(function(e) { console.warn(e); });
  }
  const qtdAusentes = registros.filter(function(r){ return !r.presente; }).length;
  const qtdNotas = registros.filter(function(r){ return r.nota != null; }).length;
  if (firebaseOk) {
    toast('Chamada salva e enviada ao Firebase! Ausentes: ' + qtdAusentes + ' · Notas: ' + qtdNotas + '.', 'success');
  } else {
    toast('Chamada salva SÓ neste aparelho (Firebase não configurado). Aluno em outro aparelho/navegador NÃO verá a nota.', 'error');
  }
}

function exportarChamadaPDF() {
  const sel = document.getElementById('chamada-turma');
  if (!sel) return toast('Abra a chamada primeiro', 'error');
  const turma = DB.turmas.find(t => t.id == sel.value);
  const rows = document.querySelectorAll('#lista-chamada [data-aluno-id]');

  // Visitantes: campo da tela ou chamada já salva
  const dataIso = document.getElementById('chamada-data')?.value || (typeof dataLocalHoje === 'function' ? dataLocalHoje() : '');
  let visitantes = parseInt(document.getElementById('chamada-visitantes')?.value || '0', 10) || 0;
  let materiaPdf = (document.getElementById('chamada-materia')?.value || '').trim();
  let notaPdf = document.getElementById('chamada-nota')?.value;
  if (!visitantes && turma && dataIso && Array.isArray(DB.chamadas)) {
    const salva = DB.chamadas.find(c => String(c.turmaId) === String(turma.id) && c.data === dataIso);
    if (salva && salva.visitantes != null) visitantes = parseInt(salva.visitantes, 10) || 0;
    if (!materiaPdf && salva && salva.materia) materiaPdf = salva.materia;
    if ((notaPdf === '' || notaPdf == null) && salva && salva.notaAtividade != null) notaPdf = salva.notaAtividade;
  }

  if (!rows.length && !visitantes) {
    return toast('Nenhum aluno nem visitante para exportar', 'error');
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  // Data da chamada (local), não só "hoje"
  let dataStr = new Date().toLocaleDateString('pt-BR');
  if (dataIso && /^\d{4}-\d{2}-\d{2}/.test(dataIso)) {
    const p = dataIso.split('-');
    dataStr = p[2] + '/' + p[1] + '/' + p[0];
  }
  const cong = turma ? turma.congregacao : (CURRENT_USER && CURRENT_USER.congregacao) || '';
  const faixa = turma && turma.faixa ? (' · ' + turma.faixa) : '';

  // Cabeçalho
  doc.setFillColor(2, 132, 199);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont(undefined, 'bold');
  doc.text('AVIVAEBD / IEAB — Lista de Presença', 105, 12, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text('Escola Bíblica Dominical', 105, 20, { align: 'center' });

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Turma: ' + (turma ? turma.nome : '-') + faixa, 14, 40);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  doc.text('Congregação: ' + cong, 14, 47);
  doc.text('Data: ' + dataStr, 14, 54);
  doc.text('Total de alunos: ' + rows.length + '   |   Visitantes: ' + visitantes, 14, 61);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(2, 132, 199);
  doc.text('Total geral (alunos + visitantes): ' + (rows.length + visitantes), 14, 68);
  doc.setTextColor(30, 41, 59);
  doc.setFont(undefined, 'normal');

  // Cabeçalho da tabela
  let y = 80;
  if (rows.length) {
    doc.setFillColor(226, 232, 240);
    doc.rect(14, y - 5, 182, 8, 'F');
    doc.setFont(undefined, 'bold');
    doc.setFontSize(9);
    doc.text('#', 16, y);
    doc.text('Nome do Aluno', 28, y);
    doc.text('Presença', 120, y);
    doc.text('Atividades', 150, y);
    doc.text('Pontos', 180, y);
    y += 8;
    doc.setFont(undefined, 'normal');
  }

  let presentes = 0, comAtiv = 0;
  rows.forEach((row, i) => {
    if (y > 275) {
      doc.addPage();
      y = 20;
    }
    const aluno = DB.alunos.find(a => a.id === +row.dataset.alunoId);
    const nome = aluno ? aluno.nome : '-';
    const pres = row.querySelector('.chk-p') && row.querySelector('.chk-p').checked;
    const ativ = row.querySelector('.chk-a') && row.querySelector('.chk-a').checked;
    const pts = (pres ? 1 : 0) + (ativ ? 1 : 0);
    if (pres) presentes++;
    if (ativ) comAtiv++;

    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y - 4, 182, 7, 'F');
    }
    doc.setTextColor(30, 41, 59);
    doc.text(String(i + 1), 16, y);
    doc.text(nome.substring(0, 40), 28, y);
    doc.setTextColor(pres ? 5 : 180, pres ? 150 : 40, pres ? 105 : 40);
    doc.text(pres ? 'Presente' : 'Ausente', 120, y);
    doc.setTextColor(ativ ? 5 : 180, ativ ? 150 : 40, ativ ? 105 : 40);
    doc.text(ativ ? 'Sim' : 'Não', 150, y);
    doc.setTextColor(2, 132, 199);
    doc.text(String(pts), 180, y);
    y += 7;
  });

  // Bloco de visitantes
  y += 6;
  if (y > 250) { doc.addPage(); y = 20; }
  doc.setFillColor(255, 251, 235);
  doc.rect(14, y - 4, 182, 18, 'F');
  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(0.4);
  doc.rect(14, y - 4, 182, 18, 'S');
  doc.setTextColor(146, 64, 14);
  doc.setFont(undefined, 'bold');
  doc.setFontSize(10);
  doc.text('Visitantes nesta turma / faixa etária', 18, y + 3);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(11);
  doc.text('Quantidade de visitantes: ' + visitantes, 18, y + 10);
  y += 22;

  // Resumo
  if (y > 255) { doc.addPage(); y = 20; }
  doc.setDrawColor(2, 132, 199);
  doc.setLineWidth(0.5);
  doc.line(14, y, 196, y);
  y += 8;
  doc.setTextColor(30, 41, 59);
  doc.setFont(undefined, 'bold');
  doc.setFontSize(10);
  doc.text('Resumo', 14, y);
  y += 7;
  doc.setFont(undefined, 'normal');
  doc.text('Alunos presentes: ' + presentes + '   |   Ausentes: ' + (rows.length - presentes) + '   |   Com atividades: ' + comAtiv, 14, y);
  y += 7;
  doc.text('Visitantes: ' + visitantes + '   |   Total no culto/aula (presentes + visitantes): ' + (presentes + visitantes), 14, y);
  y += 7;
  doc.text('Taxa de presença (alunos): ' + (rows.length ? Math.round(presentes / rows.length * 100) : 0) + '%', 14, y);
  if (typeof materiaPdf !== 'undefined' && materiaPdf) {
    y += 7;
    doc.text('Matéria / tema: ' + String(materiaPdf).substring(0, 80), 14, y);
  }
  if (typeof notaPdf !== 'undefined' && notaPdf !== '' && notaPdf != null) {
    y += 7;
    doc.text('Nota da atividade: ' + notaPdf, 14, y);
  }

  // Rodapé
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 110);
  doc.text('Gerado por AvivaEBD / IEAB em ' + new Date().toLocaleString('pt-BR'), 105, 290, { align: 'center' });

  const nomeArq = 'Presenca_' + (turma ? turma.nome.replace(/\s/g, '_') : 'Turma') + '_' + dataStr.replace(/\//g, '-') + '.pdf';
  salvarPDFComCompatibilidade(doc, nomeArq);
  toast('PDF exportado com alunos e visitantes!', 'success');
}

function renderTurmas(el) {
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  const lista = filtrarPorCongregacao(DB.turmas);
  el.innerHTML = barraFiltroCongregacao() + `<div class="flex justify-between mb-6"><p class="text-sm text-slate-600">Cadastre turmas por departamento e congregação.</p>${btn('Nova Turma','abrirFormTurma()','primary','fa-plus')}</div>
  ${table(['Turma','Departamento','Faixa','Professor','Congregação','Status','Ações'], lista.map(t => [
    `<b>${t.nome}</b>`, t.departamento, t.faixa, t.professor, t.congregacao,
    `<span class="px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700">${t.status}</span>`,
    `<button onclick="abrirFormTurma(${t.id})" class="text-primary-600 text-sm mr-2">Editar</button><button onclick="excluirTurma(${t.id})" class="text-rose-600 text-sm">Excluir</button>`
  ]))}`;
}
function abrirFormTurma(id) {
  const t = id ? DB.turmas.find(x => x.id === id) : null;
  abrirModal(t?'Editar Turma':'Nova Turma', `<div class="space-y-3">
  <div><label class="text-sm font-medium">Nome</label><input id="f-nome" value="${t?.nome||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div>
  <div><label class="text-sm font-medium">Departamento</label><select id="f-dept" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm">${['Infantil','Jovens','Adultos','Casais'].map(d=>`<option ${t?.departamento===d?'selected':''}>${d}</option>`).join('')}</select></div>
  <div><label class="text-sm font-medium">Faixa</label><input id="f-faixa" value="${t?.faixa||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div>
  <div><label class="text-sm font-medium">Professor</label><input id="f-prof" value="${t?.professor||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div>
  <div><label class="text-sm font-medium">Congregação</label>${selectCong('f-cong', t?.congregacao||CURRENT_USER?.congregacao)}</div></div>`,
  `${btn('Cancelar','fecharModal()','outline')} ${btn('Salvar',`salvarTurma(${id||'null'})`,'primary','fa-save')}`);
}
function salvarTurma(id) {
  const nome = document.getElementById('f-nome').value.trim();
  if (!nome) return toast('Informe o nome','error');
  const data = { nome, departamento: document.getElementById('f-dept').value, faixa: document.getElementById('f-faixa').value, professor: document.getElementById('f-prof').value, congregacao: document.getElementById('f-cong').value, status: 'Ativa' };
  if (id) Object.assign(DB.turmas.find(x=>x.id===id), data);
  else DB.turmas.push({ id: getNextId('turmas'), ...data });
  salvarDB(); fecharModal(); mostrarTela('turmas'); toast('Turma salva!','success');
}
function excluirTurma(id) { if (!confirm('Excluir?')) return; DB.turmas = DB.turmas.filter(t=>t.id!==id); salvarDB(); mostrarTela('turmas'); toast('Excluída','success'); }

function renderAlunos(el) {
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  const lista = filtrarPorCongregacao(DB.alunos);
  el.innerHTML = barraFiltroCongregacao() + `<div class="mb-6">${btn('Novo Aluno','abrirFormAluno()','primary','fa-plus')}</div>
  ${table(['Nome','Turma','Congregação','Pontos','Faltas','Ações'], lista.map(a => [
    `<b>${a.nome}</b>`,
    a.turma, a.congregacao, `<b class="text-primary-700">${a.pontos}</b>`, a.faltas>1?`<span class="text-rose-600">${a.faltas}</span>`:a.faltas,
    `<button onclick="abrirFormAluno(${a.id})" class="text-primary-600 text-sm mr-2">Editar</button><button onclick="excluirAluno(${a.id})" class="text-rose-600 text-sm">Excluir</button>`
  ]))}`;
}
function abrirFormAluno(id) {
  const a = id ? DB.alunos.find(x=>x.id===id) : null;
  const turmas = filtrarPorCongregacao(DB.turmas);
  abrirModal(a?'Editar Aluno':'Novo Aluno', `<div class="space-y-3">
  <div><label class="text-sm font-medium">Nome</label><input id="f-nome" value="${a?.nome||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div>
  <div><label class="text-sm font-medium">Turma</label><select id="f-turma" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm">${turmas.map(t=>`<option value="${t.nome}" ${a?.turma===t.nome?'selected':''}>${t.nome} (${t.congregacao})</option>`).join('')}</select></div>
  <div><label class="text-sm font-medium">Congregação</label>${selectCong('f-cong', a?.congregacao||CURRENT_USER?.congregacao)}</div>
  <div class="grid grid-cols-2 gap-3"><div><label class="text-sm font-medium">Idade</label><input id="f-idade" type="number" value="${a?.idade||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div>
  <div><label class="text-sm font-medium">Aniversário</label><input id="f-aniv" value="${a?.aniversario||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div></div>
  <div><label class="text-sm font-medium">Telefone</label><input id="f-tel" value="${a?.telefone||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div>
  <div><label class="text-sm font-medium">E-mail</label><input id="f-email" value="${a?.email||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div></div>`,
  `${btn('Cancelar','fecharModal()','outline')} ${btn('Salvar',`salvarAluno(${id||'null'})`,'primary','fa-save')}`);
}
function salvarAluno(id) {
  const nome = document.getElementById('f-nome').value.trim();
  if (!nome) return toast('Informe o nome','error');
  const data = { nome, turma: document.getElementById('f-turma').value, congregacao: document.getElementById('f-cong').value, idade: +document.getElementById('f-idade').value||0, aniversario: document.getElementById('f-aniv').value, telefone: document.getElementById('f-tel').value, email: document.getElementById('f-email').value, status:'Ativo' };
  if (id) Object.assign(DB.alunos.find(x=>x.id===id), data);
  else DB.alunos.push({ id: getNextId('alunos'), faltas:0, pontos:0, ...data });
  salvarDB(); fecharModal(); mostrarTela('alunos'); toast('Aluno salvo!','success');
}
function excluirAluno(id) { if (!confirm('Excluir?')) return; DB.alunos = DB.alunos.filter(a=>a.id!==id); salvarDB(); mostrarTela('alunos'); toast('Excluído','success'); }

function renderColaboradores(el) {
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  const lista = filtrarPorCongregacao(DB.colaboradores);
  el.innerHTML = `<div class="mb-6">${btn('Novo Colaborador','abrirFormColab()','primary','fa-plus')}</div>
  ${table(['Nome','Função','Turma','Congregação','Telefone','Ações'], lista.map(c => [
    `<b>${c.nome}</b>`, c.funcao, c.turma, c.congregacao, c.telefone,
    `<button onclick="abrirFormColab(${c.id})" class="text-primary-600 text-sm mr-2">Editar</button><button onclick="excluirColab(${c.id})" class="text-rose-600 text-sm">Excluir</button>`
  ]))}`;
}
function abrirFormColab(id) {
  const c = id ? DB.colaboradores.find(x=>x.id===id) : null;
  abrirModal(c?'Editar':'Novo Colaborador', `<div class="space-y-3">
  <div><label class="text-sm font-medium">Nome</label><input id="f-nome" value="${c?.nome||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div>
  <div><label class="text-sm font-medium">Função</label><select id="f-funcao" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm">${['Professor','Professora','Coordenador','Secretário','Superintendente'].map(f=>`<option ${c?.funcao===f?'selected':''}>${f}</option>`).join('')}</select></div>
  <div><label class="text-sm font-medium">Turma</label><input id="f-turma" value="${c?.turma||'-'}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div>
  <div><label class="text-sm font-medium">Congregação</label>${selectCong('f-cong', c?.congregacao||CURRENT_USER?.congregacao)}</div>
  <div><label class="text-sm font-medium">Telefone</label><input id="f-tel" value="${c?.telefone||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div>
  <div><label class="text-sm font-medium">E-mail</label><input id="f-email" value="${c?.email||''}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div></div>`,
  `${btn('Cancelar','fecharModal()','outline')} ${btn('Salvar',`salvarColab(${id||'null'})`,'primary','fa-save')}`);
}
function salvarColab(id) {
  const nome = document.getElementById('f-nome').value.trim();
  if (!nome) return toast('Informe o nome','error');
  const data = { nome, funcao: document.getElementById('f-funcao').value, turma: document.getElementById('f-turma').value, congregacao: document.getElementById('f-cong').value, telefone: document.getElementById('f-tel').value, email: document.getElementById('f-email').value, status:'Ativo' };
  if (id) Object.assign(DB.colaboradores.find(x=>x.id===id), data);
  else DB.colaboradores.push({ id: getNextId('colaboradores'), ...data });
  salvarDB(); fecharModal(); mostrarTela('colaboradores'); toast('Salvo!','success');
}
function excluirColab(id) { if (!confirm('Excluir?')) return; DB.colaboradores = DB.colaboradores.filter(c=>c.id!==id); salvarDB(); mostrarTela('colaboradores'); toast('Excluído','success'); }

function renderVisitantes(el) {
  const lista = filtrarPorCongregacao(DB.visitantes);
  el.innerHTML = `<div class="mb-6">${btn('Registrar Visitante','abrirFormVisitante()','primary','fa-plus')}</div>
  ${table(['Nome','Turma','Congregação','Data','Origem','Telefone','Ações'], lista.map(v => [
    `<b>${v.nome}</b>`, v.turma, v.congregacao, v.data, v.origem, v.telefone,
    `<button onclick="excluirVisitante(${v.id})" class="text-rose-600 text-sm">Excluir</button>`
  ]))}`;
}
function abrirFormVisitante() {
  const turmas = filtrarPorCongregacao(DB.turmas);
  abrirModal('Registrar Visitante', `<div class="space-y-3">
  <div><label class="text-sm font-medium">Nome</label><input id="f-nome" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div>
  <div><label class="text-sm font-medium">Turma</label><select id="f-turma" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm">${turmas.map(t=>`<option value="${t.nome}">${t.nome}</option>`).join('')}</select></div>
  <div><label class="text-sm font-medium">Congregação</label>${selectCong('f-cong', CURRENT_USER?.congregacao)}</div>
  <div><label class="text-sm font-medium">Origem</label><select id="f-origem" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm"><option>Indicação</option><option>Culto</option><option>Amigo</option></select></div>
  <div><label class="text-sm font-medium">Telefone</label><input id="f-tel" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" /></div></div>`,
  `${btn('Cancelar','fecharModal()','outline')} ${btn('Salvar','salvarVisitante()','primary','fa-save')}`);
}
function salvarVisitante() {
  const nome = document.getElementById('f-nome').value.trim();
  if (!nome) return toast('Informe o nome','error');
  DB.visitantes.push({ id: getNextId('visitantes'), nome, turma: document.getElementById('f-turma').value, congregacao: document.getElementById('f-cong').value, data: new Date().toLocaleDateString('pt-BR'), origem: document.getElementById('f-origem').value, telefone: document.getElementById('f-tel').value });
  salvarDB(); fecharModal(); mostrarTela('visitantes'); toast('Registrado!','success');
}
function excluirVisitante(id) { if (!confirm('Excluir?')) return; DB.visitantes = DB.visitantes.filter(v=>v.id!==id); salvarDB(); mostrarTela('visitantes'); toast('Excluído','success'); }

function renderAvaliacoes(el) {
  const lista = filtrarPorCongregacao(DB.alunos).sort((a,b)=>b.pontos-a.pontos);
  el.innerHTML = `<div class="bg-white rounded-xl shadow-sm border p-5 mb-6"><h3 class="font-semibold mb-3">Critérios ativos</h3><div class="flex gap-3"><span class="px-4 py-2 bg-primary-50 text-primary-800 rounded-lg text-sm font-medium">1. Presença</span><span class="px-4 py-2 bg-primary-50 text-primary-800 rounded-lg text-sm font-medium">2. Atividades</span></div></div>
  ${table(['#','Aluno','Turma','Congregação','Pontos','Faltas'], lista.slice(0,15).map((a,i)=>[i+1,a.nome,a.turma,a.congregacao,`<b class="text-primary-700">${a.pontos}</b>`,a.faltas]))}`;
}

function renderRelatorios(el) {
  el.innerHTML = `<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
  <div class="bg-white rounded-xl shadow-sm border p-5 card-hover cursor-pointer" onclick="gerarRelatorio('semestral')">
    <div class="w-12 h-12 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center mb-3"><i class="fas fa-calendar-alt text-xl"></i></div>
    <h3 class="font-semibold">Semestral</h3>
    <p class="text-xs text-slate-500 mt-1">Resumo do semestre</p>
  </div>
  <div class="bg-white rounded-xl shadow-sm border p-5 card-hover cursor-pointer" onclick="gerarRelatorio('anual')">
    <div class="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3"><i class="fas fa-calendar text-xl"></i></div>
    <h3 class="font-semibold">Anual</h3>
    <p class="text-xs text-slate-500 mt-1">Resumo do ano</p>
  </div>
  </div>
  <div class="bg-white rounded-xl shadow-sm border p-5"><h3 class="font-semibold mb-3">Por Congregação</h3>
  <div class="flex flex-wrap gap-3">${btn('Sede',"gerarRelatorio('sede')",'primary')} ${btn('Pedreira',"gerarRelatorio('pedreira')",'primary')} ${btn('São José',"gerarRelatorio('saojose')",'primary')} ${btn('Consolidado',"gerarRelatorio('consolidado')",'green')} ${btn('PDF',"exportarPDFAlunos()",'outline','fa-file-pdf')} ${btn('Excel',"exportarExcelAlunos()",'outline','fa-file-excel')}</div>
  <div id="relatorio-preview" class="mt-6 hidden"></div></div>`;
}
function gerarRelatorio(tipo) {
  let titulo = 'Relatório', dados = filtrarPorCongregacao(DB.alunos);
  if (tipo==='sede') { titulo='Relatório — Sede'; dados=DB.alunos.filter(a=>a.congregacao==='Sede'); }
  if (tipo==='pedreira') { titulo='Relatório — Pedreira'; dados=DB.alunos.filter(a=>a.congregacao==='Pedreira'); }
  if (tipo==='saojose') { titulo='Relatório — São José'; dados=DB.alunos.filter(a=>a.congregacao==='São José'); }
  if (tipo==='consolidado') { titulo='Consolidado IEAB'; dados=DB.alunos; }
  if (tipo==='semestral') titulo='Relatório Semestral';
  if (tipo==='anual') titulo='Relatório Anual';
  const p = document.getElementById('relatorio-preview');
  p.classList.remove('hidden');
  p.innerHTML = `<div class="border rounded-xl p-5 bg-slate-50"><h4 class="font-bold text-lg">${titulo}</h4><p class="text-sm text-slate-600 mb-3">${new Date().toLocaleString('pt-BR')} • ${dados.length} alunos</p>
  <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-center"><div class="bg-white p-3 rounded-lg"><p class="text-xl font-bold text-primary-700">${dados.length}</p><p class="text-xs">Alunos</p></div>
  <div class="bg-white p-3 rounded-lg"><p class="text-xl font-bold text-emerald-700">${filtrarPorCongregacao(DB.turmas).length}</p><p class="text-xs">Turmas</p></div>
  <div class="bg-white p-3 rounded-lg"><p class="text-xl font-bold text-amber-700">${dados.reduce((s,a)=>s+a.pontos,0)}</p><p class="text-xs">Pontos</p></div>
  <div class="bg-white p-3 rounded-lg"><p class="text-xl font-bold text-rose-700">${dados.filter(a=>a.faltas>=2).length}</p><p class="text-xs">Com faltas</p></div></div></div>`;
  toast(titulo + ' gerado!','success');
}

function gradModeloCert(i) {
  const grads = [
    'from-amber-200 via-yellow-100 to-amber-50',
    'from-sky-300 via-blue-100 to-sky-50',
    'from-pink-200 via-rose-100 to-orange-50',
    'from-violet-200 via-purple-100 to-violet-50',
    'from-emerald-200 via-teal-100 to-emerald-50',
    'from-rose-200 via-pink-100 to-rose-50',
    'from-indigo-200 via-blue-100 to-indigo-50',
    'from-orange-200 via-amber-100 to-orange-50',
    'from-cyan-200 via-sky-100 to-cyan-50',
    'from-lime-200 via-green-100 to-lime-50'
  ];
  return grads[i % grads.length];
}

function renderCertificados(el) {
  const alunos = filtrarPorCongregacao(DB.alunos);
  const modelos = DB.certificadosModelos || [];
  el.innerHTML = `
  <div class="mb-6 flex flex-wrap gap-3 items-end">
    <div>
      <label class="text-xs font-medium text-slate-500">Aluno</label>
      <select id="cert-aluno" class="block mt-1 px-3 py-2 border rounded-lg text-sm">${alunos.map(a=>`<option value="${a.id}">${a.nome} — ${a.turma}</option>`).join('')}</select>
    </div>
    <div>
      <label class="text-xs font-medium text-slate-500">Modelo</label>
      <select id="cert-modelo" class="block mt-1 px-3 py-2 border rounded-lg text-sm" onchange="atualizarPreviewCertificado()">${modelos.map((m,i)=>`<option value="${i}">${m}</option>`).join('')}</select>
    </div>
    ${btn('Gerar Certificado PDF','gerarCertificado()','primary','fa-certificate')}
  </div>

  <div id="cert-preview" class="mb-6"></div>

  <p class="text-sm font-medium text-slate-600 mb-3">Escolha o modelo (clique para selecionar)</p>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    ${modelos.map((m,i) => `
      <div id="cert-card-${i}" class="bg-white rounded-xl shadow-sm border-2 border-transparent card-hover cursor-pointer overflow-hidden" onclick="selecionarModeloCert(${i})">
        <div class="h-28 bg-gradient-to-br ${gradModeloCert(i)} relative flex flex-col items-center justify-center p-3">
          <div class="absolute inset-2 border border-white/60 rounded-lg pointer-events-none"></div>
          <img src="assets/logo-ieab.png" class="w-8 h-8 object-contain mb-1 opacity-90" onerror="this.style.display='none'" />
          <p class="text-[10px] font-bold tracking-widest text-slate-700 uppercase">Certificado</p>
          <p class="text-[9px] text-slate-600 mt-0.5">AvivaEBD · IEAB</p>
        </div>
        <div class="p-3">
          <h3 class="font-semibold text-sm">${m}</h3>
          <p class="text-xs text-slate-500 mt-0.5">Clique para usar este modelo</p>
        </div>
      </div>
    `).join('')}
  </div>`;
  atualizarPreviewCertificado();
}

function selecionarModeloCert(i) {
  const sel = document.getElementById('cert-modelo');
  if (sel) sel.value = String(i);
  atualizarPreviewCertificado();
}

function atualizarPreviewCertificado() {
  const sel = document.getElementById('cert-modelo');
  const box = document.getElementById('cert-preview');
  if (!sel || !box) return;
  const i = +sel.value || 0;
  const modelos = DB.certificadosModelos || [];
  const nome = modelos[i] || ('Modelo ' + (i + 1));
  // destaque no card
  (modelos || []).forEach((_, idx) => {
    const card = document.getElementById('cert-card-' + idx);
    if (!card) return;
    if (idx === i) {
      card.classList.add('border-primary-500', 'ring-2', 'ring-primary-200');
      card.classList.remove('border-transparent');
    } else {
      card.classList.remove('border-primary-500', 'ring-2', 'ring-primary-200');
      card.classList.add('border-transparent');
    }
  });
  box.innerHTML = `
    <div class="bg-white rounded-xl border shadow-sm p-4">
      <p class="text-xs font-medium text-slate-500 mb-2">Pré-visualização do modelo selecionado</p>
      <div class="rounded-xl overflow-hidden border bg-gradient-to-br ${gradModeloCert(i)} aspect-[297/210] max-h-56 mx-auto relative flex flex-col items-center justify-center">
        <div class="absolute inset-3 border-2 border-white/50 rounded-lg pointer-events-none"></div>
        <img src="assets/logo-ieab.png" class="w-12 h-12 object-contain mb-2" onerror="this.style.display='none'" />
        <p class="text-lg font-bold text-slate-800 tracking-wide">CERTIFICADO</p>
        <p class="text-xs text-slate-600 mt-1">${nome}</p>
        <p class="text-[10px] text-slate-500 mt-2">AvivaEBD · IEAB · Escola Bíblica Dominical</p>
      </div>
    </div>`;
}
function gerarCertificado() {
  const aluno = DB.alunos.find(a => a.id === +document.getElementById('cert-aluno').value);
  if (!aluno) return toast('Selecione um aluno','error');
  const modeloIdx = +document.getElementById('cert-modelo').value;
  const modelo = DB.certificadosModelos[modeloIdx];

  const paletas = [
    { p: [184, 134, 11],  s: [120, 80, 10],   a: [255, 251, 235], g: [212, 175, 55] },   // Dourado clássico
    { p: [30, 64, 175],   s: [23, 37, 84],    a: [239, 246, 255], g: [59, 130, 246] },   // Azul nobre
    { p: [157, 23, 77],   s: [80, 7, 36],     a: [253, 242, 248], g: [244, 114, 182] },  // Rosa elegante
    { p: [6, 95, 70],     s: [2, 44, 34],     a: [236, 253, 245], g: [52, 211, 153] },   // Verde esmeralda
    { p: [67, 56, 202],   s: [30, 27, 75],    a: [238, 242, 255], g: [129, 140, 248] },  // Índigo real
    { p: [159, 18, 57],   s: [76, 5, 25],     a: [255, 241, 242], g: [251, 113, 133] },  // Rubi
    { p: [88, 28, 135],   s: [46, 16, 101],   a: [250, 245, 255], g: [192, 132, 252] },  // Ametista
    { p: [146, 64, 14],   s: [69, 26, 3],     a: [255, 251, 235], g: [251, 191, 36] },   // Âmbar real
    { p: [14, 116, 144],  s: [12, 74, 110],   a: [236, 254, 255], g: [34, 211, 238] },   // Ciano profundo
    { p: [154, 52, 18],   s: [67, 20, 7],     a: [255, 247, 237], g: [251, 146, 60] }    // Cobre
  ];
  const cor = paletas[modeloIdx % paletas.length];

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = 'assets/logo-ieab.png';

  const gerar = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = 297, H = 210;

    // Fundo creme elegante
    doc.setFillColor(...cor.a);
    doc.rect(0, 0, W, H, 'F');

    // === MOLDURA TRIPLA ===
    // Externa
    doc.setDrawColor(...cor.p);
    doc.setLineWidth(4);
    doc.rect(6, 6, W - 12, H - 12);
    // Média
    doc.setDrawColor(...cor.g);
    doc.setLineWidth(1.2);
    doc.rect(10, 10, W - 20, H - 20);
    // Interna
    doc.setDrawColor(...cor.s);
    doc.setLineWidth(0.4);
    doc.rect(13, 13, W - 26, H - 26);

    // === CANTOS ORNAMENTAIS ===
    const ornamento = (x, y, flipX, flipY) => {
      doc.setFillColor(...cor.p);
      // canto sólido
      doc.triangle(x, y, x + flipX * 14, y, x, y + flipY * 14, 'F');
      // detalhe interno
      doc.setFillColor(...cor.g);
      doc.triangle(x + flipX * 3, y + flipY * 3, x + flipX * 10, y + flipY * 3, x + flipY * 3 + flipX * 3, y + flipY * 10, 'F');
      // linha curva simulada
      doc.setDrawColor(...cor.g);
      doc.setLineWidth(0.6);
      doc.line(x + flipX * 16, y + flipY * 2, x + flipX * 2, y + flipY * 16);
    };
    ornamento(6, 6, 1, 1);
    ornamento(W - 6, 6, -1, 1);
    ornamento(6, H - 6, 1, -1);
    ornamento(W - 6, H - 6, -1, -1);

    // === FAIXA SUPERIOR ELEGANTE ===
    doc.setFillColor(...cor.p);
    doc.rect(13, 13, W - 26, 28, 'F');
    // brilho sutil na faixa
    doc.setFillColor(...cor.g);
    doc.rect(13, 13, W - 26, 3, 'F');

    // Logo em alta qualidade (escala 2x no canvas)
    try {
      if (img.complete && img.naturalWidth > 0) {
        const scale = 3;
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth * scale;
        canvas.height = img.naturalHeight * scale;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        // fundo circular branco atrás do logo
        doc.setFillColor(255, 255, 255);
        doc.circle(28, 27, 10, 'F');
        doc.addImage(dataUrl, 'PNG', 19, 18, 18, 18);
      }
    } catch (e) {}

    // Título na faixa
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('AVIVAEBD', W / 2 + 5, 25, { align: 'center' });
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text('IEAB  —  Escola Bíblica Dominical', W / 2 + 5, 33, { align: 'center' });

    // === SELO / MEDALHA DECORATIVA ===
    doc.setFillColor(...cor.g);
    doc.circle(W - 28, 27, 9, 'F');
    doc.setFillColor(...cor.p);
    doc.circle(W - 28, 27, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7);
    doc.setFont(undefined, 'bold');
    doc.text('EBD', W - 28, 26, { align: 'center' });
    doc.setFontSize(5);
    doc.text('2026', W - 28, 30, { align: 'center' });

    // === TÍTULO PRINCIPAL ===
    doc.setTextColor(...cor.s);
    doc.setFontSize(36);
    doc.setFont(undefined, 'bold');
    doc.text('CERTIFICADO', W / 2, 58, { align: 'center' });

    // Ornamentos sob o título
    doc.setDrawColor(...cor.p);
    doc.setLineWidth(1.5);
    doc.line(W / 2 - 50, 63, W / 2 + 50, 63);
    doc.setFillColor(...cor.g);
    // losango central
    doc.triangle(W / 2, 61, W / 2 - 4, 66, W / 2 + 4, 66, 'F');
    doc.setDrawColor(...cor.g);
    doc.setLineWidth(0.5);
    doc.line(W / 2 - 35, 68, W / 2 + 35, 68);

    // === TEXTO ===
    doc.setTextColor(55, 55, 65);
    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text('Certificamos com satisfação que', W / 2, 80, { align: 'center' });

    // Nome em destaque com fundo sutil
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(55, 85, W - 110, 16, 2, 2, 'F');
    doc.setDrawColor(...cor.g);
    doc.setLineWidth(0.7);
    doc.roundedRect(55, 85, W - 110, 16, 2, 2, 'S');

    doc.setTextColor(...cor.s);
    doc.setFontSize(22);
    doc.setFont(undefined, 'bold');
    doc.text(aluno.nome, W / 2, 96, { align: 'center' });

    doc.setTextColor(55, 55, 65);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text('concluiu com êxito e dedicação as atividades da', W / 2, 110, { align: 'center' });
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...cor.p);
    doc.text('Escola Bíblica Dominical', W / 2, 117, { align: 'center' });

    // === CAIXA DE INFORMAÇÕES ELEGANTE ===
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(45, 124, W - 90, 26, 3, 3, 'F');
    doc.setDrawColor(...cor.p);
    doc.setLineWidth(0.8);
    doc.roundedRect(45, 124, W - 90, 26, 3, 3, 'S');
    // barra lateral colorida
    doc.setFillColor(...cor.p);
    doc.roundedRect(45, 124, 4, 26, 2, 2, 'F');

    doc.setTextColor(...cor.s);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text(`Turma: ${aluno.turma}`, 58, 133);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(70, 70, 80);
    doc.text(`Congregação: ${aluno.congregacao}`, 58, 140);
    doc.text(`Pontuação: ${aluno.pontos} pontos`, 58, 146);
    doc.setFontSize(8);
    doc.setTextColor(...cor.p);
    doc.text(modelo, W - 55, 140, { align: 'right' });

    // Data
    doc.setFontSize(9);
    doc.setTextColor(90, 90, 100);
    doc.text(`Emitido em ${new Date().toLocaleDateString('pt-BR')}`, W / 2, 158, { align: 'center' });

    // === ASSINATURAS ===
    doc.setDrawColor(...cor.s);
    doc.setLineWidth(0.6);
    doc.line(50, 178, 125, 178);
    doc.line(172, 178, 247, 178);

    doc.setFontSize(10);
    doc.setTextColor(...cor.s);
    doc.setFont(undefined, 'bold');
    doc.text('Superintendente', 87, 184, { align: 'center' });
    doc.text('Assessoria Cristã', 210, 184, { align: 'center' });
    doc.setFont(undefined, 'normal');
    doc.setFontSize(7);
    doc.setTextColor(110, 110, 120);
    doc.text('AvivaEBD / IEAB', 87, 189, { align: 'center' });
    doc.text('AvivaEBD / IEAB', 210, 189, { align: 'center' });

    // === RODAPÉ ===
    doc.setFillColor(...cor.p);
    doc.rect(13, H - 18, W - 26, 5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7);
    doc.text('AVIVAEBD  —  Sistema de Gestão da Escola Bíblica Dominical  —  IEAB  —  Com visão de Reino', W / 2, H - 14.5, { align: 'center' });

    salvarPDFComCompatibilidade(doc, `Certificado_${aluno.nome.replace(/\s/g, '_')}_AvivaEBD.pdf`);
    toast('Certificado elegante gerado com sucesso!', 'success');
  };

  if (img.complete && img.naturalWidth > 0) gerar();
  else {
    img.onload = gerar;
    img.onerror = gerar;
    setTimeout(gerar, 2000);
  }
}

function renderAniversariantes(el) {
  const lista = filtrarPorCongregacao(DB.alunos);
  el.innerHTML = `
    <div class="bg-white rounded-xl shadow-sm border p-5">
      <h3 class="font-semibold mb-4">
        <i class="fas fa-birthday-cake text-amber-500 mr-2"></i>Aniversariantes
      </h3>
      <div class="space-y-3">
        ${lista.map(a => {
          const hoje = isAniversarioNaData(a.aniversario);
          return `
          <div class="flex items-center gap-3 p-3 rounded-lg ${hoje ? 'bg-rose-50 border border-rose-200' : 'bg-amber-50/50'}">
            <div class="w-10 h-10 rounded-full ${hoje ? 'bg-rose-200 text-rose-800' : 'bg-amber-200 text-amber-800'} flex items-center justify-center font-bold">${a.nome[0]}</div>
            <div class="flex-1">
              <p class="font-medium ${hoje ? 'text-red-600 font-bold' : ''}">${a.nome}${hoje ? ' 🎂 Hoje!' : ''}</p>
              <p class="text-xs text-slate-500">${a.turma} • ${a.congregacao} • ${a.aniversario}</p>
            </div>
            <div class="flex gap-2">
              <button onclick="gerarCartaoAniversario('${a.nome.replace(/'/g, "\\'")}', '${a.telefone}', '${a.congregacao}')" 
                      class="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs rounded-lg">
                <i class="fas fa-image mr-1"></i> Gerar Cartão
              </button>
              <a href="https://wa.me/55${(a.telefone||'').replace(/\D/g,'')}?text=${encodeURIComponent(mensagemAniversario(a.nome, a.congregacao))}" 
                 target="_blank" 
                 class="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg">
                <i class="fab fa-whatsapp"></i>
              </a>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

function mensagemAniversario(nome, congregacao) {
  const cong = congregacao || 'Pedreira';
  return `Parabéns ${nome}!\n\nA IEAB ${cong} deseja a você um feliz aniversário! Que o Senhor continue abençoando sua vida, renovando suas forças e enchendo seu coração de paz e alegria neste novo ano.\n\nMuitas felicidades! 🎉🙏`;
}

function gerarCartaoAniversario(nome, telefone, congregacao) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  // Carrega o logo e desenha o cartão
  const logo = new Image();
  logo.crossOrigin = 'anonymous';
  logo.onload = function() {
    // Fundo azul com luz
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0c4a6e');
    grad.addColorStop(0.6, '#0369a1');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Luzes suaves
    ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 100, 300, 0, Math.PI * 2);
    ctx.fill();

    // Logo IEAB no topo
    const logoSize = 140;
    ctx.drawImage(logo, (canvas.width - logoSize) / 2, 40, logoSize, logoSize);

    // Título
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 72px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Parabéns', canvas.width / 2, 240);

    // Nome
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px Inter, Arial, sans-serif';
    ctx.fillText(nome, canvas.width / 2, 320);

    // Linha dourada
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 365);
    ctx.lineTo(860, 365);
    ctx.stroke();

    // Mensagem
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '34px Inter, Arial, sans-serif';
    const linhas = [
      'A IEAB ' + (congregacao || 'Pedreira') + ' deseja a você',
      'um feliz aniversário!',
      '',
      'Que o Senhor continue abençoando',
      'sua vida, renovando suas forças',
      'e enchendo seu coração de',
      'paz e alegria neste novo ano.',
      '',
      'Muitas felicidades!'
    ];

    let y = 450;
    linhas.forEach(linha => {
      ctx.fillText(linha, canvas.width / 2, y);
      y += 55;
    });

    // Rodapé
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 38px Inter, Arial, sans-serif';
    ctx.fillText('IEAB ' + (congregacao || 'Pedreira'), canvas.width / 2, 1220);

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '26px Inter, Arial, sans-serif';
    ctx.fillText('Escola Bíblica Dominical', canvas.width / 2, 1275);

    const dataUrl = canvas.toDataURL('image/png');

    abrirModal(
      'Cartão de Aniversário',
      `<div class="text-center">
        <img src="${dataUrl}" class="max-w-full rounded-xl shadow-lg mx-auto mb-4" style="max-height: 480px;" />
        <p class="text-sm text-slate-500">Cartão gerado com a mensagem da IEAB Pedreira</p>
      </div>`,
      `
      <button onclick="baixarCartao('${dataUrl}', '${nome.replace(/'/g, "\\'")}')" 
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary-600 hover:bg-primary-700 text-white">
        <i class="fas fa-download"></i> Baixar Imagem
      </button>
      <button onclick="enviarCartaoWhatsApp('${dataUrl}', '${nome.replace(/'/g, "\'")}', '${telefone}', '${congregacao || ''}')"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-green-600 hover:bg-green-700 text-white">
        <i class="fab fa-whatsapp"></i> Enviar no WhatsApp
      </button>
      <button onclick="fecharModal()" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 hover:bg-slate-50 text-slate-700">
        Fechar
      </button>
      `
    );
  };

  logo.onerror = function() {
    // Se o logo não carregar, gera sem ele
    toast('Logo não carregou, gerando sem logo...', 'info');
    // fallback simples (sem logo)
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0c4a6e');
    grad.addColorStop(0.6, '#0369a1');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 72px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Parabéns', canvas.width / 2, 200);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px Inter, Arial, sans-serif';
    ctx.fillText(nome, canvas.width / 2, 290);
    const dataUrl = canvas.toDataURL('image/png');
    abrirModal('Cartão de Aniversário', `<img src="${dataUrl}" class="max-w-full rounded-xl mx-auto" style="max-height:480px">`, 
      `<button onclick="fecharModal()" class="px-4 py-2 border rounded-lg">Fechar</button>`);
  };

  // Caminho do logo no site
  logo.src = 'assets/logo-ieab.png';
}

function baixarCartao(dataUrl, nome) {
  const link = document.createElement('a');
  link.download = `Parabens_${nome.replace(/\s+/g, '_')}_IEAB.png`;
  link.href = dataUrl;
  link.click();
  toast('Cartão baixado com sucesso!', 'success');
}

function dataURLtoFile(dataUrl, filename) {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new File([u8arr], filename, { type: mime });
}

async function enviarCartaoWhatsApp(dataUrl, nome, telefone, congregacao) {
  const mensagem = mensagemAniversario(nome, congregacao);
  const fileName = `Parabens_${nome.replace(/\s+/g, '_')}_IEAB.png`;
  const file = dataURLtoFile(dataUrl, fileName);

  try {
    if (await compartilharCartaoNoAndroid(dataUrl, fileName, 'Cartão de Aniversário - IEAB', mensagem)) {
      toast('Cartão preparado para compartilhar.', 'success'); return;
    }
  } catch (e) { console.warn('Compartilhamento Android:', e); }
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: 'Cartão de Aniversário - IEAB',
        text: mensagem
      });
      toast('Cartão compartilhado!', 'success');
      return;
    } catch (err) {
      if (err.name === 'AbortError') return; // usuário cancelou
      console.log('Share falhou, usando fallback', err);
    }
  }

  // Fallback: baixa a imagem + abre WhatsApp com o texto
  baixarCartao(dataUrl, nome);
  setTimeout(() => {
    window.open(`https://wa.me/55${telefone}?text=${encodeURIComponent(mensagem)}`, '_blank');
    toast('Imagem baixada! Anexe o cartão no WhatsApp.', 'info');
  }, 600);
}

function mensagemFalta(nome, congregacao) {
  const cong = congregacao || 'IEAB';
  return `😊 Olá, ${nome}!\n\nSentimos sua falta na EBD! Sua presença é muito importante para nós. A Palavra de Deus nos fortalece, nos ensina e nos aproxima ainda mais do Senhor.\n\nEsperamos você na próxima aula, pois há um lugar especial para você entre nós!\n\nQue Deus abençoe sua vida! 🙏📖\n\n— IEAB ${cong} • Escola Bíblica Dominical`;
}

function gerarCartaoFalta(nome, telefone, congregacao) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  const cong = congregacao || 'IEAB';

  const logo = new Image();
  logo.crossOrigin = 'anonymous';
  logo.onload = function() {
    // Fundo acolhedor (verde/azul suave)
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#064e3b');
    grad.addColorStop(0.5, '#0f766e');
    grad.addColorStop(1, '#0e7490');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Luz suave
    ctx.fillStyle = 'rgba(253, 224, 71, 0.12)';
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 80, 280, 0, Math.PI * 2);
    ctx.fill();

    // Logo
    const logoSize = 130;
    ctx.drawImage(logo, (canvas.width - logoSize) / 2, 36, logoSize, logoSize);

    // Título
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sentimos sua falta!', canvas.width / 2, 220);

    // Nome
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px Inter, Arial, sans-serif';
    // quebra nome longo
    const nomeMax = 22;
    if (nome.length > nomeMax) {
      ctx.font = 'bold 40px Inter, Arial, sans-serif';
    }
    ctx.fillText(nome, canvas.width / 2, 295);

    // Linha
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(200, 340);
    ctx.lineTo(880, 340);
    ctx.stroke();

    // Mensagem
    ctx.fillStyle = '#ecfdf5';
    ctx.font = '32px Inter, Arial, sans-serif';
    const linhas = [
      'Sentimos sua falta na EBD!',
      'Sua presença é muito importante',
      'para nós.',
      '',
      'A Palavra de Deus nos fortalece,',
      'nos ensina e nos aproxima',
      'ainda mais do Senhor.',
      '',
      'Esperamos você na próxima aula,',
      'pois há um lugar especial',
      'para você entre nós!',
      '',
      'Que Deus abençoe sua vida!'
    ];
    let y = 410;
    linhas.forEach(function(linha) {
      ctx.fillText(linha, canvas.width / 2, y);
      y += 48;
    });

    // Rodapé congregação
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 36px Inter, Arial, sans-serif';
    ctx.fillText('IEAB ' + cong, canvas.width / 2, 1200);

    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '26px Inter, Arial, sans-serif';
    ctx.fillText('Escola Bíblica Dominical', canvas.width / 2, 1255);

    const dataUrl = canvas.toDataURL('image/png');
    const nomeEsc = nome.replace(/'/g, "\\'");
    const congEsc = (congregacao || '').replace(/'/g, "\\'");

    abrirModal(
      'Cartão de Incentivo',
      `<div class="text-center">
        <img src="${dataUrl}" class="max-w-full rounded-xl shadow-lg mx-auto mb-4" style="max-height: 480px;" />
        <p class="text-sm text-slate-500">Cartão da IEAB ${cong} para ${nome}</p>
      </div>`,
      `
      <button onclick="baixarCartaoFalta('${dataUrl}', '${nomeEsc}')"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary-600 hover:bg-primary-700 text-white">
        <i class="fas fa-download"></i> Baixar
      </button>
      <button onclick="enviarCartaoFaltaWhatsApp('${dataUrl}', '${nomeEsc}', '${telefone}', '${congEsc}')"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-green-600 hover:bg-green-700 text-white">
        <i class="fab fa-whatsapp"></i> Enviar no WhatsApp
      </button>
      <button onclick="fecharModal()" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 hover:bg-slate-50 text-slate-700">
        Fechar
      </button>
      `
    );
  };

  logo.onerror = function() {
    toast('Logo não carregou. Gerando cartão sem logo...', 'info');
    logo.onload();
  };
  logo.src = 'assets/logo-ieab.png';
}

function baixarCartaoFalta(dataUrl, nome) {
  const link = document.createElement('a');
  link.download = `Incentivo_${nome.replace(/\s+/g, '_')}_IEAB.png`;
  link.href = dataUrl;
  link.click();
  toast('Cartão baixado!', 'success');
}

async function enviarCartaoFaltaWhatsApp(dataUrl, nome, telefone, congregacao) {
  const mensagem = mensagemFalta(nome, congregacao);
  const fileName = `Incentivo_${nome.replace(/\s+/g, '_')}_IEAB.png`;
  const file = dataURLtoFile(dataUrl, fileName);

  try {
    if (await compartilharCartaoNoAndroid(dataUrl, fileName, 'Cartão de Incentivo - IEAB', mensagem)) {
      toast('Cartão preparado para compartilhar.', 'success'); return;
    }
  } catch (e) { console.warn('Compartilhamento Android:', e); }
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: 'Cartão de Incentivo - IEAB',
        text: mensagem
      });
      toast('Cartão compartilhado!', 'success');
      return;
    } catch (err) {
      if (err.name === 'AbortError') return;
    }
  }

  baixarCartaoFalta(dataUrl, nome);
  setTimeout(function() {
    window.open('https://wa.me/55' + telefone + '?text=' + encodeURIComponent(mensagem), '_blank');
    toast('Imagem baixada! Anexe o cartão no WhatsApp.', 'info');
  }, 600);
}

function formatarDataBR(iso) {
  if (!iso) return '—';
  const p = String(iso).split('-');
  if (p.length === 3) return p[2] + '/' + p[1] + '/' + p[0];
  return iso;
}

function atualizarDataFalta(alunoId, valor) {
  const a = DB.alunos.find(x => x.id === +alunoId);
  if (!a) return;
  a.ultimaFalta = valor || '';
  if (valor) {
    if (!Array.isArray(a.historicoFaltas)) a.historicoFaltas = [];
    if (!a.historicoFaltas.includes(valor)) a.historicoFaltas.push(valor);
  }
  salvarDB();
  toast('Data da falta atualizada', 'success');
}

function renderFaltas(el) {
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  // só quem tem sequência ativa (faltas >= 1); presença zera e some da lista
  const lista = filtrarPorCongregacao(DB.alunos).filter(a => (a.faltas || 0) >= 1).sort((a, b) => (b.faltas||0) - (a.faltas||0));
  const barra = (typeof barraFiltroCongregacao === 'function') ? barraFiltroCongregacao() : '';
  el.innerHTML = barra + `
    ${lista.length ? table(
      ['Aluno', 'Turma', 'Congregação', 'Faltas', 'Data da falta', 'Ação'],
      lista.map(a => [
        a.nome,
        a.turma,
        a.congregacao,
        `<span class="px-2 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">${a.faltas}</span>`,
        `<input type="date" value="${a.ultimaFalta || ''}" onchange="atualizarDataFalta(${a.id}, this.value)"
          class="px-2 py-1.5 border rounded-lg text-sm text-slate-700" title="Data da última falta" />`,
        `<button onclick="gerarCartaoFalta('${String(a.nome).replace(/'/g, "\\'")}', '${a.telefone || ''}', '${String(a.congregacao || '').replace(/'/g, "\\'")}')"
                 class="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg">
           <i class="fab fa-whatsapp mr-1"></i> Incentivar
         </button>`
      ])
    ) : '<div class="bg-white rounded-xl p-8 text-center text-slate-500">Nenhum alerta 🎉</div>'}`;
}

function renderFiliais(el) {
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  const listaCong = (DB.congregacoes && DB.congregacoes.length) ? DB.congregacoes : DEFAULT_DB.congregacoes;
  el.innerHTML = `<div class="mb-4 text-sm text-slate-600">O administrador visualiza e gerencia <b>Sede</b>, <b>Pedreira</b> e <b>São José</b>.</div>
  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">${listaCong.map(f => {
    const al = DB.alunos.filter(a=>a.congregacao===f.nome).length;
    const tu = DB.turmas.filter(t=>t.congregacao===f.nome).length;
    return `<div class="bg-white rounded-xl shadow-sm border p-5 card-hover"><div class="flex items-center gap-2 mb-3"><i class="fas fa-church text-primary-600"></i>
    <span class="text-xs px-2 py-0.5 rounded-full ${f.status==='Principal'?'bg-primary-100 text-primary-700':'bg-slate-100'}">${f.status}</span></div>
    <h3 class="font-semibold text-lg">${f.nome}</h3><p class="text-sm text-slate-500">${f.cidade}</p>
    <div class="mt-4 flex gap-4 text-sm"><div><b>${al}</b> alunos</div><div><b>${tu}</b> turmas</div></div></div>`;
  }).join('')}</div>
  <div class="bg-white rounded-xl shadow-sm border p-5"><h3 class="font-semibold mb-3">Visão Consolidada</h3>
  <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
  <div class="p-4 bg-slate-50 rounded-lg"><p class="text-2xl font-bold text-primary-700">${DB.alunos.length}</p><p class="text-xs">Alunos</p></div>
  <div class="p-4 bg-slate-50 rounded-lg"><p class="text-2xl font-bold text-emerald-700">${DB.turmas.length}</p><p class="text-xs">Turmas</p></div>
  <div class="p-4 bg-slate-50 rounded-lg"><p class="text-2xl font-bold text-amber-700">3</p><p class="text-xs">Congregações</p></div>
  <div class="p-4 bg-slate-50 rounded-lg"><p class="text-2xl font-bold text-violet-700">${DB.colaboradores.length}</p><p class="text-xs">Colaboradores</p></div></div></div>`;
}

function renderUsuarios(el) {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador') { el.innerHTML='<div class="bg-white rounded-xl border p-6 text-center">Acesso restrito à Assessoria Cristã.</div>'; return; }
  const grupos=[
    {tipo:'Superintendente',congregacao:'Pedreira',email:'pedreira@ieab.com',uid:'DSlB9wG3BYZUUmxHePwNjggcwWG2',nome:'Superintendente Pedreira',label:'Superintendente — Pedreira'},
    {tipo:'Superintendente',congregacao:'São José',email:'saojose@ieab.com',uid:'rLcYN4qspVWsfJKxjkB9jfB31u93',nome:'Superintendente São José',label:'Superintendente — São José'},
    {tipo:'Superintendente',congregacao:'Sede',email:'sede@ieab.com',uid:'PdCMGDvVmeNJTa9XP4pXbNU4saD3',nome:'Superintendente Sede',label:'Superintendente — Sede'},
    ...[['Pedreira','Jovens','jovens.pedreira@ieab.com'],['Pedreira','Adultos','adultos.pedreira@ieab.com'],['Pedreira','Kids','kids.pedreira@ieab.com'],['São José','Jovens','jovens.saojose@ieab.com'],['São José','Adultos','adultos.saojose@ieab.com'],['São José','Kids','kids.saojose@ieab.com'],['Sede','Jovens','jovens.sede@ieab.com'],['Sede','Adultos','adultos.sede@ieab.com'],['Sede','Kids','kids.sede@ieab.com']].map(x=>({tipo:'Professor',congregacao:x[0],turmaNome:x[1],email:x[2],label:x[1]+' — '+x[0]}))
  ];
  window.AVIVA_EQUIPE_PREDEFINIDA=grupos;
  const cards=grupos.map((g,i)=>{
    const opts=g.tipo==='Professor'?'<option value="">Selecione a turma correta...</option>'+(DB.turmas||[]).filter(t=>t.congregacao===g.congregacao).map(t=>'<option value="'+String(t.id)+'" '+(t.nome===g.turmaNome?'selected':'')+'>'+t.nome+' (ID '+t.id+')</option>').join(''):'';
    return '<div class="border rounded-xl p-4 space-y-2"><b>'+g.label+'</b><div class="text-sm text-slate-600">'+g.email+'</div><input id="eq-uid-'+i+'" value="'+(g.uid||'')+'" class="w-full px-3 py-2 border rounded-lg text-sm" placeholder="UID do Firebase Authentication"><input id="eq-nome-'+i+'" value="'+(g.nome||'')+'" class="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Nome da pessoa">'+(g.tipo==='Professor'?'<label class="text-xs text-slate-500">Turma correspondente</label><select id="eq-turma-'+i+'" class="w-full px-3 py-2 border rounded-lg text-sm">'+opts+'</select>':'')+'<button onclick="salvarPerfilEquipe('+i+')" class="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold">Salvar vínculo</button></div>';
  }).join('');
  el.innerHTML='<div class="bg-white rounded-xl shadow-sm border p-5 space-y-4"><div><h3 class="font-semibold text-lg">Acessos individuais da equipe</h3><p class="text-sm text-slate-600 mt-1">Crie cada conta em Firebase Console → Authentication → Users → Add user. Depois copie o UID e vincule aqui. As senhas não são solicitadas nem armazenadas pelo aplicativo.</p></div><div class="rounded-lg border p-3 text-sm"><b>Administrador geral:</b> admin@ieab.com — acesso completo.</div><div class="grid grid-cols-1 lg:grid-cols-2 gap-3">'+cards+'</div><div class="border-t pt-4 space-y-2"><h4 class="font-semibold">Backup completo</h4><p class="text-sm text-slate-600">Baixe uma cópia JSON dos dados atuais do Firestore, incluindo turmas, congregações, chamadas, atividades e perfis da equipe. Guarde o arquivo em local seguro.</p><button onclick="baixarBackupCompleto()" class="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold"><i class="fas fa-download mr-1"></i> Baixar backup completo</button></div><div class="border-t pt-4 space-y-2"><h4 class="font-semibold">Publicação segura</h4><p class="text-sm text-slate-600">Publique os dados isolados por turma e por congregação depois de conferir os cadastros.</p><button onclick="publicarTurmasSeguras()" class="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold">Publicar dados das turmas e congregações</button></div><p class="text-xs text-slate-500">As turmas disponíveis vêm dos cadastros atuais. Se Kids não estiver cadastrado em uma congregação, cadastre-a antes do vínculo.</p></div>';
}
async function salvarPerfilEquipe(indice) {
  if(!CURRENT_USER||CURRENT_USER.nivel!=='Administrador')return toast('Apenas a Assessoria pode criar vínculos.','error');
  const g=window.AVIVA_EQUIPE_PREDEFINIDA&&window.AVIVA_EQUIPE_PREDEFINIDA[indice]; if(!g)return toast('Perfil não encontrado. Atualize a tela.','error');
  const uid=(document.getElementById('eq-uid-'+indice).value||'').trim(), nome=(document.getElementById('eq-nome-'+indice).value||'').trim();
  if(!uid||!nome)return toast('Informe o UID e o nome da pessoa.','error');
  const perfil={uid,nome,email:g.email,nivel:g.tipo,congregacao:g.congregacao,ativo:true,atualizadoEm:new Date().toISOString(),atualizadoPor:CURRENT_USER.email};
  if(g.tipo==='Professor'){
    const id=String(document.getElementById('eq-turma-'+indice).value||''), turma=(DB.turmas||[]).find(t=>String(t.id)===id&&t.congregacao===g.congregacao);
    if(!turma)return toast('Não existe turma cadastrada nesta congregação. Cadastre-a antes de vincular.','error');
    perfil.turmaId=String(turma.id); perfil.turma=turma.nome;
  } else perfil.congregacaoId=chaveCongregacaoAviva(g.congregacao);
  if(!initFirebaseAviva()||!firestoreDb)return toast('Firebase indisponível. Verifique a conexão.','error');
  try{await firestoreDb.collection('avivaebd_usuarios').doc(uid).set(perfil);toast(g.tipo+' vinculado: '+g.email,'success');document.getElementById('eq-uid-'+indice).value='';}
  catch(e){console.error(e);toast('Não foi possível salvar o vínculo. Confira o UID e as regras do Firestore.','error');}
}
async function publicarTurmasSeguras() {
  if(!CURRENT_USER||CURRENT_USER.nivel!=='Administrador')return toast('Apenas a Assessoria pode publicar os dados.','error');
  if(!confirm('Publicar os dados atuais separados por turma e congregação no Firestore?'))return;
  try{toast('Publicando dados...','info');await publicarDadosSeparadosPorTurma();await publicarDadosSeparadosPorCongregacao();toast('Dados separados publicados. Agora conclua os vínculos da equipe.','success');}
  catch(e){console.error(e);toast('Falha ao publicar: '+(e.message||'erro'),'error');}
}

function renderExportar(el) {
  el.innerHTML = `<div class="bg-white rounded-xl shadow-sm border p-6"><h3 class="font-semibold text-lg mb-2">Exportação PDF e Excel</h3>
  <p class="text-sm text-slate-600 mb-6">Downloads reais no navegador.</p>
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
  <button onclick="exportarPDFAlunos()" class="flex items-center gap-4 p-4 border rounded-xl hover:bg-slate-50"><div class="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center"><i class="fas fa-file-pdf text-xl"></i></div><div class="text-left"><p class="font-medium">Alunos (PDF)</p></div></button>
  <button onclick="exportarExcelAlunos()" class="flex items-center gap-4 p-4 border rounded-xl hover:bg-slate-50"><div class="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center"><i class="fas fa-file-excel text-xl"></i></div><div class="text-left"><p class="font-medium">Alunos (Excel)</p></div></button>
  <button onclick="exportarPDFTurmas()" class="flex items-center gap-4 p-4 border rounded-xl hover:bg-slate-50"><div class="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center"><i class="fas fa-file-pdf text-xl"></i></div><div class="text-left"><p class="font-medium">Turmas (PDF)</p></div></button>
  <button onclick="exportarExcelColab()" class="flex items-center gap-4 p-4 border rounded-xl hover:bg-slate-50"><div class="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center"><i class="fas fa-file-excel text-xl"></i></div><div class="text-left"><p class="font-medium">Colaboradores (Excel)</p></div></button></div></div>`;
}

/** Relatório completo em PDF ao encerrar o período (presença, atividades, alunos…) */
function gerarPDFEncerramentoPeriodo(ano) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    toast('Biblioteca PDF não carregou. Tente novamente.', 'error');
    return false;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const anoRef = ano || new Date().getFullYear();
  const agora = new Date().toLocaleString('pt-BR');
  const exportadoPor = (CURRENT_USER && CURRENT_USER.nome) || 'Admin';

  const alunos = DB.alunos || [];
  const turmas = DB.turmas || [];
  const colabs = DB.colaboradores || [];
  const chamadas = DB.chamadas || [];
  const visitantes = DB.visitantes || [];
  const congs = (DB.congregacoes || []).map(c => c.nome);

  function cabecalhoPagina(tituloSecao) {
    doc.setFillColor(3, 105, 161);
    doc.rect(0, 0, 210, 18, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('AvivaEBD / IEAB — Encerramento de período ' + anoRef, 14, 12);
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text(tituloSecao || '', 196, 12, { align: 'right' });
    doc.setTextColor(30, 41, 59);
  }

  function rodape() {
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('Gerado em ' + agora + ' por ' + exportadoPor + '  ·  pág. ' + i + '/' + pageCount, 105, 290, { align: 'center' });
    }
  }

  function garantirEspaco(y, precisa) {
    if (y + precisa > 275) {
      doc.addPage();
      cabecalhoPagina('');
      return 28;
    }
    return y;
  }

  // === CAPA ===
  doc.setFillColor(3, 105, 161);
  doc.rect(0, 0, 210, 297, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont(undefined, 'bold');
  doc.text('RELATÓRIO DE ENCERRAMENTO', 105, 100, { align: 'center' });
  doc.setFontSize(16);
  doc.text('Período ' + anoRef, 105, 115, { align: 'center' });
  doc.setFontSize(12);
  doc.setFont(undefined, 'normal');
  doc.text('Escola Bíblica Dominical — IEAB', 105, 130, { align: 'center' });
  doc.setFontSize(10);
  doc.text('Emitido em ' + agora, 105, 150, { align: 'center' });
  doc.text('Por: ' + exportadoPor, 105, 158, { align: 'center' });
  doc.text('Alunos: ' + alunos.length + '  ·  Turmas: ' + turmas.length + '  ·  Chamadas: ' + chamadas.length, 105, 175, { align: 'center' });

  // === RESUMO POR CONGREGAÇÃO ===
  doc.addPage();
  cabecalhoPagina('Resumo');
  let y = 28;
  doc.setFont(undefined, 'bold');
  doc.setFontSize(14);
  doc.text('1. Resumo geral e por congregação', 14, y);
  y += 10;
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');

  const listaCong = congs.length ? congs : ['Sede', 'Pedreira', 'São José'];
  // totais gerais
  const totPontos = alunos.reduce((s, a) => s + (a.pontos || 0), 0);
  const totFaltas = alunos.reduce((s, a) => s + (a.faltas || 0), 0);
  doc.text('Total de alunos: ' + alunos.length, 14, y); y += 6;
  doc.text('Total de turmas: ' + turmas.length, 14, y); y += 6;
  doc.text('Total de colaboradores: ' + colabs.length, 14, y); y += 6;
  doc.text('Pontos somados (período): ' + totPontos, 14, y); y += 6;
  doc.text('Faltas consecutivas registradas (soma): ' + totFaltas, 14, y); y += 6;
  doc.text('Chamadas salvas: ' + chamadas.length, 14, y); y += 6;
  doc.text('Visitantes cadastrados: ' + visitantes.length, 14, y); y += 12;

  listaCong.forEach(function(nomeCong) {
    y = garantirEspaco(y, 40);
    const al = alunos.filter(a => a.congregacao === nomeCong);
    const tu = turmas.filter(t => t.congregacao === nomeCong);
    const co = colabs.filter(c => c.congregacao === nomeCong);
    const ch = chamadas.filter(c => c.congregacao === nomeCong);
    const pts = al.reduce((s, a) => s + (a.pontos || 0), 0);
    const fl = al.reduce((s, a) => s + (a.faltas || 0), 0);
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.text(nomeCong, 14, y); y += 6;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    doc.text('Alunos: ' + al.length + '  |  Turmas: ' + tu.length + '  |  Colaboradores: ' + co.length, 18, y); y += 5;
    doc.text('Pontos: ' + pts + '  |  Faltas (soma): ' + fl + '  |  Chamadas: ' + ch.length, 18, y); y += 10;
  });

  // === ALUNOS (presença / pontos / faltas) ===
  doc.addPage();
  cabecalhoPagina('Alunos');
  y = 28;
  doc.setFont(undefined, 'bold');
  doc.setFontSize(14);
  doc.text('2. Alunos — pontos, faltas e turma', 14, y);
  y += 8;
  doc.setFontSize(8);
  doc.setFont(undefined, 'bold');
  doc.text('Nome', 14, y);
  doc.text('Turma', 70, y);
  doc.text('Cong.', 110, y);
  doc.text('Pts', 145, y);
  doc.text('Faltas', 160, y);
  doc.text('Últ. falta', 180, y);
  y += 4;
  doc.setDrawColor(200);
  doc.line(14, y, 196, y);
  y += 5;
  doc.setFont(undefined, 'normal');

  const alunosOrd = alunos.slice().sort(function(a, b) {
    const c = (a.congregacao || '').localeCompare(b.congregacao || '');
    if (c) return c;
    return (a.nome || '').localeCompare(b.nome || '');
  });

  alunosOrd.forEach(function(a) {
    y = garantirEspaco(y, 8);
    doc.text(String(a.nome || '').slice(0, 28), 14, y);
    doc.text(String(a.turma || '').slice(0, 18), 70, y);
    doc.text(String(a.congregacao || '').slice(0, 12), 110, y);
    doc.text(String(a.pontos || 0), 145, y);
    doc.text(String(a.faltas || 0), 160, y);
    doc.text(String(a.ultimaFalta || '—').slice(0, 12), 180, y);
    y += 5.5;
  });

  // === CHAMADAS (presença e atividades) ===
  doc.addPage();
  cabecalhoPagina('Chamadas');
  y = 28;
  doc.setFont(undefined, 'bold');
  doc.setFontSize(14);
  doc.text('3. Chamadas — presença e atividades', 14, y);
  y += 8;
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);

  if (!chamadas.length) {
    doc.text('Nenhuma chamada salva neste período.', 14, y);
  } else {
    const chOrd = chamadas.slice().sort(function(a, b) {
      return String(a.data || '').localeCompare(String(b.data || ''));
    });
    chOrd.forEach(function(ch) {
      y = garantirEspaco(y, 28);
      const regs = ch.registros || [];
      const presentes = regs.filter(r => r.presente).length;
      const ausentes = regs.filter(r => !r.presente).length;
      const comAtiv = regs.filter(r => r.atividades).length;
      doc.setFont(undefined, 'bold');
      doc.setFontSize(10);
      doc.text((ch.data || '—') + '  ·  ' + (ch.turmaNome || 'Turma') + '  ·  ' + (ch.congregacao || ''), 14, y);
      y += 5;
      doc.setFont(undefined, 'normal');
      doc.setFontSize(8);
      doc.text('Presentes: ' + presentes + '  |  Ausentes: ' + ausentes + '  |  Com atividades: ' + comAtiv + '  |  Visitantes na faixa: ' + (ch.visitantes || 0), 14, y);
      y += 5;
      // lista resumida dos ausentes
      const ausList = regs.filter(r => !r.presente).map(r => r.nome).filter(Boolean);
      if (ausList.length) {
        const linhas = doc.splitTextToSize('Ausentes: ' + ausList.join(', '), 180);
        doc.text(linhas, 14, y);
        y += linhas.length * 4 + 4;
      } else {
        y += 4;
      }
    });
  }

  // === COLABORADORES ===
  doc.addPage();
  cabecalhoPagina('Colaboradores');
  y = 28;
  doc.setFont(undefined, 'bold');
  doc.setFontSize(14);
  doc.text('4. Colaboradores', 14, y);
  y += 8;
  doc.setFontSize(8);
  doc.setFont(undefined, 'bold');
  doc.text('Nome', 14, y);
  doc.text('Função', 70, y);
  doc.text('Turma', 120, y);
  doc.text('Congregação', 155, y);
  y += 4;
  doc.line(14, y, 196, y);
  y += 5;
  doc.setFont(undefined, 'normal');
  colabs.forEach(function(c) {
    y = garantirEspaco(y, 7);
    doc.text(String(c.nome || '').slice(0, 28), 14, y);
    doc.text(String(c.funcao || '').slice(0, 22), 70, y);
    doc.text(String(c.turma || '').slice(0, 16), 120, y);
    doc.text(String(c.congregacao || '').slice(0, 16), 155, y);
    y += 5.5;
  });

  // === TURMAS ===
  y = garantirEspaco(y, 30);
  y += 6;
  doc.setFont(undefined, 'bold');
  doc.setFontSize(14);
  doc.text('5. Turmas', 14, y);
  y += 8;
  doc.setFontSize(8);
  doc.text('Nome', 14, y);
  doc.text('Faixa', 70, y);
  doc.text('Congregação', 120, y);
  doc.text('Alunos', 170, y);
  y += 4;
  doc.line(14, y, 196, y);
  y += 5;
  doc.setFont(undefined, 'normal');
  turmas.forEach(function(t) {
    y = garantirEspaco(y, 7);
    const nAl = alunos.filter(a => a.turma === t.nome && a.congregacao === t.congregacao).length;
    doc.text(String(t.nome || '').slice(0, 28), 14, y);
    doc.text(String(t.faixa || '').slice(0, 22), 70, y);
    doc.text(String(t.congregacao || '').slice(0, 16), 120, y);
    doc.text(String(nAl), 170, y);
    y += 5.5;
  });

  // === VISITANTES ===
  if (visitantes.length) {
    doc.addPage();
    cabecalhoPagina('Visitantes');
    y = 28;
    doc.setFont(undefined, 'bold');
    doc.setFontSize(14);
    doc.text('6. Visitantes do período', 14, y);
    y += 8;
    doc.setFontSize(8);
    doc.text('Nome', 14, y);
    doc.text('Turma', 70, y);
    doc.text('Cong.', 110, y);
    doc.text('Data', 145, y);
    doc.text('Origem', 170, y);
    y += 4;
    doc.line(14, y, 196, y);
    y += 5;
    doc.setFont(undefined, 'normal');
    visitantes.forEach(function(v) {
      y = garantirEspaco(y, 7);
      doc.text(String(v.nome || '').slice(0, 28), 14, y);
      doc.text(String(v.turma || '').slice(0, 18), 70, y);
      doc.text(String(v.congregacao || '').slice(0, 12), 110, y);
      doc.text(String(v.data || '').slice(0, 12), 145, y);
      doc.text(String(v.origem || '').slice(0, 14), 170, y);
      y += 5.5;
    });
  }

  // === RANKING / DESTAQUES ===
  doc.addPage();
  cabecalhoPagina('Destaques');
  y = 28;
  doc.setFont(undefined, 'bold');
  doc.setFontSize(14);
  doc.text('7. Destaques do período', 14, y);
  y += 10;
  doc.setFontSize(10);
  const topPontos = alunos.slice().sort((a, b) => (b.pontos || 0) - (a.pontos || 0)).slice(0, 10);
  doc.text('Top 10 — mais pontos', 14, y);
  y += 6;
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  topPontos.forEach(function(a, i) {
    y = garantirEspaco(y, 6);
    doc.text((i + 1) + '. ' + a.nome + ' — ' + (a.pontos || 0) + ' pts (' + (a.turma || '') + ' / ' + (a.congregacao || '') + ')', 14, y);
    y += 5;
  });
  y += 8;
  doc.setFont(undefined, 'bold');
  doc.setFontSize(10);
  const comFaltas = alunos.filter(a => (a.faltas || 0) >= 2).sort((a, b) => (b.faltas || 0) - (a.faltas || 0));
  doc.text('Atenção — faltas consecutivas (≥ 2)', 14, y);
  y += 6;
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  if (!comFaltas.length) {
    doc.text('Nenhum aluno com 2 ou mais faltas consecutivas.', 14, y);
  } else {
    comFaltas.forEach(function(a) {
      y = garantirEspaco(y, 6);
      doc.text(a.nome + ' — ' + a.faltas + ' faltas (última: ' + (a.ultimaFalta || '—') + ') — ' + (a.congregacao || ''), 14, y);
      y += 5;
    });
  }

  rodape();
  salvarPDFComCompatibilidade(doc, 'relatorio-encerramento-' + anoRef + '-avivaebd.pdf');
  return true;
}

async function salvarArquivoAndroid(nome, base64, mimeType) {
  const plugins = window.Capacitor && window.Capacitor.Plugins;
  const fs = plugins && plugins.Filesystem;
  if (!fs || !window.Capacitor.isNativePlatform || !window.Capacitor.isNativePlatform()) return false;
  const resultado = await fs.writeFile({ path: 'AvivaEBD/' + nome, data: base64, directory: 'DOCUMENTS', recursive: true });
  return resultado && resultado.uri ? resultado.uri : true;
}
async function salvarPDFComCompatibilidade(doc, nome) {
  try {
    const plugins = window.Capacitor && window.Capacitor.Plugins;
    if (plugins && plugins.Filesystem && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
      const dataUri = doc.output('datauristring');
      await salvarArquivoAndroid(nome, dataUri.substring(dataUri.indexOf(',') + 1), 'application/pdf');
      toast('PDF salvo em Documentos/AvivaEBD no aparelho.', 'success');
    } else { doc.save(nome); toast('PDF gerado.', 'success'); }
  } catch (e) { console.error('Salvar PDF:', e); toast('Falha ao salvar PDF: ' + (e.message || 'erro'), 'error'); }
}
async function salvarExcelComCompatibilidade(wb, nome) {
  try {
    const plugins = window.Capacitor && window.Capacitor.Plugins;
    if (plugins && plugins.Filesystem && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
      await salvarArquivoAndroid(nome, XLSX.write(wb, { bookType: 'xlsx', type: 'base64' }), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      toast('Excel salvo em Documentos/AvivaEBD no aparelho.', 'success');
    } else { XLSX.writeFile(wb, nome); toast('Excel gerado.', 'success'); }
  } catch (e) { console.error('Salvar Excel:', e); toast('Falha ao salvar Excel: ' + (e.message || 'erro'), 'error'); }
}
async function compartilharCartaoNoAndroid(dataUrl, fileName, title, message) {
  const plugins = window.Capacitor && window.Capacitor.Plugins;
  const fs = plugins && plugins.Filesystem, share = plugins && plugins.Share;
  if (!fs || !share || !window.Capacitor.isNativePlatform || !window.Capacitor.isNativePlatform()) return false;
  const resultado = await fs.writeFile({ path: 'AvivaEBD/' + fileName, data: dataUrl.substring(dataUrl.indexOf(',') + 1), directory: 'CACHE', recursive: true });
  if (!resultado || !resultado.uri) throw new Error('Não foi possível preparar a imagem.');
  await share.share({ title, text: message, files: [resultado.uri], dialogTitle: 'Compartilhar cartão' });
  return true;
}

function exportarPDFAlunos() {
  const { jsPDF } = window.jspdf; const doc = new jsPDF();
  const lista = filtrarPorCongregacao(DB.alunos);
  doc.setFontSize(16); doc.text('AvivaEBD / IEAB — Alunos', 14, 18);
  doc.setFontSize(10); doc.text(new Date().toLocaleString('pt-BR') + ' • ' + lista.length + ' registros', 14, 26);
  let y = 36; doc.setFont(undefined,'bold'); doc.text('Nome',14,y); doc.text('Turma',70,y); doc.text('Congregação',110,y); doc.text('Pontos',155,y); doc.setFont(undefined,'normal'); y+=7;
  lista.forEach(a => { if(y>280){doc.addPage();y=20;} doc.text(String(a.nome).substring(0,28),14,y); doc.text(String(a.turma).substring(0,18),70,y); doc.text(a.congregacao,110,y); doc.text(String(a.pontos),155,y); y+=7; });
  salvarPDFComCompatibilidade(doc, 'Alunos_AvivaEBD.pdf'); toast('PDF baixado!','success');
}
function exportarPDFTurmas() {
  const { jsPDF } = window.jspdf; const doc = new jsPDF();
  const lista = filtrarPorCongregacao(DB.turmas);
  doc.setFontSize(16); doc.text('AvivaEBD / IEAB — Turmas', 14, 18); let y=30;
  lista.forEach(t => { doc.text(`${t.nome} | ${t.departamento} | ${t.congregacao}`,14,y); y+=8; });
  salvarPDFComCompatibilidade(doc, 'Turmas_AvivaEBD.pdf'); toast('PDF baixado!','success');
}

function exportarExcelAlunos() {
  const lista = filtrarPorCongregacao(DB.alunos);
  const data = lista.map(a => ({ Nome:a.nome, Turma:a.turma, Congregação:a.congregacao, Idade:a.idade, Telefone:a.telefone, Pontos:a.pontos, Faltas:a.faltas }));
  const ws = XLSX.utils.json_to_sheet(data); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Alunos');
  salvarExcelComCompatibilidade(wb, 'Alunos_AvivaEBD.xlsx'); toast('Excel baixado!','success');
}
function exportarExcelColab() {
  const lista = filtrarPorCongregacao(DB.colaboradores);
  const data = lista.map(c => ({ Nome:c.nome, Função:c.funcao, Turma:c.turma, Congregação:c.congregacao, Telefone:c.telefone }));
  const ws = XLSX.utils.json_to_sheet(data); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Colaboradores');
  salvarExcelComCompatibilidade(wb, 'Colaboradores_AvivaEBD.xlsx'); toast('Excel baixado!','success');
}

function renderWhatsApp(el) {
  const al = filtrarPorCongregacao(DB.alunos), co = filtrarPorCongregacao(DB.colaboradores);
  el.innerHTML = `<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
  <div class="bg-white rounded-xl shadow-sm border p-5"><h3 class="font-semibold mb-4">Alunos</h3><div class="space-y-2 max-h-96 overflow-y-auto">${al.map(a=>`<div class="flex justify-between py-2 border-b"><div><p class="font-medium text-sm">${a.nome}</p><p class="text-xs text-slate-500">${a.turma}</p></div><a href="https://wa.me/55${a.telefone}" target="_blank" class="px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg"><i class="fab fa-whatsapp"></i></a></div>`).join('')}</div></div>
  <div class="bg-white rounded-xl shadow-sm border p-5"><h3 class="font-semibold mb-4">Colaboradores</h3><div class="space-y-2 max-h-96 overflow-y-auto">${co.map(c=>`<div class="flex justify-between py-2 border-b"><div><p class="font-medium text-sm">${c.nome}</p><p class="text-xs text-slate-500">${c.funcao}</p></div><a href="https://wa.me/55${c.telefone}" target="_blank" class="px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg"><i class="fab fa-whatsapp"></i></a></div>`).join('')}</div></div></div>`;
}

function renderHistorico(el) {
  const alunos = filtrarPorCongregacao(DB.alunos);
  if (!alunos.length) {
    el.innerHTML = '<div class="bg-white rounded-xl border p-8 text-center text-slate-500">Nenhum aluno cadastrado.</div>';
    return;
  }
  el.innerHTML = `<div class="bg-white rounded-xl shadow-sm border p-5 mb-6">
    <label class="text-sm font-medium text-slate-600">Selecione o aluno</label>
    <select id="hist-aluno" class="mt-1 block w-full max-w-md px-3 py-2 border rounded-lg text-sm" onchange="atualizarPainelHistorico()">
      ${alunos.map(a => `<option value="${a.id}">${a.nome} — ${a.turma} (${a.congregacao})</option>`).join('')}
    </select>
  </div>
  <div id="hist-painel"></div>`;
  atualizarPainelHistorico();
}

function atualizarPainelHistorico() {
  const sel = document.getElementById('hist-aluno');
  const painel = document.getElementById('hist-painel');
  if (!sel || !painel) return;
  const aluno = DB.alunos.find(a => a.id === +sel.value) || filtrarPorCongregacao(DB.alunos)[0];
  if (!aluno) {
    painel.innerHTML = '<div class="bg-white rounded-xl border p-6 text-slate-500">Aluno não encontrado.</div>';
    return;
  }
  const pontos = aluno.pontos || 0;
  const faltas = aluno.faltas || 0;
  const ultimaFalta = aluno.ultimaFalta || '—';
  // gráfico simples a partir dos pontos (variação ilustrativa ligada ao aluno)
  const base = Math.max(5, Math.min(50, pontos));
  const serie = [Math.max(0, base - 12), Math.max(0, base - 8), Math.max(0, base - 4), base, Math.max(0, base - 2), base + Math.min(8, faltas)];

  painel.innerHTML = `<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div class="bg-white rounded-xl shadow-sm border p-5">
      <div class="flex items-center gap-3 mb-4">
        <div class="w-14 h-14 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xl font-bold">${(aluno.nome || '?')[0]}</div>
        <div>
          <h3 class="font-semibold text-lg">${aluno.nome}</h3>
          <p class="text-sm text-slate-500">${aluno.turma || ''} • ${aluno.congregacao || ''}</p>
        </div>
      </div>
      <div class="space-y-2 text-sm">
        <div class="flex justify-between"><span class="text-slate-500">Pontos</span><b class="text-primary-700">${pontos}</b></div>
        <div class="flex justify-between"><span class="text-slate-500">Faltas consecutivas</span><span class="${faltas >= 2 ? 'text-rose-600 font-semibold' : ''}">${faltas}</span></div>
        <div class="flex justify-between"><span class="text-slate-500">Última falta</span><span>${ultimaFalta}</span></div>
        <div class="flex justify-between"><span class="text-slate-500">Telefone</span><span>${aluno.telefone || '—'}</span></div>
        <div class="flex justify-between"><span class="text-slate-500">Aniversário</span><span>${aluno.aniversario || '—'}</span></div>
      </div>
    </div>
    <div class="lg:col-span-2 bg-white rounded-xl shadow-sm border p-5">
      <h3 class="font-semibold mb-4">Participação — ${aluno.nome}</h3>
      <canvas id="chartHistorico" height="160"></canvas>
    </div>
  </div>`;

  setTimeout(() => {
    const canvas = document.getElementById('chartHistorico');
    if (!canvas) return;
    if (charts.historico) charts.historico.destroy();
    charts.historico = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['Ago', 'Set', 'Out', 'Nov', 'Dez', 'Jan'],
        datasets: [{ data: serie, backgroundColor: '#0284c7' }]
      },
      options: { responsive: true, plugins: { legend: { display: false } } }
    });
  }, 50);
}

function renderSuporte(el) {
  const isAdmin = CURRENT_USER && CURRENT_USER.nivel === 'Administrador';
  const tel = ((DB.suporteWhatsApp || '') + '').replace(/\D/g, '');
  const telFmt = tel ? (tel.length >= 11 ? '(' + tel.slice(0,2) + ') ' + tel.slice(2,7) + '-' + tel.slice(7) : tel) : '';
  const waLink = tel ? ('https://wa.me/55' + tel + '?text=' + encodeURIComponent('Olá! Preciso de suporte no AvivaEBD (IEAB).')) : '';

  el.innerHTML = `<div class="max-w-2xl mx-auto">
  <div class="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-8 text-white text-center mb-6">
    <img src="assets/logo-ieab.png" class="w-16 h-16 mx-auto mb-4 object-contain" onerror="this.style.display='none'" />
    <h2 class="text-2xl font-bold mb-2">Suporte Técnico</h2>
    <p class="text-primary-100">Atendimento com a Assessoria Cristã — IEAB / AvivaEBD</p>
  </div>

  ${isAdmin ? `
  <div class="bg-white rounded-xl shadow-sm border p-6 mb-4">
    <p class="font-semibold text-slate-800 mb-1"><i class="fab fa-whatsapp text-green-600 mr-2"></i>WhatsApp de suporte (Admin)</p>
    <p class="text-sm text-slate-500 mb-3">Cadastre o número da Assessoria. As congregações verão o botão para falar com vocês.</p>
    <label class="text-xs font-medium text-slate-600">Número com DDD (só números)</label>
    <input id="suporte-wa" value="${tel}" class="w-full mt-1 px-3 py-2 border rounded-lg text-sm" placeholder="11999999999" maxlength="13" />
    <button onclick="salvarSuporteWhatsApp()" class="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg">
      <i class="fas fa-save"></i> Salvar WhatsApp de suporte
    </button>
  </div>` : ''}

  <div class="bg-white rounded-xl shadow-sm border p-6">
    <div class="flex gap-4 p-4 bg-slate-50 rounded-lg items-start">
      <i class="fab fa-whatsapp text-2xl text-green-600 mt-0.5"></i>
      <div class="flex-1">
        <p class="font-medium">Falar com a Assessoria Cristã</p>
        ${tel ? `
          <p class="text-sm text-slate-600 mt-1">WhatsApp: <b>${telFmt}</b></p>
          <a href="${waLink}" target="_blank" rel="noopener"
             class="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg font-medium">
            <i class="fab fa-whatsapp"></i> Abrir WhatsApp de suporte
          </a>
        ` : `
          <p class="text-sm text-amber-700 mt-1">O Admin ainda não cadastrou o WhatsApp de suporte.</p>
          ${isAdmin ? '<p class="text-xs text-slate-500 mt-1">Preencha o número acima e salve.</p>' : '<p class="text-xs text-slate-500 mt-1">Peça à Assessoria Cristã para cadastrar em Suporte.</p>'}
        `}
      </div>
    </div>
  </div>
  </div>`;
}

function salvarSuporteWhatsApp() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador') {
    toast('Apenas o Admin pode alterar o WhatsApp de suporte.', 'error');
    return;
  }
  const el = document.getElementById('suporte-wa');
  const tel = ((el && el.value) || '').replace(/\D/g, '');
  if (tel && tel.length < 10) {
    toast('Informe um número válido com DDD (10 ou 11 dígitos).', 'error');
    return;
  }
  DB.suporteWhatsApp = tel;
  salvarDB();
  toast(tel ? 'WhatsApp de suporte salvo!' : 'WhatsApp de suporte removido.', 'success');
  if (typeof mostrarTela === 'function') mostrarTela('suporte');
}



/**
 * Exportação manual de segurança para o plano Spark.
 * Executada apenas pela conta admin autenticada; não exporta senhas do Firebase Auth.
 */
async function baixarBackupCompleto() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador' ||
      !firebase || !firebase.auth || !firebase.auth().currentUser) {
    toast('Somente a Assessoria autenticada pode gerar o backup.', 'error');
    return;
  }
  if (!initFirebaseAviva() || !firestoreDb) {
    toast('Firebase indisponível. Confira a conexão e tente novamente.', 'error');
    return;
  }
  if (!confirm('Gerar e baixar uma cópia dos dados do AvivaEBD? Isso apenas lê os dados; não altera o sistema.')) return;

  const lerColecao = async function(nome) {
    const snap = await firestoreDb.collection(nome).get();
    const itens = [];
    snap.forEach(function(doc) { itens.push({ id: doc.id, dados: doc.data() }); });
    return itens;
  };
  const lerSubcolecao = async function(ref, nome) {
    const snap = await ref.collection(nome).get();
    const itens = [];
    snap.forEach(function(doc) { itens.push({ id: doc.id, dados: doc.data() }); });
    return itens;
  };
  const serializar = function(valor) {
    if (valor && typeof valor.toDate === 'function') return valor.toDate().toISOString();
    if (Array.isArray(valor)) return valor.map(serializar);
    if (valor && typeof valor === 'object') {
      const saida = {};
      Object.keys(valor).forEach(function(k) { saida[k] = serializar(valor[k]); });
      return saida;
    }
    return valor;
  };

  try {
    toast('Lendo os dados do Firestore para o backup...', 'info');
    const backup = {
      sistema: 'AvivaEBD 2.0 — IEAB',
      tipo: 'backup-json',
      geradoEm: new Date().toISOString(),
      geradoPor: CURRENT_USER.email,
      projetoFirebase: (typeof FIREBASE_CONFIG !== 'undefined' && FIREBASE_CONFIG.projectId) || 'não identificado',
      observacao: 'Este arquivo não contém senhas do Firebase Authentication.',
      firestore: {}
    };

    // Dados gerais e registros legados.
    const colecoes = ['avivaebd', 'avivaebd_chamadas', 'avivaebd_atividades', 'avivaebd_usuarios', 'avivaebd_congregacoes'];
    for (const nome of colecoes) backup.firestore[nome] = await lerColecao(nome);

    // Dados separados por turma e suas subcoleções.
    backup.firestore.avivaebd_turmas = [];
    const turmasSnap = await firestoreDb.collection('avivaebd_turmas').get();
    for (const doc of turmasSnap.docs) {
      const ref = firestoreDb.collection('avivaebd_turmas').doc(doc.id);
      backup.firestore.avivaebd_turmas.push({
        id: doc.id,
        dados: doc.data(),
        chamadas: await lerSubcolecao(ref, 'chamadas'),
        atividades: await lerSubcolecao(ref, 'atividades')
      });
    }

    const texto = JSON.stringify(serializar(backup), null, 2);
    const blob = new Blob([texto], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dataNome = new Date().toISOString().replace(/[:.]/g, '-');
    link.href = url;
    link.download = 'backup-avivaebd-' + dataNome + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function() { URL.revokeObjectURL(url); }, 1500);

    const totais = colecoes.reduce(function(total, nome) {
      return total + ((backup.firestore[nome] || []).length);
    }, 0);
    toast('Backup gerado e download solicitado. Confira a pasta Downloads.', 'success');
    abrirModal(
      'Backup gerado',
      '<div class="space-y-2 text-sm"><p class="text-emerald-700 font-semibold">O arquivo JSON foi preparado para download.</p><p>Turmas separadas: <b>' + backup.firestore.avivaebd_turmas.length + '</b></p><p>Documentos nas demais coleções: <b>' + totais + '</b></p><p class="text-slate-600">Confirme se o arquivo apareceu na pasta Downloads e guarde uma segunda cópia em outro local seguro.</p><p class="text-xs text-slate-500">As senhas do Firebase Authentication não são exportadas por este procedimento.</p></div>',
      '<button onclick="fecharModal()" class="px-4 py-2 rounded-lg border">Fechar</button>'
    );
  } catch (e) {
    console.error('Backup AvivaEBD falhou:', e);
    toast('Backup não concluído: ' + ((e && e.message) || 'erro de leitura do Firestore'), 'error');
  }
}
