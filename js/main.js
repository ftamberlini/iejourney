// IE Journey — script comum a todas as páginas.
// Monta cabeçalho e menu, salva as checklists no localStorage e calcula o progresso.

// Lista única de seções.
// - Seção simples: arquivo content/<id>.html.
// - Seção grande: pasta content/<pasta>/ com uma página por subseção (lista "subsecoes").
// "total" é o número de checkboxes da seção (somando todas as subpáginas).
const SECOES = [
  { id: "conhecendo-irlanda", titulo: "Conhecendo a Irlanda", curto: "Conhecendo a Irlanda", total: 4,
    resumo: "Geografia, mapa, divisão administrativa, cidades e setores da economia.",
    pasta: "irlanda",
    subsecoes: [
      { id: "visao-geral", titulo: "Visão geral", arquivo: "index.html",
        resumo: "Números principais do país, checklist e fontes oficiais." },
      { id: "geografia", titulo: "Geografia e clima", arquivo: "geografia.html",
        resumo: "Localização, relevo, rios, clima, idioma, moeda e fuso horário." },
      { id: "mapa", titulo: "Mapa", arquivo: "mapa.html",
        resumo: "Mapa interativo das principais cidades, com filtro por setor." },
      { id: "divisao", titulo: "Divisão administrativa", arquivo: "divisao.html",
        resumo: "Províncias, condados, regiões, distritos de Dublin e população." },
      { id: "cidades", titulo: "Cidades e towns", arquivo: "cidades.html",
        resumo: "População e setores importantes de cada cidade." },
      { id: "economia", titulo: "Setores da economia", arquivo: "economia.html",
        resumo: "Os setores mais fortes do país e onde cada um se concentra." },
    ] },
  { id: "influencers", titulo: "Influencers sobre a Irlanda", curto: "Influencers", total: 0,
    resumo: "Criadores que falam de imigração para a Irlanda no YouTube, Instagram e TikTok.",
    pasta: "influencers",
    subsecoes: [
      { id: "youtube", titulo: "YouTube", arquivo: "youtube.html",
        resumo: "Canais com inscritos, vídeos e data de criação." },
      { id: "instagram", titulo: "Instagram", arquivo: "instagram.html",
        resumo: "Perfis no Instagram dos criadores." },
      { id: "tiktok", titulo: "TikTok", arquivo: "tiktok.html",
        resumo: "Perfis no TikTok dos criadores." },
      { id: "minha-lista", titulo: "Minha lista", arquivo: "minha-lista.html",
        resumo: "Sua lista pessoal de criadores, salva no navegador." },
    ] },
  { id: "acomodacao", titulo: "Busca de Acomodação", curto: "Acomodação", total: 9,
    resumo: "Portais de aluguel, acomodação temporária e como evitar golpes." },
  { id: "empregos-geral", titulo: "Empregos em Geral", curto: "Empregos em Geral", total: 8,
    resumo: "Vagas fora da TI para se manter, praticar o inglês e ganhar referências locais." },
  { id: "emprego-ti", titulo: "Busca de Emprego em TI", curto: "Empregos em TI", total: 10,
    resumo: "CV no padrão irlandês, recrutadoras, vagas e permissões de trabalho." },
  { id: "entrevistas", titulo: "Preparação para Entrevistas de TI", curto: "Entrevistas", total: 9,
    resumo: "Algoritmos, system design, método STAR e mock interviews." },
  { id: "equivalencia-salarial", titulo: "Equivalência Salarial", curto: "Equivalência salarial", total: 0,
    resumo: "Salários de R$ 5 mil a R$ 80 mil por hora, dia, mês e ano, em reais, dólares e euros." },
  { id: "ingles", titulo: "Cursos de Inglês", curto: "Inglês", total: 6,
    resumo: "Cursos gratuitos e pagos, e uma rotina de estudo." },
];

const CHAVE_CHECKLIST = "iejourney:checklist";

const armazenamento = {
  ler(chave, padrao) {
    try {
      return JSON.parse(localStorage.getItem(chave)) ?? padrao;
    } catch {
      return padrao;
    }
  },
  salvar(chave, valor) {
    localStorage.setItem(chave, JSON.stringify(valor));
  },
};

const pagina = document.body.dataset.pagina; // "inicio" ou o id de uma seção
const subpagina = document.body.dataset.subpagina; // id da subseção, quando houver
const raiz = document.body.dataset.raiz || "./"; // caminho até a raiz do projeto
const urlInicio = `${raiz}index.html`;

