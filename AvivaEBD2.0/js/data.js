// AvivaEBD / IEAB - Dados e persistência
const DEFAULT_DB = {
  congregacoes: [
    { id: 1, nome: "Sede", cidade: "São Paulo", status: "Principal" },
    { id: 2, nome: "Pedreira", cidade: "Pedreira", status: "Ativa" },
    { id: 3, nome: "São José", cidade: "São José dos Campos", status: "Ativa" }
  ],
  turmas: [
    { id: 1, nome: "Primários", departamento: "Infantil", faixa: "7-9 anos", professor: "Ana Silva", congregacao: "Sede", status: "Ativa" },
    { id: 2, nome: "Juniores", departamento: "Infantil", faixa: "10-12 anos", professor: "Carlos Mendes", congregacao: "Sede", status: "Ativa" },
    { id: 3, nome: "Adolescentes", departamento: "Jovens", faixa: "13-15 anos", professor: "Juliana Costa", congregacao: "Sede", status: "Ativa" },
    { id: 4, nome: "Jovens", departamento: "Jovens", faixa: "16-25 anos", professor: "Pedro Alves", congregacao: "Sede", status: "Ativa" },
    { id: 5, nome: "Adultos", departamento: "Adultos", faixa: "26-55 anos", professor: "Maria Oliveira", congregacao: "Sede", status: "Ativa" },
    { id: 6, nome: "Senhoras", departamento: "Adultos", faixa: "Feminino 30+", professor: "Helena Santos", congregacao: "Pedreira", status: "Ativa" },
    { id: 7, nome: "Casais", departamento: "Casais", faixa: "Casados", professor: "Ricardo & Paula", congregacao: "Pedreira", status: "Ativa" },
    { id: 8, nome: "Jovens", departamento: "Jovens", faixa: "16-25 anos", professor: "Lucas Rocha", congregacao: "São José", status: "Ativa" },
    { id: 9, nome: "Adultos", departamento: "Adultos", faixa: "26+", professor: "Fernanda Lima", congregacao: "São José", status: "Ativa" }
  ],
  alunos: [
    { id: 1, nome: "Lucas Pereira", turma: "Jovens", congregacao: "Sede", idade: 19, telefone: "11999990001", email: "lucas@email.com", aniversario: "15/03", faltas: 0, pontos: 42, status: "Ativo" },
    { id: 2, nome: "Mariana Souza", turma: "Adolescentes", congregacao: "Sede", idade: 14, telefone: "11999990002", email: "mariana@email.com", aniversario: "22/07", faltas: 1, pontos: 38, status: "Ativo" },
    { id: 3, nome: "Gabriel Lima", turma: "Primários", congregacao: "Sede", idade: 8, telefone: "11999990003", email: "", aniversario: "10/10", faltas: 0, pontos: 45, status: "Ativo" },
    { id: 4, nome: "Beatriz Rocha", turma: "Senhoras", congregacao: "Pedreira", idade: 42, telefone: "11999990004", email: "bia@email.com", aniversario: "05/01", faltas: 2, pontos: 30, status: "Ativo" },
    { id: 5, nome: "Rafael Costa", turma: "Adultos", congregacao: "Sede", idade: 34, telefone: "11999990005", email: "rafael@email.com", aniversario: "18/11", faltas: 0, pontos: 50, status: "Ativo" },
    { id: 6, nome: "Sofia Martins", turma: "Juniores", congregacao: "Sede", idade: 11, telefone: "11999990006", email: "", aniversario: "30/09", faltas: 3, pontos: 22, status: "Ativo" },
    { id: 7, nome: "Thiago Nunes", turma: "Jovens", congregacao: "Sede", idade: 22, telefone: "11999990007", email: "thiago@email.com", aniversario: "12/04", faltas: 0, pontos: 48, status: "Ativo" },
    { id: 8, nome: "Camila Dias", turma: "Casais", congregacao: "Pedreira", idade: 29, telefone: "11999990008", email: "camila@email.com", aniversario: "08/12", faltas: 1, pontos: 35, status: "Ativo" },
    { id: 9, nome: "Eduardo Barbosa", turma: "Adultos", congregacao: "São José", idade: 45, telefone: "11999990009", email: "", aniversario: "25/06", faltas: 0, pontos: 40, status: "Ativo" },
    { id: 10, nome: "Isabela Freitas", turma: "Jovens", congregacao: "São José", idade: 20, telefone: "11999990010", email: "isa@email.com", aniversario: "03/08", faltas: 4, pontos: 18, status: "Ativo" },
    { id: 11, nome: "João Pedro", turma: "Adultos", congregacao: "Pedreira", idade: 38, telefone: "11999990011", email: "jp@email.com", aniversario: "19/02", faltas: 0, pontos: 36, status: "Ativo" },
    { id: 12, nome: "Larissa Mendes", turma: "Senhoras", congregacao: "Pedreira", idade: 51, telefone: "11999990012", email: "", aniversario: "27/05", faltas: 2, pontos: 28, status: "Ativo" }
  ],
  colaboradores: [
    { id: 1, nome: "Ana Silva", funcao: "Professora", turma: "Primários", congregacao: "Sede", telefone: "11988880001", email: "ana@ieab.com", status: "Ativo" },
    { id: 2, nome: "Carlos Mendes", funcao: "Professor", turma: "Juniores", congregacao: "Sede", telefone: "11988880002", email: "carlos@ieab.com", status: "Ativo" },
    { id: 3, nome: "Juliana Costa", funcao: "Professora", turma: "Adolescentes", congregacao: "Sede", telefone: "11988880003", email: "juliana@ieab.com", status: "Ativo" },
    { id: 4, nome: "Pedro Alves", funcao: "Professor", turma: "Jovens", congregacao: "Sede", telefone: "11988880004", email: "pedro@ieab.com", status: "Ativo" },
    { id: 5, nome: "Maria Oliveira", funcao: "Coordenadora", turma: "Adultos", congregacao: "Sede", telefone: "11988880005", email: "maria@ieab.com", status: "Ativo" },
    { id: 6, nome: "Helena Santos", funcao: "Professora", turma: "Senhoras", congregacao: "Pedreira", telefone: "11988880006", email: "helena@ieab.com", status: "Ativo" },
    { id: 7, nome: "Ricardo Lima", funcao: "Secretário", turma: "-", congregacao: "Sede", telefone: "11988880007", email: "ricardo@ieab.com", status: "Ativo" },
    { id: 8, nome: "Paula Ferreira", funcao: "Superintendente", turma: "-", congregacao: "Sede", telefone: "11988880008", email: "paula@ieab.com", status: "Ativo" },
    { id: 9, nome: "Lucas Rocha", funcao: "Professor", turma: "Jovens", congregacao: "São José", telefone: "11988880009", email: "lucas.r@ieab.com", status: "Ativo" },
    { id: 10, nome: "Fernanda Lima", funcao: "Professora", turma: "Adultos", congregacao: "São José", telefone: "11988880010", email: "fernanda@ieab.com", status: "Ativo" }
  ],
  visitantes: [
    { id: 1, nome: "João Visitante", turma: "Adultos", congregacao: "Sede", data: "05/10/2026", origem: "Indicação", telefone: "11977770001" },
    { id: 2, nome: "Família Silva", turma: "Casais", congregacao: "Pedreira", data: "28/09/2026", origem: "Culto", telefone: "11977770002" },
    { id: 3, nome: "Pedro Novo", turma: "Jovens", congregacao: "São José", data: "12/09/2026", origem: "Amigo", telefone: "11977770003" }
  ],
  usuarios: [
    { id: 1, nome: "Assessoria Cristã", email: "admin@ieab.com", senha: "admin123", nivel: "Administrador", congregacao: "Todas" },
    { id: 2, nome: "Sede", email: "sede@ieab.com", senha: "sede123", nivel: "Sede", congregacao: "Sede" },
    { id: 3, nome: "Pedreira", email: "pedreira@ieab.com", senha: "ped123", nivel: "Pedreira", congregacao: "Pedreira" },
    { id: 4, nome: "São José", email: "saojose@ieab.com", senha: "sj123", nivel: "São José", congregacao: "São José" }
  ],
  niveisPermissao: [
    { nivel: "Administrador", desc: "Acesso total a todas as congregações e funções (Assessoria Cristã)" },
    { nivel: "Sede", desc: "Gestão completa da congregação Sede" },
    { nivel: "Pedreira", desc: "Gestão completa da congregação Pedreira" },
    { nivel: "São José", desc: "Gestão completa da congregação São José" }
  ],
  chamadas: [],
  atividadesAluno: [],
  suporteWhatsApp: "",
  criteriosAvaliacao: ["Presença", "Atividades"],
  certificadosModelos: [
    "Modelo Clássico Dourado", "Modelo Moderno Azul", "Modelo Infantil Colorido",
    "Modelo Jovens", "Modelo Adultos", "Modelo Senhoras", "Modelo Casais",
    "Modelo Coordenadores", "Modelo Professores", "Modelo Especial Anual"
  ],
  nextIds: { turmas: 10, alunos: 13, colaboradores: 11, visitantes: 4, usuarios: 6, atividadesAluno: 1 }
};

