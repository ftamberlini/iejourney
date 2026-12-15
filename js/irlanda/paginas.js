// IE Journey — monta o conteúdo das subpáginas de "Conhecendo a Irlanda".
// Cada função só roda se o elemento dela existir na página atual.
// Depende de js/irlanda/dados.js.

const formatar = (n) => n.toLocaleString("pt-BR");
const normalizar = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const slug = (t) => normalizar(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const nomeSetor = (id) => SETORES.find((s) => s.id === id)?.nome ?? id;

/* ---------- Divisão: gráfico de províncias ---------- */
function montarGraficoProvincias() {
  const alvo = document.getElementById("grafico-provincias");
  if (!alvo) return;

  const totais = {};
  CONDADOS.forEach((c) => (totais[c.provincia] = (totais[c.provincia] || 0) + c.populacao));
  const total = Object.values(totais).reduce((a, b) => a + b, 0);
  const maior = Math.max(...Object.values(totais));
  const qtd = (p) => CONDADOS.filter((c) => c.provincia === p).length;

  alvo.innerHTML = Object.entries(totais)
    .sort((a, b) => b[1] - a[1])
    .map(([provincia, pop]) => `
      <div class="grafico-barras__linha">
        <span class="grafico-barras__rotulo">${provincia} <small>(${qtd(provincia)} condados)</small></span>
        <div class="grafico-barras__trilho"><div class="grafico-barras__barra" style="width:${(pop / maior) * 100}%"></div></div>
        <span class="grafico-barras__valor">${formatar(pop)} <small>(${Math.round((pop / total) * 100)}%)</small></span>
      </div>`)
    .join("");
}

/* ---------- Divisão: tabela de condados ---------- */
function iniciarTabelaCondados() {
  const corpo = document.getElementById("tabela-condados");
  if (!corpo) return;
  const filtroProvincia = document.getElementById("filtro-provincia");
  const ordem = document.getElementById("ordem-condados");

  [...new Set(CONDADOS.map((c) => c.provincia))].forEach((p) => filtroProvincia.add(new Option(p, p)));

  function montar() {
    const provincia = filtroProvincia.value;
    const lista = CONDADOS.filter((c) => !provincia || c.provincia === provincia).sort((a, b) =>
      ordem.value === "nome" ? a.nome.localeCompare(b.nome) : b.populacao - a.populacao
    );
    const soma = lista.reduce((acc, c) => acc + c.populacao, 0);

    corpo.innerHTML =
      lista.map((c) => `
        <tr>
          <td><strong>${c.nome}</strong></td>
          <td>${c.provincia}</td>
          <td>${c.sede}</td>
          <td class="num">${formatar(c.populacao)}</td>
        </tr>`).join("") +
      `<tr class="total"><td colspan="3">Total (${lista.length} condados)</td><td class="num">${formatar(soma)}</td></tr>`;
  }

  filtroProvincia.addEventListener("change", montar);
  ordem.addEventListener("change", montar);
  montar();
}

/* ---------- Cidades: cartões com busca ---------- */
function iniciarCidades() {
  const grade = document.getElementById("cartoes-cidades");
  if (!grade) return;
  const busca = document.getElementById("busca-cidade");
  const vazio = document.getElementById("cidades-vazio");

  function montar() {
    const termo = normalizar(busca.value.trim());
    const lista = CIDADES.filter((c) =>
      !termo ||
      normalizar([c.nome, c.condado, c.tipo, ...c.setores, ...c.categorias.map(nomeSetor)].join(" ")).includes(termo)
    );

    vazio.hidden = lista.length > 0;
    grade.innerHTML = lista.map((c) => `
      <article class="cartao cidade" id="${slug(c.nome)}">
        <div class="cidade__topo">
          <h3>${c.nome}</h3>
          <span class="cidade__tipo">${c.tipo}</span>
        </div>
        <p class="cidade__info">Condado ${c.condado} · ≈ ${formatar(c.populacao)} hab.</p>
        <p class="cidade__destaque">${c.destaque}</p>
        <p class="tags">${c.setores.map((s) => `<span>${s}</span>`).join("")}</p>
      </article>`).join("");
  }

  busca.addEventListener("input", montar);
  montar();

  // Chegando por um link do mapa (cidades.html#galway), rola até a cidade e a destaca
  const destino = location.hash && document.getElementById(location.hash.slice(1));
  if (destino) {
    destino.classList.add("cidade--destaque");
    destino.scrollIntoView({ block: "center" });
  }
}

/* ---------- Economia: setores e onde se concentram ---------- */
function montarSetores() {
  const grade = document.getElementById("cartoes-setores");
  if (!grade) return;

  grade.innerHTML = SETORES.map((setor) => {
    const cidades = CIDADES.filter((c) => c.categorias.includes(setor.id));
    return `
      <article class="cartao setor">
        <h3>${setor.nome}</h3>
        <p>${setor.descricao}</p>
        <h4>Onde se concentra</h4>
        <p class="tags">${cidades
          .map((c) => `<a class="tag-link" href="cidades.html#${slug(c.nome)}">${c.nome}</a>`)
          .join("")}</p>
      </article>`;
  }).join("");
}

/* ---------- Mapa (Leaflet + OpenStreetMap) ---------- */
function iniciarMapa() {
  const elemento = document.getElementById("mapa");
  if (!elemento) return;

  if (typeof L === "undefined") {
    elemento.innerHTML = `<p class="mapa__erro">Não foi possível carregar o mapa. Ele precisa de conexão com a internet.</p>`;
    return;
  }

  // Zoom inteiro evita linhas entre os blocos do mapa; em telas pequenas, um nível a menos
  const zoom = elemento.clientHeight >= 620 ? 7 : 6;
  const mapa = L.map(elemento, { scrollWheelZoom: false }).setView([53.45, -7.9], zoom);
  mapa.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa);

  // Raio proporcional à raiz da população, para Dublin não esconder as outras cidades
  const raio = (pop) => Math.max(6, Math.sqrt(pop) / 40);

  const marcadores = CIDADES.map((c) => {
    const marcador = L.circleMarker([c.lat, c.lon], {
      radius: raio(c.populacao),
      color: "#0e6b44",
      weight: 2,
      fillColor: "#169b62",
      fillOpacity: 0.65,
    }).bindPopup(`
      <strong>${c.nome}</strong><br>
      Condado ${c.condado} · ≈ ${formatar(c.populacao)} hab.<br>
      <span class="mapa__setores">${c.categorias.map(nomeSetor).join(", ")}</span><br>
      <a href="cidades.html#${slug(c.nome)}">Ver detalhes da cidade</a>`);
    marcador.bindTooltip(c.nome, { direction: "top", offset: [0, -4] });
    return { cidade: c, marcador };
  });

  const filtro = document.getElementById("filtro-setor-mapa");
  const contagem = document.getElementById("mapa-contagem");
  SETORES.forEach((s) => filtro.add(new Option(s.nome, s.id)));

  function aplicarFiltro() {
    let visiveis = 0;
    marcadores.forEach(({ cidade, marcador }) => {
      const mostrar = !filtro.value || cidade.categorias.includes(filtro.value);
      if (mostrar) {
        marcador.addTo(mapa);
        visiveis++;
      } else {
        marcador.remove();
      }
    });
    contagem.textContent = `${visiveis} de ${CIDADES.length} cidades no mapa`;
  }

  filtro.addEventListener("change", aplicarFiltro);
  aplicarFiltro();
}

montarGraficoProvincias();
iniciarTabelaCondados();
iniciarCidades();
montarSetores();
iniciarMapa();
