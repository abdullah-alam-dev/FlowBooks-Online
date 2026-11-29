// Aria knowledge base: loads backend/knowledge/aria/*.md, splits it into chunks
// by "## " headings and ranks chunks for a query with BM25 (an improved TF-IDF).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KNOWLEDGE_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../knowledge/aria'
);
const MAX_CHUNK_CHARS = 1600;
const BM25_K1 = 1.4;
const BM25_B = 0.75;

const STOP_WORDS = new Set(
  ('a an and are as at be by can do does for from has have how i in into is it its me my of on or our ' +
    'so that the their them then there these this to was we what when where which who why will with you your ' +
    'please tell show give want need get about also any all just would could should').split(' ')
);

let chunks = [];
let docFreq = new Map();
let avgLength = 1;

const stem = (word) => {
  if (word.length <= 4) return word;
  for (const suffix of ['ing', 'ies', 'ed', 'es', 's']) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 3) {
      return suffix === 'ies' ? `${word.slice(0, -3)}y` : word.slice(0, -suffix.length);
    }
  }
  return word;
};

export const tokenize = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/[\s-]+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t))
    .map(stem);

const splitLongSection = (heading, body) => {
  if (body.length <= MAX_CHUNK_CHARS) return [body];
  const parts = [];
  let current = '';
  for (const paragraph of body.split(/\n(?=\S)/)) {
    if (current && current.length + paragraph.length > MAX_CHUNK_CHARS) {
      parts.push(current.trim());
      current = '';
    }
    current += `${paragraph}\n`;
  }
  if (current.trim()) parts.push(current.trim());
  return parts.map((p, i) => (i === 0 ? p : `(${heading}, continued)\n${p}`));
};

const buildChunks = (fileName, text) => {
  const result = [];
  const sections = text.split(/^## /m).slice(1);
  for (const section of sections) {
    const newline = section.indexOf('\n');
    const heading = section.slice(0, newline).trim();
    const body = section.slice(newline + 1).trim();
    for (const part of splitLongSection(heading, body)) {
      result.push({ source: fileName, heading, text: part });
    }
  }
  return result;
};

export const initializeKnowledgeBase = () => {
  const loaded = [];
  if (fs.existsSync(KNOWLEDGE_DIR)) {
    for (const file of fs.readdirSync(KNOWLEDGE_DIR).filter((f) => f.endsWith('.md')).sort()) {
      loaded.push(...buildChunks(file, fs.readFileSync(path.join(KNOWLEDGE_DIR, file), 'utf8')));
    }
  }

  docFreq = new Map();
  chunks = loaded.map((chunk) => {
    // Headings are strong signals, so they are counted twice.
    const tokens = [...tokenize(chunk.heading), ...tokenize(chunk.heading), ...tokenize(chunk.text)];
    const termFreq = new Map();
    for (const token of tokens) termFreq.set(token, (termFreq.get(token) || 0) + 1);
    for (const token of termFreq.keys()) docFreq.set(token, (docFreq.get(token) || 0) + 1);
    return { ...chunk, termFreq, length: tokens.length };
  });
  avgLength = chunks.reduce((sum, c) => sum + c.length, 0) / Math.max(chunks.length, 1);
  return chunks.length;
};

export const searchKnowledgeBase = (query, { limit = 3, minScore = 1.5 } = {}) => {
  if (!chunks.length) initializeKnowledgeBase();
  const queryTokens = [...new Set(tokenize(query))];
  if (!queryTokens.length) return [];

  const total = chunks.length;
  return chunks
    .map((chunk) => {
      let score = 0;
      for (const token of queryTokens) {
        const tf = chunk.termFreq.get(token);
        if (!tf) continue;
        const df = docFreq.get(token) || 0;
        const idf = Math.log(1 + (total - df + 0.5) / (df + 0.5));
        score += (idf * tf * (BM25_K1 + 1)) /
          (tf + BM25_K1 * (1 - BM25_B + (BM25_B * chunk.length) / avgLength));
      }
      return { heading: chunk.heading, text: chunk.text, score };
    })
    .filter((c) => c.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

export const knowledgeBaseSize = () => chunks.length;
