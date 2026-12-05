// Screenshots of the live project sites via the Chrome DevTools Protocol
// (uses the installed Chrome, headless, with its own temporary profile).
// Usage: node scripts/capture-project-shots.mjs <outDir> [onlyName]
// Writes <name>-desktop.png, <name>-desktop-2.png and <name>-mobile.png;
// convert them to public/assets/projects/<slug>/*.webp with sharp afterwards.
import { spawn } from 'node:child_process'
import { writeFile, mkdir } from 'node:fs/promises'

const OUT = process.argv[2]
await mkdir(OUT, { recursive: true })
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9333
const sites = [
  ['melanist', 'https://mealnist.vercel.app', 9000],
  ['pulp', 'https://smoothie-pulp.vercel.app', 7000],
  ['sash', 'https://sash-temple-mqd7.vercel.app', 9000],
  ['raaga', 'https://raaga-boutique-phi.vercel.app', 6000],
  ['law', 'https://law-crown-crm.netlify.app', 6000],
]
const only = process.argv[3]

const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${OUT}/../chrome-prof`, '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let ver
for (let i = 0; i < 50 && !ver; i++) {
  await sleep(200)
  ver = await fetch(`http://127.0.0.1:${PORT}/json/version`).then((r) => r.json()).catch(() => null)
}
const ws = new WebSocket(ver.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let id = 0
const pending = new Map()
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) (pending.get(m.id)(m), pending.delete(m.id))
})
const send = (method, params = {}, sessionId) =>
  new Promise((res, rej) => {
    const i = ++id
    pending.set(i, (m) => (m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result)))
    ws.send(JSON.stringify({ id: i, method, params, sessionId }))
  })

async function shoot(name, url, wait, mobile) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const s = (m, p) => send(m, p, sessionId)
  await s('Page.enable')
  await s('Runtime.enable')
  const W = mobile ? 390 : 1440
  const H = mobile ? 844 : 900
  await s('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: mobile ? 2 : 1, mobile })
  if (mobile) await s('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' })
  await s('Page.navigate', { url })
  await sleep(wait)
  // skip intros that wait for a click or key
  await s('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape' }).catch(() => {})
  await sleep(2500)
  const cap = async (file) => {
    const { data } = await s('Page.captureScreenshot', { format: 'png' })
    await writeFile(`${OUT}/${file}`, Buffer.from(data, 'base64'))
    console.log('wrote', file)
  }
  await cap(`${name}-${mobile ? 'mobile' : 'desktop'}.png`)
  if (!mobile) {
    // a second view further down the page
    await s('Runtime.evaluate', { expression: name === 'law' ? `[...document.querySelectorAll('button')].find(b => /Instant Demo/.test(b.textContent))?.click()` : `window.scrollTo({top: innerHeight * 1.3, behavior: 'instant'})` })
    if (name === 'law') await sleep(6000)
    await sleep(3500)
    await cap(`${name}-desktop-2.png`)
  }
  await send('Target.closeTarget', { targetId })
}

try {
  for (const [name, url, wait] of sites) {
    if (only && only !== name) continue
    await shoot(name, url, wait, false).catch((e) => console.log(name, 'desktop failed', e.message))
    await shoot(name, url, wait, true).catch((e) => console.log(name, 'mobile failed', e.message))
  }
} finally {
  ws.close()
  proc.kill()
}
