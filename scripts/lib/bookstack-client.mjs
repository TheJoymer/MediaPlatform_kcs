const trimSlash = (value) => String(value || '').replace(/\/+$/, '');

export class BookStackClient {
  constructor({ baseUrl, tokenId, tokenSecret }) {
    if (!baseUrl || !tokenId || !tokenSecret) {
      throw new Error('BOOKSTACK_URL, BOOKSTACK_API_ID и BOOKSTACK_API_SECRET обязательны.');
    }
    this.baseUrl = trimSlash(baseUrl);
    this.authorization = `Token ${tokenId}:${tokenSecret}`;
  }

  async request(path, { method = 'GET', body } = {}) {
    const response = await fetch(`${this.baseUrl}/api${path}`, {
      method,
      headers: {
        Authorization: this.authorization,
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(30_000)
    });

    const raw = await response.text();
    let payload = null;
    try { payload = raw ? JSON.parse(raw) : null; }
    catch { payload = { raw }; }

    if (!response.ok) {
      const message = payload?.message || payload?.error || response.statusText || 'Unknown error';
      throw new Error(`BookStack API ${method} ${path}: HTTP ${response.status}: ${message}`);
    }
    return payload;
  }

  async list(resource, count = 100) {
    const payload = await this.request(`/${resource}?count=${count}`);
    return Array.isArray(payload?.data) ? payload.data : [];
  }

  createBook(name, description) {
    return this.request('/books', { method: 'POST', body: { name, description } });
  }

  createChapter(bookId, name, description) {
    return this.request('/chapters', {
      method: 'POST', body: { book_id: bookId, name, description }
    });
  }

  createPage({ name, chapterId, bookId, html }) {
    const parent = chapterId ? { chapter_id: Number(chapterId) } : { book_id: Number(bookId) };
    return this.request('/pages', { method: 'POST', body: { name, ...parent, html } });
  }

  updatePage(pageId, { name, chapterId, bookId, html }) {
    const parent = chapterId ? { chapter_id: Number(chapterId) } : { book_id: Number(bookId) };
    return this.request(`/pages/${Number(pageId)}`, {
      method: 'PUT', body: { name, ...parent, html }
    });
  }
}
