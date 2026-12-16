/* AvivaEBD - Leitor bíblico integrado
 * Texto: Bíblia Portuguesa Mundial (pt), domínio público.
 * Dados JSON abertos do projeto Free.Bible; requer conexão com a internet.
 */
(function () {
  'use strict';
  const BASE = 'https://free.bible/bible/pt';
  let livros = [];
  let livroAtual = '';
  let capituloAtual = 1;
  let creditos = 'Bíblia Portuguesa Mundial (PT) — texto de domínio público via Free.Bible.';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const el = id => document.getElementById(id);
  function aviso(msg, erro) {
    const box = el('biblia-status');
    if (box) {
      box.textContent = msg;
      box.className = 'text-sm mb-3 ' + (erro ? 'text-rose-600' : 'text-slate-500');
    }
  }
  async function json(url) {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Não foi possível consultar a Bíblia (' + response.status + ').');
    return response.json();
  }
  function normalizarLivros(data) {
    const origem = Array.isArray(data) ? data : (data.books || data.data || data.items || []);
    if (Array.isArray(origem)) return origem.map((b, i) => ({
      id: String(b.id || b.slug || b.book || b.book_id || b.abbrev || '').toLowerCase(),
      nome: String(b.name || b.nameLong || b.title || b.pt || b.local_name || b.id || ('Livro ' + (i + 1))),
      capitulos: Number(b.chapters_count || b.chapter_count || (Array.isArray(b.chapters) ? b.chapters.length : b.chapters) || 0)
    })).filter(b => b.id);
    return [];
  }
  function renderTexto(data) {
    const out = el('biblia-texto');
    if (!out) return;
    const versos = Array.isArray(data.verses) ? data.verses : [];
    if (!versos.length) {
      out.innerHTML = '<p class="text-slate-500">Nenhum versículo retornado para este capítulo.</p>';
      return;
    }
    out.innerHTML = '<h3 class="text-lg font-bold mb-4">' + esc((livros.find(b => b.id === livroAtual) || {}).nome || livroAtual) + ' ' + capituloAtual + '</h3>' +
      versos.map(v => '<p class="mb-3 leading-8 text-slate-800"><sup class="font-bold text-primary-700 mr-2">' + esc(v.v || v.verse || '') + '</sup>' + esc(String(v.t || v.text || '').trim()) + '</p>').join('') +
      '<p class="text-xs text-slate-400 border-t pt-3 mt-5">' + esc(data.copyright || creditos) + '</p>';
  }
  async function carregarCapitulo() {
    if (!livroAtual) return;
    const btn = el('biblia-carregar');
    if (btn) btn.disabled = true;
    aviso('Carregando capítulo...');
    try {
      const data = await json(BASE + '/' + encodeURIComponent(livroAtual) + '/' + capituloAtual + '.json');
      renderTexto(data);
      aviso('Leitura carregada — Bíblia Portuguesa Mundial.');
    } catch (e) {
      aviso(e.message || 'Falha ao carregar o capítulo.', true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }
  function preencherCapitulos() {
    const livro = livros.find(x => x.id === livroAtual);
    const total = livro ? livro.capitulos : 0;
    const select = el('biblia-capitulo');
    if (!select) return;
    if (total > 0) {
      select.innerHTML = Array.from({length:total}, (_,i) => '<option value="' + (i+1) + '">' + (i+1) + '</option>').join('');
      select.disabled = false;
      capituloAtual = Math.min(Math.max(capituloAtual, 1), total);
      select.value = String(capituloAtual);
    } else {
      select.innerHTML = '<option value="1">1</option>';
      select.disabled = false;
      capituloAtual = 1;
    }
  }
  async function selecionarLivro(id) {
    livroAtual = id;
    capituloAtual = 1;
    preencherCapitulos();
    await carregarCapitulo();
  }
  window.carregarCapituloBiblia = carregarCapitulo;
  window.alterarLivroBiblia = id => selecionarLivro(id);
  window.alterarCapituloBiblia = n => { capituloAtual = Number(n) || 1; carregarCapitulo(); };
  window.renderBiblia = async function (container) {
    container.innerHTML = '<section class="max-w-4xl mx-auto"><div class="bg-white border rounded-xl p-5 md:p-7 shadow-sm"><div class="flex items-center gap-3 mb-2"><div class="w-11 h-11 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center"><i class="fas fa-book-bible text-xl"></i></div><div><h2 class="text-xl font-bold">Bíblia Sagrada</h2><p class="text-sm text-slate-500">Leitura por livro e capítulo</p></div></div><p class="text-xs text-slate-500 mb-4">Bíblia Portuguesa Mundial — versão em português de domínio público.</p><div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3"><label class="text-sm font-medium">Livro<select id="biblia-livro" class="w-full border rounded-lg p-2 mt-1" onchange="alterarLivroBiblia(this.value)"><option>Carregando livros...</option></select></label><label class="text-sm font-medium">Capítulo<select id="biblia-capitulo" class="w-full border rounded-lg p-2 mt-1" onchange="alterarCapituloBiblia(this.value)"></select></label></div><button id="biblia-carregar" onclick="carregarCapituloBiblia()" class="px-4 py-2 rounded-lg bg-primary-700 text-white font-semibold"><i class="fas fa-book-open mr-2"></i>Abrir capítulo</button><p id="biblia-status" class="text-sm text-slate-500 mt-3">Conectando ao serviço bíblico...</p><div id="biblia-texto" class="mt-5 border-t pt-5 text-base"></div></div><p class="text-xs text-slate-400 mt-3">A leitura exige internet. A fonte é externa e pode sofrer indisponibilidade temporária.</p></section>';
    try {
      if (!livros.length) {
        const data = await json(BASE + '/index.json');
        livros = normalizarLivros(data);
      }
      if (!livros.length) throw new Error('Não foi possível obter a lista de livros da Bíblia.');
      const select = el('biblia-livro');
      select.innerHTML = livros.map(b => '<option value="' + esc(b.id) + '">' + esc(b.nome) + '</option>').join('');
      select.value = livroAtual && livros.some(b => b.id === livroAtual) ? livroAtual : livros[0].id;
      await selecionarLivro(select.value);
    } catch (e) {
      aviso((e.message || 'Não foi possível abrir a Bíblia.') + ' Verifique a conexão e tente novamente.', true);
    }
  };
})();