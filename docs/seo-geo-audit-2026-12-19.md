# Audit SEO/GEO de Kidult — 19 décembre 2026

## 1. Objectif et limites

Cet audit évalue les fondations techniques et éditoriales du site public avant la création de nouveaux contenus. Il doit servir de point de référence, pas de promesse de positionnement.

Limites explicites :

- aucun accès à Google Search Console, Bing Webmaster Tools, aux statistiques d’audience ou aux outils de volumes de recherche ;
- aucune donnée sur les impressions, les clics, les positions, les liens entrants ou les conversions réelles ;
- crawl limité aux pages principales, au sitemap, au RSS et à 15 URL internes uniques, avec quatre requêtes simultanées maximum ; ce n’est pas un test de charge ;
- les recherches web publiques servent à repérer des intentions de sujets. Leur qualité est variable et les résultats concurrents ne sont pas utilisés comme preuves techniques ;
- les longueurs de titres et descriptions sont des indicateurs éditoriaux, pas des pénalités automatiques.

## 2. Méthode

- Requêtes HTTP sur l’accueil, l’index, les trois guides, la page À propos, `robots.txt`, les deux sitemaps et le RSS.
- Vérification de 15 URL internes uniques découvertes dans le HTML public : pages, CSS, icône, RSS et images produits.
- Analyse des titres, descriptions, canonicals, langues, viewports, H1, textes alternatifs, images Open Graph et blocs JSON-LD.
- Contrôle de la configuration GitHub Pages et de l’existence d’une page 404 personnalisée.
- Recherche d’intentions éditoriales et ouverture de pages LEGO officielles pour les notices, pièces détachées, nettoyage et gammes adultes.

## 3. Résultats mesurés

Toutes les pages testées répondent en HTTP 200. Les 15 URL internes publiques testées répondent également en 200, sans échec.

| Page | Titre | Description | H1 | Mots visibles* | Types JSON-LD |
| --- | ---: | ---: | ---: | ---: | --- |
| Accueil | 48 caractères | 90 caractères | 1 | 376 | `WebSite`, `Organization` |
| Index des guides | 27 caractères | 131 caractères | 1 | 255 | `CollectionPage` |
| Choisir son set | 75 caractères | 134 caractères | 1 | 1 321 | `BlogPosting`, `Organization`, `Product` |
| Structurer sa collection | 76 caractères | 146 caractères | 1 | 1 276 | `BlogPosting`, `Organization`, `Product` |
| Rituel de montage | 65 caractères | 144 caractères | 1 | 1 189 | `BlogPosting`, `Organization`, `Product` |
| À propos | 17 caractères | 93 caractères | 1 | 280 | `AboutPage` |

\* Le comptage visible inclut les cartes produits, la navigation et le footer. Les corps Markdown des trois guides contiennent respectivement 1 033, 985 et 914 mots.

Autres résultats :

- `lang="fr"`, viewport et canonical avec slash final présents sur toutes les pages ;
- aucune image sans attribut `alt` dans les pages analysées ;
- JSON-LD analysable sans erreur ;
- six URL dans le sitemap et trois articles dans le RSS, cohérents avec les contenus publiés ;
- `robots.txt` déclare le bon sitemap ;
- HTTPS activé et build GitHub Pages par workflow ;
- `custom_404: false` et absence de page `/404.html` personnalisée ;
- images produits locales en WebP, 769 104 octets au total dans le build ;
- HTML des pages principales entre environ 5 et 17 Ko, hors images et CSS.

## 4. Points déjà solides

1. **Architecture technique propre** : URLs lisibles, canonicals cohérents, HTTPS, sitemap, RSS et robots.txt.
2. **Sémantique HTML correcte** : une langue déclarée, un H1 unique et des images avec textes alternatifs.
3. **Contenus approfondis** : les trois guides dépassent 900 mots de corps éditorial et contiennent des méthodes, exemples et tableaux.
4. **GEO et vérification** : sources officielles visibles, dates de modification, tableaux comparatifs et entités `Product` sans fausses offres ni faux avis.
5. **Images maîtrisées** : formats WebP, dimensions réservées, chargement différé et première image produit prioritaire.
6. **Absence de dette technique évidente** : aucun lien interne cassé détecté dans le crawl public limité et aucune vulnérabilité npm connue au dernier audit.

## 5. Opportunités priorisées

### P0 — À traiter avant d’accélérer la publication

