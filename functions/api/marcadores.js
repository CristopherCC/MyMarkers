// GET: público. POST: comprueba la contraseña. PUT: guarda (solo admin).
const isAdmin = ({ request, env }) =>
  !!env.ADMIN_PASSWORD && request.headers.get('x-admin') === encodeURIComponent(env.ADMIN_PASSWORD);

export async function onRequestGet({ env }) {
  const data = await env.MARCADORES.get('datos');
  return new Response(data || 'null', {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

export async function onRequestPost(context) {
  return new Response(null, { status: isAdmin(context) ? 204 : 401 });
}

export async function onRequestPut(context) {
  if (!isAdmin(context)) return new Response(null, { status: 401 });
  let body;
  try { body = await context.request.json(); } catch { return new Response(null, { status: 400 }); }
  const text = (v) => typeof v === 'string';
  const ok = body && Array.isArray(body.items) && Array.isArray(body.cats) && body.cats.every(text) &&
    body.items.every((i) => i && text(i.t) && text(i.c) && text(i.u) && /^https?:\/\//i.test(i.u));
  if (!ok) return new Response(null, { status: 400 });
  await context.env.MARCADORES.put('datos', JSON.stringify({ items: body.items, cats: body.cats }));
  return new Response(null, { status: 204 });
}
