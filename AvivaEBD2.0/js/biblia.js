/* AvivaEBD — Leitor da Bíblia NTB-BR (BibliaTodo Bible Society)
 * A leitura é apresentada pelo leitor oficial online. Requer conexão com a internet.
 * A tradução e seus créditos permanecem sob responsabilidade da BibliaTodo.
 */
(function () {
  'use strict';
  const LIVROS = [
    ['Gênesis','genesis',50],['Êxodo','exodus',40],['Levítico','leviticus',27],['Números','numbers',36],['Deuteronômio','deuteronomy',34],
    ['Josué','joshua',24],['Juízes','judges',21],['Rute','ruth',4],['1 Samuel','1-samuel',31],['2 Samuel','2-samuel',24],
    ['1 Reis','1-kings',22],['2 Reis','2-kings',25],['1 Crônicas','1-chronicles',29],['2 Crônicas','2-chronicles',36],['Esdras','ezra',10],
    ['Neemias','nehemiah',13],['Ester','esther',10],['Jó','job',42],['Salmos','psalms',150],['Provérbios','proverbs',31],
    ['Eclesiastes','ecclesiastes',12],['Cânticos','song-of-solomon',8],['Isaías','isaiah',66],['Jeremias','jeremiah',52],['Lamentações','lamentations',5],
    ['Ezequiel','ezekiel',48],['Daniel','daniel',12],['Oseias','hosea',14],['Joel','joel',3],['Amós','amos',9],
    ['Obadias','obadiah',1],['Jonas','jonah',4],['Miqueias','micah',7],['Naum','nahum',3],['Habacuque','habakkuk',3],
    ['Sofonias','zephaniah',3],['Ageu','haggai',2],['Zacarias','zechariah',14],['Malaquias','malachi',4],
    ['Mateus','matthew',28],['Marcos','mark',16],['Lucas','luke',24],['João','john',21],['Atos','acts',28],
    ['Romanos','romans',16],['1 Coríntios','1-corinthians',16],['2 Coríntios','2-corinthians',13],['Gálatas','galatians',6],['Efésios','ephesians',6],
    ['Filipenses','philippians',4],['Colossenses','colossians',4],['1 Tessalonicenses','1-thessalonians',5],['2 Tessalonicenses','2-thessalonians',3],
    ['1 Timóteo','1-timothy',6],['2 Timóteo','2-timothy',4],['Tito','titus',3],['Filemom','philemon',1],['Hebreus','hebrews',13],
    ['Tiago','james',5],['1 Pedro','1-peter',5],['2 Pedro','2-peter',3],['1 João','1-john',5],['2 João','2-john',1],
    ['3 João','3-john',1],['Judas','jude',1],['Apocalipse','revelation',22]
  ];
  const URL_BASE = 'https://www.bibliatodo.org/pt/bible/ntb-br/';
  window.renderBiblia = function (el) {
    el.innerHTML = `
      <section class="max-w-5xl mx-auto space-y-4">
        <div class="bg-gradient-to-r from-slate-900 to-primary-800 text-white rounded-2xl p-5 md:p-7">
          <div class="flex items-center gap-3"><i class="fas fa-book-open text-3xl"></i><div><h2 class="text-2xl font-bold">Bíblia Sagrada</h2><p class="text-sm text-slate-200">Nova Tradução BibliaTodo — NTB-BR</p></div></div>
          <p class="mt-3 text-sm text-slate-200">Acesse os 66 livros da Bíblia em português brasileiro.</p>
        </div>
        <div class="bg-white border rounded-xl p-4 md:p-5 space-y-3">
          <h3 class="font-semibold text-lg">Escolha o livro e o capítulo</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="text-sm font-medium">Livro<select id="biblia-livro" class="mt-1 w-full border rounded-lg p-3"></select></label>
            <label class="text-sm font-medium">Capítulo<select id="biblia-capitulo" class="mt-1 w-full border rounded-lg p-3"></select></label>
          </div>
          <button id="biblia-abrir" type="button" class="w-full sm:w-auto px-5 py-3 rounded-lg bg-primary-700 text-white font-semibold"><i class="fas fa-book-reader mr-2"></i>Abrir capítulo</button>
          <p class="text-xs text-slate-500">A leitura é carregada do site oficial da BibliaTodo e precisa de internet.</p>
        </div>
        <div class="bg-white border rounded-xl p-4">
          <h3 class="font-semibold">Leitura oficial</h3>
          <p class="text-sm text-slate-600 mt-1">Se preferir, abra a Bíblia completa diretamente no site oficial.</p>
          <a href="https://www.bibliatodo.org/pt/ntb-br/" target="_blank" rel="noopener noreferrer" class="inline-flex mt-3 px-4 py-2 border border-primary-700 text-primary-700 rounded-lg font-semibold">Acessar BibliaTodo <i class="fas fa-external-link-alt ml-2"></i></a>
        </div>
        <p class="text-xs text-slate-500">Bíblia Sagrada, Nova Tradução BibliaTodo (NTB-BR). Publicada por BibliaTodo Bible Society, selo editorial da BibliaTodo LLC. <a class="underline" href="https://www.bibliatodo.org/pt/ntb-br/" target="_blank" rel="noopener noreferrer">Créditos e condições de uso</a>.</p>
      </section>`;
    const livro = el.querySelector('#biblia-livro');
    const cap = el.querySelector('#biblia-capitulo');
    const botao = el.querySelector('#biblia-abrir');
    LIVROS.forEach((item, i) => {
      const opt = document.createElement('option');
      opt.value = String(i); opt.textContent = item[0]; livro.appendChild(opt);
    });
    function atualizarCapitulos() {
      const item = LIVROS[Number(livro.value)] || LIVROS[0];
      cap.innerHTML = '';
      for (let n = 1; n <= item[2]; n++) {
        const opt = document.createElement('option');
        opt.value = String(n); opt.textContent = 'Capítulo ' + n; cap.appendChild(opt);
      }
    }
    livro.addEventListener('change', atualizarCapitulos);
    botao.addEventListener('click', function () {
      const item = LIVROS[Number(livro.value)] || LIVROS[0];
      const url = URL_BASE + item[1] + '/' + cap.value;
      window.open(url, '_blank', 'noopener');
    });
    atualizarCapitulos();
  };
})();