let DB = JSON.parse(JSON.stringify(DEFAULT_DB));
// Recupera dados locais salvos no aparelho antes de buscar a nuvem.
try {
  const dadosLocais = localStorage.getItem('avivaebd_ieab_db');
  if (dadosLocais) {
    const recuperados = JSON.parse(dadosLocais);
    if (recuperados && typeof recuperados === 'object' && !Array.isArray(recuperados)) {
      DB = Object.assign(DB, recuperados);
    }
  }
} catch (e) {
  console.warn('Falha ao restaurar dados locais:', e);
}
let CURRENT_USER = null;

/**
 * Persiste imediatamente no aparelho e solicita sincronização com o Firestore.
 * Os formulários chamavam salvarDB(), mas a função não existia, impedindo os cadastros.
 */
function salvarDB() {
  try {
    localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB));
  } catch (e) {
    console.error('Não foi possível salvar os dados localmente:', e);
    if (typeof toast === 'function') toast('Não foi possível salvar neste aparelho. Verifique o espaço disponível.', 'error');
    return false;
  }
  if (CURRENT_USER && typeof firebaseConfigOk === 'function' && firebaseConfigOk()) {
    const tarefa = CURRENT_USER.nivel === 'Administrador'
      ? sincronizarNuvem()
      : (CURRENT_USER.nivel === 'Professor' ? salvarDadosDaTurmaProfessor()
        : (CURRENT_USER.nivel === 'Superintendente' ? salvarDadosDaCongregacaoSuperintendente() : Promise.resolve(false)));
    Promise.resolve(tarefa).then(function(ok) {
      if (!ok) console.warn('Dados salvos localmente; sincronização remota pendente.');
    }).catch(function(err) { console.warn('Sincronização pendente:', err); });
  }
  return true;
}

// === FIREBASE FIRESTORE — sincronização Admin ↔ Congregações ===
// Documentos: avivaebd/config (cadastros) + coleção avivaebd_chamadas (chamadas)
let ultimaSync = null;
let syncEmAndamento = false;
let firebasePronto = false;
let firestoreDb = null;
let unsubChamadas = null;
let unsubAtividades = null;
let unsubConfig = null;

function initFirebaseAviva() {
  if (firebasePronto) return true;
  if (typeof firebase === 'undefined') {
    console.warn('Firebase SDK não carregou');
    return false;
  }
  if (typeof firebaseConfigOk !== 'function' || !firebaseConfigOk()) {
    console.warn('Firebase não configurado — edite js/firebase-config.js');
    return false;
  }
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    firestoreDb = firebase.firestore();
    // Persistência offline do Firestore
    try {
      firestoreDb.enablePersistence({ synchronizeTabs: true }).catch(function() {});
    } catch (e) {}
    firebasePronto = true;
    return true;
  } catch (e) {
    console.error('Init Firebase', e);
    return false;
  }
}

function payloadConfigFirestore() {
  return {
    avivaebd: true,
    version: Date.now(),
    congregacoes: DB.congregacoes || [],
    turmas: DB.turmas || [],
    alunos: DB.alunos || [],
    colaboradores: DB.colaboradores || [],
    visitantes: DB.visitantes || [],
    nextIds: DB.nextIds || {},
    suporteWhatsApp: DB.suporteWhatsApp || '',
    atualizadoPor: (typeof CURRENT_USER !== 'undefined' && CURRENT_USER && CURRENT_USER.nome) || 'sistema',
    atualizadoEm: new Date().toISOString()
  };
}

function aplicarConfigFirestore(data) {
  if (!data || !data.avivaebd) return false;
  if (Array.isArray(data.congregacoes) && data.congregacoes.length) DB.congregacoes = data.congregacoes;
  if (Array.isArray(data.turmas)) DB.turmas = data.turmas;
  if (Array.isArray(data.alunos)) DB.alunos = data.alunos;
  if (Array.isArray(data.colaboradores)) DB.colaboradores = data.colaboradores;
  if (Array.isArray(data.visitantes)) DB.visitantes = data.visitantes;
  if (data.nextIds) DB.nextIds = { ...DB.nextIds, ...data.nextIds };
  if (typeof data.suporteWhatsApp === 'string') DB.suporteWhatsApp = data.suporteWhatsApp;
  DB.usuarios = DEFAULT_DB.usuarios;
  DB.niveisPermissao = DEFAULT_DB.niveisPermissao;
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  return true;
}

