/* Liquid Glass 材质层：hyalite 真折射（MIT © VII-Cae），二改接入 Sable。
 * 给带 data-glass 的表面挂透镜；不支持 SVG backdrop-filter 的浏览器走 CSS 毛玻璃回退。 */
import './hyalite.js'

declare global {
  interface Window {
    Hyalite?: {
      supported(): boolean
      watch(c: Element, s: string, o?: Record<string, unknown>): { stop(): void }
    }
  }
}

export function initGlass() {
  const H = window.Hyalite
  if (!H || !H.supported()) {
    return
  }
  H.watch(document.body, '[data-glass="lg"]', {
    bevel: 30, thickness: 52, blur: 2.5, dispersion: 1.4, rim: 1.35, shade: 0.34, materialize: 700,
  })
  H.watch(document.body, '[data-glass="sm"]', {
    bevel: 18, thickness: 34, blur: 3, dispersion: 1.1, rim: 1.2, shade: 0.3, materialize: 500,
  })
}
