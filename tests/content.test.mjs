import test from 'node:test';
import assert from 'node:assert/strict';
import { checkArticle } from '../scripts/check-content.mjs';
import { buildArticleMarkdown } from '../scripts/lib.mjs';

const valid = `---\ntitle: "Article valide"\ndescription: "Description valide et suffisamment précise."\npubDate: 2026-12-19\ndraft: true\naffiliate: false\ntags: ["LEGO"]\nsources: []\n---\n\nUn corps d’article avec un [lien externe](https://example.com).\n`;

test('checkArticle accepte un article valide', () => {
  assert.deepEqual(checkArticle(valid), []);
});

test('checkArticle signale un titre absent', () => {
  const errors = checkArticle(valid.replace('title: "Article valide"\n', ''));
  assert.ok(errors.some((error) => error.includes('title')));
});

test('checkArticle signale un lien interne manquant', () => {
  const errors = checkArticle(valid.replace('https://example.com', 'fichier-inexistant-kidult.md'), '/tmp/article-kidult.md');
  assert.ok(errors.some((error) => error.includes('lien interne introuvable')));
});

test('checkArticle accepte la sortie du générateur', () => {
  const markdown = buildArticleMarkdown({
    title: 'Article généré',
    description: 'Description générée et contrôlée.',
    body: 'Corps généré suffisamment long pour passer les vérifications éditoriales et techniques. '.repeat(4),
    tags: ['LEGO']
  }, [{ url: 'https://example.com', title: 'Source' }], '2026-12-19');
  assert.deepEqual(checkArticle(markdown), []);
});