function chamadaDocId(ch) {
  const tid = String(ch.turmaId != null ? ch.turmaId : 'x');
  const d = String(ch.data || '').replace(/[^0-9\-]/g, '') || 'sem-data';
  return (tid + '_' + d).slice(0, 80);
}

async function pushConfigFirestore() {
  if (!initFirebaseAviva() || !firestoreDb) return false;
  await firestoreDb.collection('avivaebd').doc('config').set(payloadConfigFirestore(), { merge: true });
  return true;
}

async function pushChamadaFirestore(ch) {
  if (!initFirebaseAviva() || !firestoreDb || !ch) return false;
  const id = chamadaDocId(ch);
  const doc = {
    ...ch, id, avivaebd: true,
    atualizadoEm: new Date().toISOString(),
    atualizadoPor: (CURRENT_USER && CURRENT_USER.nome) || 'sistema'
  };
  if (CURRENT_USER && CURRENT_USER.nivel === 'Professor') {
    const turmaRef = referenciaTurmaProfessor();
    if (!turmaRef || String(ch.turmaId) !== String(CURRENT_USER.turmaId)) return false;
    await turmaRef.collection('chamadas').doc(id).set(doc, { merge: true });
    return true;
  }
  if (CURRENT_USER && CURRENT_USER.nivel === 'Superintendente') {
    const turma = (DB.turmas || []).find(t => String(t.id) === String(ch.turmaId));
    if (!turma || turma.congregacao !== CURRENT_USER.congregacao) return false;
    return await salvarDadosDaCongregacaoSuperintendente();
  }
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador') return false;
  await firestoreDb.collection('avivaebd_chamadas').doc(id).set(doc, { merge: true });
  return true;
}

async function pushTodasChamadasFirestore() {
  if (!initFirebaseAviva() || !firestoreDb) return false;
  const lista = DB.chamadas || [];
  const batchSize = 400;
  for (let i = 0; i < lista.length; i += batchSize) {
    const batch = firestoreDb.batch();
    const slice = lista.slice(i, i + batchSize);
    slice.forEach(function(ch) {
      const id = chamadaDocId(ch);
      const ref = firestoreDb.collection('avivaebd_chamadas').doc(id);
      batch.set(ref, {
        ...ch,
        id: id,
        avivaebd: true,
        atualizadoEm: new Date().toISOString(),
        atualizadoPor: (CURRENT_USER && CURRENT_USER.nome) || 'sistema'
      }, { merge: true });
    });
    await batch.commit();
  }
  return true;
}

function mesclarChamadas(listaNuvem) {
  if (!Array.isArray(DB.chamadas)) DB.chamadas = [];
      if (!Array.isArray(DB.atividadesAluno)) DB.atividadesAluno = [];
  const map = {};
  DB.chamadas.forEach(function(ch) {
    map[chamadaDocId(ch)] = ch;
  });
  (listaNuvem || []).forEach(function(ch) {
    if (!ch) return;
    const id = ch.id || chamadaDocId(ch);
    const local = map[id];
    if (!local) {
      map[id] = ch;
      return;
    }
    const tLocal = Date.parse(local.salvoEm || local.atualizadoEm || 0) || 0;
    const tNuvem = Date.parse(ch.salvoEm || ch.atualizadoEm || 0) || 0;
    if (tNuvem >= tLocal) map[id] = ch;
  });
  DB.chamadas = Object.keys(map).map(function(k) { return map[k]; });
}


async function pushAtividadeFirestore(atv) {
  if (!initFirebaseAviva() || !firestoreDb || !atv) return false;
  const id = String(atv.id);
  if (CURRENT_USER && CURRENT_USER.nivel === 'Professor') {
    const ref = referenciaTurmaProfessor();
    if (!ref) return false;
    const aluno = (DB.alunos || []).find(a => String(a.id) === String(atv.alunoId));
    if (!aluno || aluno.turma !== CURRENT_USER.turma || aluno.congregacao !== CURRENT_USER.congregacao) return false;
    await ref.collection('atividades').doc(id).set({ ...atv, avivaebd: true }, { merge: true });
    return true;
  }
  if (CURRENT_USER && CURRENT_USER.nivel === 'Superintendente') {
    const aluno = (DB.alunos || []).find(a => String(a.id) === String(atv.alunoId));
    if (!aluno || aluno.congregacao !== CURRENT_USER.congregacao) return false;
    return await salvarDadosDaCongregacaoSuperintendente();
  }
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador') return false;
  await firestoreDb.collection('avivaebd_atividades').doc(id).set({ ...atv, avivaebd: true }, { merge: true });
  return true;
}

async function pushTodasAtividadesFirestore() {
  if (!initFirebaseAviva() || !firestoreDb) return false;
  const lista = DB.atividadesAluno || [];
  for (let i = 0; i < lista.length; i += 200) {
    const batch = firestoreDb.batch();
    lista.slice(i, i + 200).forEach(function(atv) {
      const ref = firestoreDb.collection('avivaebd_atividades').doc(String(atv.id));
      // evita documentos enormes no batch se base64 muito grande — grava um a um abaixo se falhar
      batch.set(ref, { ...atv, avivaebd: true }, { merge: true });
    });
    try { await batch.commit(); } catch (e) {
      for (const atv of lista.slice(i, i + 200)) {
        try { await pushAtividadeFirestore(atv); } catch (err) { console.warn(err); }
      }
    }
  }
  return true;
}

function mesclarAtividades(listaNuvem) {
  if (!Array.isArray(DB.atividadesAluno)) DB.atividadesAluno = [];
  const map = {};
  DB.atividadesAluno.forEach(function(a) { map[String(a.id)] = a; });
  (listaNuvem || []).forEach(function(a) {
    if (!a || a.id == null) return;
    const id = String(a.id);
    const local = map[id];
    if (!local) { map[id] = a; return; }
    const tL = Date.parse(local.criadoEm || 0) || 0;
    const tN = Date.parse(a.criadoEm || 0) || 0;
    if (tN >= tL) map[id] = a;
  });
  DB.atividadesAluno = Object.keys(map).map(function(k) { return map[k]; });
}


/**
 * Dados de professor são isolados em avivaebd_turmas/{turmaId}.
 * A conta só pode ler/gravar o documento cuja turma consta no próprio perfil.
 */
function referenciaTurmaProfessor() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Professor' || !CURRENT_USER.turmaId) return null;
  if (!initFirebaseAviva() || !firestoreDb) return null;
  return firestoreDb.collection('avivaebd_turmas').doc(String(CURRENT_USER.turmaId));
}

