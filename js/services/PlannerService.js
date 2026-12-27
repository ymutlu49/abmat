/* ABMATO — PlannerService */

import { AgeGroup } from '../core/constants.js';

class PlannerService {
  constructor(storage, repo){ this._s=storage; this._repo=repo }

  getWeekPlan(){ return this._s.get('week_plan', {}) }

  setDayActivity(dayIdx, activityId){
    const plan = this.getWeekPlan();
    plan[dayIdx] = activityId;
    this._s.set('week_plan', plan);
    return plan;
  }

  clearDay(dayIdx){
    const plan = this.getWeekPlan();
    delete plan[dayIdx];
    this._s.set('week_plan', plan);
  }

  /** Üç gün, üç ayrı konu; işlenen temaya yakın olan önce gelir. */
  autoGenerate(child, yakinlik=()=>0, activities=this._repo.byAgeGroup(child.ageGroup||AgeGroup.G1)){
    const done = new Set(child.completedActivities||[]);
    const fresh = activities.filter(a=>!done.has(a.id));
    const pool = fresh.length >= 5 ? fresh : activities;
    const sira = pool.map(a=>({ a, s:yakinlik(a) + Math.random() })).sort((x,y)=>x.s-y.s).map(x=>x.a);
    const shuffled = [...sira.filter((a,i)=>sira.findIndex(b=>b.category===a.category)===i), ...sira].filter((a,i,L)=>L.indexOf(a)===i);
    const plan = {};
    [0,2,4].forEach((d,i)=>{ if(shuffled[i]) plan[d]=shuffled[i].id });
    this._s.set('week_plan', plan);
    return plan;
  }
}

export { PlannerService };
