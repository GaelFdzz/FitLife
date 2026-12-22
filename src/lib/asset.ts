/** Ruta de un archivo de public, también cuando la app se publica en una subcarpeta como GitHub Pages. */
export const asset = (path: string) => import.meta.env.BASE_URL + path