function payloadDaTurmaAtual() {
  const turma = (DB.turmas || []).find(t => String(t.id) === String(CURRENT_USER.turmaId));
  return {
    avivaebd: true,
    turmaId: String(CURRENT_USER.turmaId),
    turma: turma || { id: CURRENT_USER.turmaId, nome: CURRENT_USER.turma },
    congregacao: CURRENT_USER.congregacao,
    alunos: (DB.alunos || []).filter(a => a.congregacao === CURRENT_USER.congregacao && a.turma === CURRENT_USER.turma),
    colaboradores: (DB.colaboradores || []).filter(c => c.congregacao === CURRENT_USER.congregacao && c.turma === CURRENT_USER.turma),
    visitantes: (DB.visitantes || []).filter(v => v.congregacao === CURRENT_USER.congregacao && v.turma === CURRENT_USER.turma),
    chamadas: (DB.chamadas || []).filter(ch => String(ch.turmaId) === String(CURRENT_USER.turmaId)),
    atividadesAluno: (DB.atividadesAluno || []).filter(atv => {
      const aluno = (DB.alunos || []).find(a => String(a.id) === String(atv.alunoId));
      return !!aluno && aluno.turma === CURRENT_USER.turma && aluno.congregacao === CURRENT_USER.congregacao;
    }),
    nextIds: DB.nextIds || {},
    atualizadoEm: new Date().toISOString()
  };
}

async function salvarDadosDaTurmaProfessor() {
  const ref = referenciaTurmaProfessor();
  if (!ref) return false;
  await ref.set(payloadDaTurmaAtual(), { merge: true });
  return true;
}

function chaveCongregacaoAviva(nome) {
  return String(nome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function referenciaCongregacaoSuperintendente() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Superintendente' || !CURRENT_USER.congregacao) return null;
  if (!initFirebaseAviva() || !firestoreDb) return null;
  return firestoreDb.collection('avivaebd_congregacoes').doc(chaveCongregacaoAviva(CURRENT_USER.congregacao));
}

function payloadDaCongregacaoAtual() {
  const cong = CURRENT_USER.congregacao;
  const turmas = (DB.turmas || []).filter(t => t.congregacao === cong);
  const turmaIds = new Set(turmas.map(t => String(t.id)));
  const alunos = (DB.alunos || []).filter(a => a.congregacao === cong);
  const alunoIds = new Set(alunos.map(a => String(a.id)));
  return {
    avivaebd: true, congregacao: cong, turmas, alunos,
    colaboradores: (DB.colaboradores || []).filter(x => x.congregacao === cong),
    visitantes: (DB.visitantes || []).filter(x => x.congregacao === cong),
    chamadas: (DB.chamadas || []).filter(x => x.congregacao === cong || turmaIds.has(String(x.turmaId))),
    atividadesAluno: (DB.atividadesAluno || []).filter(x => alunoIds.has(String(x.alunoId))),
    nextIds: DB.nextIds || {}, atualizadoEm: new Date().toISOString()
  };
}

async function salvarDadosDaCongregacaoSuperintendente() {
  const ref = referenciaCongregacaoSuperintendente();
  if (!ref) return false;
  await ref.set(payloadDaCongregacaoAtual(), { merge: true });
  return true;
}

async function carregarDadosDaCongregacaoSuperintendente(perfil) {
  if (!initFirebaseAviva() || !firestoreDb || !perfil || !perfil.congregacao) return false;
  const chave = chaveCongregacaoAviva(perfil.congregacao);
  const snap = await firestoreDb.collection('avivaebd_congregacoes').doc(chave).get();
  if (!snap.exists) throw new Error('Os dados desta congregação ainda não foram publicados pela Assessoria.');
  const dados = snap.data() || {};
  if (dados.congregacao !== perfil.congregacao) throw new Error('Os dados publicados não correspondem à congregação deste acesso.');
  DB.congregacoes = (DB.congregacoes || []).filter(c => c.nome === perfil.congregacao);
  if (!DB.congregacoes.length) DB.congregacoes = [{ id: chave, nome: perfil.congregacao, status: 'Ativa' }];
  DB.turmas = Array.isArray(dados.turmas) ? dados.turmas : [];
  DB.alunos = Array.isArray(dados.alunos) ? dados.alunos : [];
  DB.colaboradores = Array.isArray(dados.colaboradores) ? dados.colaboradores : [];
  DB.visitantes = Array.isArray(dados.visitantes) ? dados.visitantes : [];
  DB.chamadas = Array.isArray(dados.chamadas) ? dados.chamadas : [];
  DB.atividadesAluno = Array.isArray(dados.atividadesAluno) ? dados.atividadesAluno : [];
  DB.nextIds = Object.assign(DB.nextIds || {}, dados.nextIds || {});
  localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB));
  return true;
}

async function publicarDadosSeparadosPorCongregacao() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador' || !initFirebaseAviva() || !firestoreDb) {
    throw new Error('Somente a Assessoria autenticada pode publicar os dados das congregações.');
  }
  for (const cong of (DB.congregacoes || [])) {
    const nome = cong.nome;
    const turmas = (DB.turmas || []).filter(t => t.congregacao === nome);
    const turmaIds = new Set(turmas.map(t => String(t.id)));
    const alunos = (DB.alunos || []).filter(a => a.congregacao === nome);
    const alunoIds = new Set(alunos.map(a => String(a.id)));
    const payload = {
      avivaebd: true, congregacao: nome, turmas, alunos,
      colaboradores: (DB.colaboradores || []).filter(x => x.congregacao === nome),
      visitantes: (DB.visitantes || []).filter(x => x.congregacao === nome),
      chamadas: (DB.chamadas || []).filter(x => x.congregacao === nome || turmaIds.has(String(x.turmaId))),
      atividadesAluno: (DB.atividadesAluno || []).filter(x => alunoIds.has(String(x.alunoId))),
      nextIds: DB.nextIds || {}, atualizadoEm: new Date().toISOString()
    };
    await firestoreDb.collection('avivaebd_congregacoes').doc(chaveCongregacaoAviva(nome)).set(payload, { merge: true });
  }
  return true;
}

