const MARKER_RE = /<!--\s*BOOKSTACK_PAGE_ID:\s*(\d+)\s*-->/i;

export function getBookStackPageId(body) {
  const match = String(body || '').match(MARKER_RE);
  return match ? Number(match[1]) : null;
}

export function withBookStackPageId(body, pageId) {
  const source = String(body || '').replace(MARKER_RE, '').trimEnd();
  return `${source}${source ? '\n\n' : ''}<!-- BOOKSTACK_PAGE_ID: ${Number(pageId)} -->`;
}

export function removeBookStackPageId(body) {
  return String(body || '').replace(MARKER_RE, '').trim();
}
