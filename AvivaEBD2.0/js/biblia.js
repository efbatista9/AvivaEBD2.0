/* AvivaEBD — Leitor bíblico local/offline.
 * Usa os arquivos JSON já versionados em assets/biblia-livre.
 * A base atual contém 19 livros; os demais não são simulados nem inventados.
 */
(function () {
  'use strict';
  const LIVROS = [
    ['genesis','Gênesis'],['exodo','Êxodo'],['levitico','Levítico'],['numeros','Números'],
    ['deuteronomio','Deuteronômio'],['josue','Josué'],['juizes','Juízes'],['rute','Rute'],
    ['1-samuel','1 Samuel'],['2-samuel','2 Samuel'],['1-reis','1 Reis'],['2-reis','2 Reis'],
    ['1-cronicas','1 Crônicas'],['2-cronicas','2 Crônicas'],['esdras','Esdras'],
    ['neemias','Neemias'],['ester','Ester'],['jo','Jó'],['salmos','Salmos']
  ];
  const el = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let livroAtual = 'genesis';
  let capituloAtual = 1;
  let cache = {};
  function status(msg, erro) {
    const node = el('biblia-status');
    if (node) {
      node.textContent = msg;
      node.className = 'text-sm mt-3 ' + (erro ? 'text-rose-600' : 'text-slate-500');
    }
  }
  async function obterLivro(id) {
    if (cache[id]) return cache[id];
    const response = await fetch('assets/biblia-livre/' + encodeURIComponent(id) + '.json');
    if (!response.ok) throw new Error('Não foi possível abrir o arquivo deste livro (' + response.status + ').');
    const dados = await response.json();
    if (!Array.isArray(dados) || !dados.length || !Array.isArray(dados[0])) throw new Error('O arquivo deste livro está em formato inválido.');
    cache[id] = dados;
    return dados;
  }
  async function abrirCapitulo() {
    const btn = el('biblia-carregar');
    if (btn) btn.disabled = true;
    status('Carregando capítulo...');
    try {
      const capitulos = await obterLivro(livroAtual);
      const versos = capitulos[capituloAtual - 1];
      if (!Array.isArray(versos)) throw new Error('Capítulo não encontrado.');
      const nome = (LIVROS.find(x => x[0] === livroAtual) || [livroAtual,livroAtual])[1];
      el('biblia-texto').innerHTML = '<h3 class="text-lg font-bold mb-4">' + esc(nome) + ' ' + capituloAtual + '</h3>' +
        versos.map((v,i) => '<p class="mb-3 leading-8 text-slate-800"><sup class="font-bold text-primary-700 mr-2">' + (i+1) + '</sup>' + esc(v) + '</p>').join('');
      status('Leitura disponível neste aparelho, inclusive sem internet. Arquivo bíblico local.');
    } catch (e) {
      status(e.message || 'Não foi possível abrir o capítulo.', true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }
  function atualizarCapitulos(total) {
    const select = el('biblia-capitulo');
    select.innerHTML = Array.from({length:total}, (_,i) => '<option value="' + (i+1) + '">' + (i+1) + '</option>').join('');
    capituloAtual = Math.min(Math.max(capituloAtual,1),total);
    select.value = String(capituloAtual);
    select.disabled = false;
  }
  window.alterarLivroBiblia = async function(id) {
    livroAtual = id;
    capituloAtual = 1;
    try {
      const dados = await obterLivro(id);
      atualizarCapitulos(dados.length);
      await abrirCapitulo();
    } catch (e) { status(e.message || 'Erro ao carregar o livro.', true); }
  };
  window.alterarCapituloBiblia = function(n) {
    capituloAtual = Number(n) || 1;
    abrirCapitulo();
  };
  window.carregarCapituloBiblia = abrirCapitulo;
  window.renderBiblia = async function(container) {
    container.innerHTML = '<section class="max-w-4xl mx-auto"><div class="bg-white border rounded-xl p-5 md:p-7 shadow-sm"><div class="flex items-center gap-3 mb-2"><div class="w-11 h-11 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center"><i class="fas fa-book-bible text-xl"></i></div><div><h2 class="text-xl font-bold">Bíblia Sagrada</h2><p class="text-sm text-slate-500">Leitura por livro e capítulo</p></div></div><p class="text-xs text-slate-500 mb-4">Leitura local — funciona sem internet. 19 livros disponíveis nesta versão.</p><div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3"><label class="text-sm font-medium">Livro<select id="biblia-livro" class="w-full border rounded-lg p-2 mt-1" onchange="alterarLivroBiblia(this.value)">' + LIVROS.map(b => '<option value="' + esc(b[0]) + '">' + esc(b[1]) + '</option>').join('') + '</select></label><label class="text-sm font-medium">Capítulo<select id="biblia-capitulo" class="w-full border rounded-lg p-2 mt-1" onchange="alterarCapituloBiblia(this.value)"></select></label></div><button id="biblia-carregar" onclick="carregarCapituloBiblia()" class="px-4 py-2 rounded-lg bg-primary-700 text-white font-semibold"><i class="fas fa-book-open mr-2"></i>Abrir capítulo</button><p id="biblia-status" class="text-sm text-slate-500 mt-3">Preparando Bíblia...</p><div id="biblia-texto" class="mt-5 border-t pt-5 text-base"></div></div></section>';
    const select = el('biblia-livro');
    select.value = LIVROS.some(b => b[0] === livroAtual) ? livroAtual : 'genesis';
    livroAtual = select.value;
    try {
      const dados = await obterLivro(livroAtual);
      atualizarCapitulos(dados.length);
      await abrirCapitulo();
    } catch (e) { status(e.message || 'Não foi possível abrir a Bíblia.', true); }
  };
})();