async function escutarDadosCongregacaoSuperintendente() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Superintendente' || !firestoreDb) return;
  const ref = referenciaCongregacaoSuperintendente();
  if (!ref) return;
  if (unsubConfig) { try { unsubConfig(); } catch (e) {} }
  if (unsubChamadas) { try { unsubChamadas(); } catch (e) {} }
  if (unsubAtividades) { try { unsubAtividades(); } catch (e) {} }
  unsubConfig = ref.onSnapshot(snap => {
    if (!snap.exists || !CURRENT_USER || CURRENT_USER.nivel !== 'Superintendente') return;
    const dados = snap.data() || {};
    if (dados.congregacao !== CURRENT_USER.congregacao) return;
    DB.turmas = Array.isArray(dados.turmas) ? dados.turmas : [];
    DB.alunos = Array.isArray(dados.alunos) ? dados.alunos : [];
    DB.colaboradores = Array.isArray(dados.colaboradores) ? dados.colaboradores : [];
    DB.visitantes = Array.isArray(dados.visitantes) ? dados.visitantes : [];
    DB.chamadas = Array.isArray(dados.chamadas) ? dados.chamadas : [];
    DB.atividadesAluno = Array.isArray(dados.atividadesAluno) ? dados.atividadesAluno : [];
    DB.nextIds = Object.assign(DB.nextIds || {}, dados.nextIds || {});
    try { localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB)); } catch (e) {}
    if (typeof mostrarTela === 'function' && CURRENT_USER) mostrarTela(currentTela || 'dashboard');
  }, err => console.warn('Escuta congregação', err));
}

async function carregarDadosDaTurmaProfessor(perfil) {
  if (!initFirebaseAviva() || !firestoreDb || !perfil || !perfil.turmaId) return false;
  const ref = firestoreDb.collection('avivaebd_turmas').doc(String(perfil.turmaId));
  const snap = await ref.get();
  if (!snap.exists) throw new Error('Dados desta turma ainda não foram publicados pela Assessoria.');
  const dados = snap.data() || {};
  if (String(dados.turmaId) !== String(perfil.turmaId) || dados.congregacao !== perfil.congregacao) {
    throw new Error('Os dados publicados não correspondem ao vínculo deste professor.');
  }
  DB.turmas = dados.turma ? [dados.turma] : [];
  DB.alunos = Array.isArray(dados.alunos) ? dados.alunos : [];
  DB.colaboradores = Array.isArray(dados.colaboradores) ? dados.colaboradores : [];
  DB.visitantes = Array.isArray(dados.visitantes) ? dados.visitantes : [];
  DB.chamadas = Array.isArray(dados.chamadas) ? dados.chamadas : [];
  DB.atividadesAluno = Array.isArray(dados.atividadesAluno) ? dados.atividadesAluno : [];
  // Chamadas/atividades gravadas após a publicação ficam em subcoleções da turma.
  const [chSnap, atSnap] = await Promise.all([
    ref.collection('chamadas').get(),
    ref.collection('atividades').get()
  ]);
  if (!chSnap.empty) {
    const mapa = new Map(DB.chamadas.map(ch => [chamadaDocId(ch), ch]));
    chSnap.forEach(doc => mapa.set(doc.id, doc.data()));
    DB.chamadas = Array.from(mapa.values());
  }
  if (!atSnap.empty) {
    const mapaAt = new Map(DB.atividadesAluno.map(atv => [String(atv.id), atv]));
    atSnap.forEach(doc => mapaAt.set(doc.id, doc.data()));
    DB.atividadesAluno = Array.from(mapaAt.values());
  }
  DB.nextIds = Object.assign(DB.nextIds || {}, dados.nextIds || {});
  DB.congregacoes = [{ id: 1, nome: perfil.congregacao, status: 'Ativa' }];
  localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB));
  return true;
}

async function publicarDadosSeparadosPorTurma() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador' || !initFirebaseAviva() || !firestoreDb) {
    throw new Error('Somente a Assessoria autenticada pode publicar os dados.');
  }
  for (const turma of (DB.turmas || [])) {
    const nome = turma.nome;
    const cong = turma.congregacao;
    const alunos = (DB.alunos || []).filter(a => a.turma === nome && a.congregacao === cong);
    const ids = new Set(alunos.map(a => String(a.id)));
    const payload = {
      avivaebd: true, turmaId: String(turma.id), turma: turma,
      congregacao: cong, alunos,
      colaboradores: (DB.colaboradores || []).filter(c => c.turma === nome && c.congregacao === cong),
      visitantes: (DB.visitantes || []).filter(v => v.turma === nome && v.congregacao === cong),
      chamadas: (DB.chamadas || []).filter(ch => String(ch.turmaId) === String(turma.id)),
      atividadesAluno: (DB.atividadesAluno || []).filter(atv => ids.has(String(atv.alunoId))),
      nextIds: DB.nextIds || {}, atualizadoEm: new Date().toISOString()
    };
    await firestoreDb.collection('avivaebd_turmas').doc(String(turma.id)).set(payload, { merge: true });
  }
  return true;
}

async function escutarDadosTurmaProfessor() {
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Professor' || !firestoreDb) return;
  const ref = referenciaTurmaProfessor();
  if (!ref) return;
  if (unsubConfig) { try { unsubConfig(); } catch (e) {} }
  if (unsubChamadas) { try { unsubChamadas(); } catch (e) {} }
  if (unsubAtividades) { try { unsubAtividades(); } catch (e) {} }

  unsubConfig = ref.onSnapshot(snap => {
    if (!snap.exists || !CURRENT_USER) return;
    const dados = snap.data() || {};
    if (String(dados.turmaId) !== String(CURRENT_USER.turmaId) ||
        dados.congregacao !== CURRENT_USER.congregacao) return;
    DB.turmas = dados.turma ? [dados.turma] : [];
    DB.alunos = Array.isArray(dados.alunos) ? dados.alunos : [];
    DB.colaboradores = Array.isArray(dados.colaboradores) ? dados.colaboradores : [];
    DB.visitantes = Array.isArray(dados.visitantes) ? dados.visitantes : [];
    DB.chamadas = Array.isArray(dados.chamadas) ? dados.chamadas : [];
    DB.atividadesAluno = Array.isArray(dados.atividadesAluno) ? dados.atividadesAluno : [];
    try { localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB)); } catch (e) {}
    if (typeof mostrarTela === 'function' && CURRENT_USER) mostrarTela(currentTela || 'dashboard');
  }, err => console.warn('Escuta turma', err));

  // Atualização em tempo real das chamadas e atividades gravadas nas subcoleções.
  unsubChamadas = ref.collection('chamadas').onSnapshot(chSnap => {
    if (!CURRENT_USER || CURRENT_USER.nivel !== 'Professor') return;
    const mapa = new Map((DB.chamadas || []).map(ch => [chamadaDocId(ch), ch]));
    chSnap.forEach(doc => mapa.set(doc.id, doc.data()));
    DB.chamadas = Array.from(mapa.values());
    try { localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB)); } catch (e) {}
    if (typeof mostrarTela === 'function') mostrarTela(currentTela || 'dashboard');
  }, err => console.warn('Escuta chamadas da turma', err));

  unsubAtividades = ref.collection('atividades').onSnapshot(atSnap => {
    if (!CURRENT_USER || CURRENT_USER.nivel !== 'Professor') return;
    const mapa = new Map((DB.atividadesAluno || []).map(atv => [String(atv.id), atv]));
    atSnap.forEach(doc => mapa.set(doc.id, doc.data()));
    DB.atividadesAluno = Array.from(mapa.values());
    try { localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB)); } catch (e) {}
    if (typeof mostrarTela === 'function') mostrarTela(currentTela || 'dashboard');
  }, err => console.warn('Escuta atividades da turma', err));
}

