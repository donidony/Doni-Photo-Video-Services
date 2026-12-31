const json = (data, status = 200) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
});

export async function onRequest({request, env}) {
  try {
    if (!env.REVIEWS) return json({error:'Unavailable'},503);
    if (request.method === 'GET') {
      const {results} = await env.REVIEWS.prepare(
        'SELECT author, stars, quote FROM reviews WHERE approved=1 AND consent=1 ORDER BY id DESC LIMIT 50'
      ).all();
      return json({reviews:results});
    }
    if (request.method !== 'POST') return json({},405);
    if (request.headers.get('Origin') !== new URL(request.url).origin) return json({},403);
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return json({},415);
    if (Number(request.headers.get('Content-Length') || Infinity)>8192) return json({},413);
    const data = await request.json().catch(()=>null);
    if (!data || data.website || data.consent!==true || typeof data.author!=='string' ||
        typeof data.quote!=='string' || !Number.isInteger(data.stars) ||
        data.stars<1 || data.stars>5) return json({},400);
    const author=data.author.trim(), quote=data.quote.trim();
    if (!author || author.length>60 || !quote || quote.length>600 ||
        /[\r\n]/.test(author) || /https?:\/\/|www\./i.test(author+quote)) return json({},400);
    await env.REVIEWS.prepare(
      'INSERT INTO reviews (author,stars,quote,consent) VALUES (?,?,?,1) ON CONFLICT(author,stars,quote) DO NOTHING'
    ).bind(author,data.stars,quote).run();
    return json({received:true},202);
  } catch {
    return json({error:'Unavailable'},503);
  }
}
