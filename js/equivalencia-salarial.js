// IE Journey — equivalência salarial em reais, dólares e euros (por hora, dia, mês e ano).
// Cotação: tenta a AwesomeAPI (tempo real) ao abrir a página; sem conexão, usa a PTAX gravada abaixo.

// PTAX de venda do Banco Central (boletim de fechamento). Atualize junto com a data.
const COTACAO_PADRAO = {
  usd: 5.7686,
  eur: 6.1961,
  fonte: "PTAX do Banco Central (venda), boletim de fechamento de 14/12/2026",
};

// Jornada usada para o valor diário
const HORAS_POR_DIA = 8;

const URL_COTACAO = "https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL";

// Faixas da tabela: de R$ 5 mil a R$ 80 mil por mês, de 5 em 5 mil
const FAIXAS = Array.from({ length: 16 }, (_, i) => (i + 1) * 5000);

const moeda = {
  brl: (v, casas) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: casas, maximumFractionDigits: casas }),
  usd: (v, casas) => v.toLocaleString("pt-BR", { style: "currency", currency: "USD", minimumFractionDigits: casas, maximumFractionDigits: casas }),
  eur: (v, casas) => v.toLocaleString("pt-BR", { style: "currency", currency: "EUR", minimumFractionDigits: casas, maximumFractionDigits: casas }),
};

const campoUsd = document.getElementById("cotacao-usd");
const campoEur = document.getElementById("cotacao-eur");
const campoHoras = document.getElementById("horas-semana");
const campo13 = document.getElementById("incluir-13");
const campoSalario = document.getElementById("salario-livre");
const campoMoeda = document.getElementById("salario-moeda");
const campoPeriodo = document.getElementById("salario-periodo");
const fonteCotacao = document.getElementById("fonte-cotacao");

const lerNumero = (campo) => parseFloat(String(campo.value).replace(",", "."));

function parametros() {
  const horasSemana = lerNumero(campoHoras) || 40;
  return {
    horasSemana,
    usd: lerNumero(campoUsd) || COTACAO_PADRAO.usd,
    eur: lerNumero(campoEur) || COTACAO_PADRAO.eur,
    horasMes: (horasSemana * 52) / 12,
    mesesAno: campo13.checked ? 13 + 1 / 3 : 12,
  };
}

const SUFIXO_PERIODO = { hora: "por hora", dia: "por dia", mes: "por mês", ano: "por ano" };

// Qualquer valor (moeda + período de referência) -> salário mensal em reais
function paraMensalBrl(valor, moedaRef, periodo, p) {
  const emReais = moedaRef === "brl" ? valor : valor * p[moedaRef];
  if (periodo === "hora") return emReais * p.horasMes;
  if (periodo === "dia") return (emReais / HORAS_POR_DIA) * p.horasMes;
  if (periodo === "ano") return emReais / p.mesesAno;
  return emReais;
}

// Um salário mensal em reais -> valores por hora, dia, mês e ano nas três moedas
function converter(mensalBrl, p) {
  const hora = mensalBrl / p.horasMes;
  const brl = { hora, dia: hora * HORAS_POR_DIA, mes: mensalBrl, ano: mensalBrl * p.mesesAno };
  const em = (taxa) => Object.fromEntries(Object.entries(brl).map(([k, v]) => [k, v / taxa]));
  return { brl, usd: em(p.usd), eur: em(p.eur) };
}

// O símbolo fica num <span> para ser escondido no celular (o cabeçalho da coluna já diz a moeda)
const SIMBOLO = { brl: "R$", usd: "US$", eur: "€" };
const valorCelula = (m, v, casas) =>
  `<span class="simbolo">${SIMBOLO[m]}&nbsp;</span>${v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })}`;

function celulas(v) {
  return ["hora", "dia", "mes", "ano"]
    .map((periodo) => {
      const casas = periodo === "hora" || periodo === "dia" ? 2 : 0;
      return ["brl", "usd", "eur"]
        .map((m, i) => `<td class="num${i === 0 ? " inicio-grupo" : ""}" data-grupo="${periodo}">${valorCelula(m, v[m][periodo], casas)}</td>`)
        .join("");
    })
    .join("");
}

function montarTabela() {
  const p = parametros();
  document.getElementById("tabela-salarios").innerHTML = FAIXAS.map(
    (s) => `<tr><th scope="row">${moeda.brl(s, 0)}</th>${celulas(converter(s, p))}</tr>`
  ).join("");

  // Linha com o valor simulado, na moeda e no período escolhidos
  const livre = lerNumero(campoSalario);
  const linhaLivre = document.getElementById("tabela-salario-livre");
  if (livre > 0) {
    const ref = campoMoeda.value;
    const periodo = campoPeriodo.value;
    const mensalBrl = paraMensalBrl(livre, ref, periodo, p);
    const rotulo = `${moeda[ref](livre, periodo === "hora" || periodo === "dia" ? 2 : 0)} ${SUFIXO_PERIODO[periodo]}`;
    const equivalente = ref === "brl" && periodo === "mes" ? "" : `<small>= ${moeda.brl(mensalBrl, 0)} por mês</small>`;
    linhaLivre.innerHTML = `<tr class="linha-livre"><th scope="row">Simulação: ${rotulo}${equivalente}</th>${celulas(converter(mensalBrl, p))}</tr>`;
  } else {
    linhaLivre.innerHTML = "";
  }

  document.getElementById("resumo-calculo").textContent =
    `US$ 1 = ${moeda.brl(p.usd, 4)} · € 1 = ${moeda.brl(p.eur, 4)}`;
  montarBaseCalculo(p);
}

