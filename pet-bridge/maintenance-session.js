import fs from 'node:fs'
import path from 'node:path'

// 第一次维护检查固定复用的自检预设会话 id，持久化到本地 JSON；缺失时由桥重新建并写回。
export class MaintenanceSessionStore {
  constructor(file) {
    this.file = file
    this.sessionId = this.#read()
  }

  #read() {
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8'))
      return typeof raw?.sessionId === 'string' ? raw.sessionId.trim() : ''
    } catch {
      return ''
    }
  }

  get() {
    return this.sessionId
  }

  set(sessionId) {
    this.sessionId = String(sessionId ?? '').trim()
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true })
      const tmp = `${this.file}.tmp-${process.pid}`
      fs.writeFileSync(tmp, JSON.stringify({ sessionId: this.sessionId }), 'utf8')
      fs.renameSync(tmp, this.file)
    } catch (e) {
      console.warn(`[pet-bridge] 保存固定维护会话失败：${e?.message ?? e}`)
    }
  }
}