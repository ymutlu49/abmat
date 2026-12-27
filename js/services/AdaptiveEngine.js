/* ABMATO — AdaptiveEngine */

class AdaptiveEngine {
  constructor(storage){ this._s = storage }

  getFeedback(){ return this._s.get('activity_feedback', {}) }

  recordFeedback(activityId, difficulty){ // 'easy' | 'ok' | 'hard'
    const fb = this.getFeedback();
    fb[activityId] = { difficulty, date: new Date().toISOString(), zor:(fb[activityId]?.zor || 0) + (difficulty === 'hard' ? 1 : 0) };
    this._s.set('activity_feedback', fb);
  }

  /** Son beş yanıtın en az üçü aynıysa eğilim: 'hard' | 'easy' | null */
  egilim(){
    const L = Object.values(this.getFeedback()).sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(-5).map((f) => f.difficulty);
    return ['hard', 'easy'].find((k) => L.filter((x) => x === k).length >= 3) || null;
  }
  /** Zor gelen etkinlik üç günden sonra, üç hafta içinde bir kez daha önerilir; ikinci kez zor gelirse bırakılır. */
  yeniden(){
    return Object.entries(this.getFeedback()).filter(([, f]) => { const g = (Date.now() - Date.parse(f.date)) / 864e5; return f.difficulty === 'hard' && (f.zor || 1) < 2 && g >= 3 && g <= 21; }).sort(([, a], [, b]) => a.date.localeCompare(b.date)).map(([id]) => id);
  }
  /** Yeni başlayana ve zorlanana kısa etkinlik önerilir. Kolay gelene uzun etkinlik değil, etkinliğin zor hâli gösterilir (App._duzeyNotu). */
  getDifficultyLevel(parent, child){ return (child.completedActivities || []).length < 3 || this.egilim() === 'hard' ? 'easy' : 'ok'; }
}

export { AdaptiveEngine };
