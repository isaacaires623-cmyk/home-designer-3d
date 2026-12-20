export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Prefixa corretamente caminhos de arquivos estáticos em /public quando
 * a aplicação é publicada em subcaminho (ex.: GitHub Pages /home-designer-3d).
 */
export function assetPath(relativePath: string): string {
  if (!relativePath.startsWith("/")) return relativePath;
  if (!BASE_PATH || relativePath.startsWith(`${BASE_PATH}/`)) {
    return relativePath;
  }
  return `${BASE_PATH}${relativePath}`;
}
