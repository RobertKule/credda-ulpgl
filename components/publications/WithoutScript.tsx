/**
 * Next envoie la page dans un bloc caché en fin de document, qu'un script met à
 * sa place. Sans JavaScript, ces règles montrent ce bloc au lieu de l'attente :
 * la recherche et les liens restent utilisables. À poser dans un élément qui
 * porte `data-bibliotheque`. Tailwind cache [hidden] avec un !important dans sa
 * couche « base » : seule une couche déclarée avant (« theme ») peut le défaire.
 */
const RULES = `body{display:flex;flex-direction:column}
body>div[hidden]:has([data-bibliotheque]){order:-1;padding-top:5rem}
@layer theme{body>div[hidden]:has([data-bibliotheque]){display:block!important}}
#contenu-principal{min-height:0!important}
#contenu-principal>*{display:none!important}`;

export default function WithoutScript() {
  return <noscript><style dangerouslySetInnerHTML={{ __html: RULES }} /></noscript>;
}
