import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BookStackClient } from './lib/bookstack-client.mjs';
import { markdownToSafeHtml } from './lib/knowledge-html.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const client = new BookStackClient({
  baseUrl: process.env.BOOKSTACK_URL || 'http://localhost:6875',
  tokenId: process.env.BOOKSTACK_API_ID,
  tokenSecret: process.env.BOOKSTACK_API_SECRET
});
const bookName = process.env.BOOKSTACK_BOOK_NAME || 'MediaPlatform — Администрирование и DevOps';
const chapterName = process.env.BOOKSTACK_CHAPTER_NAME || 'Развёртывание и конфигурация инфраструктуры';

async function findOrCreate(items, name, create) {
  const found = items.find((item) => item.name?.trim().toLowerCase() === name.toLowerCase());
  return found || await create();
}

const books = await client.list('books');
const book = await findOrCreate(books, bookName, () => client.createBook(
  bookName,
  'Коллекция KCS-инструкций для развёртывания, конфигурации и сопровождения инфраструктуры MediaPlatform.'
));
if (!book?.id) throw new Error('BookStack не вернул ID книги.');

const chapters = await client.list('chapters');
const chapter = await findOrCreate(chapters.filter((item) => Number(item.book_id) === Number(book.id)), chapterName,
  () => client.createChapter(book.id, chapterName, 'Пошаговые решения и проверенные инструкции по инфраструктуре.'));
if (!chapter?.id) throw new Error('BookStack не вернул ID главы.');

const knowledgeDir = path.join(root, 'docs', 'kcs');
const files = (await fs.readdir(knowledgeDir)).filter((name) => name.endsWith('.md')).sort();
const pages = await client.list('pages');
for (const filename of files) {
  const markdown = await fs.readFile(path.join(knowledgeDir, filename), 'utf8');
  const heading = markdown.match(/^#\s+(.+)$/m);
  const pageName = heading?.[1]?.trim() || filename.replace(/\.md$/, '');
  const existing = pages.find((item) => item.name?.trim().toLowerCase() === pageName.toLowerCase());
  const html = markdownToSafeHtml(markdown);
  if (existing?.id) {
    await client.updatePage(existing.id, { name: pageName, chapterId: chapter.id, html });
    console.log(`UPDATED ${pageName} (page ${existing.id})`);
  } else {
    const created = await client.createPage({ name: pageName, chapterId: chapter.id, html });
    console.log(`CREATED ${pageName} (page ${created.id})`);
  }
}

const result = {
  book_id: book.id,
  chapter_id: chapter.id,
  book_name: bookName,
  chapter_name: chapterName
};
await fs.writeFile(path.join(root, '.local-bookstack-ids.json'), JSON.stringify(result, null, 2));
console.log(`\nГотово. ID книги: ${book.id}; ID главы: ${chapter.id}.`);
console.log('Для GitHub Actions добавьте эти ID в repository secrets.');
