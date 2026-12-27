import { buildRoundCarry, stripInjectedRoundMessages } from './history-transform.js';

export const FORCED_ROUND_WARNING = '上一轮出现死循环或者其他违规行为，已经强制开始下一轮，必须严格遵循主人的要求';

export class RoundRotationPolicy {
  constructor({ reason, carryKeep, warning = '', logSuffix = '', bubble }) {
    this.reason = reason;
    this.carryKeep = carryKeep;
    this.warning = warning;
    this.logSuffix = logSuffix;
    this.bubble = bubble;
    Object.freeze(this);
  }

  bubbleText(round) {
    return this.bubble(round);
  }
}

export const ROUND_POLICIES = Object.freeze({
  contextFull: new RoundRotationPolicy({
    reason: 'context-full',
    carryKeep: 10,
    bubble: (round) => `上下文快满了，进入第 ${round} 轮无限唤醒～`,
  }),
  forced: new RoundRotationPolicy({
    reason: 'forced',
    carryKeep: 0,
    warning: FORCED_ROUND_WARNING,
    logSuffix: ' (force)',
    bubble: (round) => `管家判断陷入死循环，强制进入第 ${round} 轮无限唤醒～`,
  }),
});

export class InfiniteWakeRoundManager {
  #round = 1;
  #rotations = 0;
  #pending = null;
  #rotating = false;
  #deps;

  constructor(deps) {
    this.#deps = deps;
  }

  get round() { return this.#round; }
  get rotations() { return this.#rotations; }
  get rotating() { return this.#rotating; }
  get pendingPolicy() { return this.#pending; }
  get hasPending() { return Boolean(this.#pending); }

  restore({ round = 1, rotations = 0 } = {}) {
    this.#round = Math.max(1, parseInt(round, 10) || 1);
    this.#rotations = Math.max(0, parseInt(rotations, 10) || 0);
    this.#pending = null;
  }

  snapshot() {
    return { round: this.#round, rotations: this.#rotations };
  }

  markContextFull() {
    if (!this.#pending) this.#pending = ROUND_POLICIES.contextFull;
  }

  requestForce() {
    this.#pending = ROUND_POLICIES.forced;
  }

  clearPending() {
    this.#pending = null;
  }

  #restorePending(policy) {
    if (policy === ROUND_POLICIES.forced || !this.#pending) this.#pending = policy;
  }

  // 工具循环、整轮结束、force 收尾都只调用这一个入口；触发原因和 carry 策略由当前 policy 决定。
  async rotateIfNeeded({ signal = null } = {}) {
    if (this.#rotating || !this.#pending || signal?.aborted) return false;
    const policy = this.#pending;
    const wake = this.#deps.getWake();
    if (!wake?.on && !(policy === ROUND_POLICIES.forced && wake?.mode)) {
      this.#pending = null;
      return false;
    }
    this.#pending = null;
    this.#rotating = true;
    try {
      return await this.#rotate(policy, signal);
    } finally {
      this.#rotating = false;
    }
  }

  async #rotate(policy, signal) {
    const d = this.#deps;
    const wake = d.getWake();
    const endedPhase = d.getPhase();
    const endedRound = this.#round;
    const maxRotations = d.getMaxRotations();
    if (this.#rotations >= maxRotations) {
      wake.stop(`今晚已经换过 ${maxRotations} 轮啦，我先停下无限唤醒，等主人回来～`);
      void d.archivePhase(endedPhase, endedRound);
      return false;
    }
    try {
      const source = await d.history.readSource();
      if (!source) {
        d.log('inf-round', '读取完整历史失败，暂缓换轮');
        this.#restorePending(policy);
        return false;
      }
      let tonightSummary = await d.summary.load();
      if (d.getReflectMode() === 'butler') {
        if (tonightSummary === null) {
          d.log('inf-round', '读取今晚摘要失败，暂缓换轮');
          this.#restorePending(policy);
          return false;
        }
        const compressRound = async (roundNo, messages) => {
          const cleaned = stripInjectedRoundMessages(messages, {
            noticePrefix: d.noticePrefix,
            summaryPrefix: d.summaryPrefix,
          });
          if (!cleaned.length) return false;
          try {
            const next = await d.summary.compress({ previousSummary: tonightSummary, messages: cleaned, signal });
            if (!next) return false;
            tonightSummary = next;
            const saved = await d.summary.save(next, roundNo);
            d.log('butler', `今晚摘要已压缩(r${roundNo}${saved ? ' → ' + saved : ''})`);
            return true;
          } catch (e) {
            if (signal && (signal.aborted || e?.name === 'AbortError')) throw e;
            d.log('butler', `今晚摘要压缩失败(r${roundNo})：` + (e?.message || e));
            return false;
          }
        };
        if (!tonightSummary && this.#round > 1) {
          for (let r = 1; r < this.#round; r++) {
            const msgs = await d.history.readRoundMessages(r);
            await compressRound(r, msgs);
          }
        }
        await compressRound(this.#round, source);
      }
      await d.archivePhase(endedPhase, endedRound);
      this.#round += 1;
      this.#rotations += 1;
      d.persist();
      const carry = buildRoundCarry(source, {
        round: this.#round,
        summary: tonightSummary || '',
        keep: policy.carryKeep,
        warning: policy.warning,
        noticePrefix: d.noticePrefix,
        summaryPrefix: d.summaryPrefix,
      });
      await d.history.replaceWith(carry);
      wake.resetRound();
      d.log('inf-round', `rotate to r${this.#round}, carry ${carry.length} messages${policy.logSuffix}`);
      d.showBubble(policy.bubbleText(this.#round));
      return true;
    } catch (e) {
      if (signal && (signal.aborted || e?.name === 'AbortError')) {
        d.log('inf-round', '换轮压缩被中止，保留当前轮次');
        this.#restorePending(policy);
        return false;
      }
      console.error('无限唤醒换轮失败:', e);
      wake.stop('换轮失败，我先停下无限唤醒～');
      void d.archiveNight(endedPhase);
      return false;
    }
  }
}