| Action | Pourquoi | Livrable attendu |
| --- | --- | --- |
| Connecter Google Search Console et Bing Webmaster Tools | Le site n’a actuellement aucun point de référence public exploitable dans ce dépôt | Propriétés validées, sitemap soumis, rapport initial des pages et requêtes |
| Choisir et configurer une mesure d’audience respectueuse de la vie privée | Impossible de relier contenus, lectures et clics produits sans mesure | Outil choisi, politique de confidentialité mise à jour et événements de base |
| Raccourcir et préciser les titres | Les deux titres principaux font 75–76 caractères ; l’index et À propos sont trop génériques | Titres ciblés, sans bourrage de mots-clés |
| Créer du maillage contextuel | Les guides renvoient surtout vers LEGO, peu vers les autres guides Kidult | Liens éditoriaux et bloc « À lire ensuite » |
| Ajouter une page 404 utile | `custom_404` est désactivé et aucune page personnalisée n’existe | Page 404 avec `noindex`, recherche éditoriale simple et liens vers les guides |

Titres de travail proposés :

- « Set LEGO adulte débutant : le guide de choix | Kidult » ;
- « Collection LEGO adulte : organisation et exposition | Kidult » ;
- « Rituel de montage LEGO : la méthode pratique | Kidult » ;
- « Guides LEGO pour adultes | Kidult » ;
- « Notre méthode éditoriale | Kidult ».

Ces formulations doivent être validées avec les premières données de requêtes, pas considérées comme optimales par avance.

### P1 — À intégrer aux prochains contenus

1. **Images sociales propres à chaque guide** : toutes les pages utilisent actuellement `og-default.png`. Créer des visuels 1200×630 distincts sans réutiliser une image produit dont le ratio ne correspond pas.
2. **Fil d’Ariane structuré** : le breadcrumb visuel existe, mais pas de `BreadcrumbList` JSON-LD.
3. **Signaux de confiance** : biographie ou rôle des relecteurs, politique éditoriale, contact et procédure de correction. Ne pas inventer d’experts ou de tests produits.
4. **Photographies originales** : les images officielles sont créditées, mais des photos personnelles apporteraient une preuve d’expérience et une différenciation plus forte.
5. **Réponses GEO directes** : répondre à l’intention principale dans les 100 premiers mots, puis développer avec des H2 descriptifs, tableaux et sources. Ne pas ajouter du schema FAQ systématiquement.
6. **Variantes d’images responsives** : conserver le bon niveau de compression et ajouter des tailles adaptées aux cartes si les futurs visuels deviennent plus lourds.
7. **Organisation enrichie** : ajouter logo et `sameAs` uniquement lorsque les profils officiels du projet existeront.

### P2 — Après les premières données

- Domaine personnalisé et redirections, avec mise à jour des canonicals et du sitemap.
- Pages thématiques uniquement lorsqu’elles auront assez de contenus pour ne pas être vides.
- Politique explicite sur les robots d’IA, sans les bloquer par défaut sans raison.
- Données structurées supplémentaires seulement si elles décrivent fidèlement la page et si elles sont éligibles.
- Tableau de bord mensuel reliant requêtes, pages, clics produits et mises à jour.

## 6. Plan de mesure

Les premiers chiffres serviront de point de référence. Aucun objectif chiffré de trafic ou de conversion ne doit être inventé avant 28 jours de données exploitables.

| Signal | Source | Question suivie |
| --- | --- | --- |
| Pages canoniques indexées | Search Console / Bing | Les nouvelles URL sont-elles découvertes et valides ? |
| Requêtes et CTR | Search Console | Les titres répondent-ils aux intentions réelles ? |
| Lecture et profondeur | Analytics choisi | Les guides sont-ils réellement lus ? |
| Clics internes | Analytics + événements | Les lecteurs passent-ils d’un guide à un autre ? |
| Clics produits | Événements sortants | Les fiches produits sont-elles consultées ? |
| Fraîcheur | Revue éditoriale | Prix, disponibilité et sources ont-ils été revérifiés ? |
| Technique | Crawl + PageSpeed Insights | Liens cassés, LCP, INP et CLS se dégradent-ils ? |

## 7. Sources principales consultées

- Site public : https://tessiala.github.io/Kidult/
- Gammes adultes : https://www.lego.com/fr-fr/age/18-plus-years
- Premiers sets : https://www.lego.com/fr-fr/categories/adults-welcome/article/the-perfect-lego-sets-to-get-you-started
- Instructions : https://www.lego.com/fr-fr/service/building-instructions
- Téléchargement des notices : https://www.lego.com/fr-fr/service/help/fun_for_fans/how-to-download-building-instructions-online-kA009000001dbm2CAA
- Pièces manquantes : https://www.lego.com/fr-fr/service/replacement-parts/missing
- Nettoyage officiel : https://www.lego.com/fr-fr/service/help-topics/article/cleaning-your-lego-bricks?age-gate=grown_up
- Décoration et entretien : https://www.lego.com/fr-fr/adults-welcome/interior-design-inspiration
- Catégorie prix : https://www.lego.com/fr-fr/categories/price-under-20-eur
