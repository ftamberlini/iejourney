// IE Journey — lista pessoal de influencers (usado só em content/influencers/minha-lista.html).

const CHAVE_INFLUENCERS = "iejourney:influencers";

const form = document.getElementById("form-influencer");
const lista = document.getElementById("lista-influencers");
const vazio = document.getElementById("influencers-vazio");
let influencers = armazenamento.ler(CHAVE_INFLUENCERS, []);

function renderizarInfluencers() {
  lista.innerHTML = "";
  vazio.hidden = influencers.length > 0;

  influencers.forEach((inf, indice) => {
    const li = document.createElement("li");
    const info = document.createElement("div");

    const nome = document.createElement(inf.link ? "a" : "strong");
    nome.textContent = inf.nome;
    if (inf.link) {
      nome.href = inf.link;
      nome.target = "_blank";
      nome.rel = "noopener";
    }

    const plataforma = document.createElement("span");
    plataforma.className = "plataforma";
    plataforma.textContent = inf.plataforma;

    info.append(nome, plataforma);

    if (inf.tema) {
      const tema = document.createElement("span");
      tema.className = "tema";
      tema.textContent = inf.tema;
      info.append(tema);
    }

    const remover = document.createElement("button");
    remover.type = "button";
    remover.textContent = "Remover";
    remover.addEventListener("click", () => {
      influencers.splice(indice, 1);
      armazenamento.salvar(CHAVE_INFLUENCERS, influencers);
      renderizarInfluencers();
    });

    li.append(info, remover);
    lista.append(li);
  });
}

form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  influencers.push({
    nome: document.getElementById("inf-nome").value.trim(),
    plataforma: document.getElementById("inf-plataforma").value,
    link: document.getElementById("inf-link").value.trim(),
    tema: document.getElementById("inf-tema").value.trim(),
  });
  armazenamento.salvar(CHAVE_INFLUENCERS, influencers);
  form.reset();
  renderizarInfluencers();
});

renderizarInfluencers();