/** Envia cadastros + chamadas para o Firestore */
async function sincronizarNuvem() {
  if (syncEmAndamento) return false;
  if (typeof firebaseConfigOk === 'function' && !firebaseConfigOk()) {
    return false; // silencioso se ainda não configurou
  }
  if (!initFirebaseAviva()) return false;
  if (CURRENT_USER && CURRENT_USER.nivel === 'Superintendente') {
    try { return await salvarDadosDaCongregacaoSuperintendente(); }
    catch (e) { console.warn('Sync congregação falhou', e); return false; }
  }
  if (!CURRENT_USER || CURRENT_USER.nivel !== 'Administrador') return false;
  syncEmAndamento = true;
  try {
    await pushConfigFirestore();
    await pushTodasChamadasFirestore();
    await pushTodasAtividadesFirestore();
    // Mantém os documentos isolados por turma atualizados para os professores.
    await publicarDadosSeparadosPorTurma();
    await publicarDadosSeparadosPorCongregacao();
    ultimaSync = new Date();
    syncEmAndamento = false;
    return true;
  } catch (e) {
    console.warn('Sync Firestore falhou', e);
    syncEmAndamento = false;
    return false;
  }
}

/** Baixa cadastros + chamadas do Firestore */
async function puxarNuvem() {
  if (typeof firebaseConfigOk === 'function' && !firebaseConfigOk()) {
    return false;
  }
  if (!initFirebaseAviva()) return false;
  try {
    const cfgSnap = await firestoreDb.collection('avivaebd').doc('config').get();
    if (cfgSnap.exists) {
      aplicarConfigFirestore(cfgSnap.data());
    }

    const chSnap = await firestoreDb.collection('avivaebd_chamadas').get();
    const lista = [];
    chSnap.forEach(function(doc) {
      lista.push(doc.data());
    });
    mesclarChamadas(lista);

    try {
      const atSnap = await firestoreDb.collection('avivaebd_atividades').get();
      const listaAt = [];
      atSnap.forEach(function(doc) { listaAt.push(doc.data()); });
      mesclarAtividades(listaAt);
    } catch (e) { console.warn('atividades pull', e); }

    localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB));
    ultimaSync = new Date();
    return true;
  } catch (e) {
    console.warn('Puxar Firestore falhou', e);
    return false;
  }
}

/** Escuta em tempo real: quando alguém salva, os outros recebem */
function iniciarEscutaFirestore() {
  if (!initFirebaseAviva() || !firestoreDb) return;

  if (unsubConfig) { try { unsubConfig(); } catch (e) {} }
  if (unsubChamadas) { try { unsubChamadas(); } catch (e) {} }

  unsubConfig = firestoreDb.collection('avivaebd').doc('config').onSnapshot(function(snap) {
    if (!snap.exists) return;
    aplicarConfigFirestore(snap.data());
    localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB));
    ultimaSync = new Date();
    if (typeof currentTela !== 'undefined' && typeof mostrarTela === 'function' && CURRENT_USER) {
      // atualiza tela atual sem atrapalhar digitação em inputs
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        mostrarTela(currentTela);
      }
    }
  }, function(err) {
    console.warn('onSnapshot config', err);
  });

  unsubChamadas = firestoreDb.collection('avivaebd_chamadas').onSnapshot(function(snap) {
    const lista = [];
    snap.forEach(function(doc) { lista.push(doc.data()); });
    mesclarChamadas(lista);
    localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB));
    ultimaSync = new Date();
  }, function(err) {
    console.warn('onSnapshot chamadas', err);
  });
}

async function forcarSincronizacao() {
  if (typeof firebaseConfigOk === 'function' && !firebaseConfigOk()) {
    toast('Firebase ainda não configurado. Edite js/firebase-config.js (veja FIREBASE_SETUP.md).', 'error');
    return false;
  }
  toast('Sincronizando com o Firebase...', 'info');
  const okPull = await puxarNuvem();
  const okPush = await sincronizarNuvem();
  iniciarEscutaFirestore();
  if (okPull || okPush) {
    toast('Sincronizado! Admin e congregações compartilham os dados.', 'success');
    if (typeof mostrarTela === 'function' && typeof currentTela !== 'undefined') {
      mostrarTela(currentTela || 'dashboard');
    }
    return true;
  }
  toast('Falha ao sincronizar. Confira internet e as chaves do Firebase.', 'error');
  return false;
}

function montarPayloadConfigEBD() {
  return {
    avivaebd: true,
    versao: Date.now(),
    exportadoPor: (CURRENT_USER && CURRENT_USER.nome) || 'Admin',
    exportadoEm: new Date().toISOString(),
    congregacoes: DB.congregacoes || [],
    turmas: DB.turmas || [],
    alunos: DB.alunos || [],
    colaboradores: DB.colaboradores || [],
    visitantes: DB.visitantes || [],
    chamadas: DB.chamadas || [],
    suporteWhatsApp: DB.suporteWhatsApp || '',
    nextIds: DB.nextIds || {}
  };
}