function urlPagina(secao, sub) {
  if (!secao.subsecoes) return `${raiz}content/${secao.id}.html`;
  return `${raiz}content/${secao.pasta}/${(sub || secao.subsecoes[0]).arquivo}`;
}
const urlSecao = (id) => urlPagina(SECOES.find((s) => s.id === id));
const secaoAtual = SECOES.find((s) => s.id === pagina);

// Todas as páginas em ordem de leitura (subseções entram no lugar da seção)
const PAGINAS = SECOES.flatMap((s) =>
  s.subsecoes
    ? s.subsecoes.map((sub) => ({ secao: s.id, sub: sub.id, curto: `${s.curto}: ${sub.titulo}`, url: urlPagina(s, sub) }))
    : [{ secao: s.id, sub: undefined, curto: s.curto, url: urlPagina(s) }]
);

let marcados = armazenamento.ler(CHAVE_CHECKLIST, {});

// A seção "Empregos de Transição" virou "Empregos em Geral": converte os itens já marcados
if (Object.keys(marcados).some((id) => id.startsWith("empregos-transicao-"))) {
  marcados = Object.fromEntries(
    Object.entries(marcados).map(([id, ok]) => [id.replace(/^empregos-transicao-/, "empregos-geral-"), ok])
  );
  armazenamento.salvar(CHAVE_CHECKLIST, marcados);
}

/* ---------- Progresso ---------- */
function progressoSecao(secao) {
  const feitos = Object.entries(marcados).filter(
    ([id, ok]) => ok && id.startsWith(`${secao.id}-`)
  ).length;
  return { feitos: Math.min(feitos, secao.total), total: secao.total };
}

function progressoGeral() {
  return SECOES.reduce(
    (acc, s) => {
      const p = progressoSecao(s);
      return { feitos: acc.feitos + p.feitos, total: acc.total + p.total };
    },
    { feitos: 0, total: 0 }
  );
}

const porcentagem = ({ feitos, total }) => (total ? Math.round((feitos / total) * 100) : 0);

/* ---------- Cabeçalho e menu ---------- */
function montarCabecalho() {
  const topo = document.getElementById("topo");
  if (!topo) return;
  const titulo = pagina === "inicio" ? "h1" : "p";
  topo.innerHTML = `
    <div class="topo__conteudo">
      <${titulo} class="logo"><a href="${urlInicio}">IE Journey</a></${titulo}>
      <p class="subtitulo">Meu planejamento de imigração para a Irlanda, da chegada ao emprego em TI.</p>
      <div class="progresso-geral">
        <div class="progresso-geral__rotulo">
          <span>Progresso geral</span>
          <strong id="progresso-geral-texto">0%</strong>
        </div>
        <div class="barra"><div class="barra__preenchimento" id="progresso-geral-barra"></div></div>
      </div>
    </div>`;
}

function montarMenu() {
  const menu = document.getElementById("menu");
  if (!menu) return;
  const itens = [
    { href: urlInicio, texto: "Início", ativo: pagina === "inicio" },
    ...SECOES.map((s) => ({ href: urlSecao(s.id), texto: s.curto, ativo: pagina === s.id })),
  ];
  menu.innerHTML = itens
    .map((i) => `<a href="${i.href}"${i.ativo ? ' class="ativo" aria-current="page"' : ""}>${i.texto}</a>`)
    .join("");
}

/* Menu das subseções (só em seções com pasta própria) */
function montarSubmenu() {
  const submenu = document.getElementById("submenu");
  if (!submenu || !secaoAtual?.subsecoes) return;
  submenu.innerHTML = secaoAtual.subsecoes
    .map((sub) => {
      const ativo = sub.id === subpagina;
      return `<a href="${urlPagina(secaoAtual, sub)}"${ativo ? ' class="ativo" aria-current="page"' : ""}>${sub.titulo}</a>`;
    })
    .join("");
}

/* Cartões das subseções (página de visão geral de uma seção grande) */
function montarCartoesSubsecoes() {
  const grade = document.getElementById("cartoes-subsecoes");
  if (!grade || !secaoAtual?.subsecoes) return;
  grade.innerHTML = secaoAtual.subsecoes
    .filter((sub) => sub.id !== subpagina)
    .map((sub) => `
      <a class="cartao cartao-secao" href="${urlPagina(secaoAtual, sub)}">
        <h3>${sub.titulo}</h3>
        <p>${sub.resumo}</p>
      </a>`)
    .join("");
}

