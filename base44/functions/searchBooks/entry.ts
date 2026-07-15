import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    let query = '';
    try {
      const body = await req.json();
      query = (body && body.query) || '';
    } catch (e) {}
    if (!query.trim()) return Response.json({ results: [] });

    const url =
      'https://openlibrary.org/search.json?q=' +
      encodeURIComponent(query.trim()) +
      '&limit=8&fields=key,title,author_name,cover_i,first_publish_year';

    const resp = await fetch(url);
    if (!resp.ok) return Response.json({ error: 'Book lookup failed' }, { status: 502 });
    const data = await resp.json();
    const docs = (data && data.docs) || [];

    const results = docs.map((d) => ({
      title: d.title || 'Untitled',
      author: (d.author_name && d.author_name[0]) || '',
      cover_url: d.cover_i ? 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-M.jpg' : '',
      source_url: 'https://openlibrary.org' + d.key,
      year: d.first_publish_year || null,
    }));

    return Response.json({ results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});