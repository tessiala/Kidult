import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildArticleMarkdown,
  buildReportMarkdown,
  extractText,
  fetchSource,
  parseModelJson,
  parseSources,
  requestOpenRouter,
  slugify,
  validatePayload,
  validateSourceLinks
} from '../scripts/lib.mjs';

const validPayload = {
  title: 'Guide de test',
  description: 'Description suffisamment claire pour tester le générateur.',
  body: 'Ceci est un corps de contenu utile et suffisamment long pour valider les contrôles éditoriaux. '.repeat(4),
  tags: ['LEGO', 'guide']
};

test('slugify normalise les accents et les espaces', () => {
  assert.equal(slugify('  LEGO & Maquettes pour Adultes  '), 'lego-maquettes-pour-adultes');
  assert.equal(slugify('***'), 'article');
});

test('parseSources déduplique et refuse les protocoles dangereux', () => {
  assert.deepEqual(
    parseSources('https://example.com/a, https://example.com/a\nhttps://example.com/b'),
    ['https://example.com/a', 'https://example.com/b']
  );
  assert.throws(() => parseSources('javascript:alert(1)'));
  assert.throws(() => parseSources(''));
});

test('extractText retire les scripts et décode les entités', () => {
  const text = extractText('<html><script>secret()</script><style>x</style><body><h1>LEGO &amp; maquettes</h1><p>Texte&nbsp;utile</p></body></html>');
  assert.equal(text.includes('secret'), false);
  assert.equal(text, 'LEGO & maquettes Texte utile');
});

test('parseModelJson accepte un objet JSON clôturé', () => {
  assert.deepEqual(parseModelJson('```json\n{"title":"Test"}\n```'), { title: 'Test' });
  assert.throws(() => parseModelJson('pas du JSON'));
});

test('validatePayload refuse le HTML brut', () => {
  assert.throws(() => validatePayload({ ...validPayload, body: `<script>alert(1)</script>${validPayload.body}` }, 'article'));
  assert.throws(() => validatePayload({ ...validPayload, description: 'x'.repeat(181) }, 'article'));
});

test('validateSourceLinks refuse les URL absentes des sources', () => {
  const sources = [{ url: 'https://example.com' }];
  assert.doesNotThrow(() => validateSourceLinks('[Source](https://example.com)', sources));
  assert.throws(() => validateSourceLinks('[Inventée](https://invalid.example)', sources));
});

test('buildArticleMarkdown impose un brouillon et conserve les sources', () => {
  const markdown = buildArticleMarkdown(validPayload, [{ url: 'https://example.com', title: 'Source test' }], '2026-12-19');
  assert.match(markdown, /draft: true/);
  assert.match(markdown, /url: "https:\/\/example.com"/);
  assert.doesNotMatch(markdown, /draft: false/);
});

test('buildReportMarkdown ajoute la date et les sources', () => {
  const report = buildReportMarkdown(validPayload, [{ url: 'https://example.com' }], '2026-12-19');
  assert.match(report, /Date de veille : 2026-12-19/);
  assert.match(report, /\[example.com\]\(https:\/\/example.com\)/);
});

test('fetchSource utilise un fetch simulé et extrait le texte', async () => {
  const html = `<html><body><p>${'Contenu source utile. '.repeat(20)}</p></body></html>`;
  const fetchImpl = async () => new Response(html, { status: 200, headers: { 'content-type': 'text/html' } });
  const source = await fetchSource('https://example.com', fetchImpl);
  assert.equal(source.title, 'example.com');
  assert.match(source.text, /Contenu source utile/);
});

test('requestOpenRouter utilise un fetch simulé sans appel réseau', async () => {
  let request;
  const fetchImpl = async (url, options) => {
    request = { url, options };
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"title":"Test"}' } }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' }
    });
  };
  const content = await requestOpenRouter({
    apiKey: 'cle-de-test',
    model: 'modele-de-test',
    system: 'system',
    prompt: 'prompt',
    fetchImpl
  });
  assert.equal(content, '{"title":"Test"}');
  assert.equal(request.url, 'https://openrouter.ai/api/v1/chat/completions');
  assert.equal(JSON.parse(request.options.body).model, 'modele-de-test');
});
