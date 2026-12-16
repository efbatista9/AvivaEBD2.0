/* AvivaEBD - Leitor bíblico integrado
 * Fonte: bible-api.com / tradução Bíblia Portuguesa Mundial (BPM).
 * Requer conexão com a internet; o módulo não baixa a Bíblia inteira nem armazena textos protegidos.
 */
(function () {
  'use strict';
  const API = 'https://bible-api.com';
  const VERSAO = 'bpm';
  let livros = [];
  let livroAtual = '';
  let capitulos = [];
  let capituloAtual = 1;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const el = id => document.getElementById(id);
  function aviso(msg, erro) {
    const box = el('biblia-status');
    if (box) {
      box.textContent = msg;
      box.className = 'text-sm mb-3 ' + (erro ? 'text-rose-600' : 'text-slate-500');
    }
  }
  async function json(url) {
    const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!response.ok) throw new Error(response.status === 429 ? 'Muitas consultas em pouco tempo. Aguarde alguns segundos.' : 'Não foi possível consultar o serviço bíblico (' + response.status + ').');
    return response.json();
  }
  function renderTexto(data) {
    const out = el('biblia-texto');
    if (!out) return;
    const versos = Array.isArray(data.verses) ? data.verses : [];
    if (!versos.length) {
      out.innerHTML = '<p class="text-slate-500">Nenhum versículo retornado para este capítulo.</p>';
      return;
    }
    out.innerHTML = '<h3 class="text-lg font-bold mb-4">' + esc(data.reference || '') + '</h3>' +
      versos.map(v => '<p class="mb-3 leading-8 text-slate-800"><sup class="font-bold text-primary-700 mr-2">' + esc(v.verse) + '</sup>' + esc(String(v.text || '').trim()) + '</p>').join('');
  }
  async function carregarCapitulo() {
    if (!livroAtual) return;
    const btn = el('biblia-carregar');
    if (btn) btn.disabled = true;
    aviso('Carregando capítulo...');
    try {
      const data = await json(API + '/data/' + VERSAO + '/' + encodeURIComponent(livroAtual) + '/' + capituloAtual);
      renderTexto(data);
      aviso('Tradução: Bíblia Portuguesa Mundial (BPM).');
    } catch (e) {
      aviso(e.message || 'Falha ao carregar o capítulo.', true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }
  async function selecionarLivro(id) {
    livroAtual = id;
    const livro = livros.find(x => x.id === id);
    capitulos = livro && Array.isArray(livro.chapters) ? livro.chapters : [];
    const cap = el('biblia-capitulo');
    if (cap) {
      cap.innerHTML = capitulos.map(n => '<option value="' + Number(n) + '">' + Number(n) + '</option>').join('');
      capituloAtual = Number(capitulos[0] || 1);
      cap.value = String(capituloAtual);
    }
    await carregarCapitulo();
  }
  window.carregarCapituloBiblia = carregarCapitulo;
  window.alterarLivroBiblia = function (id) { selecionarLivro(id); };
  window.alterarCapituloBiblia = function (n) { capituloAtual = Number(n) || 1; carregarCapitulo(); };
  window.renderBiblia = async function (container) {
    container.innerHTML = '<section class="max-w-4xl mx-auto"><div class="bg-white border rounded-xl p-5 md:p-7 shadow-sm"><div class="flex items-center gap-3 mb-2"><div class="w-11 h-11 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center"><i class="fas fa-book-bible text-xl"></i></div><div><h2 class="text-xl font-bold">Bíblia Sagrada</h2><p class="text-sm text-slate-500">Leitura por livro e capítulo</p></div></div><p class="text-xs text-slate-500 mb-4">Versão disponível: Bíblia Portuguesa Mundial (BPM).</p><div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3"><label class="text-sm font-medium">Livro<select id="biblia-livro" class="w-full border rounded-lg p-2 mt-1" onchange="alterarLivroBiblia(this.value)"><option>Carregando livros...</option></select></label><label class="text-sm font-medium">Capítulo<select id="biblia-capitulo" class="w-full border rounded-lg p-2 mt-1" onchange="alterarCapituloBiblia(this.value)"></select></label></div><button id="biblia-carregar" onclick="carregarCapituloBiblia()" class="px-4 py-2 rounded-lg bg-primary-700 text-white font-semibold"><i class="fas fa-book-open mr-2"></i>Abrir capítulo</button><p id="biblia-status" class="text-sm text-slate-500 mt-3">Conectando ao serviço bíblico...</p><div id="biblia-texto" class="mt-5 border-t pt-5 text-base"></div></div><p class="text-xs text-slate-400 mt-3">A leitura exige internet. O texto é fornecido por um serviço externo gratuito, sujeito à disponibilidade e aos limites de consulta do provedor.</p></section>';
    try {
      if (!livros.length) {
        const data = await json(API + '/data/' + VERSAO);
        livros = Array.isArray(data.books) ? data.books : [];
      }
      const select = el('biblia-livro');
      select.innerHTML = livros.map(b => '<option value="' + esc(b.id) + '">' + esc(b.name) + '</option>').join('');
      if (!livros.length) throw new Error('A lista de livros não foi disponibilizada.');
      const wanted = livroAtual && livros.some(b => b.id === livroAtual) ? livroAtual : livros[0].id;
      select.value = wanted;
      await selecionarLivro(wanted);
    } catch (e) {
      aviso((e.message || 'Não foi possível abrir a Bíblia.') + ' Verifique sua conexão e tente novamente.', true);
    }
  };
})();