// Quadro com as horas e os dias considerados em cada período
function montarBaseCalculo(p) {
  const num = (n) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  const horasAno = p.horasSemana * 52;
  const diasSemana = p.horasSemana / HORAS_POR_DIA;
  const comClt = p.mesesAno !== 12;

  const blocos = [
    { titulo: "Por hora", valor: "1 hora", conta: `Salário mensal ÷ ${num(p.horasMes)} horas` },
    { titulo: "Por dia", valor: `${HORAS_POR_DIA} horas`, conta: `Valor por hora × ${HORAS_POR_DIA}` },
    { titulo: "Por mês", valor: `${num(p.horasMes)} horas · ${num(p.horasMes / HORAS_POR_DIA)} dias`,
      conta: `${num(p.horasSemana)} h/semana × 52 semanas ÷ 12 meses` },
    { titulo: "Por ano", valor: `${num(horasAno)} horas · ${num(horasAno / HORAS_POR_DIA)} dias`,
      conta: comClt
        ? `${num(p.horasSemana)} h/semana × 52 semanas; valor = salário mensal × 13,33 (12 + 13º + 1/3 de férias)`
        : `${num(p.horasSemana)} h/semana × 52 semanas; valor = salário mensal × 12` },
  ];

  document.getElementById("base-calculo").innerHTML = `
    <div class="base-calculo__titulo">Base de cálculo <span>(${num(diasSemana)} dias de ${HORAS_POR_DIA} horas por semana)</span></div>
    <div class="base-calculo__grade">
      ${blocos.map((b) => `
        <div class="base-calculo__item">
          <span class="base-calculo__periodo">${b.titulo}</span>
          <strong>${b.valor}</strong>
          <span class="base-calculo__conta">${b.conta}</span>
        </div>`).join("")}
    </div>`;
}

function mostrarCotacao(usd, eur, fonte) {
  campoUsd.value = usd.toFixed(4);
  campoEur.value = eur.toFixed(4);
  document.getElementById("valor-usd").textContent = moeda.brl(usd, 4);
  document.getElementById("valor-eur").textContent = moeda.brl(eur, 4);
  fonteCotacao.textContent = fonte;
  montarTabela();
}

async function buscarCotacao() {
  fonteCotacao.textContent = "Buscando cotação atual…";
  try {
    const resposta = await fetch(URL_COTACAO);
    if (!resposta.ok) throw new Error(resposta.status);
    const d = await resposta.json();
    const data = new Date(d.USDBRL.create_date.replace(" ", "T")).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
    // "ask" = valor de venda (quanto custa comprar 1 unidade da moeda estrangeira)
    mostrarCotacao(parseFloat(d.USDBRL.ask), parseFloat(d.EURBRL.ask), `Cotação comercial de venda em tempo real (AwesomeAPI), atualizada em ${data}.`);
  } catch {
    mostrarCotacao(COTACAO_PADRAO.usd, COTACAO_PADRAO.eur, `Sem conexão com a cotação em tempo real. Usando a ${COTACAO_PADRAO.fonte}.`);
  }
}

// Em telas menores (celular e tablet) a tabela mostra uma periodicidade por vez; o cabeçalho do grupo alterna
// hora -> dia -> mês -> ano -> hora. Em telas largas todos os grupos aparecem e o botão não faz nada visível.
const tabelaEquivalencia = document.getElementById("tabela-equivalencia");
tabelaEquivalencia.querySelectorAll(".trocar-periodo").forEach((botao) =>
  botao.addEventListener("click", () => {
    tabelaEquivalencia.dataset.visivel = botao.dataset.proximo;
    // Mantém o foco no botão do grupo que acabou de aparecer (teclado e leitores de tela)
    tabelaEquivalencia.querySelector(`th[data-grupo="${botao.dataset.proximo}"] .trocar-periodo`).focus();
  })
);

[campoUsd, campoEur, campoHoras, campo13, campoSalario, campoMoeda, campoPeriodo].forEach((c) => c.addEventListener("input", montarTabela));
document.getElementById("btn-atualizar-cotacao").addEventListener("click", buscarCotacao);

mostrarCotacao(COTACAO_PADRAO.usd, COTACAO_PADRAO.eur, COTACAO_PADRAO.fonte);
buscarCotacao();
