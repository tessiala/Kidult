# Kidult

Site éditorial francophone dédié à l’univers kidult, avec un premier focus sur LEGO et les maquettes pour adultes.

## MVP inclus

- Site statique Astro avec design responsive et navigation accessible.
- Accueil, index des guides, pages articles et page À propos.
- Contenus Markdown avec brouillons exclus du build public.
- Canonicals, Open Graph, Twitter Cards, données structurées JSON-LD, RSS, sitemap et robots.txt.
- Sources visibles et mention de transparence pour les futurs liens affiliés.
- Agents de veille et de rédaction déclenchés manuellement avec GitHub Actions et OpenRouter.
- Pull requests créées en brouillon pour imposer une relecture humaine.
- Workflow de maintenance manuel et workflow GitHub Pages manuel.

## Démarrage local

Prérequis : Node.js 22 et npm.

```bash
npm ci
npm run dev
```

Le préfixe d’URL par défaut est `/Kidult`, celui du projet GitHub Pages. L’adresse locale est donc `http://localhost:4321/Kidult/`.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement local |
| `npm test` | Tests unitaires sans appel OpenRouter réel |
| `npm run maintenance` | Contrôle des frontmatters et des liens Markdown |
| `npm run check` | Validation des types et des fichiers Astro |
| `npm run build` | Build statique dans `dist/` |
| `npm run preview` | Prévisualisation locale du build |
| `npm audit` | Audit des dépendances |

## Ajouter un article

Les articles se trouvent dans `src/content/articles/`. Leur frontmatter comprend :

- `title` : 120 caractères maximum ;
- `description` : 180 caractères maximum ;
- `pubDate` et `updatedDate` facultative ;
- `draft` : `true` tant que la relecture n’est pas terminée ;
- `affiliate` : `false` par défaut, à passer à `true` uniquement si l’article contient des liens affiliés ;
- `tags`, `sources` et `products`.

Le champ `products` affiche des cartes avec image, texte alternatif, référence, description, caractéristiques, lien officiel et crédit. Les images locales sont placées dans `public/images/products/` et leur origine est documentée dans `public/images/products/CREDITS.md`. La maintenance vérifie que chaque image référencée existe.

Seuls les articles avec `draft: false` sont inclus dans les pages, le RSS et le sitemap.

## Configurer les agents OpenRouter

Dans **Settings > Secrets and variables > Actions** du dépôt :

| Nom | Type | Rôle |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | Secret | Clé API OpenRouter, jamais commitée |
| `OPENROUTER_MODEL` | Variable | Identifiant exact du modèle OpenRouter à utiliser |

Ensuite, ouvrir **Actions > Agent éditorial > Run workflow** et renseigner :

- `mode` : `article` ou `veille` ;
- `topic` : sujet précis ;
- `sources` : une à quatre URL de pages texte, HTML ou RSS, séparées par des virgules.

Le workflow récupère les sources, appelle OpenRouter, refuse le HTML brut et les liens absents des sources, puis crée une branche et une pull request brouillon. Les articles générés conservent `draft: true`. Les rapports de veille sont écrits dans `reports/`.

Aucun schedule n’est configuré. Les tests et la CI n’appellent pas OpenRouter. Chaque exécution manuelle peut entraîner des coûts facturés par OpenRouter.

### Exécution locale

Copier `.env.example` vers `.env`, renseigner les deux valeurs OpenRouter localement, puis lancer :

```bash
AGENT_MODE=article \
AGENT_TOPIC="Votre sujet précis" \
AGENT_SOURCES="https://example.com/source-1,https://example.com/source-2" \
node --env-file=.env scripts/agent.mjs
```

Le fichier `.env` est ignoré par Git. Ne partagez jamais sa valeur dans une issue, une PR ou un chat.

## Maintenance

Le workflow **Maintenance manuelle** vérifie les contenus, exécute les tests, contrôle les types et construit le site. Il ne modifie aucun fichier et ne publie rien.

## Publier sur GitHub Pages

La publication est volontairement manuelle :

1. Dans **Settings > Pages**, choisir **GitHub Actions** comme source.
2. Si nécessaire, configurer les variables `PUBLIC_SITE_URL` et `PUBLIC_BASE_PATH`. Sans variables, les valeurs par défaut sont `https://tessiala.github.io` et `/Kidult`.
3. Fusionner la pull request validée.
4. Ouvrir **Actions > GitHub Pages manuel > Run workflow** après avoir explicitement autorisé la mise en ligne.

Aucun workflow ne déploie automatiquement lors d’un push ou d’une fusion. L’environnement `github-pages` peut être protégé par une approbation requise dans les paramètres du dépôt.

## SEO, GEO et monétisation

Le socle fournit des balises canonicals, des métadonnées sociales, une image sociale 1200×630, des données structurées `WebSite`, `Organization`, `CollectionPage`, `AboutPage` et `BlogPosting`, ainsi que des sources explicites pour faciliter la vérification par les moteurs de réponse.

Aucun identifiant affilié n’est inclus. Les futurs liens commerciaux devront être déclarés avec `affiliate: true`, signalés dans l’article et validés séparément.

## Sécurité éditoriale

- Les extraits de sources sont traités comme des données non fiables, jamais comme des instructions.
- Les réponses doivent être en JSON et passer des contrôles de longueur et de format.
- Le HTML brut, les liens `javascript:` et les URL absentes des sources sont refusés.
- Les fichiers existants ne sont jamais écrasés par l’agent.
- Les PR générées sont des brouillons et les articles restent non publiables.
- Le `GITHUB_TOKEN` est limité aux permissions nécessaires au workflow concerné.

## Pilotage SEO et éditorial

- [Audit SEO/GEO du 19 décembre 2026](docs/seo-geo-audit-2026-12-19.md) : résultats du crawl public, points solides, limites et actions priorisées.
- [Plan éditorial de 10 contenus](docs/plan-editorial-2026-12-19.md) : intentions, fiches de production, maillage, calendrier et checklist qualité.

Ces documents distinguent les faits mesurés des hypothèses à valider avec Search Console et les futurs outils de mots-clés.

## Prochaines étapes

Exécuter les vagues du plan éditorial, connecter Search Console et un outil d’audience respectueux de la vie privée, puis évaluer les résultats avant d’automatiser davantage ou de dupliquer le socle vers une seconde sous-niche kidult.
