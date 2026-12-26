/* ABMATO — TeacherMessageService
 * Ebeveynin öğretmenle görüşmeye hazırlanmak için tuttuğu notlar.
 * Notlar yalnızca bu cihazdadır; hiçbir yere gönderilmez.
 */

class TeacherMessageService {
  constructor(storage){ this._s = storage }

  // Eski sürümün benzetim iletileri (isTeacher) gösterilmez.
  getMyNotes(){ return (this._s.get('teacher_msgs', []) || []).filter(m => m && !m.isTeacher) }

  addNote(text){
    const note = { id: crypto.randomUUID(), text, isTeacher:false, date: new Date().toISOString() };
    this._s.set('teacher_msgs', [...this.getMyNotes(), note]);
    return note;
  }

  removeNote(id){ this._s.set('teacher_msgs', this.getMyNotes().filter(n => n.id !== id)) }

  getWeeklyNote(){ return this._s.get('teacher_note', null) }

  setWeeklyNote(text){
    const n = { text, date: new Date().toISOString() };
    this._s.set('teacher_note', n);
    return n;
  }
}

export { TeacherMessageService };
