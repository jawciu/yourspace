// Generated images are base64 strings. Bound both retained data and key count.
export function cacheImage(cache: Map<string, string>, key: string, image: string) {
  cache.set(key, image);
  let bytes = 0;
  for (const [k, v] of cache) bytes += Buffer.byteLength(k) + Buffer.byteLength(v);
  for (const [k, v] of cache) {
    if (bytes <= 16 * 1024 * 1024 && cache.size <= 32) break;
    bytes -= Buffer.byteLength(k) + Buffer.byteLength(v);
    cache.delete(k);
  }
}
