/* AvivaEBD — Bíblia completa NTB-BR
 * Texto integral carregado de arquivo local do aplicativo (leitura offline).
 * A redação dos versículos é exibida sem alterações.
 */
(function () {
  'use strict';
  const ARQUIVO_BIBLIA = 'data/NTB-BR.json';
  let dadosBibliaPromise = null;

  function carregarBiblia() {
    if (!dadosBibliaPromise) {
      dadosBibliaPromise = fetch(ARQUIVO_BIBLIA).then(function (resposta) {
        if (!resposta.ok) throw new Error('Não foi possível carregar o arquivo bíblico (' + resposta.status + ').');
        return resposta.json();
      }).then(function (dados) {
        if (!dados || !Array.isArray(dados.libros) || dados.libros.length !== 66) {
          throw new Error('O arquivo da Bíblia está incompleto ou em formato não reconhecido.');
        }
        return dados;
      }).catch(function (erro) {
        dadosBibliaPromise = null;
        throw erro;
      });
    }
    return dadosBibliaPromise;
  }

  window.renderBiblia = async function (el) {
    el.innerHTML = [
      '<section class="max-w-5xl mx-auto space-y-4">',
      '<div class="bg-gradient-to-r from-slate-900 to-primary-800 text-white rounded-2xl p-5 md:p-7">',
      '<div class="flex items-center gap-3"><i class="fas fa-book-open text-3xl"></i><div><h2 class="text-2xl font-bold">Bíblia Sagrada</h2><p class="text-sm text-slate-200">Nova Tradução BibliaTodo — NTB-BR</p></div></div>',
      '<p class="mt-3 text-sm text-slate-200">Bíblia completa em português brasileiro, disponível para leitura offline.</p>',
      '<span id="biblia-status" class="inline-flex mt-3 text-xs bg-white/15 rounded-full px-3 py-1">Carregando texto bíblico…</span></div>',
      '<div id="biblia-controles" class="bg-white border rounded-xl p-4 md:p-5 space-y-3">',
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">',
      '<label class="text-sm font-semibold">Livro<select id="biblia-livro" class="mt-1 w-full border border-slate-300 rounded-lg p-3 bg-white"></select></label>',
      '<label class="text-sm font-semibold">Capítulo<select id="biblia-capitulo" class="mt-1 w-full border border-slate-300 rounded-lg p-3 bg-white"></select></label></div>',
      '<label class="block text-sm font-semibold">Localizar versículo neste capítulo<input id="biblia-busca" type="search" autocomplete="off" placeholder="Digite uma palavra ou expressão…" class="mt-1 w-full border border-slate-300 rounded-lg p-3 font-normal"></label>',
      '<div class="flex flex-wrap gap-2"><button id="biblia-anterior" type="button" class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"><i class="fas fa-chevron-left mr-1"></i> Anterior</button>',
      '<button id="biblia-proximo" type="button" class="px-4 py-2 rounded-lg bg-primary-700 text-white font-semibold">Próximo <i class="fas fa-chevron-right ml-1"></i></button></div></div>',
      '<div id="biblia-leitura" class="bg-white border rounded-xl p-4 md:p-6 min-h-48"><p class="text-slate-500">Preparando leitura…</p></div>',
      '<footer class="text-xs text-slate-500 px-1">Nova Tradução BibliaTodo (NTB-BR). Texto © 2026 BibliaTodo LLC. Publicado por <a class="underline font-semibold" href="https://www.bibliatodo.org/pt/ntb-br/" target="_blank" rel="noopener noreferrer">BibliaTodo Bible Society</a>. Uso conforme a licença de distribuição incluída no aplicativo.</footer>',
      '</section>'
    ].join('');

    const status = el.querySelector('#biblia-status');
    const livroSelect = el.querySelector('#biblia-livro');
    const capituloSelect = el.querySelector('#biblia-capitulo');
    const buscaInput = el.querySelector('#biblia-busca');
    const leitura = el.querySelector('#biblia-leitura');
    const anterior = el.querySelector('#biblia-anterior');
    const proximo = el.querySelector('#biblia-proximo');

    try {
      const dados = await carregarBiblia();
      const livros = dados.libros;
      livros.forEach(function (livro, indice) {
        const opcao = document.createElement('option');
        opcao.value = String(indice);
        opcao.textContent = livro.nombre;
        livroSelect.appendChild(opcao);
      });

      function atualizarListaCapitulos(numeroInicial) {
        const livro = livros[Number(livroSelect.value)] || livros[0];
        capituloSelect.innerHTML = '';
        livro.capitulos.forEach(function (capitulo) {
          const opcao = document.createElement('option');
          opcao.value = String(capitulo.numero);
          opcao.textContent = 'Capítulo ' + capitulo.numero;
          capituloSelect.appendChild(opcao);
        });
        capituloSelect.value = String(numeroInicial || 1);
        renderizarCapitulo();
      }

      function renderizarCapitulo() {
        const livro = livros[Number(livroSelect.value)] || livros[0];
        const capitulo = livro.capitulos.find(function (item) {
          return item.numero === Number(capituloSelect.value);
        }) || livro.capitulos[0];
        const termo = buscaInput.value.trim().toLocaleLowerCase('pt-BR');
        leitura.innerHTML = '';

        const cabecalho = document.createElement('div');
        cabecalho.className = 'border-b border-slate-200 pb-4 mb-4';
        const titulo = document.createElement('h3');
        titulo.className = 'text-xl md:text-2xl font-bold text-slate-900';
        titulo.textContent = livro.nombre + ' ' + capitulo.numero;
        const resumo = document.createElement('p');
        resumo.className = 'text-sm text-slate-500 mt-1';
        resumo.textContent = 'NTB-BR · ' + capitulo.versiculos.length + ' versículos';
        cabecalho.appendChild(titulo);
        cabecalho.appendChild(resumo);
        leitura.appendChild(cabecalho);

        let encontrados = 0;
        capitulo.versiculos.forEach(function (versiculo) {
          const texto = String(versiculo.texto || '');
          if (termo && !texto.toLocaleLowerCase('pt-BR').includes(termo)) return;
          const artigo = document.createElement('article');
          artigo.className = 'py-2 border-b border-slate-100 last:border-0';
          if (versiculo.titulo) {
            const tituloVerso = document.createElement('h4');
            tituloVerso.className = 'font-bold text-slate-800 mt-3 mb-2';
            tituloVerso.textContent = versiculo.titulo;
            artigo.appendChild(tituloVerso);
          }
          if (versiculo.subtitulo) {
            const subtitulo = document.createElement('h5');
            subtitulo.className = 'font-semibold text-slate-700 mt-2 mb-1';
            subtitulo.textContent = versiculo.subtitulo;
            artigo.appendChild(subtitulo);
          }
          const linha = document.createElement('p');
          linha.className = 'text-slate-800 leading-7';
          const numero = document.createElement('sup');
          numero.className = 'font-bold text-primary-700 mr-2';
          numero.textContent = String(versiculo.numero);
          const conteudo = document.createElement('span');
          conteudo.textContent = texto;
          linha.appendChild(numero);
          linha.appendChild(conteudo);
          artigo.appendChild(linha);
          leitura.appendChild(artigo);
          encontrados++;
        });

        if (!encontrados) {
          const vazio = document.createElement('p');
          vazio.className = 'text-slate-500 py-6 text-center';
          vazio.textContent = 'Nenhum versículo deste capítulo corresponde à busca.';
          leitura.appendChild(vazio);
        }
        status.textContent = 'Texto completo carregado · leitura offline disponível';
        anterior.disabled = Number(livroSelect.value) === 0 && capitulo.numero === 1;
        proximo.disabled = Number(livroSelect.value) === livros.length - 1 && capitulo.numero === livro.capitulos.length;
        anterior.classList.toggle('opacity-40', anterior.disabled);
        proximo.classList.toggle('opacity-40', proximo.disabled);
      }

      function navegar(direcao) {
        let indiceLivro = Number(livroSelect.value);
        let numeroCapitulo = Number(capituloSelect.value) + direcao;
        let livro = livros[indiceLivro];
        if (numeroCapitulo < 1) {
          if (indiceLivro === 0) return;
          indiceLivro--;
          livro = livros[indiceLivro];
          numeroCapitulo = livro.capitulos.length;
        } else if (numeroCapitulo > livro.capitulos.length) {
          if (indiceLivro >= livros.length - 1) return;
          indiceLivro++;
          numeroCapitulo = 1;
        }
        livroSelect.value = String(indiceLivro);
        buscaInput.value = '';
        atualizarListaCapitulos(numeroCapitulo);
      }

      livroSelect.addEventListener('change', function () { buscaInput.value = ''; atualizarListaCapitulos(1); });
      capituloSelect.addEventListener('change', function () { buscaInput.value = ''; renderizarCapitulo(); });
      buscaInput.addEventListener('input', renderizarCapitulo);
      anterior.addEventListener('click', function () { navegar(-1); });
      proximo.addEventListener('click', function () { navegar(1); });
      atualizarListaCapitulos(1);
    } catch (erro) {
      console.error('Erro ao abrir a Bíblia NTB-BR:', erro);
      status.textContent = 'Não foi possível carregar a Bíblia.';
      leitura.innerHTML = '<div class="text-red-700 space-y-2"><p class="font-semibold">O arquivo bíblico ainda não está disponível nesta versão.</p><p class="text-sm">Atualize o aplicativo depois que a integração do arquivo for concluída. Nenhuma outra função do sistema foi alterada.</p></div>';
    }
  };
})();