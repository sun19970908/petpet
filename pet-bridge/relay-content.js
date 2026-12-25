// 中继消息里的 Markdown 图片：先按项目 imageMaxEdge / JPEG 85 压缩，再交给 DSH 附件服务准入成原生 image 块。
import fs from 'node:fs'
import path from 'node:path'

export const MAX_IMAGE_INPUT_BYTES = 6 * 1024 * 1024
export const IMAGE_QUALITY = 85
export const DEFAULT_IMAGE_MAX_EDGE = 1920
const MD_IMAGE_RE = /!\[([^\]]*)\]\(([^)\s]+)\)/g

// 读项目根目录 config.json 的 imageMaxEdge，和桌宠主程序用同一个值；读不到退回默认 1920。
export function readImageMaxEdge(butlerDir) {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(path.dirname(path.resolve(butlerDir)), 'config.json'), 'utf8'))
    const edge = Number(cfg?.imageMaxEdge)
    if (Number.isFinite(edge)) return Math.max(256, Math.min(4096, Math.floor(edge)))
  } catch {}
  return DEFAULT_IMAGE_MAX_EDGE
}

async function encodeImage(sharpFactory, buf, maxEdge) {
  const data = await sharpFactory(buf, { failOn: 'error' })
    .rotate()
    .resize({ width: maxEdge, height: maxEdge, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: IMAGE_QUALITY })
    .toBuffer()
  return { data, mediaType: 'image/jpeg' }
}

export async function buildRelayContent(text, butlerDir, sharpFactory) {
  const blocks = [{ type: 'text', text }]
  const maxEdge = readImageMaxEdge(butlerDir)
  try {
    let m
    MD_IMAGE_RE.lastIndex = 0
    while ((m = MD_IMAGE_RE.exec(text)) !== null) {
      const rel = m[2]
      if (/^https?:\/\//i.test(rel) || rel.startsWith('data:')) continue
      const abs = path.resolve(butlerDir, rel)
      let buf
      try {
        const st = fs.statSync(abs)
        if (!st.isFile() || st.size > MAX_IMAGE_INPUT_BYTES) continue
        buf = fs.readFileSync(abs)
      } catch { continue }
      try {
        const { data, mediaType } = await encodeImage(sharpFactory, buf, maxEdge)
        blocks.push({ type: 'image', mediaType, data: data.toString('base64'), name: path.basename(abs) })
      } catch { /* 坏图跳过，不挡文字送达 */ }
    }
  } catch { /* 图片扫描失败也只留文字 */ }
  return blocks
}

export async function admitRelayContent(attachments, blocks, text) {
  if (!blocks.some((b) => b.type === 'image')) return blocks
  try {
    if (!attachments?.admitPromptContent) throw new Error('attachments service missing')
    return await attachments.admitPromptContent(blocks)
  } catch (e) {
    console.warn(`[pet-bridge] 图片附件准入失败，退回纯文本：${e?.message ?? e}`)
    return [{ type: 'text', text }]
  }
}