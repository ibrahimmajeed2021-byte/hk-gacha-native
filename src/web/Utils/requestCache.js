// Share concurrent API requests and briefly reuse successful responses.
export function createRequestCache(fetchData, { ttl = 60000, now = Date.now } = {}) {
  const values = new Map();
  const pending = new Map();
  return function load(key, { force = false } = {}) {
    if (pending.has(key)) return pending.get(key);
    const entry = values.get(key);
    if (!force && entry && now() - entry.at < ttl) return Promise.resolve(entry.data);
    const request = Promise.resolve().then(() => fetchData(key)).then(data => {
      values.set(key, { data, at: now() });
      return data;
    }).finally(() => pending.delete(key));
    pending.set(key, request);
    return request;
  };
}
