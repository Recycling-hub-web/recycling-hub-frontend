/** Server-side (getServerSideProps) reads of the public API. Always
 * anonymous — a signed-in visitor's cookies must never make a draft
 * visible on a public page. */

const serverApiBase = () => {
  const target = process.env.API_PROXY_TARGET;
  const apiBase = target
    ? `${target.replace(/\/$/, '')}/api/v1`
    : process.env.NEXT_PUBLIC_API_URL;
  if (!apiBase || !/^https?:\/\//.test(apiBase)) {
    throw new Error(
      'Set API_PROXY_TARGET to render public pages on the server.',
    );
  }
  return apiBase.replace(/\/$/, '');
};

/** GET `path` (e.g. `/blogs/?page=1`) — null on 404, throws otherwise. */
const serverGet = async <T>(path: string): Promise<T | null> => {
  const response = await fetch(`${serverApiBase()}${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 404) return null;
  if (!response.ok)
    throw new Error(`Public API request failed (${response.status}): ${path}`);
  return (await response.json()) as T;
};

export { serverApiBase, serverGet };
