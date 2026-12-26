/* ABMATO — NotificationService */

class NotificationService {
  constructor(storage){ this._s=storage }

  /** İlk açılışta hazır bildirimler o günün tarihiyle saklanır; her bakışta yeniden üretilmez. */
  getAll(){ let L = this._s.get('notifications'); if(!L){ L = this._defaults(); this._s.set('notifications', L); } return L }

  addNotif(notif){
    const all = this.getAll();
    const n = { id:crypto.randomUUID(), ...notif, date:new Date().toISOString(), read:false };
    this._s.set('notifications', [n, ...all].slice(0, 20)); // eskiler birikmesin
    return n;
  }

  markRead(id){
    const all = this.getAll().map(n=> n.id===id ? {...n,read:true} : n);
    this._s.set('notifications', all);
  }

  markAllRead(){
    const all = this.getAll().map(n=>({...n,read:true}));
    this._s.set('notifications', all);
  }

  unreadCount(){ return this.getAll().filter(n=>!n.read).length }

  _defaults(){
    return [
      { id:'n1', emoji:'📚', title:'Akşam sorusu', text:'Yatmadan önce kısa bir öykü ve tek bir soru. Üç dakika sürer.', hedef:'aksam', date:new Date().toISOString(), read:false },
      { id:'n2', emoji:'🎉', title:'Hoş geldiniz', text:'Ana sayfadaki etkinlikle başlayabilirsiniz. Beş on dakika yeter.', hedef:'dashboard', date:new Date().toISOString(), read:false },
    ];
  }
}

export { NotificationService };
