// 生成带签名的 OGIS 预览链接，用来在浏览器里看各个主题的效果。
// 用法：node scripts/sign-og-preview.mjs [OGIS 地址]
// 运行后会提示输入 OG_SIGNATURE_SECRET（输入时不显示），密钥只在本次运行中使用，不会保存。
import { createHmac } from 'node:crypto'
import { createInterface } from 'node:readline'
import { OG_THEMES } from '../lib/og-theme.mjs'

const base = process.argv[2] || 'https://og.loveur.life'

// 和 lib/og-signer.ts 相同的签名算法。
function sign(url, secret) {
  const entries = []
  url.searchParams.forEach((value, key) => {
    if (key !== 'sig') entries.push([key, value])
  })
  entries.sort((a, b) => (a[0] < b[0] ? -1 : 1))
  const payload =
    entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&') ||
    '__empty__'
  url.searchParams.set('sig', createHmac('sha256', secret).update(payload).digest('hex'))
  return url.toString()
}

function askHidden(question) {
  return new Promise(resolve => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    rl._writeToOutput = text => {
      if (text.includes(question)) rl.output.write(text)
    }
    rl.question(question, answer => {
      rl.close()
      process.stdout.write('\n')
      resolve(answer.trim())
    })
  })
}

const secret = await askHidden('粘贴 OG_SIGNATURE_SECRET 后回车（不会显示）：')
if (!secret) {
  console.error('没有输入密钥，已退出。')
  process.exit(1)
}

const post = {
  title: '这里是存放奇思妙想的地方',
  site: "Marszy's Blog",
  author: 'Marszy',
  excerpt: '凡是有关于我的，就自然而然的属于这里。',
  tag: '随笔',
  date: '2026-12-12',
  image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200',
}

console.log(`\nOGIS 地址：${base}\n`)
for (const theme of OG_THEMES) {
  const url = new URL('/api/og', base)
  for (const [key, value] of Object.entries(post)) url.searchParams.set(key, value)
  // 像素风是默认主题，不带 theme 参数，和博客现在的链接一样。
  if (theme !== 'pixel') url.searchParams.set('theme', theme)
  console.log(`${theme}:\n${sign(url, secret)}\n`)
}