/* Links "anterior / próxima" no fim de cada página de seção */
function montarNavegacaoPaginas() {
  const nav = document.getElementById("navegacao-paginas");
  const indice = PAGINAS.findIndex((p) => p.secao === pagina && p.sub === subpagina);
  if (!nav || indice === -1) return;
  const anterior = PAGINAS[indice - 1];
  const proxima = PAGINAS[indice + 1];
  nav.innerHTML = `
    ${anterior ? `<a href="${anterior.url}">Anterior: ${anterior.curto}</a>` : `<a href="${urlInicio}">Voltar ao início</a>`}
    ${proxima ? `<a href="${proxima.url}">Próxima: ${proxima.curto}</a>` : `<a href="${urlInicio}">Voltar ao início</a>`}`;
}

/* Cartões da página inicial */
function montarCartoesInicio() {
  const grade = document.getElementById("cartoes-secoes");
  if (!grade) return;
  grade.innerHTML = SECOES.map((s) => {
    const p = progressoSecao(s);
    const rodape = s.total
      ? `<div class="barra barra--clara"><div class="barra__preenchimento" style="width:${porcentagem(p)}%"></div></div>
         <span class="cartao-secao__status">${p.feitos}/${p.total} concluídos</span>`
      : `<span class="cartao-secao__status">Sem checklist</span>`;
    return `
      <a class="cartao cartao-secao" href="${urlSecao(s.id)}">
        <h2>${s.titulo}</h2>
        <p>${s.resumo}</p>
        ${rodape}
      </a>`;
  }).join("");
}

function atualizarProgresso() {
  const geral = progressoGeral();
  const texto = document.getElementById("progresso-geral-texto");
  const barra = document.getElementById("progresso-geral-barra");
  if (texto) texto.textContent = `${porcentagem(geral)}% (${geral.feitos}/${geral.total})`;
  if (barra) barra.style.width = `${porcentagem(geral)}%`;

  const secao = SECOES.find((s) => s.id === pagina);
  const contador = document.querySelector("[data-contador]");
  if (secao && contador) {
    if (!secao.total) {
      contador.hidden = true;
    } else {
      const p = progressoSecao(secao);
      contador.textContent = `${p.feitos}/${p.total} concluídos`;
      contador.classList.toggle("completo", p.feitos === p.total);
    }
  }

  montarCartoesInicio();
}

/* ---------- Checklists ---------- */
function iniciarChecklists() {
  const checkboxes = document.querySelectorAll(".checklist input[type=checkbox]");
  const secao = secaoAtual;
  // Em seções com subpáginas os itens podem estar espalhados, então só confere seções simples
  if (secao && !secao.subsecoes && checkboxes.length !== secao.total) {
    console.warn(`A seção "${secao.id}" tem ${checkboxes.length} itens, mas total = ${secao.total} em js/main.js.`);
  }

  checkboxes.forEach((cb) => {
    cb.checked = Boolean(marcados[cb.dataset.id]);
    cb.closest("li").classList.toggle("feito", cb.checked);

    cb.addEventListener("change", () => {
      marcados[cb.dataset.id] = cb.checked;
      armazenamento.salvar(CHAVE_CHECKLIST, marcados);
      cb.closest("li").classList.toggle("feito", cb.checked);
      atualizarProgresso();
    });
  });
}

/* ---------- Zerar progresso ---------- */
function iniciarBotaoResetar() {
  const botao = document.querySelector("[data-resetar]");
  if (!botao) return;
  botao.addEventListener("click", () => {
    const tudo = botao.dataset.resetar === "tudo";
    const pergunta = tudo
      ? "Deseja desmarcar todos os itens de todas as seções?"
      : "Deseja desmarcar todos os itens desta seção?";
    if (!confirm(pergunta)) return;

    marcados = tudo
      ? {}
      : Object.fromEntries(Object.entries(marcados).filter(([id]) => !id.startsWith(`${pagina}-`)));
    armazenamento.salvar(CHAVE_CHECKLIST, marcados);

    document.querySelectorAll(".checklist input[type=checkbox]").forEach((cb) => {
      cb.checked = false;
      cb.closest("li").classList.remove("feito");
    });
    atualizarProgresso();
  });
}

montarCabecalho();
montarMenu();
montarSubmenu();
montarCartoesSubsecoes();
montarNavegacaoPaginas();
iniciarChecklists();
iniciarBotaoResetar();
atualizarProgresso();
