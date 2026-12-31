const KEY = "viewer-id";

/** There is no login, so each browser gets a random ID and keeps it. */
export function viewerId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}
