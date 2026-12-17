import test from 'node:test';
import assert from 'node:assert/strict';
import { markdownToSafeHtml, buildIssueArticle } from '../scripts/lib/knowledge-html.mjs';

test('converts Markdown and removes unsafe script tags', () => {
  const html = markdownToSafeHtml('# Заголовок\n\n**важно** <script>alert(1)</script>');
  assert.match(html, /<h1>Заголовок<\/h1>/);
  assert.match(html, /<strong>важно<\/strong>/);
  assert.doesNotMatch(html, /<script/i);
});

test('builds an issue article with source link and persistent identifier', () => {
  const html = buildIssueArticle({
    issue: {
      number: 12,
      title: 'Проблема инфраструктуры',
      html_url: 'https://github.com/example/repo/issues/12',
      user: { login: 'student' },
      created_at: '2026-12-17T10:00:00Z',
      updated_at: '2026-12-17T11:00:00Z',
      closed_at: null
    },
    repository: 'example/repo',
    bodyHtml: '<p>Причина и решение</p>',
    status: 'Открыто'
  });
  assert.match(html, /github-issue: example\/repo#12/);
  assert.match(html, /Проблема инфраструктуры/);
  assert.match(html, /Причина и решение/);
});