function exportarConfiguracao() {
  try {
    const data = montarPayloadConfigEBD();
    const texto = JSON.stringify(data, null, 2);
    window._ultimoExportEBD = texto;
    const blob = new Blob([texto], { type: 'application/json;charset=utf-8' });
    const nome = 'configuracao-ieab-avivaebd.json';

    // 1) Sempre baixa o arquivo (não depende de share)
    baixarArquivoConfig(blob, nome);

    // 2) No celular, oferece compartilhar em paralelo
    try {
      const file = new File([blob], nome, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({
          files: [file],
          title: 'Configuração AvivaEBD / IEAB',
          text: 'Arquivo de configuração para as congregações importarem no app.'
        }).catch(function() {});
      }
    } catch (e) {}

    // 3) Atualiza nuvem em segundo plano
    try {
      if (typeof sincronizarNuvem === 'function') {
        sincronizarNuvem().then(function(ok) {
          if (ok) console.log('Nuvem atualizada após publicar');
        }).catch(function() {});
      }
    } catch (e2) {}

    // 4) Tela de confirmação com Copiar / Baixar de novo
    if (typeof abrirModal === 'function') {
      abrirModal(
        'Configurações publicadas',
        '<div class="space-y-3 text-sm text-left">' +
          '<p class="text-emerald-700 font-medium"><i class="fas fa-check-circle mr-1"></i> Backup gerado com sucesso.</p>' +
          '<p class="text-slate-600">O arquivo <b>configuracao-ieab-avivaebd.json</b> deve ter baixado neste aparelho.</p>' +
          '<p class="text-xs text-slate-500">Alunos: ' + (data.alunos || []).length +
            ' · Turmas: ' + (data.turmas || []).length +
            ' · Colaboradores: ' + (data.colaboradores || []).length + '</p>' +
          '<p class="text-slate-600">Envie esse arquivo para Sede, Pedreira e São José. Lá eles usam <b>Importar configurações</b>.</p>' +
          '<textarea id="export-ebd-json" readonly rows="5" class="w-full text-xs font-mono border rounded-lg p-2 bg-slate-50">' +
            texto.replace(/</g, '&lt;') +
          '</textarea>' +
        '</div>',
        '<button onclick="copiarExportEBD()" class="px-4 py-2 rounded-lg text-sm bg-primary-600 text-white font-semibold"><i class="fas fa-copy mr-1"></i> Copiar JSON</button>' +
        '<button onclick="rebaixarExportEBD()" class="px-4 py-2 rounded-lg text-sm bg-emerald-600 text-white font-semibold"><i class="fas fa-download mr-1"></i> Baixar de novo</button>' +
        '<button onclick="fecharModal()" class="px-4 py-2 rounded-lg text-sm border">Fechar</button>'
      );
    } else {
      toast('Arquivo baixado! Envie para as congregações.', 'success');
    }
  } catch (err) {
    console.error(err);
    toast('Erro ao publicar: ' + (err && err.message ? err.message : 'falha'), 'error');
  }
}

function copiarExportEBD() {
  const texto = window._ultimoExportEBD || '';
  if (!texto) { toast('Nada para copiar', 'error'); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).then(function() {
      toast('JSON copiado! Cole no outro aparelho.', 'success');
    }).catch(function() { copiarExportEBDFallback(texto); });
  } else {
    copiarExportEBDFallback(texto);
  }
}

function copiarExportEBDFallback(texto) {
  try {
    const ta = document.getElementById('export-ebd-json') || document.createElement('textarea');
    if (!document.getElementById('export-ebd-json')) {
      ta.value = texto;
      document.body.appendChild(ta);
    }
    ta.focus();
    ta.select();
    document.execCommand('copy');
    toast('JSON copiado!', 'success');
  } catch (e) {
    toast('Não foi possível copiar. Use Baixar de novo.', 'error');
  }
}

function rebaixarExportEBD() {
  const texto = window._ultimoExportEBD || JSON.stringify(montarPayloadConfigEBD(), null, 2);
  const blob = new Blob([texto], { type: 'application/json;charset=utf-8' });
  baixarArquivoConfig(blob, 'configuracao-ieab-avivaebd.json');
  toast('Download iniciado de novo', 'success');
}

function baixarArquivoConfig(blob, nome) {
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nome || 'configuracao-ieab-avivaebd.json';
    a.style.display = 'none';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
      try { document.body.removeChild(a); } catch (e) {}
      try { URL.revokeObjectURL(url); } catch (e2) {}
    }, 2500);
  } catch (e) {
    console.error('baixarArquivoConfig', e);
    toast('Falha no download. Use Copiar JSON.', 'error');
  }
}

/** Importa configurações (arquivo ou texto) */
function aplicarDadosImportados(data) {
  if (!data || !data.avivaebd) {
    toast('Arquivo inválido. Use o arquivo gerado pelo Admin (configuracao-ieab-avivaebd.json).', 'error');
    return false;
  }
  if (Array.isArray(data.turmas)) DB.turmas = data.turmas;
  if (Array.isArray(data.alunos)) DB.alunos = data.alunos;
  if (Array.isArray(data.colaboradores)) DB.colaboradores = data.colaboradores;
  if (Array.isArray(data.visitantes)) DB.visitantes = data.visitantes;
  if (Array.isArray(data.chamadas)) DB.chamadas = data.chamadas;
  if (Array.isArray(data.congregacoes) && data.congregacoes.length) DB.congregacoes = data.congregacoes;
  if (typeof data.suporteWhatsApp === 'string') DB.suporteWhatsApp = data.suporteWhatsApp;
  if (data.nextIds) DB.nextIds = { ...DB.nextIds, ...data.nextIds };
  DB.usuarios = DEFAULT_DB.usuarios;
  DB.niveisPermissao = DEFAULT_DB.niveisPermissao;
  if (typeof garantirCongregacoes === 'function') garantirCongregacoes();
  localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB));
  if (typeof sincronizarNuvem === 'function') sincronizarNuvem();
  toast('Configurações importadas com sucesso!', 'success');
  if (typeof fecharModal === 'function') fecharModal();
  if (typeof mostrarTela === 'function') mostrarTela(currentTela || 'dashboard');
  return true;
}

function importarConfiguracao(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      aplicarDadosImportados(data);
    } catch (err) {
      toast('Erro ao ler o arquivo. Abra o arquivo e copie o texto, ou escolha o arquivo .json correto.', 'error');
      console.error(err);
    }
  };
  reader.onerror = function() {
    toast('Não foi possível ler o arquivo neste aparelho.', 'error');
  };
  reader.readAsText(file);
}

function importarConfigTexto() {
  const ta = document.getElementById('import-json-texto');
  if (!ta) return;
  const raw = (ta.value || '').trim();
  if (!raw) {
    toast('Cole o conteúdo do arquivo JSON aqui.', 'error');
    return;
  }
  try {
    const data = JSON.parse(raw);
    aplicarDadosImportados(data);
  } catch (err) {
    toast('Texto JSON inválido. Copie todo o conteúdo do arquivo enviado pelo Admin.', 'error');
  }
}

