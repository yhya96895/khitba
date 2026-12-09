/** Public asset path with Vite base (e.g. /khitba/ on GitHub Pages). */
export function assetUrl(path: string): string {
  const normalized = path.replace(/^\//, "")
  return `${import.meta.env.BASE_URL}${normalized}`
}