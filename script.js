const niveis = [
    { id: "atomo", nome: "Átomo", imagem: "img/atomo.jpeg", proximo: "molecula", info: "Unidade básica da matéria" },
    { id: "molecula", nome: "Molécula", imagem: "img/molecula.jpeg", proximo: "organela", info: "Dois ou mais átomos ligados" },
    { id: "organela", nome: "Organela", imagem: "img/organela.jpeg", proximo: "celula", info: "Estrutura especializada que desempenha funções vitais"},
    { id: "celula", nome: "Célula", imagem: "img/celula.jpeg", proximo: "tecido", info: "Unidade mais básica de um ser vivo"},
    { id: "tecido", nome: "Tecido", imagem: "img/tecido.jpeg", proximo: "orgao", info: "Conjunto de células semelhantes que atuam juntas"},
    { id: "orgao", nome: "Órgão", imagem: "img/orgao.jpeg", proximo: "sistema", info: "Estrutura formada por diferentes tecidos"},
    { id: "sistema", nome: "Sistema", imagem: "img/sistema.jpeg", proximo: "organismo", info: "Conjunto de órgãos que realizam funções coordenadas"},
    { id: "organismo", nome: "Organismo", imagem: "img/organismo.jpeg", proximo: "populacao", info: "Ser vivo individual"},
    { id: "populacao", nome: "População", imagem: "img/populacao.jpeg", proximo: "comunidade", info: "Grupo de organismos da mesma espécie que vivem juntos"},
    { id: "comunidade", nome: "Comunidade", imagem: "img/comunidade.jpeg", proximo: "ecossistema", info: "Conjunto de populações de diferentes espécies"},
    { id: "ecossistema", nome: "Ecossistema", imagem: "img/ecossistema.jpeg", proximo: "biosfera", info: "Integração da comunidade biológica com o ambiente"},
    { id: "biosfera", nome: "Biosfera", imagem: "img/biosfera.jpeg", info: "Soma de todos os ecossistemas da Terra"}
];

const inventarioEl = document.getElementById("inventario");
const bancadaEl = document.getElementById("bancada");
const livrinhoEl = document.getElementById("livrinho");

// Começa desbloqueado apenas o primeiro nível ("atomo")
let desbloqueados = ["atomo"];

const popupFimEl = document.getElementById("popup-fim");
const fecharPopupBtn = document.getElementById("fechar-popup");
let concluiuJogo = false;

fecharPopupBtn.addEventListener("click", () => {
  popupFimEl.classList.add("oculto");
});

function mostrarPopupFim() {
  if (concluiuJogo) return;
  concluiuJogo = true;
  popupFimEl.classList.remove("oculto");
}

// Mapa rápido para buscar um nível pelo id
const mapaNiveis = Object.fromEntries(niveis.map((n) => [n.id, n]));

function criarElementoVisual(nivel) {
  const wrap = document.createElement("div");
  wrap.className = "item-visual";

  const img = document.createElement("img");
  img.src = nivel.imagem;
  img.alt = nivel.nome;

  const label = document.createElement("span");
  label.textContent = nivel.nome;

  wrap.append(img, label);
  return wrap;
}

function criarVisualBancada(nivel) {
  const img = document.createElement("img");
  img.src = nivel.imagem;
  img.alt = nivel.nome;
  img.title = nivel.nome; // Opcional: mostra o nome ao parar o mouse em cima
  return img;
}

function renderizarInventario() {
  inventarioEl.innerHTML = "";

  desbloqueados.forEach((id) => {
    const nivel = mapaNiveis[id];
    const card = document.createElement("div");
    card.className = "card-inventario";
    card.appendChild(criarElementoVisual(nivel));

    // Clicar ou arrastar do inventário cria uma cópia na bancada
    card.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const rect = bancadaEl.getBoundingClientRect();
      const x = Math.max(0, e.clientX - rect.left - 100);
      const y = Math.max(0, e.clientY - rect.top - 100);
      const cardBancada = spawnarNaBancada(id, x, y);
      iniciarArraste(cardBancada, e);
    });

    inventarioEl.appendChild(card);
  });
}

const abrirLivroBtn = document.getElementById("abrir-livro");
const fecharLivroBtn = document.getElementById("fechar-livro");
const modalLivroEl = document.getElementById("modal-livro");
const paginaEsquerdaEl = document.getElementById("pagina-esquerda");
const paginaDireitaEl = document.getElementById("pagina-direita");
const indicadorPaginaEl = document.getElementById("indicador-pagina");
const contadorLivroEl = document.getElementById("contador-livro");
const btnAnterior = document.getElementById("pagina-anterior");
const btnProxima = document.getElementById("proxima-pagina");

let indicePaginaAtual = 0;

function atualizarContadorLivro() {
  contadorLivroEl.textContent = `${desbloqueados.length}/${niveis.length}`;
}

