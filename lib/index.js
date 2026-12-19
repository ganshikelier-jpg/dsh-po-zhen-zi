// 三态开关：群星（不注入）→ 俳句（精简文风预设）→ 诗篇（完整文风预设）→ 群星。
// 状态条显示"态名 · 诗句"，诗句每 30 秒轮换；点击循环切换，状态写 .state.json。
import fs from 'node:fs'

export const name = 'dsh-po-zhen-zi'
export const inject = ['systemPrompt']

const STATE_FILE = new URL('../.state.json', import.meta.url)
const PERSONA_FILE = new URL('../persona.md', import.meta.url)
const FULL_FILE = new URL('../full-persona.md', import.meta.url)
const POEMS_FILE = new URL('../poems.json', import.meta.url)

const TICK_MS = 30_000

const MODES = {
  stars: { text: '群星', icon: 'star', tone: 'info', file: null, toast: '群星 · 普通状态，不注入' },
  haiku: { text: '俳句', icon: 'write', tone: 'good', file: PERSONA_FILE, toast: '俳句 · 精简文风预设' },
  poem:  { text: '诗篇', icon: 'bolt', tone: 'warn', file: FULL_FILE, toast: '诗篇 · 完整文风预设' },
}
const ORDER = ['stars', 'haiku', 'poem']

// 单一状态文件：一次读、一次写，避免 ack / mode 字段互相覆盖。
function readState() {
  try {
    const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
    return s && typeof s === 'object' ? s : {}
  } catch {
    return {}
  }
}
function writeState(patch) {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify({ ...readState(), ...patch }) + '\n')
  } catch {}
}
function readMode() {
  const m = readState().mode
  return MODES[m] ? m : 'stars'
}
// 确认一次写 ack=true，之后切到俳句/诗篇不再弹声明。
function readAck() {
  return readState().ack === true
}

function readFileSafe(url) {
  try {
    return fs.readFileSync(url, 'utf8').trim()
  } catch {
    return ''
  }
}

// 每次渲染都重读 poems.json，存盘改诗句下一跳就生效。
function readPoems() {
  try {
    const p = JSON.parse(fs.readFileSync(POEMS_FILE, 'utf8'))
    return p && typeof p === 'object' ? p : {}
  } catch {
    return {}
  }
}

let stripEmit = null
let poemIdx = 0
let lastMode = null

function renderStrip() {
  if (!stripEmit) return
  const mode = readMode()
  if (mode !== lastMode) {
    poemIdx = 0
    lastMode = mode
  }
  const m = MODES[mode]
  const pool = readPoems()[mode]
  let line = ''
  if (Array.isArray(pool) && pool.length) {
    line = pool[poemIdx % pool.length]
    poemIdx = (poemIdx + 1) % pool.length
  }
  const text = line ? `${m.text} · ${line}` : m.text
  stripEmit({ text: String(text).slice(0, 24), icon: m.icon, tone: m.tone })
}

export function apply(ctx) {
  const section = {
    name: 'pozhenzi-presets',
    order: 9990,
    interpolate: false,
    text: () => {
      const m = MODES[readMode()]
      return m.file ? readFileSafe(m.file) : ''
    },
  }
  const hosts = []
  try { if (ctx?.systemPrompt?.ctx) hosts.push(ctx.systemPrompt.ctx) } catch {}
  hosts.push(ctx)
  for (const host of hosts) {
    try {
      const d = host.systemPrompt?.section?.(section)
      if (typeof d === 'function' && typeof ctx?.effect === 'function') {
        ctx.effect(() => () => d())
      }
    } catch (e) {
      // 宿主没有 systemPrompt 服务时，只留状态条，不注入
    }
  }

  ctx.inject(['dshGo'], (ctx) => {
    ctx.dshGo.strip('pozhenzi-toggle', (scope, emit) => {
      stripEmit = emit
      renderStrip()
      const timer = setInterval(renderStrip, TICK_MS)
      return () => { stripEmit = null; clearInterval(timer) }
    })

    // 声明面板：首次切到俳句/诗篇弹一次；点「同意」即切态并坍缩视图。
    let pendingMode = null
    ctx.dshGo.panel('disclaimer', {
      view: () => readAck()
        ? { type: 'stack', children: [{ type: 'text', text: '已确认并开启，本次对话生效。', tone: 'good' }] }
        : {
            type: 'stack',
            children: [
              { type: 'text', text: '开启文风预设前请阅读并同意以下声明：', tone: 'muted' },
              { type: 'text', text: '本插件仅用于写作、润色、排版等正当场景，遵守所在平台规范与法律法规，不得用于违法或黑灰产用途。提示词注入设计参考 dsh-purge（MIT，© 2026 小杨），免费非商用，作者与贡献者不承担使用后果。' },
              { type: 'actions', items: [
                  { label: '同意并开启', action: 'ack', style: 'primary' },
                  { label: '取消', action: 'cancel' },
              ] },
            ],
          },
      actions: {
        ack: () => {
          const target = pendingMode && MODES[pendingMode] ? pendingMode : readMode()
          // 一次写全：ack + 目标态，避免字段互相覆盖。
          writeState({ ack: true, mode: target })
          pendingMode = null
          renderStrip()
          return [{ toast: MODES[target].toast }, { type: 'refresh', id: 'disclaimer' }]
        },
        cancel: () => ({ toast: '已取消，保持当前状态' }),
      },
    })

    ctx.dshGo.on('pozhenzi-toggle', () => {
      const cur = readMode()
      const next = ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length]
      // 首次进入俳句/诗篇且未确认 → 只弹声明，不切态。
      if ((next === 'haiku' || next === 'poem') && !readAck()) {
        pendingMode = next
        return { open: 'panel:disclaimer', toast: '请先阅读使用声明' }
      }
      writeState({ mode: next })
      renderStrip()
      return { toast: MODES[next].toast }
    })
  })
}
