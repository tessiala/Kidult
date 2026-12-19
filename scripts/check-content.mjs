import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function quotedField(frontmatter, field) {
  const match = frontmatter.match(new RegExp(`^${field}:\\s*(\".*\")\\s*$`, 'm'));
  if (!match) {
    return null;
  }
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

export function checkArticle(markdown, filename = 'article.md') {
  const errors = [];
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return [`${filename}: frontmatter absent ou invalide.`];
  }
  const [, frontmatter, body] = match;
  const title = quotedField(frontmatter, 'title');
  const description = quotedField(frontmatter, 'description');
  if (!title || title.length > 120) {
    errors.push(`${filename}: title absent, invalide ou trop long.`);
  }
  if (!description || description.length > 180) {
    errors.push(`${filename}: description absente, invalide ou trop longue.`);
  }
  for (const field of ['draft', 'affiliate', 'tags', 'sources']) {
    if (!new RegExp(`^${field}:`, 'm').test(frontmatter)) {
      errors.push(`${filename}: champ ${field} absent.`);
    }
  }
  const dateMatch = frontmatter.match(/^pubDate:\s*["']?([^"'\n]+)["']?\s*$/m);
  if (!dateMatch || Number.isNaN(Date.parse(dateMatch[1]))) {
    errors.push(`${filename}: pubDate absente ou invalide.`);
  }
  if (/<\/?[a-z][^>]*>/i.test(body) || /javascript:/i.test(markdown)) {
    errors.push(`${filename}: HTML brut ou lien javascript détecté.`);
  }
  const links = [...body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((link) => link[1]);
  for (const link of links) {
    if (/^(https?:|mailto:|#|\/)/.test(link)) {
      continue;
    }
    const target = link.split(/\s+/)[0];
    const resolved = path.resolve(path.dirname(filename), target);
    try {
      readFileSync(resolved);
    } catch {
      errors.push(`${filename}: lien interne introuvable : ${target}`);
    }
  }
  const images = [...frontmatter.matchAll(/^\s*(?:-\s*)?image:\s*\"([^\"]+)\"/gm)].map((match) => match[1]);
  for (const image of images) {
    if (!image.startsWith('images/products/') || image.includes('..')) {
      errors.push(`${filename}: chemin d’image produit non accepté : ${image}`);
      continue;
    }
    try {
      readFileSync(path.join(root, 'public', image));
    } catch {
      errors.push(`${filename}: image produit introuvable : ${image}`);
    }
  }
  return errors;
}

export function main() {
  const directory = path.join(root, 'src/content/articles');
  const files = readdirSync(directory).filter((file) => file.endsWith('.md')).sort();
  const errors = files.flatMap((file) => {
    const absolute = path.join(directory, file);
    return checkArticle(readFileSync(absolute, 'utf8'), absolute);
  });
  if (errors.length > 0) {
    for (const error of errors) {
      console.error(error);
    }
    process.exitCode = 1;
    return;
  }
  console.log(`${files.length} articles vérifiés.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
