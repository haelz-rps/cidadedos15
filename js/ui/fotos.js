// Resolve a foto de um lugar: arquivo local -> Wikipédia -> null (fica a letra).
// As dependências de rede/DOM são injetáveis para teste.

export function urlResumoWikipedia(titulo) {
  return 'https://pt.wikipedia.org/api/rest_v1/page/summary/' +
    encodeURIComponent(titulo.replace(/ /g, '_'));
}

async function tentarImagemPadrao(src) {
  return new Promise((resolver) => {
    const img = new Image();
    img.onload = () => resolver(true);
    img.onerror = () => resolver(false);
    img.src = src;
  });
}

async function buscarWikipediaPadrao(titulo) {
  try {
    const r = await fetch(urlResumoWikipedia(titulo));
    if (!r.ok) return null;
    const j = await r.json();
    return (j.originalimage && j.originalimage.width <= 4000 && j.originalimage.source) ||
      (j.thumbnail && j.thumbnail.source) || null;
  } catch (e) {
    return null;
  }
}

export async function resolverFoto(lugar, deps = {}) {
  const tentarImagem = deps.tentarImagem || tentarImagemPadrao;
  const buscarWikipedia = deps.buscarWikipedia || buscarWikipediaPadrao;

  const local = 'assets/img/' + lugar.id + '.jpg';
  if (await tentarImagem(local)) return local;

  for (const titulo of lugar.wiki || []) {
    const url = await buscarWikipedia(titulo);
    if (url) return url;
  }
  return null;
}
