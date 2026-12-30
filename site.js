(() => {
  const JOGOS = [
    ['02', 'Maré de Vidro'], ['06', 'Aurora Abissal'], ['11', 'Atlas das Nuvens'], ['01', 'Horizonte Íon'],
    ['16', 'Estação Pétala'], ['21', 'Turno Neon'], ['03', 'Terra de Cinzas'], ['20', 'O Mar Acima'],
    ['09', 'Cidade Âmbar'], ['28', 'Dossel Vermelho'], ['18', 'Círculo Mineral'], ['04', 'Velocidade Lunar'],
    ['17', 'Sombra do Farol'], ['25', 'Observatório do Cedro'], ['05', 'Jardim das Máquinas'], ['10', 'Bruma Polar'],
  ];
  // Posições do arco da Biblioteca do aplicativo, em unidades de 1/45 da altura.
  const ANGULOS = [0, 14.5, 25, 35.5, 46, 56.5, 67, 78];
  const TAMANHOS = [9.2, 5.1, 4.9, 4.75, 4.5, 4.15, 3.8, 3.3];
  const OPACIDADES = [1, 1, 1, 1, 1, .88, .6, 0];
  const $ = (id) => document.getElementById(id);
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const abertura = $('inicio');
  const total = JOGOS.length;
  let atual = 0;
  let giro = 0;

  const pecas = JOGOS.map(([id, nome], i) => {
    const peca = document.createElement('button');
    peca.type = 'button';
    peca.setAttribute('aria-label', nome);
    peca.innerHTML = `<img src="assets/jogos/${id}-capa.webp" alt="" width="560" height="560" draggable="false">`;
    peca.addEventListener('click', () => { pararGiro(); escolher(i); });
    $('arco').append(peca);
    return { peca, passo: null };
  });

  function distancia(i) {
    const d = (i - atual + total) % total;
    return d > total / 2 ? d - total : d;
  }

  function posicionar() {
    pecas.forEach((item, i) => {
      const d = distancia(i);
      const n = Math.min(Math.abs(d), ANGULOS.length - 1);
      const a = Math.sign(d) * ANGULOS[n] * Math.PI / 180;
      const x = 34.6 * Math.sin(a);
      const y = 9 + 25 * (1 - Math.cos(a));
      // Quem dá a volta por trás troca de lado sem atravessar a tela.
      const deuAVolta = item.passo !== null && Math.abs(d - item.passo) > total / 2;
      item.peca.classList.toggle('sem-transicao', deuAVolta);
      item.peca.style.transform = `translate(calc(var(--u) * ${x.toFixed(3)}), calc(var(--u) * ${y.toFixed(3)})) scale(${(TAMANHOS[n] / 9.2).toFixed(4)})`;
      item.peca.style.opacity = OPACIDADES[n];
      item.peca.style.visibility = OPACIDADES[n] ? 'visible' : 'hidden';
      item.peca.style.zIndex = 10 - n;
      item.peca.tabIndex = d === 0 ? 0 : -1;
      item.peca.classList.toggle('atual', d === 0);
      if (d === 0) item.peca.setAttribute('aria-current', 'true'); else item.peca.removeAttribute('aria-current');
      item.passo = d;
    });
  }

  const fundo = (i) => `assets/jogos/${JOGOS[(i + total) % total][0]}-fundo.webp`;
  const adiantar = (i) => { new Image().src = fundo(i); };

  async function trocarFundo() {
    const alvo = atual;
    const nova = new Image();
    nova.alt = '';
    nova.src = fundo(alvo);
    try { await nova.decode(); } catch { return; }
    if (alvo !== atual) return;
    const antigas = [...$('cenario').children];
    $('cenario').append(nova);
    nova.getBoundingClientRect();
    nova.classList.add('visivel');
    setTimeout(() => antigas.forEach((img) => img.remove()), 480);
    adiantar(alvo + 1);
    adiantar(alvo - 1);
  }

  function escolher(i) {
    const novo = (i + total) % total;
    if (novo === atual) return;
    const tinhaFoco = $('arco').contains(document.activeElement);
    atual = novo;
    $('nome-jogo').textContent = JOGOS[atual][1];
    posicionar();
    if (tinhaFoco) pecas[atual].peca.focus({ preventScroll: true });
    trocarFundo();
  }

  // O arco gira sozinho até a pessoa mexer nele.
  function pararGiro() { clearInterval(giro); giro = 0; $('pausa').hidden = true; }
  const naTela = () => scrollY < abertura.offsetHeight * .6;
  function mover(passo) { pararGiro(); escolher(atual + passo); }

  $('anterior').addEventListener('click', () => mover(-1));
  $('proximo').addEventListener('click', () => mover(1));
  $('pausa').addEventListener('click', () => { pararGiro(); $('proximo').focus(); });
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !naTela()) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); }
  });

  let toqueX = null;
  let toqueY = 0;
  abertura.addEventListener('touchstart', (e) => { toqueX = e.touches[0].clientX; toqueY = e.touches[0].clientY; }, { passive: true });
  abertura.addEventListener('touchend', (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    const dy = e.changedTouches[0].clientY - toqueY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) mover(dx < 0 ? 1 : -1);
    toqueX = null;
  });

  // Controle: direcional ou analógico giram o arco, e A leva ao download.
  let lendo = false;
  let direcao = 0;
  let repetirEm = 0;
  let apertado = true;
  function lerControle(agora) {
    const controle = [...navigator.getGamepads()].find((c) => c?.connected);
    if (!controle) { lendo = false; return; }
    if (naTela() && document.hasFocus()) {
      const eixo = controle.axes[0] ?? 0;
      const lado = controle.buttons[14]?.pressed || eixo < -.55 ? -1 : controle.buttons[15]?.pressed || eixo > .55 ? 1 : 0;
      if (lado && (lado !== direcao || agora >= repetirEm)) {
        repetirEm = agora + (lado !== direcao ? 380 : 150);
        mover(lado);
      }
      direcao = lado;
      const a = Boolean(controle.buttons[0]?.pressed);
      if (a && !apertado) { $('baixar').scrollIntoView(); $('link-download').focus({ preventScroll: true }); }
      apertado = a;
    }
    requestAnimationFrame(lerControle);
  }
  function ligarControle() {
    if (lendo) return;
    lendo = true;
    $('dica').textContent = 'Controle conectado. Gire com o direcional ou o analógico.';
    requestAnimationFrame(lerControle);
  }
  addEventListener('gamepadconnected', ligarControle);

  // Temas: a cor escolhida vira o destaque da página.
  const temas = window.TEMAS;
  const claridade = (hex) => [0, 2, 4].map((p) => parseInt(hex.slice(p, p + 2), 16) / 255)
    .map((c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
    .reduce((soma, c, i) => soma + c * [.2126, .7152, .0722][i], 0);
  // Em temas claros o destaque é escuro e sumiria aqui; nesse caso vale a outra cor do tema.
  const visivel = ([, base, destaque]) => claridade(destaque) > .13 ? destaque : base;
  const ordem = [temas.length - 1, ...temas.keys()].slice(0, temas.length);
  let marcado = null;
  for (const i of ordem) {
    const tema = temas[i];
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.title = tema[0];
    botao.setAttribute('aria-label', tema[0]);
    botao.setAttribute('aria-pressed', 'false');
    botao.style.setProperty('--a', `#${tema[2]}`);
    botao.style.setProperty('--b', `#${tema[1]}`);
    botao.addEventListener('click', () => {
      marcado?.setAttribute('aria-pressed', 'false');
      botao.setAttribute('aria-pressed', 'true');
      marcado = botao;
      document.documentElement.style.setProperty('--destaque', `#${visivel(tema)}`);
      $('tema-nome').textContent = tema[0];
    });
    if (!marcado) { botao.setAttribute('aria-pressed', 'true'); marcado = botao; }
    $('paleta').append(botao);
  }

  // Vídeo: o YouTube só carrega quando a pessoa pede.
  $('video-abrir').addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || location.protocol === 'file:') return;
    e.preventDefault();
    const quadro = document.createElement('iframe');
    quadro.src = `https://www.youtube-nocookie.com/embed/${e.currentTarget.dataset.video}?autoplay=1&rel=0&hl=pt-BR`;
    quadro.title = 'Vídeo do Órbita';
    quadro.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    quadro.allowFullscreen = true;
    quadro.referrerPolicy = 'strict-origin-when-cross-origin';
    e.currentTarget.replaceWith(quadro);
    quadro.focus();
  });

  // Gravação: toca só enquanto aparece na tela, e a pausa da pessoa vale.
  const filme = $('filme');
  let querTocar = !semMovimento.matches;
  let filmeVisivel = false;
  const ajustarFilme = () => { if (querTocar && filmeVisivel) filme.play().catch(() => {}); else filme.pause(); };
  const rotular = () => { $('filme-botao').textContent = filme.paused ? 'Reproduzir' : 'Pausar'; };
  filme.addEventListener('play', rotular);
  filme.addEventListener('pause', rotular);
  $('filme-botao').addEventListener('click', () => { querTocar = filme.paused; filmeVisivel = true; ajustarFilme(); });
  new IntersectionObserver(([e]) => { filmeVisivel = e.isIntersecting; ajustarFilme(); }, { threshold: .3 }).observe(filme);

  // Entrada: as capas saem do centro para o arco.
  if (!semMovimento.matches) {
    pecas.forEach(({ peca }) => { peca.style.transform = 'translate(0, calc(var(--u) * 12)) scale(.3)'; });
    $('arco').getBoundingClientRect();
  }
  posicionar();
  adiantar(1);
  adiantar(-1);
  if (!semMovimento.matches) {
    $('pausa').hidden = false;
    giro = setInterval(() => { if (!document.hidden && naTela()) escolher(atual + 1); }, 4500);
  }
})();
