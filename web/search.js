export function createSearch(fetchGif, render) {
  let latest = 0;
  return async function search(query) {
    const id = ++latest;
    render({ kind: 'loading', query });
    try {
      const gif = await fetchGif(query);
      if (id === latest) render(gif ? { kind: 'found', gif } : { kind: 'empty' });
    } catch {
      if (id === latest) render({ kind: 'error' });
    }
  };
}