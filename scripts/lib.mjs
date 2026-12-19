export function slugify(value) {
  const slug = String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/g, '');
  return slug || 'article';
}

export function parseSources(value) {
  const items = Array.isArray(value) ? value : String(value ?? '').split(/[\n,]/);
  const urls = [...new Set(items.map((item) => String(item).trim()).filter(Boolean))];
  if (urls.length === 0) {
    throw new Error('Au moins une URL source est requise.');
  }
  if (urls.length > 4) {
    throw new Error('Quatre sources maximum sont acceptées par exécution.');
  }
  return urls.map((item) => {
    const url = new URL(item);
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error(`Protocole source non accepté : ${url.protocol}`);
    }
    return url.toString();
  });
}

export function extractText(html) {
  return String(html)
    .replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 16000);
}

export function parseModelJson(content) {
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('La réponse du modèle est vide.');
  }
  const cleaned = content.trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end < start) {
    throw new Error('La réponse du modèle ne contient pas d’objet JSON.');
  }
  const parsed = JSON.parse(cleaned.slice(start, end + 1));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('La réponse du modèle doit être un objet JSON.');
  }
  return parsed;
}

export function cleanText(value, maxLength, label) {
  if (typeof value !== 'string') {
    throw new Error(`${label} doit être une chaîne de caractères.`);
  }
  const cleaned = value.replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length > maxLength) {
    throw new Error(`${label} doit contenir entre 1 et ${maxLength} caractères.`);
  }
  return cleaned;
}

export function validatePayload(payload, mode) {
  if (!['article', 'veille'].includes(mode)) {
    throw new Error(`Mode inconnu : ${mode}`);
  }
  const title = cleanText(payload.title, 120, 'Le titre');
  const description = cleanText(payload.description ?? payload.summary, 180, 'La description');
  if (typeof payload.body !== 'string') {
    throw new Error('Le corps du contenu doit être une chaîne de caractères.');
  }
  const body = payload.body.trim();
  if (body.length < 200 || body.length > 30000) {
    throw new Error('Le corps du contenu doit contenir entre 200 et 30 000 caractères.');
  }
  if (/<\/?[a-z][^>]*>/i.test(body) || /javascript:/i.test(body)) {
    throw new Error('Le HTML brut et les liens javascript sont interdits.');
  }
  if (!Array.isArray(payload.tags) || payload.tags.length === 0 || payload.tags.length > 5) {
    throw new Error('Le contenu doit avoir entre 1 et 5 tags.');
  }
  const tags = payload.tags.map((tag) => cleanText(tag, 30, 'Chaque tag'));
  return { title, description, body, tags };
}

export function validateSourceLinks(body, sources) {
  const allowed = new Set(sources.map((source) => source.url));
  const links = [...body.matchAll(/\[[^\]]*\]\((https?:\/\/[^)]+)\)/g)].map((match) => match[1]);
  for (const link of links) {
    if (!allowed.has(link)) {
      throw new Error(`Lien absent des sources fournies : ${link}`);
    }
  }
}

export function sourceTitle(url) {
  return new URL(url).hostname.replace(/^www\./, '');
}

export async function fetchSource(url, fetchImpl = fetch) {
  const response = await fetchImpl(url, {
    headers: { 'User-Agent': 'KidultEditorialBot/0.1' },
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) {
    throw new Error(`La source ${url} répond HTTP ${response.status}.`);
  }
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType && !/text\/|application\/xml|application\/rss\+xml/i.test(contentType)) {
    throw new Error(`La source ${url} n’est pas un contenu texte lisible.`);
  }
  const text = extractText(await response.text());
  if (text.length < 200) {
    throw new Error(`La source ${url} ne contient pas assez de texte exploitable.`);
  }
  return { url, title: sourceTitle(url), text };
}

export async function fetchSources(urls, fetchImpl = fetch) {
  return Promise.all(urls.map((url) => fetchSource(url, fetchImpl)));
}

export async function requestOpenRouter({ apiKey, model, system, prompt, fetchImpl = fetch }) {
  const response = await fetchImpl('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'X-Title': 'Kidult Editorial Agent'
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 6000,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt }
      ]
    }),
    signal: AbortSignal.timeout(120000)
  });
  if (!response.ok) {
    throw new Error(`OpenRouter répond HTTP ${response.status}.`);
  }
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    throw new Error('OpenRouter n’a pas renvoyé de contenu texte exploitable.');
  }
  return content;
}

export function yamlString(value) {
  return JSON.stringify(String(value));
}

export function buildArticleMarkdown(payload, sources, date) {
  const sourceYaml = sources.map((source) => (
    `  - title: ${yamlString(source.title ?? sourceTitle(source.url))}\n    url: ${yamlString(source.url)}`
  )).join('\n');
  return `---\ntitle: ${yamlString(payload.title)}\ndescription: ${yamlString(payload.description)}\npubDate: ${yamlString(date)}\ndraft: true\naffiliate: false\ntags:\n${payload.tags.map((tag) => `  - ${yamlString(tag)}`).join('\n')}\nsources:\n${sourceYaml}\n---\n\n${payload.body}\n`;
}

export function buildReportMarkdown(payload, sources, date) {
  const sourceList = sources.map((source) => (
    `- [${source.title ?? sourceTitle(source.url)}](${source.url})`
  )).join('\n');
  return `# ${payload.title}\n\nDate de veille : ${date}\n\n${payload.description}\n\n${payload.body}\n\n## Sources\n\n${sourceList}\n`;
}