function abrirImportarConfig() {
  // Modal com 2 opções: escolher arquivo OU colar texto (melhor no celular)
  if (typeof abrirModal === 'function') {
    abrirModal(
      'Importar configurações',
      `<div class="space-y-4 text-sm">
        <p class="text-slate-600">Use o arquivo <b>configuracao-ieab-avivaebd.json</b> enviado pelo Admin.</p>
        <div class="p-3 bg-slate-50 rounded-lg border">
          <p class="font-medium mb-2"><i class="fas fa-folder-open mr-1"></i> Opção 1 — Escolher arquivo</p>
          <p class="text-xs text-slate-500 mb-2">No celular: toque em “Arquivos” / “Downloads” / “Documentos” (não em Galeria).</p>
          <input id="import-file-input" type="file" accept="*/*" class="block w-full text-sm" />
        </div>
        <div class="p-3 bg-slate-50 rounded-lg border">
          <p class="font-medium mb-2"><i class="fas fa-paste mr-1"></i> Opção 2 — Colar o texto do JSON</p>
          <p class="text-xs text-slate-500 mb-2">Abra o arquivo no bloco de notas, copie tudo e cole abaixo.</p>
          <textarea id="import-json-texto" rows="6" class="w-full px-3 py-2 border rounded-lg text-xs font-mono" placeholder='Cole aqui o conteúdo que começa com { "avivaebd": true ... }'></textarea>
        </div>
      </div>`,
      `<button onclick="(function(){var i=document.getElementById('import-file-input');if(i&&i.files&&i.files[0])importarConfiguracao(i.files[0]);else toast('Escolha um arquivo ou cole o texto.','error');})()" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white"><i class="fas fa-file-import"></i> Importar arquivo</button>
       <button onclick="importarConfigTexto()" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary-600 hover:bg-primary-700 text-white"><i class="fas fa-paste"></i> Importar texto colado</button>
       <button onclick="fecharModal()" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 hover:bg-slate-50 text-slate-700">Cancelar</button>`
    );
    // também reage ao escolher o arquivo direto
    setTimeout(function() {
      const input = document.getElementById('import-file-input');
      if (input) {
        input.onchange = function() {
          if (input.files && input.files[0]) importarConfiguracao(input.files[0]);
        };
      }
    }, 100);
  } else {
    // fallback sem modal
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '*/*';
    input.onchange = function() {
      if (input.files && input.files[0]) importarConfiguracao(input.files[0]);
    };
    input.click();
  }
}


/** Garante que Sede, Pedreira e São José sempre existam */
function garantirCongregacoes() {
  const padrao = DEFAULT_DB.congregacoes;
  if (!Array.isArray(DB.congregacoes) || DB.congregacoes.length === 0) {
    DB.congregacoes = JSON.parse(JSON.stringify(padrao));
    return;
  }
  const nomes = DB.congregacoes.map(c => c.nome);
  padrao.forEach(p => {
    // aceita variações sem acento
    const strip = s => (s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const tem = nomes.some(n => n === p.nome || strip(n) === strip(p.nome));
    if (!tem) DB.congregacoes.push(JSON.parse(JSON.stringify(p)));
  });
}

/** Filtro por congregação. Admin vê todas (ou a selecionada no filtro). */
let FILTRO_CONG_ADMIN = 'Todas'; // usado só pelo Administrador

function filtrarPorCongregacao(lista) {
  if (!lista) return [];
  if (!CURRENT_USER) return lista;
  if (CURRENT_USER.nivel === 'Administrador' || CURRENT_USER.congregacao === 'Todas') {
    if (FILTRO_CONG_ADMIN && FILTRO_CONG_ADMIN !== 'Todas') {
      return lista.filter(item => item.congregacao === FILTRO_CONG_ADMIN);
    }
    return lista;
  }
  let filtrada = lista.filter(item => item.congregacao === CURRENT_USER.congregacao);
  if (CURRENT_USER.nivel === 'Professor') {
    const turmaId = String(CURRENT_USER.turmaId || '');
    const turmaNome = String(CURRENT_USER.turma || '');
    filtrada = filtrada.filter(item => {
      // Em cadastro de turma o vínculo está em "id"; nos demais registros está em "turma".
      if (item.id != null && String(item.id) === turmaId && item.nome) return true;
      if (item.turmaId != null) return String(item.turmaId) === turmaId;
      return String(item.turma || '') === turmaNome;
    });
  }
  return filtrada;
}
function setFiltroCongAdmin(nome) {
  FILTRO_CONG_ADMIN = nome || 'Todas';
  if (typeof mostrarTela === 'function') mostrarTela(currentTela || 'dashboard');
}

function getNextId(tipo) {
  if (!DB.nextIds) DB.nextIds = { turmas: 100, alunos: 100, colaboradores: 100, visitantes: 100, usuarios: 100 };
  const id = DB.nextIds[tipo] || 1;
  DB.nextIds[tipo] = id + 1;
  return id;
}

/** Backup JSON + relatório PDF completo + zera pontos/faltas/chamadas */
function encerrarPeriodoComBackup() {
  const ano = new Date().getFullYear();

  // 1) PDF completo (presença, atividades, alunos, turmas…) ANTES de zerar
  try {
    if (typeof gerarPDFEncerramentoPeriodo === 'function') {
      gerarPDFEncerramentoPeriodo(ano);
    }
  } catch (e) {
    console.error('PDF encerramento', e);
  }

  // 2) Backup JSON completo
  const payload = typeof montarPayloadConfigEBD === 'function'
    ? montarPayloadConfigEBD()
    : {
        avivaebd: true,
        versao: Date.now(),
        exportadoPor: (CURRENT_USER && CURRENT_USER.nome) || 'Admin',
        exportadoEm: new Date().toISOString(),
        congregacoes: DB.congregacoes || [],
        turmas: DB.turmas || [],
        alunos: DB.alunos || [],
        colaboradores: DB.colaboradores || [],
        visitantes: DB.visitantes || [],
        chamadas: DB.chamadas || [],
        nextIds: DB.nextIds || {}
      };

  payload.tipoBackup = 'encerramento-periodo';
  payload.periodoEncerradoEm = new Date().toISOString();
  payload.anoReferencia = ano;
  if (DB.suporteWhatsApp) payload.suporteWhatsApp = DB.suporteWhatsApp;

  const texto = JSON.stringify(payload, null, 2);
  window._ultimoExportEBD = texto;
  const nome = 'backup-periodo-' + ano + '-avivaebd.json';
  const blob = new Blob([texto], { type: 'application/json;charset=utf-8' });

  if (typeof baixarArquivoConfig === 'function') {
    baixarArquivoConfig(blob, nome);
  } else {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
      try { document.body.removeChild(a); } catch (e) {}
      try { URL.revokeObjectURL(url); } catch (e2) {}
    }, 2000);
  }

  // 3) Zera indicadores do período; mantém cadastros
  (DB.alunos || []).forEach(function(a) {
    a.pontos = 0;
    a.faltas = 0;
    a.ultimaFalta = '';
    a.historicoFaltas = [];
  });
  DB.chamadas = [];
  if (Array.isArray(DB.visitantes)) DB.visitantes = [];
  if (DB.nextIds) {
    DB.nextIds.visitantes = 1;
  }

  try {
    localStorage.setItem('avivaebd_ieab_db', JSON.stringify(DB));
  } catch (e) {}

  if (typeof sincronizarNuvem === 'function') {
    try { sincronizarNuvem(); } catch (e) {}
  }

  if (typeof toast === 'function') {
    toast('PDF do relatório + backup JSON baixados. Período zerado.', 'success');
  }
}

