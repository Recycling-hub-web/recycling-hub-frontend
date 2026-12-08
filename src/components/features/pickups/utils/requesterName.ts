/**
 * The requester's name for display. An individual pickup request may have
 * no name, so this falls back to `fallback` — '—' in visible text, or the
 * request/order code where a label needs something to identify the row.
 */
const requesterName = (name: string | null | undefined, fallback = '—') =>
  name?.trim() || fallback;

export { requesterName };
