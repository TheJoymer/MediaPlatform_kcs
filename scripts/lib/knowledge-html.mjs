import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

marked.setOptions({ gfm: true, breaks: true, async: false });

const allowedTags = [
  ...sanitizeHtml.defaults.allowedTags,
  'h1', 'h2', 'h3', 'h4', 'img', 'details', 'summary', 'input'
];

export function markdownToSafeHtml(markdown) {
  const rendered = marked.parse(String(markdown || 'Нет описания.'));
  return sanitizeHtml(rendered, {
    allowedTags,
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height'],
      input: ['type', 'checked', 'disabled']
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: { img: ['http', 'https'] },
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer', target: '_blank' })
    },
    disallowedTagsMode: 'discard'
  });
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

export function buildIssueArticle({ issue, repository, bodyHtml, status }) {
  const repo = escapeHtml(repository);
  const number = Number(issue.number);
  const issueUrl = escapeHtml(issue.html_url);
  const issueTitle = escapeHtml(issue.title);
  const author = escapeHtml(issue.user?.login || 'не указан');
  const createdAt = escapeHtml(issue.created_at || 'не указано');
  const updatedAt = escapeHtml(issue.updated_at || 'не указано');
  const closedAt = issue.closed_at ? `<p><strong>Закрыто:</strong> ${escapeHtml(issue.closed_at)}</p>` : '';
  const marker = `<!-- github-issue: ${repo}#${number} -->`;
  return `${marker}
<h1>${issueTitle}</h1>
<p><strong>Источник:</strong> <a href="${issueUrl}" rel="noopener noreferrer" target="_blank">${repo}#${number}</a></p>
<p><strong>Автор:</strong> ${author} | <strong>Состояние GitHub Issue:</strong> ${escapeHtml(status)}</p>
<p><strong>Создано:</strong> ${createdAt} | <strong>Обновлено:</strong> ${updatedAt}</p>${closedAt}
<hr>
${bodyHtml || '<p>Описание не заполнено.</p>'}
<hr>
<p><em>Материал сформирован автоматически из GitHub Issue. Перед применением решения учитывайте версию MediaPlatform и среды, указанные в статье. Проверяйте статью при изменении инфраструктуры.</em></p>`;
}
