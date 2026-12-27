// 无限唤醒轮次历史适配器：把 compact / full 两种存储模式的差异收在内部，
// 换轮管理器只关心「读当前轮来源」「读旧轮消息」「用新 carry 替换当前轮历史」。
export class InfwakeRoundHistory {
  #getMode;
  #fullState;
  #infHistory;
  #loadRoundMessages;
  #saveHistory;
  #clearReplay;

  constructor({ getMode, fullState, infHistory, loadRoundMessages, saveHistory, clearReplay }) {
    this.#getMode = getMode;
    this.#fullState = fullState;
    this.#infHistory = infHistory;
    this.#loadRoundMessages = loadRoundMessages;
    this.#saveHistory = saveHistory;
    this.#clearReplay = clearReplay;
  }

  #isFull() {
    return this.#getMode() === 'full';
  }

  async readSource() {
    if (this.#isFull()) return await this.#fullState.ensureLog();
    return this.#infHistory;
  }

  async readRoundMessages(round) {
    return await this.#loadRoundMessages(round);
  }

  async replaceWith(carry) {
    const full = this.#isFull();
    this.#fullState.reset();
    this.#infHistory.splice(0, this.#infHistory.length);
    this.#clearReplay();
    if (full) {
      await this.#saveHistory(carry, { isInf: true, full: true });
      this.#fullState.seed(carry);
      return;
    }
    await this.#saveHistory(carry, { isInf: true });
    this.#infHistory.push(...carry);
  }
}