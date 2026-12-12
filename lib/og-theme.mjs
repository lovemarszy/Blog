// 分享图（OGIS）可用的主题。文章 frontmatter 里写 `ogTheme: <名字>` 选用；
// 不写就用 OGIS 的默认主题（像素风）。名单需和 og.loveur.life 部署的 OGIS 一致。
export const OG_THEMES = [
  'pixel',
  'modern',
  'editorial',
  'swiss',
  'terminal',
  'gallery',
  'postcard',
  'bauhaus',
  'blueprint',
  'oil',
  'minimal',
]

/**
 * 返回可用的主题名；没写或写错时返回 null（即用默认主题）。
 * @param {unknown} value
 * @returns {string | null}
 */
export function parseOgTheme(value) {
  if (typeof value !== 'string') return null
  const theme = value.trim().toLowerCase()
  return OG_THEMES.includes(theme) ? theme : null
}
