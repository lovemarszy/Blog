// 必须在 next build 之前运行：Vercel 打包时就会收走 public/，之后生成的文件不会上线。
import { promises as fs } from 'fs'
import { join } from 'path'
import { parseContentDate } from '../lib/content-date.mjs'
import { parseFrontMatter } from '../lib/frontmatter.mjs'

const site = 'https://blog.loveur.life'
const pagesDir = './content'
const postsDir = join(pagesDir, 'posts')
const isContent = file => /\.mdx?$/.test(file)
const toSlug = file => file.replace(/\.mdx?$/, '')

const toUrl = (path, lastmod) => {
  const loc = `${site}${encodeURI(path)}`.replace(/&/g, '&amp;').replace(/'/g, '&apos;')
  return `<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`
}

const pages = (await fs.readdir(pagesDir)).filter(isContent).map(toSlug).sort()
const postFiles = (await fs.readdir(postsDir)).filter(isContent).sort()
const tags = new Set()
const posts = []

for (const file of postFiles) {
  const { data } = parseFrontMatter(await fs.readFile(join(postsDir, file), 'utf8'), file)
  const date = parseContentDate(data.date)
  if (!date) throw new Error(`${file}: missing or invalid date`)
  posts.push(toUrl(`/posts/${toSlug(file)}`, date.toISOString().split('T')[0]))
  const postTags = Array.isArray(data.tags) ? data.tags : [data.tag]
  postTags.filter(tag => typeof tag === 'string').forEach(tag => tags.add(tag))
}

const urls = [
  ...pages.map(slug => toUrl(slug === 'index' ? '' : `/${slug}`)),
  ...posts,
  ...[...tags].sort().map(tag => toUrl(`/tags/${tag}`)),
]

await fs.writeFile(
  './public/sitemap-0.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
)
console.log(`Sitemap generated with ${urls.length} URLs.`)
