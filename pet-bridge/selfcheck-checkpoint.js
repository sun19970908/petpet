import fs from 'node:fs'
import path from 'node:path'

// 自检转发水位：按主会话 id 记最后一次已转发给自检的 sequence，持久化到本地 JSON。
export class SelfCheckCheckpointStore {
  constructor(file) {
    this.file = file
    this.values = this.#read()
  }

  #read() {
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8'))
      return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
    } catch {
      return {}
    }
  }

  get(sessionId) {
    const seq = Number(this.values[sessionId])
    return Number.isFinite(seq) && seq >= 0 ? seq : null
  }

  advance(sessionId, seq) {
    const n = Number(seq)
    if (!Number.isFinite(n) || n < 0) return
    this.values[sessionId] = n
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true })
      const tmp = `${this.file}.tmp-${process.pid}`
      fs.writeFileSync(tmp, JSON.stringify(this.values), 'utf8')
      fs.renameSync(tmp, this.file)
    } catch (e) {
      console.warn(`[pet-bridge] 保存自检检查点失败：${e?.message ?? e}`)
    }
  }
}