function renderizarLivro() {
  atualizarContadorLivro();

  const nivelAtual = niveis[indicePaginaAtual];
  const descoberto = desbloqueados.includes(nivelAtual.id);

  // Página esquerda: detalhes do nível atual
  paginaEsquerdaEl.innerHTML = "";
  if (descoberto) {
    const img = document.createElement("img");
    img.src = nivelAtual.imagem;
    img.alt = nivelAtual.nome;

    const titulo = document.createElement("h3");
    titulo.textContent = nivelAtual.nome;

    const desc = document.createElement("p");
    desc.textContent = nivelAtual.info;

    paginaEsquerdaEl.append(img, titulo, desc);
  } else {
    paginaEsquerdaEl.innerHTML = `
      <h3>???</h3>
      <p>Continue combinando elementos iguais na bancada para descobrir este nível.</p>
    `;
  }

  // Página direita: índice dos níveis
  paginaDireitaEl.innerHTML = `<h4>Níveis de Organização</h4>`;
  const lista = document.createElement("ul");
  lista.className = "indice-livro";

  niveis.forEach((nivel, idx) => {
    const itemDescoberto = desbloqueados.includes(nivel.id);
    const li = document.createElement("li");
    li.className = "indice-item";

    if (idx === indicePaginaAtual) {
      li.classList.add("ativo");
    }

    if (itemDescoberto) {
      li.classList.add("descoberto");
      li.innerHTML = `<span>${idx + 1}. ${nivel.nome}</span><span>✔</span>`;
      li.addEventListener("click", () => {
        indicePaginaAtual = idx;
        renderizarLivro();
      });
    } else {
      li.classList.add("bloqueado");
      li.innerHTML = `<span>${idx + 1}. ???</span><span>🔒</span>`;
    }

    lista.appendChild(li);
  });

  paginaDireitaEl.appendChild(lista);

  // Rodapé de navegação
  indicadorPaginaEl.textContent = `Nível ${indicePaginaAtual + 1} de ${niveis.length}`;
  btnAnterior.disabled = indicePaginaAtual === 0;
  btnProxima.disabled = indicePaginaAtual === niveis.length - 1;
}

abrirLivroBtn.addEventListener("click", () => {
  // Abre na última descoberta se quiser, ou mantém a página atual
  modalLivroEl.classList.remove("oculto");
  renderizarLivro();
});

fecharLivroBtn.addEventListener("click", () => {
  modalLivroEl.classList.add("oculto");
});

modalLivroEl.addEventListener("click", (e) => {
  if (e.target === modalLivroEl) {
    modalLivroEl.classList.add("oculto");
  }
});

btnAnterior.addEventListener("click", () => {
  if (indicePaginaAtual > 0) {
    indicePaginaAtual--;
    renderizarLivro();
  }
});

btnProxima.addEventListener("click", () => {
  if (indicePaginaAtual < niveis.length - 1) {
    indicePaginaAtual++;
    renderizarLivro();
  }
});

function spawnarNaBancada(id, x, y) {
  const nivel = mapaNiveis[id];
  const el = document.createElement("div");
  el.className = "card-bancada";
  el.dataset.id = id;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.appendChild(criarVisualBancada(nivel));

  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    iniciarArraste(el, e);
  });

  bancadaEl.appendChild(el);
  return el;
}

function estaoSobrepostos(elA, elB) {
  const a = elA.getBoundingClientRect();
  const b = elB.getBoundingClientRect();

  return !(
    a.right < b.left ||
    a.left > b.right ||
    a.bottom < b.top ||
    a.top > b.bottom
  );
}

function tentarCombinar(arrastado, alvo) {
  const idA = arrastado.dataset.id;
  const idB = alvo.dataset.id;

  const nivel = mapaNiveis[idA];
  if (idA !== idB || !nivel.proximo || nivel.proximo === idA) {
    return false;
  }

  const proximoNivel = mapaNiveis[nivel.proximo];
  if (proximoNivel.id === "biosfera") {
  mostrarPopupFim();
}

let timerNotificacao;

function notificarNovoNoLivro() {
  abrirLivroBtn.classList.remove("novo-item");
  // Força reflow para reiniciar a animação caso descubra vários itens rápido
  void abrirLivroBtn.offsetWidth;
  abrirLivroBtn.classList.add("novo-item");

  clearTimeout(timerNotificacao);
  timerNotificacao = setTimeout(() => {
    abrirLivroBtn.classList.remove("novo-item");
  }, 2400);
}

  // Posição média para criar o novo elemento
  const rectAlvo = alvo.getBoundingClientRect();
  const rectBancada = bancadaEl.getBoundingClientRect();
  const novoX = rectAlvo.left - rectBancada.left;
  const novoY = rectAlvo.top - rectBancada.top;

  arrastado.remove();
  alvo.remove();

  spawnarNaBancada(proximoNivel.id, novoX, novoY);

  // Se for uma descoberta nova, atualiza inventário e livrinho
  if (!desbloqueados.includes(proximoNivel.id)) {
    desbloqueados.push(proximoNivel.id);
    renderizarInventario();
    renderizarLivrinho();
  }

  return true;
}

function iniciarArraste(el, startEvent) {
  const rectBancada = bancadaEl.getBoundingClientRect();
  const rectEl = el.getBoundingClientRect();

  const offsetX = startEvent.clientX - rectEl.left;
  const offsetY = startEvent.clientY - rectEl.top;

  el.classList.add("arrastando");

  function onMove(e) {
    const x = e.clientX - rectBancada.left - offsetX;
    const y = e.clientY - rectBancada.top - offsetY;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
  }

  function onUp() {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    el.classList.remove("arrastando");

    // Procura outro card na bancada que esteja encostando neste
    const outros = [...bancadaEl.querySelectorAll(".card-bancada")].filter((c) => c !== el);
    for (const outro of outros) {
      if (estaoSobrepostos(el, outro)) {
        const combinou = tentarCombinar(el, outro);
        if (combinou) break;
      }
    }
  }

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
}

// Inicializa o jogo
renderizarInventario();
atualizarContadorLivro()