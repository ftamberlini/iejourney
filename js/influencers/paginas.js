// IE Journey — monta as subpáginas de Influencers (YouTube, Instagram e TikTok).
// Depende de js/influencers/icones.js e js/influencers/dados.js.
// A página indica a rede pelo atributo data-subpagina do <body>.

const REDES = {
  youtube: { nome: "YouTube" },
  instagram: { nome: "Instagram" },
  tiktok: { nome: "TikTok" },
  facebook: { nome: "Facebook" },
};

// 107000 -> "107 mil", 10400 -> "10,4 mil", 832 -> "832"
function formatarQuantidade(n) {
  if (n >= 1e6) return `${(n / 1e6).toLocaleString("pt-BR", { maximumSignificantDigits: 3 })} mi`;
  if (n >= 1e3) return `${(n / 1e3).toLocaleString("pt-BR", { maximumSignificantDigits: 3 })} mil`;
  return n.toLocaleString("pt-BR");
}

const linkRede = (rede, perfil, texto) =>
  `<a class="link-rede" href="${URL_REDE[rede](perfil)}" target="_blank" rel="noopener">${icone(rede)}<span>${texto}</span></a>`;

const linkSimples = (o) =>
  `<a class="link-rede" href="${o.url}" target="_blank" rel="noopener">${o.rede ? icone(o.rede) : ""}<span>${o.rotulo}</span></a>`;

// Todos os perfis de um criador, com o ícone de cada rede
function todosOsLinks(c) {
  const links = [];
  if (c.youtube) links.push(linkRede("youtube", c.youtube.handle, c.youtube.handle));
  ["instagram", "tiktok", "facebook"].forEach((rede) =>
    (c[rede] || []).forEach((p) => links.push(linkRede(rede, p, `@${p}`)))
  );
  (c.outros || []).forEach((o) => links.push(linkSimples(o)));
  return `<p class="links-rede">${links.join("")}</p>`;
}

function cabecalhoCartao(c, titulo, subtitulo) {
  const raiz = document.body.dataset.raiz || "./";
  const foto = c.foto
    ? `<img class="canal__foto" src="${raiz}img/influencers/${c.foto}" alt="Foto de ${c.nome}" width="72" height="72" loading="lazy">`
    : `<div class="canal__foto canal__foto--vazia" aria-hidden="true"></div>`;
  return `
    <div class="canal__topo">
      ${foto}
      <div>
        <h3>${titulo}</h3>
        <p class="canal__responsaveis">${subtitulo}</p>
      </div>
    </div>`;
}

const porInscritos = (a, b) => (b.youtube?.inscritos ?? -1) - (a.youtube?.inscritos ?? -1);

/* ---------- YouTube ---------- */
function montarYoutube(grade) {
  const lista = [...CRIADORES].sort(porInscritos);
  grade.innerHTML = lista.map((c) => {
    if (c.pendente) {
      return `
        <article class="cartao canal canal--pendente">
          ${cabecalhoCartao(c, c.nome, "Canal não localizado")}
          <p class="canal__resumo">${c.resumo}</p>
          <p class="links-rede"><a class="link-rede" href="${c.busca}" target="_blank" rel="noopener">${icone("youtube")}<span>Procurar no YouTube</span></a></p>
        </article>`;
    }
    const y = c.youtube;
    return `
      <article class="cartao canal">
        ${cabecalhoCartao(c, `<a href="${URL_REDE.youtube(y.handle)}" target="_blank" rel="noopener">${c.nome}</a>`, c.responsaveis)}
        <div>
          <dl class="canal__numeros">
            <div><dt>Inscritos</dt><dd>${formatarQuantidade(y.inscritos)}</dd></div>
            <div><dt>Vídeos</dt><dd>${y.videos.toLocaleString("pt-BR")}</dd></div>
            <div><dt>Visualizações</dt><dd title="${y.visualizacoes.toLocaleString("pt-BR")}">${formatarQuantidade(y.visualizacoes)}</dd></div>
            <div><dt>Criado em</dt><dd>${y.criado}</dd></div>
          </dl>
          <p class="canal__coleta">Números consultados em ${DATA_COLETA}</p>
        </div>
        <p class="canal__resumo">${c.resumo}</p>
        ${c.observacao ? `<p class="nota">${c.observacao}</p>` : ""}
        ${todosOsLinks(c)}
      </article>`;
  }).join("");
}

/* ---------- Instagram e TikTok ---------- */
function montarRede(grade, rede) {
  const lista = CRIADORES.filter((c) => c[rede]?.length).sort(porInscritos);
  const vazio = document.getElementById("rede-vazio");
  if (vazio) vazio.hidden = lista.length > 0;

  grade.innerHTML = lista.flatMap((c) =>
    c[rede].map((perfil) => `
      <article class="cartao canal">
        ${cabecalhoCartao(c, linkRede(rede, perfil, `@${perfil}`), `${c.nome} · ${c.responsaveis}`)}
        <p class="canal__resumo">${c.resumo}</p>
        ${todosOsLinks(c)}
      </article>`)
  ).join("");
}

/* ---------- Início ---------- */
const redeAtual = document.body.dataset.subpagina;
const gradeCriadores = document.getElementById("cartoes-criadores");
if (gradeCriadores) {
  if (redeAtual === "youtube") montarYoutube(gradeCriadores);
  else if (REDES[redeAtual]) montarRede(gradeCriadores, redeAtual);
}
document.querySelectorAll("[data-coleta]").forEach((el) => (el.textContent = DATA_COLETA));
document.querySelectorAll("[data-icone]").forEach((el) => (el.innerHTML = icone(el.dataset.icone, 22)));
