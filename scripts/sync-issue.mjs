import fs from 'node:fs/promises';
import { BookStackClient } from './lib/bookstack-client.mjs';
import { buildIssueArticle, markdownToSafeHtml } from './lib/knowledge-html.mjs';
import { getBookStackPageId, removeBookStackPageId, withBookStackPageId } from './lib/issue-marker.mjs';

const required = ['GITHUB_TOKEN', 'GITHUB_REPOSITORY', 'GITHUB_EVENT_PATH', 'BOOKSTACK_URL', 'BOOKSTACK_API_ID', 'BOOKSTACK_API_SECRET', 'BOOKSTACK_BOOK_ID'];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Не задана переменная окружения ${key}.`);
}

const event = JSON.parse(await fs.readFile(process.env.GITHUB_EVENT_PATH, 'utf8'));
const issue = event.issue;
const action = event.action;
if (!issue || !['opened', 'edited', 'closed'].includes(action)) {
  console.log(`Событие ${action || 'unknown'} пропущено.`);
  process.exit(0);
}

const repository = process.env.GITHUB_REPOSITORY;
const pageTitle = `[${repository}#${issue.number}] ${issue.title}`.slice(0, 250);
const pageId = getBookStackPageId(issue.body);
const markdownBody = removeBookStackPageId(issue.body || 'Нет описания.');
const status = action === 'closed' || issue.state === 'closed' ? 'Закрыто' : 'Открыто';
const bodyHtml = markdownToSafeHtml(markdownBody);
const html = buildIssueArticle({ issue, repository, bodyHtml, status });
const client = new BookStackClient({
  baseUrl: process.env.BOOKSTACK_URL,
  tokenId: process.env.BOOKSTACK_API_ID,
  tokenSecret: process.env.BOOKSTACK_API_SECRET
});

const parent = {
  chapterId: process.env.BOOKSTACK_CHAPTER_ID || undefined,
  bookId: process.env.BOOKSTACK_BOOK_ID
};
let result;
if (pageId) {
  result = await client.updatePage(pageId, { name: pageTitle, ...parent, html });
  console.log(`Обновлена статья BookStack page=${pageId}; issue=#${issue.number}; action=${action}.`);
} else {
  result = await client.createPage({ name: pageTitle, ...parent, html });
  if (!result?.id) throw new Error('BookStack создал страницу, но не вернул её ID.');
  console.log(`Создана статья BookStack page=${result.id}; issue=#${issue.number}.`);

  // Store the page ID in the issue body so later edited/closed events update the same page.
  const updatedBody = withBookStackPageId(issue.body, result.id);
  const [owner, repo] = repository.split('/');
  const githubResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues/${issue.number}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ body: updatedBody }),
    signal: AbortSignal.timeout(30_000)
  });
  if (!githubResponse.ok) {
    const detail = await githubResponse.text();
    throw new Error(`GitHub API не сохранил маркер страницы (HTTP ${githubResponse.status}): ${detail.slice(0, 500)}`);
  }
  console.log('ID статьи сохранён в скрытом маркере GitHub Issue.');
}
