import c from "./content.json";
export const ig = c.links.Instagram,
  maps = c.links["Como chegar"];
export const routes: Record<string, string> = {};
function bind(href: string, ...labels: string[]) {
  for (const l of labels) routes[l] = href;
}
bind("/", "Início", "Voltar ao início");
bind("/a-igreja", "Conheça a CEPAC", "A Igreja");
bind("/a-igreja#nossa-historia", "Nossa história");
bind(
  "/visita",
  "Planeje sua visita",
  "Primeira visita",
  "É minha primeira vez",
);
bind(
  "/ministerios",
  "Ministérios",
  "Conheça os ministérios",
  "Conhecer todos os ministérios",
  "Explorar ministérios",
);
bind("/ministerios/infantil", "Infantil", "Conhecer o Infantil");
bind("/ministerios/louvor", "Louvor");
bind("/ministerios/intercessao", "Intercessão");
bind("/agenda", "Agenda", "Ver agenda completa", "Voltar à agenda");
bind(
  "/agenda#semana",
  "Ver horários",
  "Ver programação semanal",
  "Ver a programação da semana",
  "Ver horários e endereço",
);
bind("/mensagens", "Mensagens", "Assistir às mensagens");
bind("/oracao", "Pedido de oração", "Pedir oração", "Quero pedir oração");
bind("/participar", "Quero participar");
bind("/contato", "Contato");
bind(
  maps,
  "Ver o caminho",
  "Como chegar",
  "Abrir no Google Maps",
  "Abrir rota",
);
bind(c.links["Dez anos"], "Rever a celebração dos dez anos");
bind(c.links["Igreja cantando"], "Ouvir a igreja cantando");
bind(c.links.YouTube, "Abrir o canal da CEPAC no YouTube");
export function resolve(label: string) {
  return routes[label.replace(" ↗", "")] ?? ig;
}
