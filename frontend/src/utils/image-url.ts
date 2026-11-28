export function resolveImageUrl(
  src: string,
): string {
  if (!src.startsWith('/uploads/games/')) {
    return src;
  }

  const apiUrl =
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000';

  if (apiUrl.startsWith('/')) {
    return src;
  }

  return new URL(src, apiUrl).toString();
}