/* ABMATO — çocuk başına kayıt
   Kartlar, yinelenen yanlışlar, “Nerede takılıyor?” notları, etkinlik ve öğretmen notları bir çocuğa aittir; kardeşinkiyle karışmaz.
   Anahtar: “error_log@<çocuk kimliği>”. Çocuk yoksa (kayıtsız ziyaretçi) eski, eksiz anahtar kullanılır. */
export const COCUK_ANAHTAR = ['fact_practice', 'error_log', 'subtype_profile', 'corsi_best', 'activity_feedback', 'obs_notes', 'teacher_msgs', 'teacher_note'];

export class CocukDepo {
  /** aile(): { id: etkin çocuk, ilk: ailenin ilk çocuğu } ya da null */
  constructor(depo, aile){ this._d = depo; this._aile = aile; }
  _k(k){
    const a = this._aile(); if(!a?.id) return k;
    const y = `${k}@${a.id}`;
    // Eski sürüm bütün çocukları tek kayıtta tutuyor, yeniden açılınca da hep ilk çocuğu seçiyordu: eski kayıt ilk çocuğundur.
    // Eskisi silinmez; önceki sürüme dönülürse yerinde durur.
    if(a.id === a.ilk && this._d.get(y) === null){ const e = this._d.get(k); if(e !== null && !this._d.set(y, e)) return k; } // yer yoksa eskisiyle sürer; kayıt gizli kalmaz
    return y;
  }
  get(k, yok = null){ return this._d.get(this._k(k), yok); }
  set(k, v){ return this._d.set(this._k(k), v); }
  /** Silinen çocuğun kayıtları da silinir. İlk çocuksa eski ortak kayıt da onundur. */
  sil(id, ilk){ for(const k of COCUK_ANAHTAR){ this._d.remove(`${k}@${id}`); if(ilk) this._d.remove(k); } }
}
