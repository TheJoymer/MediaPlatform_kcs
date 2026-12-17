import test from 'node:test';
import assert from 'node:assert/strict';
import { getBookStackPageId, removeBookStackPageId, withBookStackPageId } from '../scripts/lib/issue-marker.mjs';

test('adds and reads BookStack page ID marker', () => {
  const body = '## Проблема\nОшибка 500';
  const updated = withBookStackPageId(body, 42);
  assert.equal(getBookStackPageId(updated), 42);
  assert.match(updated, /Ошибка 500/);
  assert.equal(removeBookStackPageId(updated), body);
});

test('replaces an existing marker instead of duplicating it', () => {
  const updated = withBookStackPageId('Issue body\n\n<!-- BOOKSTACK_PAGE_ID: 1 -->', 7);
  assert.equal((updated.match(/BOOKSTACK_PAGE_ID/g) || []).length, 1);
  assert.equal(getBookStackPageId(updated), 7);
});

test('returns null when the issue has no marker', () => {
  assert.equal(getBookStackPageId('ordinary issue body'), null);
});
