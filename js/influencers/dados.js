// IE Journey — criadores de conteúdo sobre imigração para a Irlanda.
// YouTube: inscritos, vídeos, visualizações e data de criação vêm da página "Sobre" de cada canal, consultada em DATA_COLETA.
// Instagram, TikTok e Facebook: perfis divulgados pelos próprios canais do YouTube.
// O número de seguidores nessas redes não foi consultado (elas bloqueiam consulta automática).
// Fotos: img/influencers/<foto>.

const DATA_COLETA = "14/12/2026";

const CRIADORES = [
  {
    nome: "Bolder Podcast",
    responsaveis: "Filipe",
    foto: "bolderpodcast.jpg",
    resumo: "Podcast com entrevistas de pessoas que contam como é viver fora do Brasil: os desafios da imigração e as oportunidades de recomeçar em outro país. Começou falando da vida na Irlanda e hoje traz histórias de brasileiros e estrangeiros no mundo todo. Também oferece cursos.",
    youtube: { handle: "@BolderPodcast", inscritos: 107000, videos: 2082, visualizacoes: 22529098, criado: "18/08/2021" },
    instagram: ["bolderpod"],
    tiktok: ["bolderpodcast"],
    facebook: ["bolderpodcast"],
    outros: [
      { rotulo: "Site", url: "https://bolderpodcast.com" },
      { rotulo: "Cursos", url: "https://cursos.bolderpodcast.com" },
    ],
  },
  {
    nome: "Matheus no Mundão",
    responsaveis: "Matheus",
    foto: "matheusnomundao.jpg",
    resumo: "Intercâmbio na Irlanda mostrado sem filtros: custo de vida, trabalho, acomodação, vistos, escolas de inglês, mercado de trabalho e viagens pela Europa, para quem quer decidir com base na realidade.",
    youtube: { handle: "@matheusnomundao", inscritos: 10400, videos: 444, visualizacoes: 1255110, criado: "17/09/2022" },
  },
  {
    nome: "Casados na Irlanda",
    responsaveis: "Tiago Crivellari e Helloisa",
    foto: "casadosnairlanda.jpg",
    resumo: "Tiago e a esposa, Helloisa, mostram a vida real do casal na Irlanda: vlogs do dia a dia, custo de vida, moradia, trabalho, passeios, cultura e dicas para quem quer estudar ou trabalhar no país.",
    youtube: { handle: "@Casadosnairlanda", inscritos: 5960, videos: 107, visualizacoes: 371596, criado: "20/07/2025" },
    instagram: ["tiagocriva", "loo.nascimento"],
  },
  {
    nome: "Entre nós e a Irlanda",
    responsaveis: "James e Verônica",
    foto: "entrenoseairlanda.jpg",
    resumo: "Casal brasileiro que vive no interior da Irlanda desde 2015. Mostra a vida fora das grandes cidades: custos, desafios e oportunidades, cultura irlandesa, histórias de imigrantes e viagens.",
    youtube: { handle: "@EntrenoseaIrlanda", inscritos: 868, videos: 43, visualizacoes: 41877, criado: "26/12/2025" },
  },
  {
    nome: "Segue o Verbo",
    responsaveis: "Jef e Yas Quintanilha",
    foto: "segueoverbo.jpg",
    resumo: "Casal que faz intercâmbio em Galway e compartilha a rotina, as descobertas e dicas da vida na cidade.",
    youtube: { handle: "@SegueoVerbo", inscritos: 2500, videos: 266, visualizacoes: 297288, criado: "05/07/2019" },
    instagram: ["segueoverbo_"],
    tiktok: ["segueoverbo_"],
  },
  {
    nome: "Well na Estrada",
    responsaveis: "Well",
    foto: "wellnaestrada.jpg",
    resumo: "Mora em Dublin e fala de intercâmbio, custo de vida, trabalho, acomodação, documentação e viagens, \"sem romantizar e sem terrorismo\". Também trabalha como especialista em intercâmbio e oferece consultoria.",
    youtube: { handle: "@wellnaestrada", inscritos: 1000, videos: 15, visualizacoes: 53961, criado: "19/07/2012" },
    instagram: ["wellnaestrada"],
    outros: [{ rotulo: "Consultoria", url: "https://wellnaestrada.com/youtube" }],
  },
  {
    nome: "Leviajando",
    responsaveis: "Levi Amarilo",
    foto: "leviajando.jpg",
    resumo: "Mora na Irlanda, trabalha como cuidador de idosos e mostra a rotina de imigrante na Europa. Também entrevista brasileiros que vivem ou viveram no exterior.",
    youtube: { handle: "@Leviajando", inscritos: 21300, videos: 826, visualizacoes: 1481899, criado: "19/06/2006" },
    outros: [{ rotulo: "YouTube (cortes)", url: "https://www.youtube.com/@leviamarilo", rede: "youtube" }],
    observacao: "O canal diz que ele usa o perfil @leviamarilo nas outras redes, sem dizer quais.",
  },
  {
    nome: "Plano Z",
    responsaveis: "Luiza e Renato",
    foto: "canaloplanoz.jpg",
    resumo: "Casal que mostra a vida na Irlanda com leveza e humor: rotina, recomendações, aprendizados e viagens.",
    youtube: { handle: "@CanalOPlanoZ", inscritos: 2890, videos: 144, visualizacoes: 401040, criado: "08/06/2014" },
    instagram: ["planozirlanda"],
  },
  {
    nome: "Fabi Tavares",
    responsaveis: "Fabi Tavares",
    foto: "fabidelgadotavares.jpg",
    resumo: "O canal não tem descrição. Os vídeos recentes tratam de cidadania irlandesa, mercado de trabalho e de como se planejar para morar na Irlanda.",
    youtube: { handle: "@FabiDelgadoTavares", inscritos: 1910, videos: 85, visualizacoes: 92226, criado: "27/05/2025" },
  },
  {
    nome: "Eduardo Selau",
    responsaveis: "Eduardo Selau",
    foto: "dudsselau.jpg",
    resumo: "Aos 21 anos, mostra como é morar sozinho na Europa, com vídeos sobre a vida e a realidade de quem mora na Irlanda.",
    youtube: { handle: "@DudsSelau", inscritos: 13100, videos: 155, visualizacoes: 1566416, criado: "15/01/2026" },
    instagram: ["duds.ie"],
  },
  {
    nome: "Ione Bastos",
    responsaveis: "Ione Bastos",
    foto: "ionebastos.jpg",
    resumo: "Mora em Dublin e faz vídeos das viagens e da rotina real de quem vive fora do Brasil.",
    youtube: { handle: "@ione.bastos", inscritos: 2500, videos: 74, visualizacoes: 95919, criado: "04/12/2015" },
    instagram: ["ionebastos"],
  },
  {
    nome: "Daniele e Marlon",
    pendente: true,
    resumo: "Não encontramos este canal no YouTube. Se você tiver o link, ele pode ser incluído aqui.",
    busca: "https://www.youtube.com/results?search_query=Daniele+e+Marlon+Irlanda",
  },
];

// Endereço de um perfil em cada rede
const URL_REDE = {
  youtube: (h) => `https://www.youtube.com/${h}`,
  instagram: (p) => `https://www.instagram.com/${p}`,
  tiktok: (p) => `https://www.tiktok.com/@${p}`,
  facebook: (p) => `https://www.facebook.com/${p}`,
};
