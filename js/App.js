/* ═══════════════════════════════════════════════════════════
   ABMATO — MatEvdeApp (Ana koordinatör)
   Tüm servisler, view render ve event işlemlerinin birleştiği yer.
   Görünüm bazlı alt-kontrolcüler için bölünmeye hazır yapı.
═══════════════════════════════════════════════════════════ */

// ── Çekirdek sabitler ─────────────────────────────────────
import { ETK_KAYNAK } from './data/etkinlik-kaynak.js';
import { suzer, ararBulur, malzemeDuzeyi } from './core/etkinlik-suz.js';
import { AgeGroup, AnxietyLevel, ParentingStyle, Category } from './core/constants.js';

// ── Servisler ─────────────────────────────────────────────
import { StorageService }        from './services/StorageService.js';
import { ActivityRepository }    from './services/ActivityRepository.js';
import { RecommendationEngine }  from './services/RecommendationEngine.js';
import { BadgeEngine }           from './services/BadgeEngine.js';
import { TeacherMessageService } from './services/TeacherMessageService.js';
import { PlannerService }        from './services/PlannerService.js';
import { NotificationService }   from './services/NotificationService.js';
import { StreakService }         from './services/StreakService.js';
import { AnxietyTracker }        from './services/AnxietyTracker.js';
import { AdaptiveEngine }        from './services/AdaptiveEngine.js';
import { A11yService }           from './services/A11yService.js';
import { SubtypeService }        from './services/SubtypeService.js';
import { SpacedRetrievalService }from './services/SpacedRetrievalService.js';
import { ErrorPatternService }   from './services/ErrorPatternService.js';
import { ChildModeService }      from './services/ChildModeService.js';
import { ExportService }         from './services/ExportService.js';
import { ContentService }        from './services/ContentService.js';
import { AuthService }           from './services/AuthService.js';

// ── Alt uygulama: Beceri Köprüsü ──────────────────────────
import { createSkillBridge } from './skill-bridge/index.js';

// ── View kontrolcüleri (kademeli refactor) ────────────────
import { BreathingView } from './views/BreathingView.js';
import { MagnitudeGameView } from './views/MagnitudeGameView.js';
import { StructuredSubitizingView } from './views/StructuredSubitizingView.js';
import { CorsiBlockGameView } from './views/CorsiBlockGameView.js';
import { FactPracticeView } from './views/FactPracticeView.js';
import { StrategyView } from './views/StrategyView.js';
import { SubtypeProfileView } from './views/SubtypeProfileView.js';
import { EmbodiedNumberLineView } from './views/EmbodiedNumberLineView.js';
import { MathTalkExtView } from './views/MathTalkExtView.js';
import { AksamView } from './views/AksamView.js';
import { MasaView } from './views/MasaView.js';
import { SayiYoluView } from './views/SayiYoluView.js';
import { ProblemView } from './views/ProblemView.js';
import { BugunView } from './views/BugunView.js';
import { RehberView } from './views/RehberView.js';
import { takvimKaydi, HAFTA } from './services/TakvimService.js';
import { ETK_DUZEY, ETK_DIKKAT } from './data/etkinlik-duzey.js';
import { ErrorReportView } from './views/ErrorReportView.js';
import { A11ySettingsView } from './views/A11ySettingsView.js';
import { KidsModeView } from './views/KidsModeView.js';
import { AdminPanelView } from './views/AdminPanelView.js';
import { AboutView } from './views/AboutView.js';
import { ICERIK_PROG } from './data/icerik-curriculum.js';
import { OyunView } from './views/OyunView.js';
import { YolService } from './services/YolService.js';
import { YolView } from './views/YolView.js';
import { ETK_CIZIM } from './data/etkinlik-cizim.js';
import { MALZEME, MALZEME_YOL, malzemeler } from './data/malzeme.js';
import { ProgramView } from './views/ProgramView.js';

// ── Aile rutin tetikleyicileri (Math Talk extended) ──────
import { ROUTINE_TRIGGERS, pickRandomTalk } from './data/math-talk-extended.js';

// Çocuk modunda açılabilen ekranlar
/** Çocuk bilgisi olmadan boş kalan ekranlar */
const PROFIL_GEREK = new Set(['dashboard','progress','profile','planner','teacher','yol']);
const KIDS_VIEWS = new Set(['kids','oyun','masa','sayiyolu','problem','magnitude','struct-sub','corsi','fact','splash','onboarding']);

/* Etkinlikler ekranının süzgeçleri */
const SUZ_BOS = () => ({ category:null, anxOnly:false, favOnly:false, yeniOnly:false, context:null, difficulty:null, searchTerm:'', sure:null, malzeme:null, kardesAc:false, kardes:null });
const MLZ_AD = ['Malzemesiz', 'Kâğıt kalem yeter'];

class MatEvdeApp {
  constructor(){
    this._storage   = new StorageService();
    this._repo      = new ActivityRepository();
    this._recEngine = new RecommendationEngine(this._repo);
    this._badgeEng  = new BadgeEngine();
    this._teacherSvc= new TeacherMessageService(this._storage);
    this._plannerSvc= new PlannerService(this._storage, this._repo);
    this._notifSvc  = new NotificationService(this._storage);
    this._streakSvc = new StreakService(this._storage);
    this._anxTracker= new AnxietyTracker(this._storage);
    this._adaptEng  = new AdaptiveEngine(this._storage);
    // ── Yeni servisler (v4 — diskalkuli derinleşme + a11y) ─
    this._a11y       = new A11yService(this._storage);
    this._subtype    = new SubtypeService(this._storage);
    this._spaced     = new SpacedRetrievalService(this._storage);
    this._errPatterns= new ErrorPatternService(this._storage);
    this._kidsMode   = new ChildModeService(this._storage);
    this._exportSvc  = new ExportService({
      storage: this._storage, repo: this._repo, subtype: this._subtype,
      spaced: this._spaced, errorPattern: this._errPatterns, anxiety: this._anxTracker,
    });
    this._content    = new ContentService(this._storage);
    this._auth       = new AuthService(this._storage);
    // _s alias servislerin storage'a kısa erişimi için (CorsiView kullanır)
    this._s = this._storage;
    // A11y body class uygulamasını DOM hazır olunca yap
    if(typeof document !== 'undefined'){
      if(document.body) this._a11y.apply();
      else document.addEventListener('DOMContentLoaded', () => this._a11y.apply(), { once: true });
    }
    // Eğer ChildMode aktifse body sınıfı uygula
    if(this._kidsMode.isOn()) document.body?.classList.add('kids-mode');

    this._parent   = null;
    this._childId  = null;
    this._activeView = 'splash';

    // Onboarding state
    this._ob = { step:0, name:'', email:'', childName:'', ageGroup:'', style:'autonomy', anxiety:{}, resources:[] };

    // Filter state
    this._filter = SUZ_BOS();

    this._AGLabels = {
      [AgeGroup.PRESCHOOL]:'Okul Öncesi (3-6 yaş)',
      [AgeGroup.G1]:'1. Sınıf', [AgeGroup.G2]:'2. Sınıf',
      [AgeGroup.G3]:'3. Sınıf', [AgeGroup.G4]:'4. Sınıf',
    };
    this._CatLabels = {
    [Category.NUMBER]:'Sayı & İşlem',
    [Category.PATTERNS]:'Örüntü & Cebir',
    [Category.GEOMETRY]:'Geometri',
    [Category.MEASUREMENT]:'Ölçme',
    [Category.DAILY]:'Günlük Hayat',
    [Category.PROBLEM]:'Problem Kurma',
    [Category.SPATIAL]:'Uzamsal Düşünme',
    [Category.KITCHEN]:'Mutfak Lab',
    [Category.MARKET]:'Market Matematiği',
    [Category.TIME]:'Zaman & Planlama',
    [Category.GAME]:'Aile Oyunları',
    [Category.NATURE]:'Doğa & Açık Hava',
  };
    this._CtxLabels = {
      kitchen:['🍳','Mutfakta'], indoor:['🏠','Evde'], outdoor:['🌳','Dışarıda'],
      commute:['🚗','Yolda'], bedtime:['🌙','Uykudan önce'], game:['🎲','Oyun zamanı'],
    };
    this._DiffLabels = { easy:'Kolay', medium:'Orta', hard:'İleri' };
    this._CatEmoji = {
    [Category.NUMBER]:'🔢',
    [Category.PATTERNS]:'🔄',
    [Category.GEOMETRY]:'🔺',
    [Category.MEASUREMENT]:'📏',
    [Category.DAILY]:'🏠',
    [Category.PROBLEM]:'💡',
    [Category.SPATIAL]:'🧩',
    [Category.KITCHEN]:'🍳',
    [Category.MARKET]:'🛒',
    [Category.TIME]:'⏰',
    [Category.GAME]:'🎲',
    [Category.NATURE]:'🌿',
  };
    this._DAYS = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];

    this._anxQs = [
      // Boyut 1: Öğrenme Kaygısı (MARS-R / sMARS uyarlaması — Plake & Parker, 1982; Alexander & Martray, 1989)
      { id:'q1', text:'Çocuğuma matematik ödevinde yardım etmem gerektiğinde kendimi gergin hissederim.', rev:false },
      { id:'q2', text:'Bir matematik problemini çözerken takıldığımda panikleyebiliyorum.', rev:false },
      { id:'q3', text:'Matematiği günlük hayatımda (alışveriş, fatura hesaplama vb.) rahatça kullanırım.', rev:true },
      // Boyut 2: Değerlendirme / Aktarım Kaygısı (Maloney ve ark., 2015; Beilock ve ark., 2010)
      { id:'q4', text:'Çocuğumun matematik konusunda başarısız olması beni çok endişelendirir.', rev:false },
      { id:'q5', text:'Çocuğumla matematik konuşurken yanlış bir şey söyleyeceğimden çekinirim.', rev:false },
      { id:'q6', text:'Matematiğin çocuğumun geleceği için ne kadar önemli olduğunu düşündüğümde baskı hissederim.', rev:false },
      // Boyut 3: Öz-yeterlik / Destek Kapasitesi (Bandura, 1997; Pajares, 1996 uyarlaması)
      { id:'q7', text:'Çocuğumun anlayamadığı bir konuyu farklı şekillerde açıklayabileceğime inanırım.', rev:true },
      { id:'q8', text:'Matematik konusunda kendi bilgime güvenmiyorum.', rev:false },
    ];
    this._weekQs = [
      { id:'wq1', text:'Bu hafta en az bir matematik etkinliği yaptık.', opts:['Evet ✓','Hayır ✗','Kısmen'] },
      { id:'wq2', text:'Çocuğum kendiliğinden sayılardan ya da şekillerden söz etti.', opts:['Evet','Hayır','Hatırlamıyorum'] },
      { id:'wq3', text:'Kendi kaygım bu hafta nasıldı?', opts:['😌 Rahat','😐 Orta','😰 Gergin'] },
    ];
    this._wqResp = {};

    this._learnModules = [
      { id:'lm1', emoji:'💡', title:'Matematik Neden Önemli?', sub:'Günlük hayattan örnekler', dur:'8 dk', level:1, text:'Matematik çocuğunuzun dünyayı anlamlandırma biçimidir — sınav notu değil. Mutfak, market ve park, sayıların ne işe yaradığını gösteren doğal ortamlardır. Evdeki matematik deneyimi ile çocuğun matematik başarısı arasında küçük ama olumlu bir ilişki vardır (Daucourt ve ark., 2021). Ebeveynin rolü öğretmek değil, merak ortamı oluşturmaktır. "Kaç tane?" ve ardından "Nasıl buldun?" diye sormak iyi bir başlangıçtır.' },
      { id:'lm2', emoji:'❤️', title:'Kaygıyı Tanıyın', sub:'Sizden çocuğunuza ne geçer?', dur:'10 dk', level:1, text:'Matematikten çekinmeniz, çocuğunuza zarar vereceğiniz anlamına gelmez. Bir çalışmada kaygılı ebeveynin sık ödev yardımı, çocuğun daha az öğrenmesiyle ilişkili bulundu (Maloney ve ark., 2015); daha büyük ve yeni bir çalışmada bu örüntü yinelenmedi (Poisall ve ark., 2026). Sizin değiştirebileceğiniz şey yardımın biçimidir: işi çocuğun elinden almadan, gerginleşince ara vererek yardım edin. Kendi kaygınızı çocuğunuza değil, bir not defterine söyleyin. "Ben de bazen matematikten çekiniyordum — ama birlikte bakalım" cümlesi, kaygıyı normalleştirir ve birlikteliği güçlendirir.' },
      { id:'lm3', emoji:'🌱', title:'Cevabı Değil Soruyu Verin', sub:'Çocuğa düşünecek alan bırakmak', dur:'12 dk', level:2, text:'Özerklik destekleyici ebeveyn, cevabı değil soruyu sunar. "Kaç tane?" yerine "Nasıl buldun?" sorusu, çocuğun düşünme sürecini görünür kılar. Ebeveynin özerklik desteği ile çocuğun okul başarısı arasında küçük ama olumlu bir ilişki vardır (Vasquez ve ark., 2016). Deneyin: Bu hafta doğru yanıtta da yanlış yanıtta da aynı soruyu sorun — "Nasıl buldun?" Sonra bekleyin ve çocuğun anlatmasına izin verin.' },
      { id:'lm4', emoji:'🏠', title:'Ev Ortamı Nasıl Düzenlenmeli?', sub:'Matematik köşesi oluşturun', dur:'8 dk', level:2, text:'Ailenin evde çocukla yaptığı öğrenme etkinlikleri, çocuğun okuldaki başarısıyla ilişkilidir (Melhuish ve ark., 2008). Pahalı materyallere gerek yok. Sayıları günlük hayatın içinde konuşmak için ders vermeniz gerekmez. Üç somut adım: (1) Sofrada takvimden gün sayın, (2) Markette fiyatları karşılaştırın, (3) Yatarken "bugün kaç tane... gördün?" diye sorun. Üçü de birkaç dakika sürer ve her hafta yinelenebilir.' },
      { id:'lm5', emoji:'🔍', title:'Diskalkuli Rehberi', sub:'Nedir, nasıl görünür, evde ne yapılır?', dur:'15 dk', level:3, isSpecial:'dyscalculia', text:'Diskalkuli, sayıları işlemede yaşanan nörogelişimsel bir güçlüktür. Tembellik veya dikkatsizlik değildir. Erken tanıma ve doğru destek, uzun vadede büyük fark yaratır.' },
      { id:'lm6', emoji:'📱', title:'Teknolojiyi Akıllıca Kullanın', sub:'Uygulamalar ve sınırlılıkları', dur:'10 dk', level:2, text:'Dijital matematik oyunları destekleyici olabilir ancak ebeveyn etkileşiminin yerini tutamaz. İyi bir sıra: önce somut deneyim, sonra sizin sorularınız, isterseniz en son dijital araç. Uygulama seçerken reklam, satın alma ve süre baskısı olmamasına bakın. Ekran başında çocuğun yanında olun ve ne yaptığını sorun.' },
      { id:'lm7', emoji:'🤝', title:'Öğretmenle İş Birliği', sub:'Köprü nasıl kurulur?', dur:'8 dk', level:2, text:'Okulların evde matematiği destekleyen uygulamaları, öğrencilerin matematik yeterliğiyle ilişkili bulunmuştur (Sheldon ve Epstein, 2005). Üç somut adım: (1) Dönem başında öğretmene sorun: hangi konular zor, evde nasıl destekleyebilirim? (2) Haftalık kısa not ile iletişimi sürdürün. (3) Çocuğun başarısını değil çabasını paylaşın.' },
      { id:'lm8', emoji:'🧭', title:'Uzamsal Düşünme Neden Önemli?', sub:'Şekil, konum ve zihinde döndürme', dur:'10 dk', level:2, text:'Bir çalışmada 5 yaşında şekilleri zihninde döndürebilen çocuklar, sonraki yıllarda sayı doğrusunda da daha başarılıydı (Gunderson ve ark., 2012). Blok oyunu, tangram, harita çizimi — bunların hepsi uzamsal düşünceyi besler. Uzamsal eğitimin matematik performansına katkısı küçük ama anlamlıdır (Hawes ve ark., 2022).' },
      { id:'lm9', emoji:'📚', title:'Resimli Kitapla Matematik', sub:'Okurken sorabileceğiniz sorular', dur:'8 dk', level:1, text:'Resimli kitap okurken doğal matematik sohbetleri açılır: "Kaç tane vardı? Bir tane daha geldi, şimdi kaç oldu?" 3–5 yaşındaki 84 çocukla yapılan bir çalışmada, ailelerin dört hafta boyunca kitap okuyup matematik dili kullanması çocukların matematik dilini ve sayı becerisini artırdı (Purpura ve ark., 2021).', isSpecial:'books' },
      { id:'lm10', emoji:'💬', title:'Sayı Sohbeti', sub:'Mutfak, yol, market için hazır sorular', dur:'5 dk', level:1, text:'Matematik konuşması yapmak için etkinlik başlatmanıza gerek yok. Arabayla giderken: "Kaç tane kırmızı araba gördük?", markette: "Hangi kutu daha ağır?", akşam yemeğinde: "Kaç kişi masada? Herkese kaçar tabak lazım?" Bu kısa konuşmalar matematiği günlük hayatın parçası yapar.', isSpecial:'mathtalk' },
      { id:'lm12', emoji:'💚', title:'ABMATO Hakkında', sub:'Misyonumuz ve platform', dur:'5 dk', level:1, text:'ABMATO, Her Çocuk Matematik Öğrenebilir erken matematik öğrenme platformunun bir parçası olarak geliştirilmiş ve tamamen ücretsiz olarak sunulmaktadır. "Herkes Matematik Öğrenebilir" ilkesiyle, okul öncesi ve ilkokul çağındaki her çocuğun matematiğe kaygısız bir başlangıç yapmasını hedefliyoruz. Ayrıntılar için Hakkında sayfasına göz atın.', isSpecial:'about' },
      { id:'lm-nefes', emoji:'🧘', title:'Nefes Molası', sub:'Matematik yaparken sakin kalmak', dur:'6 dk', level:1, text:'Çocuğunuzla matematik yaparken gerginleştiğinizde: Derin nefes alın (4 saniye), tutun (4 saniye), verin (6 saniye). Bu tekniği çocuğunuza da öğretin. Gerginken devam etmek zorunda değilsiniz: ara verin, sonra dönün.', isSpecial:'breathing' },

      { id:'lm-skill', emoji:'🪜', title:'Beceri Köprüsü', sub:'Saymadan problem çözmeye 20 adım', dur:'Kendi hızınızda', level:2, text:'Sayma, basamak değeri, toplama-çıkarma, sözel problem — 20 modül, her biri için ev yapımı araçlar ve özerklik destekleyici sorular.', isSpecial:'skill' },
      { id:'lm13', emoji:'♻️', title:'Her Bütçeye Uygun Matematik', sub:'Fasulye, düğme ve kâğıtla', dur:'7 dk', level:1, text:'Pahalı materyale gerek yok: kuru bakliyat, gazete, yumurta kartonları, kapak ve düğmeler sayma, sınıflama, örüntü ve ölçme için yeterli. Malzemeden önce sizin ilginiz gelir: kısa ve sakin bir soru-cevap iyi bir başlangıçtır.' },
      { id:'lm14', emoji:'🌟', title:'Aile Öyküleri', sub:'Kurgusal örnekler', dur:'5 dk', level:1, text:'Farklı koşullardaki ailelerin matematiği günlük hayata nasıl katabileceğini gösteren kısa, kurgusal öyküler. Gerçek kişileri anlatmaz.', isSpecial:'stories' },
      { id:'lm-tymm', emoji:'🎓', title:'Okulda Ne Öğreniliyor?', sub:'Maarif Modeli · okul öncesi ve ilkokul', dur:'8 dk', level:2, text:'Türkiye Yüzyılı Maarif Modeli okul öncesi ve ilkokul matematik programındaki öğrenme çıktıları, aile diliyle anlatımı ve her biri için evde yapılacak etkinlikler.', isSpecial:'tymm' },

      // ── "Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı" temelli modüller ──
      { id:'lm-belirti', emoji:'📋', title:'Gözlem Listesi', sub:'Son aylarda gördüklerinizi işaretleyin', dur:'2 dk', level:2, isSpecial:'screener', text:'8 maddelik tıklamalı kontrol listesi. Son 3-6 ayda çocuğunuzda gözlemlediklerinizi işaretleyin, anında değerlendirme + RAM süreç rehberi alın. Bu bir tanı değildir — uzman değerlendirmesi için yönlendiricidir.' },
      { id:'lm-tani', emoji:'🎯', title:'Değerlendirme ve RAM Süreci', sub:'Ne zaman uzman desteği?', dur:'10 dk', level:2, text:'Diskalkulisi olan çocuklar ilkokuldan itibaren yaşıtlarının gerisinde kalabilir ve fark zamanla artabilir (Mutlu & Olkun, 2019). Bu yüzden destek beklemeden başlamalıdır. Süreç dört aşamada: (1) FARKINA VARMA — ebeveyn/öğretmen akranlara göre belirgin gerilik gözler. (2) İLK YÖNLENDİRME — sınıf öğretmeniyle konuşun, çocuğun günlük performansını kayıt altına aldırın. (3) RAM BAŞVURUSU — okulun yönlendirmesiyle ya da doğrudan veli olarak Rehberlik ve Araştırma Merkezi’ne (RAM) başvurabilirsiniz. Değerlendirme ücretsizdir. Randevu yolu, istenen belgeler ve süre değişebildiği için güncel bilgiyi bağlı olduğunuz RAM’den alın. (4) DESTEK PLANI — RAM kararına göre okulda destek eğitim odası ve bireyselleştirilmiş eğitim programı (BEP) planlanabilir. RAM eğitsel değerlendirme yapar; tıbbi tanıyı hekim koyar. Değerlendirme sayesinde çocuk ve aile yaşanan güçlüğü adlandırabilir, öğretmen desteği buna göre planlar. Kaynak: Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı.' },
      { id:'lm-cra', emoji:'🧱', title:'Önce Nesne, Sonra Çizim, Sonra Sayı', sub:'Yeni bir konuya nasıl başlanır?', dur:'12 dk', level:2, text:'Somut → Yarı-Somut → Soyut (CRA) sırası, öğrenme güçlüğü olan öğrencilerde işlem becerileri için kanıta dayalı bir uygulama kabul edilir (Bouck ve ark., 2018). Üç aşamada öğretim:\n\n1) SOMUT: Yeni bir kavramı her zaman gerçek nesnelerle başlatın — fasulye, mercimek, lego, kapak, parmak. Örnek: "5+3" için 5 fasulye + 3 fasulye birleştirip sayalım.\n\n2) YARI-SOMUT: Aynı kavram resimlerle modellenir. "5+3" için kağıda 5 daire + 3 daire çizin, birleştirip sayın. Çocuk hem nesneyi görsel olarak hatırlar hem soyuta köprü kurar.\n\n3) SOYUT: Yalnızca sembollerle çalışın: "5 + 3 = 8". Çocuk bu noktaya rahat hissetmeden geçmesin.\n\nÖnemli: Soyuta geçerken bir önceki aşamayı yanında bulundurun — fasulye ve çizimle birlikte semboller. Böylece çocuk takıldığında nesneye ya da çizime dönebilir. Pratik: Bu hafta yapacağınız her yeni matematik etkinliğinde önce malzeme, sonra çizim, sonra sayı sembolü sırasına uyun. Kaynak: Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı; Bruner, 1966.' },
      { id:'lm-bellek', emoji:'🧠', title:'Adımları Aklında Tutamıyorsa', sub:'Çalışma belleğine evde destek', dur:'10 dk', level:2, text:'Çalışma belleği, beynin "anlık not defteri"dir — bir bilgiyi (örn. 27) zihinde tutarken aynı anda başka bir şey yapma yeteneği (üzerine 8 ekleme). Araştırmalar diskalkulik çocuklarda bu belleğin akranlarından zayıf olduğunu gösteriyor (Geary ve ark., 2012). Bu yüzden çocuk basit gibi görünen işlemleri bile yapmakta zorlanır — sayıyı hatırlayamaz, ortada unutur.\n\nNe yapabilirsiniz?\n\n• İŞLEMİ GÖRSELLEŞTİRİN: "27 + 8" için 27’yi kağıda yazın, çocuk üzerine eklesin — bellek yükü dışarı çıkar.\n\n• PARÇALA: Tek bir uzun işlem yerine küçük parçalara bölün: "Önce 27 + 3 = 30, sonra +5 = 35".\n\n• PARMAKLA SAYMAYI DESTEKLEYİN: Diskalkulili çocuklar için parmak bir tercih değil, çalışma belleğinin yedeği. Engellemeyin.\n\n• TEKRARLAYIN: Aynı tür problemi 4-5 farklı bağlamda yapın (mutfak, market, oyun). Tekrar, öğrenileni pekiştirir.\n\n• ZAMAN BASKISI YAPMAYIN: Süre baskısı çalışma belleğini daha da daraltır. "Düşünmen için zamanın var" deyin.\n\nKaynak: Baddeley (2003), Geary ve ark. (2012); Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı.' },
    ];

    // ── Resimli Kitap Kütüphanesi ──────────────────────────
    // Tüm kitaplar yayın doğrulaması (kitapyurdu / yayınevi sitesi) sonrası listelendi.
    // Mutlu kitapları AB destekli (EU Civil Society) açık erişimli yayınlardır.
    this._bookLibrary = [
      // ═══ OKUL ÖNCESİ & 1. SINIF ═══
      { id:'b01', emoji:'🐛', title:'Aç Tırtıl', author:'Eric Carle (çev. Fatih Erdoğan)',
        publisher:'Mavibulut Yayıncılık', isbn:'9789757549215',
        cover:'./icons/books/b-ac-tirtil.jpg',
        link:'https://www.kitapyurdu.com/kitap/ac-tirtil/240673.html',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1],
        mathConcepts:['Sayma 1-10','Sıralı sayılar','Haftanın günleri','Toplama'],
        mathQuestions:['Pazartesi kaç tane yedi?','Cumartesi ile Pazartesi arasındaki fark ne?','Hepsi toplam kaç tane yedi?'],
        tip:'1969’dan beri dünya klasiği. Türkçeye Fatih Erdoğan çevirisiyle 1994’te kazandırıldı. Günler ve sayma için ideal.' },

      { id:'b02', emoji:'🐭', title:'Küçük Fare Bidi', author:'Feridun Oral',
        publisher:'Yapı Kredi Yayınları',
        link:'https://www.yapikrediyayinlari.com.tr/kucuk-fare-bidi.aspx',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1],
        mathConcepts:['Sayma','Büyüklük karşılaştırması','Uzamsal ilişki'],
        mathQuestions:['Kaç tane var?','Bidi en küçük mü en büyük mü?','Hangisi daha uzakta?'],
        tip:'Feridun Oral Türk resimli kitap edebiyatının duayenlerinden. IBBY Türkiye tarafından 2012’de uluslararası Andersen Ödülü’ne aday gösterildi.' },

      // ═══ 1. - 2. SINIF ═══
      { id:'b03', emoji:'🐉', title:'Pirinç Lapası ve Küçük Ejderha', author:'Feridun Oral',
        publisher:'Yapı Kredi Yayınları', isbn:'9789750853142',
        cover:'./icons/books/b-pirinc-lapasi.jpg',
        link:'https://www.yapikrediyayinlari.com.tr/pirinc-lapasi-ve-kucuk-ejderha.aspx',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1,AgeGroup.G2],
        mathConcepts:['Sayma','Ölçü','Karşılaştırma','Paylaşma'],
        mathQuestions:['Pirinçten kaç kase yapıldı?','Ejderha kaç kase yedi sence?','Eşit paylaşırsak kişi başına ne düşer?'],
        tip:'Aynı yemekten sıkılan küçük ejderhanın yeni tatlara macerası. Yemek paylaşma, ölçü ve sayma sohbetleri için doğal bağlam.' },

      { id:'b04', emoji:'📏', title:'Müge Her Şeyi Ölçüyor (Matematik Her Yerde)', author:'Linda W. Aber',
        publisher:'TÜBİTAK Yayınları', isbn:'9786053121855',
        cover:'./icons/books/b-muge-olcuyor.jpg',
        link:'https://yayinlar.tubitak.gov.tr/cocuk-genclik-kitapligi/904-muge-her-seyi-olcuyor-matematik-her-yerde.html',
        ageGroups:[AgeGroup.G1,AgeGroup.G2,AgeGroup.G3],
        mathConcepts:['Ölçme','Birim seçimi','Tahmin'],
        mathQuestions:['Müge ne ölçüyor?','Sen kendi odanı neyle ölçersin?','Bir karış ile bir metre arasındaki fark ne?'],
        tip:'TÜBİTAK’ın "Matematik Her Yerde" dizisinden. Anneannesine yardım etmek için "ölçü dedektifi" olan Müge’nin macerası. Türkiye’nin önde gelen popüler bilim yayıncısı.' },

      // ═══ 2. - 3. SINIF ═══
      { id:'b05', emoji:'🐘', title:'Uyurgezer Fil ile Büyükannem', author:'Behiç Ak',
        publisher:'Can Çocuk Yayınları', isbn:'9789750707612',
        cover:'./icons/books/b-uyurgezer-fil.jpg',
        link:'https://cancocuk.com/',
        ageGroups:[AgeGroup.G1,AgeGroup.G2,AgeGroup.G3],
        mathConcepts:['Veri toplama','Karşılaştırma','Sayma'],
        mathQuestions:['Kaç farklı şehirden geçtiler?','En çok hangi sesi duydular?','Yolculuk kaç gün sürdü olabilir?'],
        tip:'Behiç Ak’ın çok ödüllü çocuk romanı. Japonya, Kore, Almanya ve Çin’de de yayımlandı. Türk çocuk edebiyatının klasiği.' },

      { id:'b06', emoji:'🌬️', title:'Rüzgârın Üzerindeki Şehir', author:'Behiç Ak',
        publisher:'Can Çocuk Yayınları', year:2016,
        cover:'./icons/books/b-ruzgar-sehir.jpg',
        link:'https://cancocuk.com/kitap-detay/580',
        ageGroups:[AgeGroup.G2,AgeGroup.G3,AgeGroup.G4],
        mathConcepts:['Uzamsal düşünme','Mesafe','Veri'],
        mathQuestions:['Şehir kaç metre yukarıda?','Dünyada kaç farklı ülke gezdiler?','Bir saatte ne kadar yol almışlar olabilir?'],
        tip:'Bir rüzgâr küçük bir kasabanın insanlarını gökyüzüne savurur. Uzamsal hayal gücü ve mesafe-zaman muhakemesi için yaratıcı bağlam.' },

      { id:'b07', emoji:'🛒', title:'Uçan Salı', author:'Müge İplikçi',
        publisher:'Günışığı Kitaplığı', isbn:'9789944717403', year:2010,
        cover:'./icons/books/b-ucan-sali.jpg',
        link:'https://gunisigikitapligi.com/kitaplar/ucan-sali/',
        ageGroups:[AgeGroup.G2,AgeGroup.G3,AgeGroup.G4],
        mathConcepts:['Para','Toplama-çıkarma','Pazar matematiği'],
        mathQuestions:['Pazardaki sayıları kim tutuyor?','Bir tezgâhta kaç çeşit ürün var?','Para üstü nasıl hesaplanır?'],
        tip:'Müge İplikçi’nin ilk çocuk kitabı. Kadıköy’ün eski Salı Pazarı\'nda geçen bir hayal yolculuğu. Para, alışveriş ve pazar matematiği için doğal bağlam.' },

      // ═══ EBEVEYN & EĞİTİMCİ KAYNAKLARI ═══
      // NOT: Aşağıdaki "link" alanları halen diskalkulidernegi.org üzerinde barınan
      // açık-erişim PDF'lere işaret ediyor (ayrı barındırma kararı bekliyor); taşınınca güncellenmeli.
      { id:'b08', emoji:'💚', title:'Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı', author:'Doç. Dr. Yılmaz Mutlu & Dr. Emir Feridun Çalışkan',
        publisher:'Açık erişim (AB destekli — Sivil Düşün Programı)',
        link:'https://diskalkulidernegi.org/wp-content/uploads/2022/05/Ebeveyn-Rehber-Kitabi-.pdf',
        linkLabel:'📕 Ücretsiz PDF',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1,AgeGroup.G2,AgeGroup.G3,AgeGroup.G4],
        mathConcepts:['Diskalkuli farkındalığı','Tanılama','RAM süreci','Evde matematik'],
        mathQuestions:['Diskalkuli ne demek?','Ne tür belirtiler vardır?','Ben evde nasıl destek olabilirim?'],
        tip:'Tüm ebeveynler için temel kaynak. Diskalkuli belirtilerinden RAM başvurusuna, etkili eğitsel müdahale yöntemlerinden ev etkinliklerine kadar kapsamlı rehber. ABMATO bu kitabın dijital uzantısıdır.',
        forParents:true },

      { id:'b09', emoji:'🎲', title:'Oyunlarla Matematik', author:'Doç. Dr. Yılmaz Mutlu & Öğr. Gör. İhsan Söylemez',
        publisher:'Vizetek (AB destekli açık erişim)', isbn:'9786057523792',
        cover:'./icons/books/b-oyunlarla-mat.jpg',
        link:'https://diskalkulidernegi.org/wp-content/uploads/2022/05/Oyunlarla-Matematik.pdf',
        linkLabel:'📕 Ücretsiz PDF',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1,AgeGroup.G2,AgeGroup.G3],
        mathConcepts:['Oyun temelli öğrenme','Sayı hissi','Toplama-çıkarma','Çarpma'],
        mathQuestions:['Hangi oyun çocuğumun düzeyine uygun?','Materyali nasıl uyarlayabilirim?','Kaygıyı azaltan oyun stratejisi nedir?'],
        tip:'Matematik öğrenme güçlüğü yaşayan çocuklar için 20 eğitsel oyun. Beş temel ilkeye dayanır: katılım, beceri-şans dengesi, matematik-merkezli, uyarlanabilir, ev-okul bağlantısı.',
        forParents:true },

      { id:'b10', emoji:'✋', title:'Parmaklarla Matematik', author:'Doç. Dr. Yılmaz Mutlu & Dr. Ali Fuad Yasul',
        publisher:'Açık erişim (AB destekli)',
        link:'https://diskalkulidernegi.org/wp-content/uploads/2022/05/Parmaklarla-Matematik-Kitabi.pdf',
        linkLabel:'📕 Ücretsiz PDF',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1,AgeGroup.G2,AgeGroup.G3],
        mathConcepts:['Parmakla sayma','Sayı hissi','PabSay yöntemi','İşlem stratejileri'],
        mathQuestions:['Parmakla sayma engellenmeli mi?','Pabsay nedir, nasıl kullanılır?','24’e kadar parmakla nasıl sayılır?'],
        tip:'Mutlu’nun geliştirdiği PabSay (Parmak Boğumlarıyla Sayma) yöntemi dahil, parmak hissi ve aritmetik becerileri arasındaki sinirbilim temelli ilişki. Diskalkulik çocuklar için parmakla sayma bir engellenmesi gereken alışkanlık değil, çalışma belleğinin somut desteğidir.',
        forParents:true },

      { id:'b11', emoji:'💡', title:'Sınırsız Zihin: Sınırları Aşarak Öğren, Yönet ve Yaşa', author:'Jo Boaler (çev. Zeynep Nur Ayanoğlu)',
        publisher:'Koç Üniversitesi Yayınları (KÜY)', isbn:'9786057685445', year:2020,
        cover:'./icons/books/b-sinirsiz-zihin.jpg',
        link:'https://press.ku.edu.tr/kitap/sinirsiz-zihin/',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1,AgeGroup.G2,AgeGroup.G3,AgeGroup.G4],
        mathConcepts:['Büyüme zihni (growth mindset)','Sabit zihin yanılgısı','Matematik kaygısı','Nörobilim ve öğrenme'],
        mathQuestions:['"Ben matematikten anlamam" cümlesi neden zararlı?','Hata nasıl beyin büyümesi sağlar?','Sınırsız öğrenme için 6 anahtar nedir?'],
        tip:'Stanford eğitim profesörü Jo Boaler’ın temel eseri. Beyin sabit değil, değişebilir. Matematik kaygısının çocuğa nasıl geçtiğini ve bunu nasıl tersine çevireceğinizi öğreten yetişkin başucu kitabı. Her ebeveynin okuması önerilir.',
        forParents:true },

      { id:'b12', emoji:'📐', title:'Konumuz: Matematik', author:'Jo Boaler',
        publisher:'Nika Yayınevi', isbn:'9786257653312', year:2021,
        cover:'./icons/books/b-konumuz-matematik.jpg',
        link:'https://www.kitapyurdu.com/kitap/konumuz-matematik-/603666.html',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1,AgeGroup.G2,AgeGroup.G3,AgeGroup.G4],
        mathConcepts:['Matematik öğretim yaklaşımları','Sınıf içi etkinlik','Görselleştirme','Açık uçlu problemler'],
        mathQuestions:['Çocuğa "doğru cevap" değil "süreç" nasıl sorulur?','Görsel matematik neden önemli?','Sayı doğrusunda görselleştirme nasıl çalışır?'],
        tip:'Jo Boaler’ın matematik eğitimi devrimini özetleyen kapsamlı eseri. Sınıfta ve evde uygulanabilir somut yaklaşımlarla "matematiği bir kapı, kale duvarı değil" yapma rehberi.',
        forParents:true },

      // ═══ EK ARAŞTIRMA RAPORLARI (açık erişim) ═══
      { id:'b13', emoji:'📖', title:'Rakamların Ötesindeki Hikayeler: Diskalkuli ile Yaşayanlar', author:'Açık erişim yayını',
        publisher:'Açık erişim (AB destekli)',
        link:'https://diskalkulidernegi.org/wp-content/uploads/2022/05/Diskalkuli-ile-yasayanlar.pdf',
        linkLabel:'📕 Ücretsiz PDF',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1,AgeGroup.G2,AgeGroup.G3,AgeGroup.G4],
        mathConcepts:['Yaşanmış deneyimler','Diskalkuli farkındalığı','Aile hikayeleri'],
        mathQuestions:['Diskalkulili bireyler nasıl bir hayat sürüyor?','Hangi stratejiler işe yaradı?','Ben nasıl destek olabilirim?'],
        tip:'Diskalkuli ile yaşayanların kendi seslerinden hikayeler. Tanı koymanın ötesinde, gerçek hayatın deneyimleri. Aileler ve eğitimciler için güçlü bir farkındalık kaynağı.',
        forParents:true },

      { id:'b14', emoji:'⚖️', title:'Sosyal Adalet Bağlamında Matematik Öğrenme Güçlüğü', author:'Açık erişim yayını', year:2024,
        publisher:'Açık erişim',
        link:'https://diskalkulidernegi.org/wp-content/uploads/2024/01/Sosyal-Adalet-Baglaminda-MOG.pdf',
        linkLabel:'📕 Ücretsiz PDF',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1,AgeGroup.G2,AgeGroup.G3,AgeGroup.G4],
        mathConcepts:['Eğitimde eşitlik','Erişilebilirlik','Hak temelli yaklaşım'],
        mathQuestions:['Diskalkuli bir hak meselesi midir?','Eğitim politikası nasıl olmalı?','Düşük gelirli ailelerin durumu?'],
        tip:'Matematik öğrenme güçlüğüne sosyal adalet perspektifinden bakan kapsamlı rapor. Tanılama ve destek hizmetlerine erişimde fırsat eşitsizliklerini ele alır.',
        forParents:true },

      { id:'b15', emoji:'🧩', title:'Diskalkulik Çocukların Yaşadıkları Sorunlar ve Çözüm Önerileri', author:'Açık erişim yayını',
        publisher:'Açık erişim',
        link:'https://diskalkulidernegi.org/wp-content/uploads/2022/05/DISKALKULIK-COCUKLARIN-YASADIKLARI-SORUNLAR-VE-COZUM-ONERILERI.pdf',
        linkLabel:'📕 Ücretsiz PDF',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1,AgeGroup.G2,AgeGroup.G3,AgeGroup.G4],
        mathConcepts:['Sorun tespit','Pratik çözümler','Aile-okul iş birliği'],
        mathQuestions:['Çocuğum sınıfta hangi zorlukları yaşıyor?','Öğretmenle nasıl iş birliği kurulur?','Evde günlük rutin nasıl olmalı?'],
        tip:'Diskalkulik çocukların okul, ev ve sosyal yaşamda karşılaştıkları somut güçlükler ve uygulanabilir çözüm önerileri. Hızlı başvuru kaynağı.',
        forParents:true },

      { id:'b16', emoji:'🔬', title:'Diskalkuli Çalışmaları - I', author:'Açık erişim yayını',
        publisher:'Açık erişim',
        link:'https://diskalkulidernegi.org/wp-content/uploads/2022/05/diskalkuli-calismalari-1.pdf',
        linkLabel:'📕 Ücretsiz PDF',
        ageGroups:[AgeGroup.PRESCHOOL,AgeGroup.G1,AgeGroup.G2,AgeGroup.G3,AgeGroup.G4],
        mathConcepts:['Akademik araştırmalar','Saha bulguları','Müdahale yöntemleri'],
        mathQuestions:['En son araştırma bulguları neler?','Hangi yöntemler kanıt-temelli?','Türkiye\'deki durum ne?'],
        tip:'Diskalkuli alanında Türkiye’de yürütülen araştırmaların ilk derleme cildi. Eğitimciler ve akademisyenler için temel kaynak.',
        forParents:true },
    ];

    // ── Sayı Sohbeti Konuşma Kartları ──────────────────────────
    this._sayiSohbetiKartlari = [
      { id:'mt01', context:'🚗 Araçta', prompt:'Kaç tane kırmızı araba geçti?', concept:'Sayma & Dikkat', ageMin: AgeGroup.PRESCHOOL, prog:'MAB.1@48-60:ç' },
      { id:'mt02', context:'🛒 Markette', prompt:'Hangi kutu daha ağır? Nasıl anlarsın?', concept:'Ölçme tahmini', ageMin: AgeGroup.PRESCHOOL, prog:'MAB.4@48-60:d 1.1.8:a' },
      { id:'mt03', context:'🍽️ Yemekte', prompt:'Herkes için kaçar tabak lazım?', concept:'Çarpmanın temeli', ageMin: AgeGroup.G1, prog:'MAB.5@60-72:a 2.2.4:b' },
      { id:'mt04', context:'⏰ Günlük', prompt:'Okula kaç dakika kaldı?', concept:'Zaman & Çıkarma', ageMin: AgeGroup.G1, prog:'3.1.14:b' },
      { id:'mt05', context:'🌡️ Hava', prompt:'Dün 15°C, bugün 22°C. Ne kadar ısındı?', concept:'Fark hesaplama', ageMin: AgeGroup.G2, prog:'2.2.2:b' },
      { id:'mt06', context:'🧺 Çamaşır', prompt:'Bu çoraplar kaç çift?', concept:'Eşleştirme & çift', ageMin: AgeGroup.PRESCHOOL, prog:'MAB.4@48-60:d 3.1.5:a' },
      { id:'mt07', context:'🏗️ Etraf', prompt:'Bu pencere kaç tuğla geniş?', concept:'Ölçme & birim', ageMin: AgeGroup.G1, prog:'1.1.8:b' },
      { id:'mt08', context:'🌙 Yatmadan', prompt:'Bugün kaç farklı şey saydın?', concept:'Serbest sayma', ageMin: AgeGroup.PRESCHOOL, prog:'MAB.1@48-60:ç' },
      { id:'mt09', context:'🍕 Yemekte', prompt:'Bu pizzayı 4 kişiye nasıl böleriz?', concept:'Kesirler & paylaşım', ageMin: AgeGroup.G1, prog:'MAB.5@60-72:c 2.1.7:a' },
      { id:'mt10', context:'📦 Paket', prompt:'Bu kutu içine kaç elma sığar sence?', concept:'Tahmin & uzamsal', ageMin: AgeGroup.PRESCHOOL, prog:'MAB.4@48-60:a 1.1.7:b' },
    ];

    // ── Kaygı Nefes Seansı ──────────────────────────────────
    this._breathingSteps = [
      { icon:'🫁', label:'Nefes al', duration:4, instruction:'Burnunuzdan yavaşça nefes alın… 1… 2… 3… 4…' },
      { icon:'⏸️', label:'Tut', duration:4, instruction:'Nefesinizi tutun… 1… 2… 3… 4…' },
      { icon:'💨', label:'Nefes ver', duration:6, instruction:'Ağzınızdan yavaşça verin… 1… 2… 3… 4… 5… 6…' },
    ];

    // v6: Yönetici tarafından kaydedilmiş içerik snapshot'larını yükle
    this._hydrateContentOverrides();
  }

  /* ── TARAYICI GERİ TUŞU ─────────────────────────────
     Ana ekran dışındayken geçmişte tek bir “bekçi” kaydı durur. Geri tuşu bu kaydı yer;
     biz de önce pencereyi kapatır, yoksa ekranın kendi Geri düğmesini çalıştırırız. */
  _bekciKoy(){ if(!history.state?.abmato) try{ history.pushState({ abmato:1 }, ''); }catch{} }
  _bekciBasla(){
    if(this._bekci) return; this._bekci = true;
    window.addEventListener('popstate', () => {
      if(history.state?.abmato) return; // ileri tuşu
      const kok = this._activeView === 'splash' || this._activeView === 'dashboard' && !this._kidsMode?.isOn();
      if(document.querySelector('.modal-overlay')){ this._closeModal(); if(!kok) this._bekciKoy(); return; }
      if(kok) return history.back(); // ana ekranda uygulamadan çıkılır
      const b = document.querySelector('.view.active button[aria-label="Geri"]');
      b && b.offsetParent ? b.click() : this.back();
    });
  }

  /** Ekran okuyucuya kısa bilgi verir. Bölge sayfada hep durur; yalnız metni değişir. */
  _duyur(metin){
    const c = document.getElementById('canli'); if(!c) return;
    c.textContent = ''; clearTimeout(this._duyurT);
    if(metin) this._duyurT = setTimeout(() => { c.textContent = metin; }, 60);
  }
  /** Eğitsel oyunlarda sonucu gösterir; çocuk hazır olunca “Sıradaki” ile geçer. */
  _sirada(kap, metin, dogru, devam){
    kap?.querySelector('.siradaki')?.remove();
    if(!kap) return devam();
    const d = document.createElement('div');
    d.className = 'siradaki';
    d.innerHTML = `<p class="${dogru ? 'iyi' : ''}"></p><button type="button" class="btn btn-primary btn-block">Sıradaki</button>`;
    d.firstChild.textContent = metin;
    d.lastChild.onclick = () => { d.remove(); devam(); };
    kap.append(d); this._duyur(metin); d.lastChild.focus({ preventScroll:true }); d.scrollIntoView({ block:'nearest' });
  }

  /** Kayıt yazılamadı (dolu ya da kapalı depolama): bir kez söyle, yedek öner. */
  _kayitHatasi(){
    if(this._kayitUyari || !this._parent) return; this._kayitUyari = true;
    setTimeout(() => this._openModal(`<h2>Kaydedilemedi</h2>
      <p style="margin:.6rem 0 1rem;line-height:1.55">Telefonda yer kalmamış ya da gizli sekmede olabilirsiniz. Bu ekran açık kaldığı sürece bir şey kaybolmaz; kapatmadan önce yedek alın.</p>
      <button class="btn btn-primary btn-block" onclick="App._closeModal();App._exportData()">Yedek al</button>
      <button class="btn btn-ghost btn-block" style="margin-top:.5rem" onclick="App._closeModal()">Şimdi değil</button>`), 300);
  }
  /** Tarayıcıdan kayıtları kendiliğinden silmemesini ister (Firefox soru sorduğu için orada istenmez). */
  _kaliciYap(){ if(!/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch?.(() => {}); }

  /* ── ROUTING ───────────────────────────────────── */

  show(name, opts={}){
    // Çocuk modu açıkken yalnız çocuk ekranları açılır; yetişkin ekranına giden her yol oyun seçimine döner.
    if(this._kidsMode?.isOn() && !KIDS_VIEWS.has(name)) name = 'kids';
    if(name === 'mathtalk') name = 'mtext'; // eski bağlantılar
    if(!this._parent && PROFIL_GEREK.has(name)) name = 'splash'; // siteden doğrudan gelen, henüz başlamamış ziyaretçi
    // Navigation history stack — geri butonunu güçlendir
    const historyExclude = new Set(['splash','onboarding']);
    if(this._activeView && this._activeView !== name && !historyExclude.has(this._activeView)){
      if(!opts.isBack){
        this._navHistory = this._navHistory || [];
        // Yineleme engeli
        if(this._navHistory[this._navHistory.length-1] !== this._activeView){
          this._navHistory.push(this._activeView);
          if(this._navHistory.length > 15) this._navHistory.shift();
        }
      }
    }
    document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
    const el = document.getElementById(`view-${name}`);
    if(el){
      el.classList.add('active');
      this._activeView=name;
      el.style.animation='none';
      requestAnimationFrame(()=>{
        el.style.animation='';
      });
      // Sayfayı en başa kaydır
      el.querySelector('.page')?.scrollTo?.(0,0);
      el.scrollTo?.(0,0);
      // PWA install banner — sadece splash/dashboard'da görünmesi gerekir
      this._maybeShowInstallBanner?.();
      // Sayfa başlığını güncelle
      const titles = {'dashboard': 'ABMATO — Bugün', 'activities': 'ABMATO — Etkinlikler', 'learn': 'ABMATO — Akademi', 'progress': 'ABMATO — Gelişim', 'planner': 'ABMATO — Planlayıcı', 'teacher': 'ABMATO — Öğretmen Köprüsü', 'skill': 'ABMATO — Beceri Köprüsü', 'books': 'ABMATO — Kitap & Sayı Sohbeti', 'mathtalk': 'ABMATO — Sayı Sohbeti', 'dyscalculia': 'ABMATO — Diskalkuli Bilgi', 'tymm': 'ABMATO — Okulda Ne Öğreniliyor?', 'games': 'ABMATO — Oyna', 'oyun': 'ABMATO — Okul Oyunları', 'spatial': 'ABMATO — Uzamsal Düşünme', 'breathing': 'ABMATO — Nefes Egzersizi', 'profile': 'ABMATO — Profil', 'sms': 'ABMATO — Haftalık Görev', 'stories': 'ABMATO — Başarı Hikâyeleri', 'notifications': 'ABMATO — Bildirimler', 'magnitude': 'ABMATO — Hangisi Büyük?', 'struct-sub': 'ABMATO — Yapılı Sayma', 'corsi': 'ABMATO — Hafıza Blokları', 'fact': 'ABMATO — Aralıklı Tekrar', 'yol': 'ABMATO — Öğrenme Haritası', 'strategies': 'ABMATO — Stratejiler', 'subtype': 'ABMATO — Alt-Tip Profili', 'embodied': 'ABMATO — Yer Sayı Doğrusu', 'mtext': 'ABMATO — Sayı Sohbeti', 'aksam': 'ABMATO — Akşam Sorusu', 'rehber': 'ABMATO — Takıldığınızda', 'masa': 'ABMATO — Matematik Masası', 'sayiyolu': 'ABMATO — Sayı Yolu', 'problem': 'ABMATO — Hikâye Problemleri', 'errreport': 'ABMATO — Hata Deseni', 'a11y': 'ABMATO — Erişilebilirlik', 'kids': 'ABMATO — Çocuk Modu', 'admin': 'ABMATO — Yönetici Paneli', 'about': 'ABMATO — Hakkında'};
      if(titles[name]) document.title = titles[name];
    }
    const renders = {
      dashboard:()=>this._renderDash(),
      activities:()=>this._renderActs(),
      learn:()=>this._renderLearn(),
      profile:()=>this._renderProfile(),
      teacher:()=>this._renderTeacher(),
      planner:()=>this._renderPlanner(),
      progress:()=>this._renderProgress(),
      dyscalculia:()=>this._renderDysc(),
      notifications:()=>this._renderNotifs(),
      books:()=>this._renderBooks(),
      tymm:()=>ProgramView.render(this),
      stories:()=>this._renderStories(),
      skill:()=>this._renderSkill(),
      breathing:()=>this._renderBreathing(),
      spatial:()=>this._renderSpatialModule(),
      games:()=>this._renderOyunlar(),
      oyun:()=>OyunView.render(this),
      yol:()=>YolView.render(this),
      // ── Yeni view'lar ────────────────────────────────────
      magnitude:()=>MagnitudeGameView.render(this),
      'struct-sub':()=>StructuredSubitizingView.render(this),
      corsi:()=>CorsiBlockGameView.render(this),
      fact:()=>FactPracticeView.render(this),
      strategies:()=>StrategyView.render(this),
      subtype:()=>SubtypeProfileView.render(this),
      embodied:()=>EmbodiedNumberLineView.render(this),
      mtext:()=>MathTalkExtView.render(this),
      aksam:()=>AksamView.render(this),
      rehber:()=>RehberView.render(this),
      masa:()=>MasaView.render(this),
      sayiyolu:()=>SayiYoluView.render(this),
      problem:()=>ProblemView.render(this),
      errreport:()=>ErrorReportView.render(this),
      a11y:()=>A11ySettingsView.render(this),
      kids:()=>KidsModeView.render(this),
      admin:()=>AdminPanelView.render(this),
      about:()=>AboutView.render(this),
    };
    renders[name]?.();
    // Ekran okuyucu ve klavye: etkin ekran ana bölge olur, odak onun başına gelir.
    document.querySelectorAll('[role="main"]').forEach(x => x.removeAttribute('role'));
    const ana = el?.querySelector('.page') || el;
    if(ana){
      ana.setAttribute('role', 'main'); ana.tabIndex = -1;
      ana.setAttribute('aria-label', document.title.replace('ABMATO — ', ''));
      if(this._ilkAcilis && !el.contains(document.activeElement)) ana.focus({ preventScroll:true });
      this._ilkAcilis = true;
    }
    if(name !== 'splash' && name !== 'dashboard') this._bekciKoy();
    this._updateBnavs(name);
    this._updateNotifDot();
  }

  back(){
    if(this._activeView === 'onboarding' && this._ob?.step > 0){ this._ob.step--; this._renderOb(); return; }
    this._navHistory = this._navHistory || [];
    if(this._navHistory.length > 0){
      const prev = this._navHistory.pop();
      this.show(prev, { isBack: true });
    } else {
      this.show(this._parent ? 'dashboard' : 'splash', { isBack: true });
    }
  }

  /* ── BOOT ──────────────────────────────────────── */

  start(){
    // Çift tıklama / hızlı tekrar çağrı yarış koşulu — kısa bir süre reentrant'ı kilitle.
    if(this._starting) return;
    this._starting = true;
    setTimeout(()=>{ this._starting = false; }, 500);

    /* ÜCRETSİZ: Üyelik / giriş şartı yok. Kayıtlı profil varsa dashboard'a,
       yoksa splash’a (Hemen Başla) yönlendir. */
    this._storage.hataOlunca = () => this._kayitHatasi();
    this._bekciBasla();
    const bozuk = this._storage.bozukMu('parent');
    const saved = this._storage.get('parent');
    if (saved?.onboardingComplete) {
      this._parent = saved;
      this._childId = saved.children?.[0]?.id || null;
      this.show('dashboard');
      this._kaliciYap();
    } else this.show('splash');
    if(bozuk) this._openModal(`<h2>Kayıt okunamadı</h2>
      <p style="margin:.6rem 0 1rem;line-height:1.55">Bu cihazdaki kayıt bozulmuş. Yedeğiniz varsa geri yükleyebilirsiniz. Bozuk kaydın bir kopyasını sakladık; yeniden başlarsanız silinmez.</p>
      <button class="btn btn-primary btn-block" onclick="App._closeModal();App._promptImportData()">Yedekten geri yükle</button>
      <button class="btn btn-ghost btn-block" style="margin-top:.5rem" onclick="App._closeModal()">Baştan başla</button>`);
    this._oyunAdresten();
  }

  /**
   * Splash'taki "Hemen Başla" butonu: doğrudan onboarding'e gönderir.
   * Üyelik/giriş yok — uygulama tamamen ücretsiz.
   */
  beginFree(){
    // Cihazda tamamlanmış profil varsa üzerine yazma; kaldığı yerden aç.
    if(this._storage.get('parent')?.onboardingComplete){ this.start(); return; }
    this._ob = { step:0, name:'', email:'', childName:'', ageGroup:'', style:'autonomy', anxiety:{}, resources:[] };
    this.show('onboarding');
    this._renderOb();
  }

  /**
   * "Aa" hızlı erişim: yazıyı büyüt/küçült (a11y-large toggle).
   * Splash ve dashboard navbar'ından çağrılır.
   */
  toggleLargeText(){
    const next = this._a11y.toggle('large');
    this._toast(next.large ? '🔍 Büyük yazı modu açık' : '🔍 Normal yazı modu', 'ok');
  }

  /* ── Service Worker güncelleme uyarısı ───────────────────
     main.js, yeni SW indirildiğinde bu metodu çağırır.
     Alt-banner ile "Yeni sürüm hazır — Yenile" gösteriyoruz.
   ─────────────────────────────────────────────────────── */
  _showUpdateReady(worker){
    if(this._updateBannerShown) return;
    this._updateBannerShown = true;
    this._pendingSwWorker = worker || null;
    const root = document.getElementById('app-root');
    if(!root) return;
    const el = document.createElement('div');
    el.id = 'sw-update-banner';
    el.className = 'sw-update-banner';
    el.setAttribute('role', 'alert');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = `
      <span class="sw-update-icon" aria-hidden="true">🔄</span>
      <div class="sw-update-text">
        <strong>Yeni sürüm hazır</strong>
        <span>Etkinlikler ve düzeltmeler güncellendi</span>
      </div>
      <button type="button" class="sw-update-dismiss" onclick="App._dismissUpdate()">Sonra</button>
      <button type="button" class="sw-update-go" onclick="App._applyUpdate()">Yenile</button>
    `;
    root.appendChild(el);
    // CSS transition tetikle
    void el.offsetHeight;
    el.classList.add('visible');
  }
  _dismissUpdate(){
    const el = document.getElementById('sw-update-banner');
    if(el){ el.classList.remove('visible'); setTimeout(() => el.remove(), 280); }
  }
  /**
   * Bekleyen SW'a skipWaiting mesajı gönder — controllerchange'de
   * main.js sayfayı otomatik yeniler.
   */
  _applyUpdate(){
    const w = this._pendingSwWorker;
    try {
      if(w?.postMessage) w.postMessage({ type: 'skipWaiting' });
      // Fallback: registration üzerinden
      navigator.serviceWorker?.getRegistration?.().then(reg => {
        reg?.waiting?.postMessage?.({ type: 'skipWaiting' });
      });
    } catch(e) { console.warn('[ABMATO] update apply failed:', e); }
    this._toast('🔄 Yenileniyor...', 'ok');
  }

  /* ══════════════════════════════════════════════
     ONBOARDING
  ══════════════════════════════════════════════ */

  _renderOb(){
    // R6 — Onboarding'i 3 adıma indirgedik. Kaygı ölçeği (eski adım 1) kaldırıldı;
    // dashboard üzerinden opsiyonel olarak sonra sunuluyor. Mevcut adım sayısı:
    // 0: İsim  ·  1: Çocuk + yaş + SES  ·  2: Ebeveynlik stili
    const total = 3;
    document.getElementById('ob-steps').innerHTML =
      Array.from({length:total},(_,i)=>`<div class="step-dot ${i<this._ob.step?'done':i===this._ob.step?'cur':''}"></div>`).join('');
    const body = document.getElementById('ob-body');
    const steps = [
      ()=>this._obStep0(body),
      ()=>this._obStep2(body),  // Çocuk bilgileri artık 2. adım (eski 3. adımdı)
      ()=>this._obStep3(body),  // Ebeveynlik stili son adım
    ];
    steps[this._ob.step]?.();
  }

  _obStep0(el){
    el.innerHTML=`<div style="padding:2.5rem 1.5rem 2rem;display:flex;flex-direction:column;gap:1.4rem;max-width:100%;margin:0 auto">
      <div style="text-align:center;margin-bottom:.5rem">
        <div style="width:72px;height:72px;border-radius:20px;background:var(--dolgu);display:flex;align-items:center;justify-content:center;margin:0 auto 1.1rem;box-shadow:0 8px 24px rgba(46,125,50,.3);font-size:2rem">🏡</div>
        <h2 style="font-size:var(--t-2xl);font-weight:900;letter-spacing:-.02em">Hoş Geldiniz!</h2>
        <p style="color:var(--muted);margin-top:.4rem;font-size:var(--t-md);line-height:1.6;max-width:280px;margin-inline:auto">Çocuğunuzun matematiğini evde keyifle destekleyin. Başlamak için adınızı öğrenelim.</p>
      </div>
      <div class="field">
        <label for="ob-name">Adınız</label>
        <input class="input" id="ob-name" placeholder="Örn: Zeynep" value="${this._esc(this._ob.name)}" style="font-size:var(--t-lg)">
      </div>
      <div style="background:var(--teal-a);border-radius:var(--r-md);padding:.7rem .9rem;display:flex;align-items:center;gap:.6rem">
        <span style="font-size:1.1rem">🔒</span>
        <p style="font-size:var(--t-xs);color:var(--teal-d);line-height:1.55">Yazdıklarınız ve oyun kayıtlarınız yalnız bu cihazda saklanır. <a href="https://abmato.com/gizlilik" target="_blank" rel="noopener" style="color:inherit">Gizlilik</a></p>
      </div>
      <button class="btn btn-primary btn-block" style="font-size:var(--t-lg);padding:.88rem" onclick="App._obNext()">Devam →</button>
    </div>`;
  }

  _obStep1(el){
    el.innerHTML=`<div style="padding:1.8rem 1.5rem 2rem;max-width:100%;margin:0 auto">
      <h2>Matematik ile Aranız</h2>
      <p class="muted" style="margin:.35rem 0 1.3rem;font-size:var(--t-md)">Her ifadeyi şu anki durumunuza göre değerlendirin. Doğru ya da yanlış yanıt yoktur. Bu ölçek; size özel etkinlik önerileri ve destek stratejileri oluşturmak için kullanılır.</p>
      <p style="font-size:var(--t-xs);color:var(--muted);background:var(--raised);border-radius:var(--r-sm);padding:.5rem .75rem;margin-bottom:1rem;line-height:1.6">📚 <em>Bu ölçek MARS-R (Plake & Parker, 1982), sMARS (Alexander & Martray, 1989) ve ebeveyn matematik kaygısı literatüründen (Maloney ve ark., 2015; Beilock ve ark., 2010) uyarlanmıştır.</em></p>
      <div style="display:flex;flex-direction:column;gap:1.1rem">
        ${this._anxQs.map((q,i)=>`
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r-md);padding:1rem">
            <p style="font-size:var(--t-md);font-weight:700;margin-bottom:.65rem">${i+1}. ${q.text}</p>
            <div class="likert">${[1,2,3,4,5].map(v=>`<button class="likert-btn ${this._ob.anxiety[q.id]===v?'sel':''}" onclick="App._anxSel('${q.id}',${v})">${v}</button>`).join('')}</div>
            <div style="display:flex;justify-content:space-between;font-size:var(--t-xs);color:var(--muted);margin-top:.3rem"><span>Hiç katılmıyorum</span><span>Tamamen katılıyorum</span></div>
          </div>`).join('')}
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:1.4rem" onclick="App._obNext()">Devam →</button>
    </div>`;
  }

  _obStep2(el){
    el.innerHTML=`<div style="padding:1.8rem 1.5rem 2rem;max-width:100%;margin:0 auto">
      <div class="center" style="margin-bottom:1.4rem"><div style="font-size:3rem">👧🏻</div><h2 style="margin-top:.5rem">Çocuğunuzu Tanıyalım</h2></div>
      <div class="field" style="margin-bottom:1.2rem"><label for="ob-cname">Çocuğunuzun adı ya da takma adı <span style="font-weight:400;color:var(--muted)">(isteğe bağlı)</span></label><input class="input" id="ob-cname" placeholder="Örn: Ali" value="${this._esc(this._ob.childName)}"></div>
      <div class="field"><label>Sınıf / Yaş Grubu</label>
        <div style="display:flex;flex-direction:column;gap:.55rem;margin-top:.25rem">
          ${Object.entries(this._AGLabels).map(([k,v])=>`
            <button type="button" aria-pressed="${this._ob.ageGroup===k}" style="font:inherit;color:inherit;text-align:left;width:100%;display:flex;align-items:center;gap:.8rem;padding:.82rem 1rem;border:2px solid ${this._ob.ageGroup===k?'var(--teal)':'var(--border)'};border-radius:var(--r-md);cursor:pointer;transition:var(--t);background:${this._ob.ageGroup===k?'var(--teal-a)':'var(--surface)'}" onclick="App._agSel('${k}')">
              <span style="font-size:1.35rem">${k===AgeGroup.PRESCHOOL?'🎒':k===AgeGroup.G1?'1️⃣':k===AgeGroup.G2?'2️⃣':k===AgeGroup.G3?'3️⃣':'4️⃣'}</span>
              <strong style="font-size:var(--t-lg)">${v}</strong>
              ${this._ob.ageGroup===k?'<span style="margin-left:auto;color:var(--teal);font-weight:900">✓</span>':''}
            </button>`).join('')}
        </div>
      </div>
      <!-- SES: Evde mevcut kaynaklar -->
      <div style="margin-top:1.2rem">
        <label style="font-size:var(--t-md);font-weight:700;display:block;margin-bottom:.5rem">Evde genellikle neler bulunur?</label>
        <p style="font-size:var(--t-sm);color:var(--muted);margin-bottom:.65rem">Bu bilgi, etkinlik önerilerini evinize uyarlamak için kullanılır.</p>
        <div style="display:flex;flex-direction:column;gap:.45rem">
          ${[
            {k:'basic', label:'🥄 Temel mutfak malzemeleri (kaşık, kase, bakliyat...)'},
            {k:'craft',  label:'✂️ Kağıt, kalem, makas, karton'},
            {k:'toys',   label:'🧩 Tahta oyuncak, lego veya bloklar'},
            {k:'digital',label:'📱 Tablet veya akıllı telefon'},
          ].map(r=>`<label style="display:flex;align-items:center;gap:.65rem;padding:.6rem .85rem;border:1px solid var(--border);border-radius:var(--r-md);cursor:pointer;background:var(--surface)">
            <input type="checkbox" id="res-${r.k}" style="width:16px;height:16px;accent-color:var(--teal)" ${(this._ob.resources||[]).includes(r.k)?'checked':''} onchange="App._resSel('${r.k}',this.checked)">
            <span style="font-size:var(--t-md)">${r.label}</span>
          </label>`).join('')}
        </div>
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:1.4rem" onclick="App._obNext()">Devam →</button>
    </div>`;
  }

  _obStep3(el){
    // Teorik çerçeve: Self-Determination Theory (Deci & Ryan, 2000)
    // Özerklik destekleyici ebeveynlik: Grolnick & Ryan (1989)
    // Matematik bağlamı: Soenens & Vansteenkiste (2010), Pomerantz ve ark. (2005)
    const opts = [
      {
        k:'autonomy',
        emoji:'🌱',
        label:'Özerklik Destekleyici',
        subtitle:'(Önerilen yaklaşım)',
        desc:'Çocuğun kendi çözümünü bulmasına alan açarım. Soruyu sunarım, cevabı değil. Hata, öğrenmenin parçasıdır.',
        research:'Araştırma: Özerklik desteği ile okul başarısı arasında küçük ama olumlu bir ilişki var (Vasquez ve ark., 2016).',
        highlight: true,
      },
      {
        k:'controlling',
        emoji:'📋',
        label:'Yönlendirici',
        subtitle:'',
        desc:'Adım adım rehberlik ederim. Yanlış yolda olunca müdahale ederim. Doğru sonuca ulaşmak önceliğimdir.',
        research:'Not: Yüksek yönlendirici tarz, çocukta bağımlılık yaratabilir ve matematik kaygısını artırabilir.',
        highlight: false,
      },
      {
        k:'mixed',
        emoji:'⚖️',
        label:'Duruma Göre',
        subtitle:'',
        desc:'Bazen alan tanırım, bazen adım adım yönlendiririm. Çocuğun ihtiyacına göre değişirim.',
        research:'',
        highlight: false,
      },
    ];
    el.innerHTML=`<div style="padding:1.8rem 1.5rem 2rem;max-width:100%;margin:0 auto">
      <h2>Destek Tarzınız</h2>
      <p class="muted" style="margin:.35rem 0 .6rem;font-size:var(--t-md)">Şu anki yaklaşımınızı seçin. ABMATO, özerklik destekleyici yaklaşımı temel alır ve tüm etkinlikler bu felsefeyle tasarlanmıştır.</p>
      <p style="font-size:var(--t-xs);color:var(--muted);background:var(--raised);border-radius:var(--r-sm);padding:.5rem .75rem;margin-bottom:1.1rem;line-height:1.6">📚 <em>Kaynak: Deci & Ryan (2000) Öz-Belirleme Kuramı · Grolnick & Ryan (1989) · Soenens & Vansteenkiste (2010)</em></p>
      <div style="display:flex;flex-direction:column;gap:.85rem">
        ${opts.map(o=>`
          <div style="padding:1.15rem;border:2.5px solid ${this._ob.style===o.k?'var(--teal)':o.highlight?'var(--teal-d)':'var(--border)'};border-radius:var(--r-lg);cursor:pointer;transition:var(--t);background:${this._ob.style===o.k?'var(--teal-a)':o.highlight?'rgba(45,106,79,.05)':'var(--surface)'}" onclick="App._styleSel('${o.k}')">
            <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.25rem">
              <span style="font-size:1.7rem">${o.emoji}</span>
              <div style="flex:1">
                <strong>${o.label}</strong>
                ${o.subtitle?`<span style="font-size:var(--t-xs);color:var(--teal-d);font-weight:700;margin-left:.4rem">${o.subtitle}</span>`:''}
              </div>
              ${this._ob.style===o.k?'<span style="color:var(--teal);font-size:1.2rem">✓</span>':''}
            </div>
            <p style="font-size:var(--t-md);color:var(--muted);margin-bottom:.3rem">${o.desc}</p>
            ${o.research?`<p style="font-size:var(--t-xs);color:${o.highlight?'var(--teal-d)':'var(--amber)'};font-style:italic;line-height:1.5">${o.research}</p>`:''}
          </div>`).join('')}
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:1.4rem" onclick="App._obFinish()">Başlayalım! 🚀</button>
    </div>`;
  }

  _anxSel(qid, val){
    this._ob.anxiety[qid]=val;
    document.querySelectorAll(`[onclick*="_anxSel('${qid}'"]`).forEach(b=>{
      b.classList.toggle('sel', parseInt(b.textContent)===val);
    });
  }
  _agSel(k){ this._ob.ageGroup=k; this._obStep2(document.getElementById('ob-body')); }
  _styleSel(k){ this._ob.style=k; this._obStep3(document.getElementById('ob-body')); }
  _resSel(k, checked){
    if(!this._ob.resources) this._ob.resources=[];
    if(checked){ if(!this._ob.resources.includes(k)) this._ob.resources.push(k); }
    else { this._ob.resources=this._ob.resources.filter(r=>r!==k); }
  }

  _obNext(){
    // R6 — 3 adımlı onboarding: 0=İsim · 1=Çocuk · 2=Stil
    const {step}=this._ob;
    if(step===0){
      const inp=document.getElementById('ob-name');
      const n=inp?.value.trim();
      if(!n){
        this._toast('Lütfen adınızı girin','err');
        if(inp){
          inp.style.borderColor='var(--danger)';
          inp.style.boxShadow='0 0 0 3px rgba(220,38,38,.12)';
          inp.setAttribute('aria-invalid','true');
          inp.focus();
          inp.scrollIntoView({ behavior:'smooth', block:'center' });
        }
        return;
      }
      this._ob.name=n;
    }
    if(step===1){
      if(!this._ob.ageGroup){
        this._toast('Lütfen çocuğunuzun yaş grubunu seçin','err');
        const body=document.getElementById('ob-body');
        body?.scrollTo({ top:body.scrollHeight, behavior:'smooth' });
        // Yaş kartlarını kısa süre vurgula
        const cards=document.querySelectorAll('[onclick*="_agSel"]');
        cards.forEach(c=>{
          const orig=c.style.borderColor;
          c.style.borderColor='var(--danger)';
          c.style.transition='border-color .2s';
          setTimeout(()=>{ c.style.borderColor=orig; }, 1500);
        });
        return;
      }
      const n=document.getElementById('ob-cname')?.value.trim();
      this._ob.childName = n || 'Çocuğum';
    }
    this._ob.step++;
    this._renderOb();
  }

  _obFinish(){
    if(!this._ob.style){ this._toast('Bir stil seçin','err'); return; }

    // R6 — Kaygı ölçeği artık onboarding'de yok. Eğer kullanıcı dashboard'dan
    // ölçeği daha sonra doldurursa yanıtlar this._ob.anxiety'e gelir.
    // Bu adımda ölçek doldurulmamışsa değerlendirmeyi "yapılmadı" olarak işaretliyoruz.
    const hasAnxAnswers = Object.keys(this._ob.anxiety || {}).length >= this._anxQs.length;
    let anxietyProfile;
    if(hasAnxAnswers){
      const resp = this._anxQs.map(q=>({
        value: this._ob.anxiety[q.id]||3, rev:q.rev
      }));
      const norm = resp.map(r=>r.rev ? 6-r.value : r.value);
      const pct  = Math.round(norm.reduce((s,v)=>s+v,0) / (resp.length*5) * 100);
      const level = pct<35 ? AnxietyLevel.LOW : pct<65 ? AnxietyLevel.MEDIUM : AnxietyLevel.HIGH;
      anxietyProfile = { level, score:pct, assessedAt:new Date(), assessed:true };
    } else {
      anxietyProfile = { level: null, score: null, assessedAt: null, assessed: false };
    }

    const cid = crypto.randomUUID();
    this._parent = {
      id: crypto.randomUUID(),
      name: this._ob.name,
      onboardingComplete: true,
      children:[{ id:cid, name:this._ob.childName, ageGroup:this._ob.ageGroup, completedActivities:[], badges:[] }],
      anxietyProfile,
      parentingStyle: this._ob.style,
      resources: this._ob.resources||['basic','craft'],
      weeklyCheckIns:[], badges:[], teacherMessages:[], weeklyPlans:[],
    };
    this._childId = cid;
    this._storage.set('parent', this._parent);
    this._kaliciYap();

    this.show('dashboard');
    setTimeout(()=>this._toast(`Hoş geldin, ${this._parent.name}! 🎉`,'ok'), 400);

    // Berkowitz ve ark. (2015): "time to first value" tutmayı doğrudan etkiler.
    // Onboarding biter bitmez yaşa uygun bir başlangıç etkinliği öner.
    setTimeout(()=>{
      const p = this._parent; const c = this._getChild();
      if(!p || !c) return;
      const starter = this._recEngine.recommend(p, c, 1, null)[0];
      if(!starter) return;
      this._openModal(`
        <div style="text-align:center;padding:.5rem 0 .5rem">
          <div style="font-size:2.8rem;margin-bottom:.4rem">👋</div>
          <h3 style="margin-bottom:.25rem">İlk etkinliğini dene!</h3>
          <p class="muted" style="font-size:var(--t-md);margin-bottom:1.1rem;line-height:1.6">
            Kısa bir etkinlikle başlayın. Birlikte geçirdiğiniz birkaç dakika yeter.
          </p>
          <div class="card card-sm" style="text-align:left;margin-bottom:1rem;cursor:default">
            <div class="card-body">
              <div style="display:flex;gap:.8rem;align-items:center">
                <span style="font-size:2rem">${starter.emoji}</span>
                <div>
                  <strong style="font-size:var(--t-lg)">${starter.title}</strong>
                  <p class="muted" style="font-size:var(--t-sm);margin-top:.1rem">${starter.desc}</p>
                  <span class="chip chip-orange" style="font-size:var(--t-xs);margin-top:.35rem;display:inline-block">⏱ ${starter.dur} dk</span>
                </div>
              </div>
            </div>
          </div>
          <div style="display:flex;gap:.65rem">
            <button class="btn btn-soft btn-block" style="flex:.8" onclick="App._closeModal()">Sonra</button>
            <button class="btn btn-primary btn-block" style="flex:1.2" onclick="App._closeModal();App._openActivity('${starter.id}')">Şimdi Başla →</button>
          </div>
        </div>
      `);
    }, 1800);
  }

  /* ══════════════════════════════════════════════
     DASHBOARD
  ══════════════════════════════════════════════ */

  _renderDash(){
    const p=this._parent; if(!p) return;
    const c=this._getChild(); if(!c) return;
    // v4: aile rutin tetikleyicilerini kontrol et (sabah/öğle/akşam)
    try { this._checkRoutineTriggers(); } catch(e) { /* sessiz */ }
    const hour=new Date().getHours();
    const greet = hour<12?'Günaydın':hour<18?'İyi günler':'İyi akşamlar';
    const cocuk = `${this._esc(c.name)} · ${this._AGLabels[c.ageGroup]}`;
    const anx = this._anxInfo();

    const plan = BugunView.plan(this);
    const hafta = ProgramView.weeklyCard(this, new Set([plan?.e]));

    const arac = (icon,ad,ne,view) => `<button class="arac" onclick="App.show('${view}')"><span aria-hidden="true">${icon}</span><strong>${ad}</strong><small>${ne}</small></button>`;

    document.getElementById('dash-body').innerHTML=`
      <div style="margin:.1rem 0 1rem">
        <h1 style="font-size:var(--t-2xl);font-weight:900">${greet}, ${this._esc(p.name)}</h1>
        ${(p.children?.length||1) > 1
          ? `<button class="baglanti" onclick="App._openChildSwitcher()" aria-label="Aktif çocuğu değiştir">${cocuk} ▾</button>`
          : `<p style="font-size:var(--t-md);color:var(--muted);font-weight:600;margin-top:.15rem">${cocuk}</p>`}
      </div>

      ${BugunView.kart(this)}
      <div class="araclar iki birlikte">
        ${arac('🎲','Sayı Yolu','Sırayla zar atın','sayiyolu')}
        <button class="arac" onclick="App._masaAc()"><span aria-hidden="true">🧮</span><strong>Matematik Masası</strong><small>Dokunarak gösterin</small></button>
      </div>
      ${this._renderWeeklyRhythmCard(this._streakSvc.getWeeklyProgress())}
      ${RehberView.kart()}
      <details class="bolum okul-hafta"${this._okulAcik ? ' open' : ''} ontoggle="App._okulAcik=this.open"><summary><span aria-hidden="true">🎒</span><span>Bu hafta okulda<small>Konular, evde yapılacaklar ve oyunları</small></span></summary><div>${hafta}</div></details>
      <div class="baslik-satir"><h2>Şimdi ne yapalım?</h2></div>
      <div class="cip-sira"><button class="sec-dugme" onclick="App._suzAc({sure:10})"><span aria-hidden="true">⏱️</span> 10 dakikam var</button><button class="sec-dugme" onclick="App._suzAc({malzeme:0})"><span aria-hidden="true">🤲</span> Malzemesiz</button><button class="sec-dugme" onclick="App._suzAc({});App._kardesAc()"><span aria-hidden="true">👧👦</span> Kardeşlerle</button>${Object.entries(this._CtxLabels).map(([k,[icon,label]]) => `<button class="sec-dugme" onclick="App._selectContext('${k}')"><span aria-hidden="true">${icon}</span> ${label}</button>`).join('')}</div>
      <div class="baslik-satir"><h2>Araçlar</h2></div>
      <div class="araclar">
        ${arac('💬','Sayı sohbeti','Hazır sorular','mtext')}
        ${arac('📖','Kitaplar','Okurken matematik','books')}
        <a class="arac" href="${MALZEME_YOL.slice(0,-1)}" target="_blank" rel="noopener"><span aria-hidden="true">🖨️</span><strong>Yazdır, kes, oyna</strong><small>Kart, saat, para</small></a>
        ${arac('📅','Haftalık plan','Gün gün seçin','planner')}
        ${arac('🤝','Öğretmen notu','Görüşmeye hazırlık','teacher')}
        ${arac('🌿','Nefes molası','Gerilince ara verin','breathing')}
      </div>
      ${anx.assessed ? '' : `<button class="satir" style="margin-top:1rem" onclick="App._openAnxAssessment()"><span aria-hidden="true">📝</span><span><strong>Matematikle aranız nasıl?</strong><small>8 kısa soru, 2 dakika. Önerileri size göre düzenler.</small></span></button>`}
    `;
  }

  /* ══════════════════════════════════════════════
     BAĞLAM SEÇİCİ (DREME Family Math — "Nerede bulduğunuz?"
     modeli). Dashboard’da "Şu an neredesiniz?" kartı.
  ══════════════════════════════════════════════ */


  _selectContext(ctx){
    // Activities sayfasına git, context filtresi ile
    this._suzAc({ context:ctx });
  }
  /** Etkinlikler ekranını verilen süzgeçle açar; öncekiler temizlenir. */
  _suzAc(f){ this._filter = { ...SUZ_BOS(), ...f }; this.show('activities'); }

  /* ══════════════════════════════════════════════
     MAARİF MODELİ — bkz. js/views/ProgramView.js
  ══════════════════════════════════════════════ */
  _progAc(){ this._progSel = null; this.show('tymm'); }

  // ─── Öğrenme çıktısı oyunları — bkz. js/views/OyunView.js ─
  _okulOyunlari(sinif){ this._oyun = null; if(sinif) this._oyunSinif = sinif; this.show('oyun'); }
  _oyunSinifSec(k){ this._oyunSinif = k; OyunView.render(this); }
  _okulOyunu(kod, yas){
    this._a11y?.stop?.();
    if(document.getElementById('view-oyun')?.classList.contains('active') && !this._oyun) this._oyunListeden = true;
    else if(this._activeView !== 'oyun') this._oyunListeden = false;
    if(!OyunView.ac(this, kod, yas)) return;
    this._closeModal?.();
    this.show('oyun');
    const b = document.getElementById('oyun-body');
    b?.scrollTo?.(0,0);
    b?.querySelector('#oy-soru')?.focus({ preventScroll:true });
  }
  _oyunSinifAdi(k){ return k.includes('-') ? k.replace('-', '–') + ' ay' : k + '. sınıf'; }
  // ─── Öğrenme haritası — bkz. js/views/YolView.js ──────────
  _yolAc(){ this._oyun = null; this._yolSel = null; this.show('yol'); }
  _yolSec(k){ this._yolSel = k; YolView.render(this); }
  _yolKonu(kod, yas){ YolView.konu(this, kod, yas); }
  _karisik(){
    const x = YolService.oneriler(this, 9).find((y)=>y.tur === 'karisik');
    if(!x) return;
    this._a11y?.stop?.(); this._oyunListeden = false; OyunView.acKarisik(this, x.konular); this.show('oyun');
  }
  _baslangic(){ this._a11y?.stop?.(); this._oyunListeden = false; OyunView.acBaslangic(this); this.show('oyun'); }
  _problemSinif(g){ this._prSinif = g; ProblemView.render(this); document.querySelector('.pr-sinif [aria-pressed="true"]')?.focus(); }
  _problemAc(o){ this._closeModal?.(); this._a11y?.stop?.(); this._oyunListeden = false; if(OyunView.acAtolye(this, o)) this.show('oyun'); }
  _oy(is, v){ OyunView.hamle(this, is, v); }
  _oyunGeri(){
    this._a11y?.stop?.();
    const listeye = this._oyun && this._oyunListeden;
    const tur = this._oyun?.atolye;
    this._oyun = null;
    if(tur) return this.show('problem');
    if(listeye) return this.show('oyun');
    if(this._kidsMode?.isOn()) return this.show('kids');
    if(!this._parent) return this.show('splash'); // siteden doğrudan oyuna gelen, kaydı olmayan kişi
    this.back();
  }
  /** #oyun=MAT.1.1.1 ya da #oyun=MAB.1@48-60 adresiyle gelen doğrudan oyunu açar (profil gerekmez). */
  _oyunAdresten(){
    const q = /^#aksam(?:=(q-[a-z-]+))?$/.exec(location.hash);
    if(q){
      history.replaceState(history.state, '', location.pathname + location.search);
      this._aksamAc(q[1]);
      return;
    }
    const ms = /^#masa(?:=([a-z]+(?::[\d,+/]+)?))?$/.exec(location.hash);
    if(ms || location.hash === '#sayi-yolu'){ history.replaceState(history.state, '', location.pathname + location.search); ms ? this._masaKisa(ms[1] || '') : this.show('sayiyolu'); return; }
    const pr = /^#problem(?:=([1-4]))?$/.exec(location.hash);
    if(pr){ history.replaceState(history.state, '', location.pathname + location.search); if(pr[1]) this._prSinif = +pr[1]; this.show('problem'); return; }
    const r = /^#rehber(?:=([a-z]+))?$/.exec(location.hash);
    if(r){ history.replaceState(history.state, '', location.pathname + location.search); this._rehberAc(r[1] || null); return; }
    const e = /^#etkinlik=([a-z]\d{2})$/.exec(location.hash); // siteden “Uygulamada aç”
    if(e && this._repo.byId(e[1])){ history.replaceState(history.state, '', location.pathname + location.search); this._suzAc({}); this._openActivity(e[1]); return; }
    const m = /^#oyun=([A-Z]{3}\.[\d.]+)(?:@([\d-]+))?$/.exec(location.hash);
    if(!m) return;
    history.replaceState(history.state, '', location.pathname + location.search);
    this._okulOyunu(m[1], m[2]);
  }
  _rehberAc(id = null){
    this._rehber = id;
    this.show('rehber');
    document.getElementById('rehber-body')?.scrollTo?.(0, 0);
  }
  _rehberSinifSec(s){ this._rehberSinif = s; RehberView.render(this); document.querySelector('.rhb-sinif [aria-pressed="true"]')?.focus(); }
  async _rehberKopya(b){
    try { await navigator.clipboard.writeText(document.querySelector('#rehber-body [data-kopya]').textContent); this._toast('Not kopyalandı', 'ok'); }
    catch { this._toast('Kopyalanamadı; metni basılı tutup seçin', 'warn'); }
  }
  _bugunIsle(tur, ne){ if(this._getChild()) BugunView.isle(this, tur, ne); }
  _bugunKarisik(){ const x = BugunView.plan(this)?.o; if(!x?.konular) return this.show('yol'); this._a11y?.stop?.(); this._oyunListeden = false; OyunView.acKarisik(this, x.konular); this.show('oyun'); }
  _masaAc(ad = null, durum = null){ this._closeModal?.(); MasaView.ac(this, ad, durum); this.show('masa'); document.getElementById('masa-body')?.scrollTo?.(0, 0); }
  _masaKisa(y){ const [ad, d] = y.split(':'); this._masaAc(ad, MasaView.durum(ad, d)); }
  _masa(c, a){ MasaView.hamle(this, c, a); }
  _masaDokun(ev){ MasaView.dokun(this, ev); }
  _syYol(y){ this._sy.yol = y; SayiYoluView.render(this); }
  _syKac(n){ this._sy.kac = +n; SayiYoluView.render(this); }
  _syBasla(){ SayiYoluView.basla(this); document.getElementById('sayiyolu-body')?.scrollTo?.(0, 0); }
  _syYeni(){ SayiYoluView.basla(this); }
  _syBirak(){ this._sy = { yol:this._sy.yol, kac:this._sy.kac }; SayiYoluView.render(this); }
  _syZar(){ SayiYoluView.zar(this); }
  _syKare(n){ SayiYoluView.kare(this, n); }
  _syYanit(){ this._sy.acik = true; SayiYoluView.render(this); }
  _sySoruBitti(){ SayiYoluView.soruBitti(this); }
  _syDevam(){ SayiYoluView.devam(this); }
  _aksamAc(id){ AksamView.ac(this, id); this.show('aksam'); }
  _aksamBaska(){ AksamView.baska(this); }
  _aksamPaylas(){ AksamView.paylas(this); }
  _progSec(k){
    this._progSel = k;
    const c = this._getChild();
    if(c?.ageGroup === AgeGroup.PRESCHOOL && k.includes('-')){ c.programYas = k; this._storage.set('parent', this._parent); }
    ProgramView.render(this);
  }
  _progYas(y){
    const c = this._getChild(); if(!c) return;
    c.programYas = y;
    this._storage.set('parent', this._parent);
    this._renderDash();
  }
  _progUnite(id){
    const c = this._getChild(); if(!c) return;
    const sil = c.programUnite === id;
    if(sil) delete c.programUnite; else c.programUnite = id;
    this._storage.set('parent', this._parent);
    ProgramView.render(this);
    this._toast(sil ? 'Tema seçimi kaldırıldı' : 'Haftalık öneriler bu temaya göre gelecek ✓', 'ok');
  }

  /* ══════════════════════════════════════════════
     R1 — GÜNÜN PROBLEMİ (Bedtime Math tarzı)
     Her gün sabit, determinstik seçilmiş 1 etkinlik.
     Esin: Bedtime Math (Berkowitz vd., 2015; yeniden analiz: Frank, 2016)
  ══════════════════════════════════════════════ */

  // Bugün için seçilen etkinliği deterministik olarak döndürür.
  // Aynı ebeveyn aynı günde hep aynı etkinliği görür.
  _getDailyProblem(){
    const c = this._getChild(); if(!c) return null;
    const pool = this._repo.byAgeGroup(c.ageGroup);
    if(!pool.length) return null;
    // Günün indeksi: Unix-epoch gün sayısı mod havuz uzunluğu
    const dayIndex = Math.floor(Date.now() / 86400000);
    return pool[dayIndex % pool.length];
  }


  /* ══════════════════════════════════════════════
     R6 — Kaygı değerlendirmesi (ertelenmiş, onboarding sonrası)
     Kullanıcıya bir modal üzerinden 8 maddeli ölçek sunar; sonucu
     parent.anxietyProfile’a işler.
  ══════════════════════════════════════════════ */

  /** Ebeveyn soruları gerçekten yanıtlanmış mı? Yanıtlanmamışsa hiçbir ekranda düzey gösterilmez. */
  _anxInfo(){
    const a = this._parent?.anxietyProfile;
    if(!a || a.assessed===false || !(a.assessed || a.assessedAt)) return { assessed:false };
    const m = {
      [AnxietyLevel.LOW]:   { label:'Rahat',  emoji:'😌', color:'var(--success)', text:'Matematikle aranız rahat görünüyor.' },
      [AnxietyLevel.MEDIUM]:{ label:'Bazen gergin', emoji:'🤔', color:'var(--amber)', text:'Bazı durumlarda gerildiğinizi belirttiniz. Kısa ve oyunlu etkinlikler iyi bir başlangıçtır.' },
      [AnxietyLevel.HIGH]:  { label:'Sık gergin', emoji:'💚', color:'var(--purple)', text:'Sık gerildiğinizi belirttiniz. Bu, çocuğunuza zarar vereceğiniz anlamına gelmez; kısa tutun, gerilince ara verin.' },
    }[a.level] || null;
    return m ? { assessed:true, ...m } : { assessed:false };
  }

  _openAnxAssessment(){
    // Modal içi yerel durum — ob state'ini kirletme
    this._anxModalState = {};
    const qs = this._anxQs;
    const body = `
      <div style="padding:.2rem 0 .2rem">
        <h3 style="margin-bottom:.4rem">📊 Matematik ile Aranız</h3>
        <p class="muted" style="font-size:var(--t-sm);margin-bottom:.85rem;line-height:1.55">Her ifadeyi şu anki durumunuza göre değerlendirin. Doğru ya da yanlış yanıt yoktur. Yanıtlarınız yalnız etkinlik önerilerini düzenlemek için kullanılır ve bu cihazda kalır.</p>
        <p style="font-size:var(--t-xs);color:var(--muted);background:var(--raised);border-radius:var(--r-sm);padding:.5rem .75rem;margin-bottom:1rem;line-height:1.55">Bu sorular kendinizi tanımanız içindir; geçerliği sınanmış bir ölçek değildir ve tanı koymaz.</p>
        <div style="display:flex;flex-direction:column;gap:.9rem" id="anx-modal-qs">
          ${qs.map((q,i)=>`
            <div style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r-md);padding:.85rem">
              <p style="font-size:var(--t-md);font-weight:700;margin-bottom:.55rem">${i+1}. ${q.text}</p>
              <div class="likert" id="anx-m-${q.id}">
                ${[1,2,3,4,5].map(v=>`<button class="likert-btn" onclick="App._anxModalSel('${q.id}',${v})">${v}</button>`).join('')}
              </div>
              <div style="display:flex;justify-content:space-between;font-size:var(--t-xs);color:var(--muted);margin-top:.3rem"><span>Hiç katılmıyorum</span><span>Tamamen katılıyorum</span></div>
            </div>`).join('')}
        </div>
      </div>
    `;
    const footer = `
      <div class="modal-footer-row">
        <button class="btn btn-ghost" onclick="App._closeModal()">Sonra</button>
        <button class="btn btn-primary" onclick="App._submitAnxAssessment()">Değerlendir</button>
      </div>
    `;
    this._openModal(body, footer);
  }

  _anxModalSel(qid, val){
    if(!this._anxModalState) this._anxModalState = {};
    this._anxModalState[qid] = val;
    const group = document.getElementById(`anx-m-${qid}`);
    if(group){
      group.querySelectorAll('.likert-btn').forEach(b => {
        b.classList.toggle('sel', parseInt(b.textContent,10) === val);
      });
    }
  }

  _submitAnxAssessment(){
    const state = this._anxModalState || {};
    if(Object.keys(state).length < this._anxQs.length){
      this._toast('Lütfen tüm soruları yanıtlayın','err');
      return;
    }
    const resp = this._anxQs.map(q=>({ value: state[q.id]||3, rev:q.rev }));
    const norm = resp.map(r=>r.rev ? 6-r.value : r.value);
    const pct  = Math.round(norm.reduce((s,v)=>s+v,0) / (resp.length*5) * 100);
    const level = pct<35 ? AnxietyLevel.LOW : pct<65 ? AnxietyLevel.MEDIUM : AnxietyLevel.HIGH;

    this._parent = {
      ...this._parent,
      anxietyProfile: { level, score:pct, assessedAt:new Date(), assessed:true },
    };
    this._storage.set('parent', this._parent);
    this._closeModal();

    this._toast('Teşekkürler! Önerileriniz buna göre düzenlendi.', 'ok');
    if(this._activeView==='dashboard') this._renderDash();
  }

  /* ══════════════════════════════════════════════
     R5 — Haftalık ritim kartı (streak değil)
     Kaygılı ebeveyn kitlesinde Duolingo-tarzı guilt-trip kontra-prodüktif.
     "Bu hafta X / Y etkinlik" normalize edici çerçeveleme.
  ══════════════════════════════════════════════ */

  _renderWeeklyRhythmCard(rhythm){
    const { thisWeekCount, goal, todayDone } = rhythm;
    const todayIdx = (new Date().getDay() + 6) % 7; // Pzt=0
    const yapilan = new Set((this._streakSvc.weekDates?.() || []).map(d=>(new Date(d).getDay()+6)%7));
    const sub = thisWeekCount >= goal ? 'Bu haftaki hedefinize ulaştınız. Dinlenmek de olur.'
      : todayDone ? 'Bugün birlikte çalıştınız.' : 'Birkaç dakikalık bir etkinlik yeter.';
    return `
      <section class="kutu" aria-label="Bu haftanız">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:.6rem">
          <h3>Bu haftanız</h3><strong style="font-size:var(--t-md);white-space:nowrap">${thisWeekCount} gün <span style="color:var(--muted);font-weight:700">/ hedef ${goal}</span></strong></div>
        <p style="font-size:var(--t-sm)">${sub}</p>
        <div class="ritim" role="img" aria-label="Etkinlik yapılan günler: ${[...yapilan].map(i=>this._DAYS[i]).join(', ') || 'henüz yok'}">
          ${this._DAYS.map((d,i)=>`<span class="${yapilan.has(i)?'var':''}${i===todayIdx?' bugun':''}">${d}<b>${yapilan.has(i)?'✓':''}</b></span>`).join('')}
        </div>
        ${this._takvimSatiri()}
      </section>
    `;
  }

  /* ─── Telefon takvimine hatırlatma ─────────────────────── */
  _takvimSatiri(){
    const t = this._storage.get('takvim');
    return t && Date.now() < t.bitis
      ? `<button class="ritim-ek" onclick="App._takvimAc()"><span aria-hidden="true">🗓️</span><span>Takviminizde: ${t.gunler.map(g=>this._DAYS[g]).join(', ')} · ${this._esc(t.saat)}</span><span>Değiştir</span></button>`
      : `<button class="ritim-ek" onclick="App._takvimAc()"><span aria-hidden="true">🗓️</span><span>Telefonunuz hatırlatsın</span><span>Gün seç</span></button>`;
  }
  _takvimAc(){
    const t = this._storage.get('takvim') || { gunler:[1,3], saat:'19:30' };
    this._openModal(`<div class="takvim">
      <h2 id="takvim-ad">Telefonunuz hatırlatsın</h2>
      <p>Size uyan iki üç günü ve saati seçin. Kayıt telefonunuzun takvimine eklenir ve ${HAFTA} hafta sürer.</p>
      <fieldset><legend>Hangi günler?</legend><div class="takvim-gun">${this._DAYS.map((d,i)=>`<label><input type="checkbox" name="takvim-gun" value="${i}"${t.gunler.includes(i)?' checked':''}><span>${d}</span></label>`).join('')}</div></fieldset>
      <label class="takvim-saat">Saat kaçta? <input class="input" type="time" id="takvim-saat" value="${this._esc(t.saat)}" required></label>
      <p class="takvim-uyari" id="takvim-uyari" role="alert"></p>
      <button class="btn btn-primary btn-block" onclick="App._takvimEkle('dosya')">Takvime ekle</button>
      <button class="btn btn-soft btn-block" onclick="App._takvimEkle('google')">Google Takvim’de aç</button>
      <p class="takvim-not">Takvim kaydında adınız ya da çocuğunuzun adı geçmez. İstemezseniz kaydı takviminizden silebilirsiniz.</p></div>`);
  }
  _takvimEkle(yer){
    const gunler = [...document.querySelectorAll('[name="takvim-gun"]:checked')].map(e=>+e.value), saat = document.getElementById('takvim-saat').value;
    const uyari = document.getElementById('takvim-uyari');
    if(!gunler.length || !saat){ uyari.textContent = gunler.length ? 'Bir saat seçin.' : 'En az bir gün seçin.'; return; }
    const { ics, google } = takvimKaydi(gunler, saat);
    if(yer === 'google') window.open(google, '_blank', 'noopener,noreferrer');
    else {
      const a = document.createElement('a'), u = URL.createObjectURL(new Blob([ics], { type:'text/calendar;charset=utf-8' }));
      a.href = u; a.download = 'abmato-hatirlatma.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u), 6e4);
    }
    this._storage.set('takvim', { gunler, saat, bitis:Date.now() + HAFTA * 6048e5 });
    this._closeModal();
    this._toast(yer === 'google' ? 'Google Takvim’de Kaydet’e dokunun' : 'İnen dosyayı açıp takviminize ekleyin', 'ok');
    if(this._activeView === 'dashboard') this._renderDash(); else if(this._activeView === 'progress') this.show('progress');
  }

  /* ══════════════════════════════════════════════
     R2 — FACT / TIP / GROWTH şablonu
     Ready4K formatı: Neden? (FACT) + Nasıl? (TIP, zaten var) + Ne değişti? (GROWTH)
     Kanıt: York, Loeb, Doss 2014 — SMS kanıtı
  ══════════════════════════════════════════════ */

  // Kategoriye göre "Neden işe yarar?" mesajı (brain science — Vroom tarzı)
  _factFor(a){
    const facts = {
      [Category.NUMBER]:
        'Bu etkinlik <strong>sayı hissini</strong> destekler: çocuk sayıyı yalnız bir isim olarak değil, bir miktar olarak düşünür. Erken sayı becerileri sonraki matematik başarısını yordar (Jordan ve ark., 2009).',
      [Category.PATTERNS]:
        'Örüntü fark etmek <strong>cebirsel düşünmenin</strong> ilk adımlarındandır. Çocuk "sıradaki ne, neden?" sorusuyla kuralı aramaya başlar.',
      [Category.GEOMETRY]:
        'Şekilleri incelemek <strong>uzamsal akıl yürütmeyi</strong> çalıştırır. Uzamsal beceri ile sayı doğrusu becerisi birbiriyle ilişkilidir (Gunderson ve ark., 2012).',
      [Category.MEASUREMENT]:
        'Ölçme, <strong>sayı ile gerçek dünyayı bağlar</strong>. Karış ve adım gibi birimlerle başlamak, neden aynı birimi kullandığımızı konuşmaya kapı açar.',
      [Category.PROBLEM]:
        'Kendi sorusunu kuran çocuk, verilenler ile sorulan arasındaki <strong>ilişkiyi</strong> düşünür. Problem kurma, problem çözmeyi tamamlar (Silver, 1994).',
      [Category.DAILY]:
        'Günlük işlerin içindeki matematik, çocuğa sayıların <strong>ne işe yaradığını</strong> gösterir.',
      [Category.SPATIAL]:
        'Uzamsal eğitim matematik performansına <strong>küçük ama anlamlı</strong> katkı sağlar: 29 çalışmada ortalama g=0.28; somut malzeme daha etkili (Hawes ve ark., 2022).',
      [Category.KITCHEN]:
        'Mutfakta <strong>kesir, oran ve ölçme</strong> elle tutulur hâle gelir: "yarım bardak" gerçekten görülür ve dökülür.',
      [Category.MARKET]:
        'Gerçek fiyatlar, karşılaştırma ve tahmin için <strong>doğal bir neden</strong> sunar: "Hangisi daha ucuz? Nasıl anladın?"',
      [Category.TIME]:
        'Takvim ve saat, <strong>sıra ve süre</strong> düşüncesini çalıştırır. "Kaç gün kaldı?" sorusu gündelik bir çıkarma sorusudur.',
      [Category.GAME]:
        'Kısa oyunlar çok sayıda yineleme sağlar. Sayı kutu oyunlarının etkisi <strong>küçük ama olumludur</strong> (Nelson ve ark., 2025). Kazananı değil, "nasıl karar verdin?" sorusunu öne alın.',
      [Category.NATURE]:
        'Doğada <strong>sayma, sınıflama ve örüntü arama</strong> için bol malzeme vardır; çocuk neyi sayacağını kendi seçebilir.',
    };
    return facts[a.category] ||
      'Bu etkinlik matematiği çocuğun tanıdığı bir ortamda konuşmanızı sağlar.';
  }

  // Tamamlamadan sonra "Bugün ne konuştunuz?" mesajı — ilerleme vaadi içermez
  _growthFor(a){
    const growths = {
      [Category.NUMBER]:'Bugün sayıları <strong>miktar</strong> olarak konuştunuz. Birkaç gün sonra başka nesnelerle yeniden deneyebilirsiniz.',
      [Category.PATTERNS]:'Bugün bir <strong>kural</strong> aradınız. Yarın çocuğunuz size bir örüntü kursun, siz devam ettirin.',
      [Category.GEOMETRY]:'Bugün şekilleri <strong>özellikleriyle</strong> konuştunuz. Sokakta benzer bir şekil görürseniz "Nereden anladın?" diye sorun.',
      [Category.MEASUREMENT]:'Bugün <strong>tahmin edip ölçtünüz</strong>. Bir dahaki sefere tahminle sonucu yan yana yazın.',
      [Category.PROBLEM]:'Bugün çocuğunuz <strong>kendi sorusunu</strong> kurdu. O soruyu başka birine de sorabilir.',
      [Category.DAILY]:'Bugün matematiği <strong>günlük bir işin</strong> içinde konuştunuz.',
      [Category.SPATIAL]:'Bugün <strong>konum ve dönme</strong> üzerine konuştunuz. Aynı parçalarla başka bir şey kurmayı deneyin.',
      [Category.KITCHEN]:'Bugün <strong>ölçüleri</strong> elinizle gördünüz. Aynı tarifi yarım yapsanız ne değişirdi?',
      [Category.MARKET]:'Bugün <strong>fiyatları karşılaştırdınız</strong>. Bir dahaki alışverişte tahmini çocuğunuz yapsın.',
      [Category.TIME]:'Bugün <strong>zamanı</strong> konuştunuz. Yarın aynı işin ne kadar süreceğini birlikte tahmin edin.',
      [Category.GAME]:'Bugün <strong>oynarken düşündünüz</strong>. Bir dahaki sefere kuralı çocuğunuz değiştirsin.',
      [Category.NATURE]:'Bugün dışarıda <strong>saydınız ve grupladınız</strong>. Topladıklarınızı başka bir ölçüte göre de ayırabilirsiniz.',
    };
    return growths[a.category] ||
      'Bugün matematiği birlikte konuştunuz.';
  }

  /* ══════════════════════════════════════════════
     R3 — Soru taksonomisi: "Nasıl soracağım?"
     Her etkinlik için 3 soru: açık uçlu + kapalı uçlu + yansıtıcı
     Kanıt: DREME 2021 — açık uçlu sorular daha uzun sayı konuşmaları tetikler
  ══════════════════════════════════════════════ */

  // Son adım tipik olarak yansıtıcı sorudur — onu kullan; değilse kategoriye göre üret
  _renderQuestionPrompts(a){
    // Mevcut etkinlik adımlarından yansıtıcı soruyu çek (sonuncu adım genelde öyle)
    const lastStep = a.steps[a.steps.length - 1] || '';
    const isReflective = /\?/.test(lastStep);
    const reflective = isReflective ? lastStep : this._defaultReflectiveQ(a);

    // Kategoriye göre örnek açık & kapalı sorular
    const prompts = this._questionPromptsFor(a);

    return `
      <div class="kutu"><h3>💬 Sorabilecekleriniz</h3>
        <ul class="sorular">${[prompts.open, prompts.closed, reflective].map(q=>`<li>${q}</li>`).join('')}</ul>
        <p style="font-size:var(--t-sm);margin-top:.5rem">Bir soru sorun, en az üç saniye bekleyin, sonra söylediğini genişletin. Cevabı siz vermeyin.</p>
      </div>
    `;
  }

  // Kategoriye göre jenerik açık/kapalı soru şablonları
  _questionPromptsFor(a){
    const generic = {
      [Category.NUMBER]:     { open:'Nasıl saydın? Başka hangi yolla sayabilirsin?',       closed:'Kaç tane var?' },
      [Category.PATTERNS]:   { open:'Bu örüntüde ne fark ettin?',                           closed:'Sıradaki ne olur?' },
      [Category.GEOMETRY]:   { open:'Bu şekil sana neyi hatırlatıyor?',                     closed:'Kaç kenarı var?' },
      [Category.MEASUREMENT]:{ open:'Başka ne ile ölçebilirdik? Neden farklı çıkar?',       closed:'Hangisi daha uzun?' },
      [Category.PROBLEM]:    { open:'Sence en iyi yol hangisi? Başka nasıl çözebiliriz?',   closed:'Cevap kaç?' },
      [Category.DAILY]:      { open:'Bunu evde nerede daha görüyorsun?',                    closed:'Kaç tane / ne kadar?' },
      [Category.SPATIAL]:    { open:'Tersine döndürsek nasıl görünür?',                      closed:'Hangisi sağda?' },
      [Category.KITCHEN]:    { open:'Eğer 2 kat daha yapsak, neler değişir?',                closed:'Kaç kaşık gerekiyor?' },
      [Category.MARKET]:     { open:'Bu fiyat sana pahalı mı ucuz mu? Neden?',               closed:'Toplam ne kadar?' },
      [Category.TIME]:       { open:'Bekleme hissi nasıl — uzun mu kısa mı geldi?',          closed:'Kaç dakika sürdü?' },
      [Category.GAME]:       { open:'Bu oyunda ne keşfettin?',                                closed:'Kim kaç puan aldı?' },
      [Category.NATURE]:     { open:'Bunu daha önce başka yerde gördün mü?',                 closed:'Kaç tane saydın?' },
    };
    return generic[a.category] || { open:'Nasıl buldun?', closed:'Kaç tane?' };
  }

  _defaultReflectiveQ(a){
    return 'Bir dahaki sefere farklı ne deneyebiliriz?';
  }

  /* ══════════════════════════════════════════════
     R4 — Yaş-bazlı diskalkuli kontrol listesi
     Mutlu (2017) "multiple filter" modelinin ebeveyn versiyonu.
     Kanıt: Mutlu & Akgün, dyscalculia screening model
  ══════════════════════════════════════════════ */

  _renderDyscChecklist(){
    const c = this._getChild();
    const ag = c?.ageGroup || AgeGroup.G1;

    // Yaş grubuna göre kırmızı bayraklar
    const byAge = {
      [AgeGroup.PRESCHOOL]: [
        '1–5 arasındaki sayıları sırayla söylerken sık şaşırıyor',
        '2–3 nesneyi görünce kaç tane olduğunu söyleyemiyor (4 yaş ve üstü)',
        '"Hangisi daha çok?" sorusuna sık yanlış cevap veriyor',
        'Nesneleri sayarken atlıyor ya da aynı nesneyi iki kez sayıyor',
        'Sayıları ezbere söylüyor ama "kaç tane?" sorusunu yanıtlayamıyor',
        'Öğretmeni de sayılarla ilgili benzer bir güçlük görüyor',
      ],
      [AgeGroup.G1]: [
        '1–20 arasındaki sayıları sık sık karıştırıyor (12/21, 13/31)',
        '5’ten küçük toplamalarda bile hep baştan sayıyor',
        'Sık karşılaştığı toplamaları (2+2, 5+1) yıl sonunda da hatırlamıyor',
        'Hangi sayının daha büyük olduğunu sık karıştırıyor',
        'Rakamları ters yazması 7 yaşından sonra da sık sürüyor',
        'Matematik deyince belirgin biçimde kaçınıyor ya da ağlıyor',
      ],
      [AgeGroup.G2]: [
        'Basamak değerini (onlar/birler) kavramakta zorlanıyor',
        '20’ye kadar toplamalarda hâlâ hep baştan sayıyor',
        'Sözle anlatılınca çözdüğü problemi yazılı görünce çözemiyor',
        'Sayı doğrusunda sayıların yerini bulamıyor',
        '"Kaç tane kaldı?" (çıkarma) sorusunu çok zor algılıyor',
        'Saat ve takvim kavramları yaşına göre çok geride',
      ],
      [AgeGroup.G3]: [
        '2 ve 5’in katları dışındaki çarpımlarda sürekli zorlanıyor',
        'Çok adımlı işlemlerde nerede kaldığını unutuyor',
        'Problem çözmede "ne sorulduğunu" ayırt edemiyor',
        'Para, zaman, ölçü birimleri arasında dönüşüm yapamıyor',
        'Öğretmeni sınıf düzeyinin belirgin gerisinde olduğunu söylüyor',
        'Matematik ödevi karşısında belirgin kaygı (ağlama, kaçınma)',
      ],
      [AgeGroup.G4]: [
        'Basit kesirleri (1/2, 1/4) kavramakta çok zorlanıyor',
        'Dört işlemde yaşıtlarına göre çok fazla zamana gereksinim duyuyor',
        'Sözel problemlerde "hangi işlem?" kararını veremiyor',
        'Ondalık gösterimi (0,5 gibi) anlamlandırmakta zorlanıyor',
        'Zaman ve süre hesaplarında ciddi güçlük',
        'Matematik dersinden kaçınma davranışı artıyor',
      ],
    };
    const items = byAge[ag] || byAge[AgeGroup.G1];
    const ageLabel = this._AGLabels[ag] || 'Çocuğunuz';

    return `
      <div>
        <p class="muted" style="font-size:var(--t-sm);margin-bottom:.85rem;line-height:1.6">
          <strong>${ageLabel}</strong> için gözlem maddeleri. Son iki ayda sık gördüklerinizi işaretleyin. Bu liste geçerliği sınanmış bir ölçek değildir ve tanı koymaz.
        </p>
        <div style="display:flex;flex-direction:column;gap:.45rem;margin-bottom:.85rem">
          ${items.map((t,i)=>`
            <label style="display:flex;align-items:flex-start;gap:.65rem;padding:.6rem .85rem;border:1px solid var(--border);border-radius:var(--r-sm);cursor:pointer;background:var(--surface)">
              <input type="checkbox" id="dysc-chk-${i}" style="width:22px;height:22px;accent-color:var(--teal);flex-shrink:0" onchange="App._updateDyscChecklistCount()">
              <span style="font-size:var(--t-sm);line-height:1.5;color:var(--text2)">${t}</span>
            </label>
          `).join('')}
        </div>
        <div id="dysc-chk-result" style="display:none;padding:.75rem .9rem;border-radius:var(--r-md);font-size:var(--t-sm);line-height:1.55"></div>
      </div>
    `;
  }

  // Kontrol listesi değiştiğinde aşağıdaki sonuç kartını günceller
  _updateDyscChecklistCount(){
    const total = 6;
    let checked = 0;
    for(let i=0; i<total; i++){
      const cb = document.getElementById(`dysc-chk-${i}`);
      if(cb && cb.checked) checked++;
    }
    const el = document.getElementById('dysc-chk-result');
    if(!el) return;
    if(checked === 0){
      el.style.display = 'none';
      return;
    }
    el.style.display = 'block';
    el.style.background = 'var(--raised)';
    el.style.border = '1px solid var(--border)';
    el.innerHTML = checked <= 1
      ? '<strong>Gözlemeyi sürdürün.</strong> Bir işaret tek başına anlam taşımaz; çocuklar zaman zaman zorlanabilir.'
      : checked <= 3
      ? '<strong>Öğretmeniyle konuşun.</strong> Gördüklerinizi örnekleriyle anlatın, okulda da görülüp görülmediğini sorun.'
      : '<strong>Sınıf öğretmeni ve okul rehber öğretmeniyle görüşün.</strong> Bu sayı bir sonuç ya da tanı değildir; gözlemlerinizi yanınızda götürün.';
  }




  _saveNote(id, text){
    const notes = this._storage.get('obs_notes') || {};
    notes[id] = text;
    this._storage.set('obs_notes', notes);
  }
  _getNote(id){
    const notes = this._storage.get('obs_notes') || {};
    return notes[id] || '';
  }

  /* ══════════════════════════════════════════════
     ACTIVITIES VIEW
  ══════════════════════════════════════════════ */

  _renderActs(){
    const c = this._getChild(), f = this._filter;
    const all = c ? this._repo.byAgeGroup(c.ageGroup) : this._repo.all();
    const done = new Set(c?.completedActivities||[]);
    const favs = this._getFavorites();
    const t = (f.searchTerm||'').trim(), kar = this._kardesler(), kim = kar.find(k=>k.k===f.kardes);
    if(f.kardes && !kim) f.kardes = null;
    const liste = all.filter(a =>
      (!f.category || a.category===f.category)
      && (!f.anxOnly || a.anxFriendly)
      && (!f.context || (a.context||[]).includes(f.context))
      && (!f.difficulty || a.difficulty===f.difficulty)
      && (!f.favOnly || favs.includes(a.id))
      && (!f.yeniOnly || !done.has(a.id))
      && suzer(a, { sure:f.sure, malzeme:f.malzeme, kardes:kim?.yas })
      && (!t || ararBulur(a, t))
    );
    const yakin = new Map(liste.map(a=>[a.id, ProgramView.yakinlik(c, a)]));
    liste.sort((a,b)=>(done.has(a.id)-done.has(b.id)) || (yakin.get(a.id)-yakin.get(b.id))); // yapılanlar sona, programa yakın olanlar öne

    // Süzgeç değişince liste baştan başlar
    const anahtar = JSON.stringify([f, c?.id]); this._actListe = liste.map(a=>a.id);
    if(anahtar !== this._actKey){ this._actKey = anahtar; this._actN = 12; }

    const d = (ad, secili, is) => `<button class="sec-dugme" aria-pressed="${!!secili}" onclick="${is}">${ad}</button>`;
    const ek = [f.sure && `${f.sure} dk’ya kadar`, MLZ_AD[f.malzeme], kim && (kim.id ? `${this._esc(kim.ad)} ile` : `kardeşi ${kim.ad}`), f.context && this._CtxLabels[f.context]?.[1], f.difficulty && this._DiffLabels[f.difficulty], f.yeniOnly && 'Yapmadıklarımız', f.favOnly && 'Favoriler', f.anxOnly && 'Baskısız'].filter(Boolean);
    const btn = document.getElementById('act-filter-btn');
    if(btn) btn.textContent = ek.length ? `Süzgeç (${ek.length})` : 'Süzgeç';

    document.getElementById('act-body').innerHTML=`
      <input class="input" type="search" placeholder="Etkinlik ya da malzeme ara" aria-label="Etkinlik ya da malzeme ara" value="${this._esc(f.searchTerm||'')}" oninput="App._search(this.value)" style="margin-bottom:.7rem">
      <div class="secenek sar hizli" role="group" aria-label="Hızlı süzgeçler">
        ${d('10 dakika', f.sure===10, "App._suz('sure',10)")}
        ${d('Malzemesiz', f.malzeme===0, "App._suz('malzeme',0)")}
        ${d('Kardeşlerle', f.kardesAc, 'App._kardesAc()')}
      </div>
      ${f.kardesAc ? `<div class="kardes"><p class="suz-ad" id="kardes-ad">${this._esc(c?.name||'Çocuğunuz')} kiminle oynayacak?</p><div class="secenek sar" role="group" aria-labelledby="kardes-ad">${kar.map(k=>d(this._esc(k.ad), f.kardes===k.k, `App._suz('kardes','${k.k}')`)).join('')}</div>
        ${kim && liste.length<6 ? `<p>Yaşları uzak olunca ortak etkinlik azalır. <button class="baglanti" onclick="App.show('sayiyolu')">Sayı Yolu</button> birlikte oynanabilir; küçüğün sorularını siz okuyun.</p>` : ''}</div>` : ''}
      <div class="secenek" id="act-kat">
        ${d('Tümü', !f.category, 'App._clearCatFilter()')}
        ${Object.entries(this._CatLabels).filter(([k])=>all.some(a=>a.category===k)).map(([k,v])=>d(v, f.category===k, `App._setCatFilter('${k}')`)).join('')}
      </div>
      <div class="etk-sayi">
        <p role="status">${liste.length} etkinlik${ek.length ? ' · '+ek.join(', ') : c && !t ? ' · okuldaki konulara yakın olanlar önce' : ''}</p>
        ${liste.length>1 ? `<button class="baglanti" onclick="App._birSec()"><span aria-hidden="true">🎲</span> Birini seç</button>` : ''}
        ${ek.length||f.category||f.kardesAc||t ? `<button class="baglanti" onclick="App._clearFilters()">Temizle</button>` : ''}
      </div>
      ${liste.length ? `<div class="etk-liste">${liste.slice(0,this._actN).map(a=>this._actCard(a, done.has(a.id))).join('')}</div>`
        : `<div class="kutu" style="text-align:center"><h3>Uygun etkinlik bulunamadı</h3><p>Aramayı kısaltın ya da süzgeçleri temizleyin.</p></div>`}
      ${liste.length > this._actN ? `<button class="btn btn-ghost btn-block" style="margin-top:.9rem" onclick="App._actMore()">Daha fazla göster (${liste.length-this._actN})</button>` : ''}
    `;
    const secili = document.querySelector('#act-kat [aria-pressed="true"]');
    if(secili && f.category) secili.parentNode.scrollLeft = secili.offsetLeft - 60;

    document.getElementById('act-filter-panel').innerHTML=`
      <p class="suz-ad">Ne kadar vaktiniz var?</p>
      <div class="secenek sar">${[5,10,15].map(n=>d(`${n} dakika`, f.sure===n, `App._suz('sure',${n})`)).join('')}</div>
      <p class="suz-ad">Elinizde ne var?</p>
      <div class="secenek sar">${MLZ_AD.map((ad,i)=>d(ad, f.malzeme===i, `App._suz('malzeme',${i})`)).join('')}</div>
      <p class="suz-ad">Nerede?</p>
      <div class="secenek sar">${Object.entries(this._CtxLabels).map(([k,[,ad]])=>d(ad, f.context===k, `App._setContextFilter('${k}')`)).join('')}</div>
      <p class="suz-ad">Zorluk</p>
      <div class="secenek sar">${Object.entries(this._DiffLabels).map(([k,ad])=>d(ad, f.difficulty===k, `App._setDifficultyFilter('${k}')`)).join('')}</div>
      <p class="suz-ad">Yalnız bunlar</p>
      <div class="secenek sar">${d('Yapmadıklarımız', f.yeniOnly, "App._suz('yeniOnly',true)")}${d(`Favorilerim (${favs.length})`, f.favOnly, 'App._toggleFavFilter()')}${d('Baskısız etkinlikler', f.anxOnly, 'App._toggleAnxFilter()')}</div>
      <button class="btn btn-primary btn-block" onclick="App.toggleFilter()">${liste.length} etkinliği göster</button>
    `;
  }

  _actMore(){
    const ilk = this._actN;
    this._actN += 12;
    this._renderActs();
    document.querySelectorAll('#act-body .etk')[ilk]?.focus({ preventScroll:true });
  }
  _clearFilters(){
    this._filter = SUZ_BOS();
    this._renderActs();
  }
  /** Süzgeci açar; aynı değere yeniden basınca kapatır. */
  _suz(ad, v){
    const f = this._filter, odak = document.activeElement?.closest('#act-body, #act-filter-panel') && document.activeElement.textContent;
    f[ad] = f[ad]===v ? SUZ_BOS()[ad] : v; this._renderActs();
    if(odak) [...document.querySelectorAll('#act-body .sec-dugme, #act-filter-panel .sec-dugme')].find(x=>x.offsetParent && x.textContent===odak)?.focus({ preventScroll:true });
  }
  _kardesAc(){
    const f = this._filter, L = this._kardesler(); f.kardesAc = !f.kardesAc;
    f.kardes = f.kardesAc && (L.filter(k=>k.id).length===1 ? L[0].k : null) || null; // tek kardeş kayıtlıysa sorulmaz
    this._renderActs(); document.querySelector(f.kardesAc ? '.kardes .sec-dugme' : '.hizli .sec-dugme:last-child')?.focus({ preventScroll:true });
  }
  /** Birlikte oynayabilecek çocuklar: önce profildeki öbür çocuklar, sonra yaş seçenekleri. */
  _kardesler(){
    const c = this._getChild(), B = (this._parent?.children||[]).filter(x=>x.id!==c?.id).map(x=>({ k:x.id, id:x.id, ad:x.name, yas:x.ageGroup }));
    return [...B, ...Object.keys(this._AGLabels).filter(y=>y!==c?.ageGroup && !B.some(x=>x.yas===y)).map(y=>({ k:y, ad:this._AGLabels[y], yas:y }))];
  }
  /** Listeden birini açar: karar veremeyen aile için. Yapılmamışlar önce gelir. */
  _birSec(){
    const done = new Set(this._getChild()?.completedActivities||[]), L = this._actListe||[], Y = L.filter(id=>!done.has(id));
    const H = (Y.length ? Y : L).filter((id,i,A)=>A.length<2 || id!==this._sonSec); if(!H.length) return;
    this._openActivity(this._sonSec = H[Math.floor(Math.random()*H.length)]);
  }
  _setContextFilter(k){ this._filter.context = this._filter.context===k ? null : k; this._renderActs(); }


  _setDifficultyFilter(d){
    this._filter.difficulty = (this._filter.difficulty === d) ? null : d;
    this._renderActs();
  }



  /* ══════════════════════════════════════════════
     UZAMSAL DÜŞÜNME MODÜLÜ
  ══════════════════════════════════════════════ */

  /* ══════════════════════════════════════════════
     BECERİ KÖPRÜSÜ — Koordinatör
  ══════════════════════════════════════════════ */
  _renderSkill(){
    this._renderBreadcrumb('skill-body', [{label:'Akademi',view:'learn'},{label:'Beceri Köprüsü'}]);
    const el = document.getElementById('skill-body');
    if (!el) return;
    // SkillBridgeApp yalnızca bir kez oluşturulur
    if (!this._skillApp) {
      this._skillApp = createSkillBridge({
        containerEl: el,
        storage:     localStorage,
        namespace:   'matevde',
      });
    }
    this._skillApp.mount();
  }


  /* ── Breadcrumb ────────────────────────────────────────────
     Sub-view’larda üst konumu gösterir.
     path: [{ label, view? }] — sonuncusu aktif (tıklanamaz)
  ──────────────────────────────────────────────────────────── */
  _renderBreadcrumb(containerId, path){
    const el = document.getElementById(containerId);
    if(!el) return;
    const bc = document.createElement('div');
    bc.className = 'breadcrumb';
    bc.innerHTML = path.map((p, i) => {
      const isLast = i === path.length - 1;
      const sep = i > 0 ? `<span class="breadcrumb-sep">›</span>` : '';
      return isLast
        ? `${sep}<span class="breadcrumb-item">${p.label}</span>`
        : `${sep}<button class="breadcrumb-item" onclick="App.show('${p.view}')">${p.label}</button>`;
    }).join('');
    el.prepend(bc);
  }

  _renderStories(){
    this._renderBreadcrumb('stories-body', [{label:'Akademi',view:'learn'},{label:'Aile Öyküleri'}]);
    const el = document.getElementById('stories-body'); if(!el) return;
    // Başarı hikayeleri — Muir (2012), Skwarchuk (2009), Knapp ve ark. (2017)'den uyarlandı
    const stories = [
      { emoji:'👩\u200d🍳', family:"Erzurum — 2 çocuk", age:"36-48 ay", label:"Sabırlı Başlangıç",
        story:"Mutfakta pirinç tanelerini sayarken başladık. İlk hafta 5’e kadar sayabiliyordu. Üç ay sonra 30’a kadar kolayca sayıyor, çorapları, kapakları kendi kendine grupluyor.",
        lesson:"Kısa ama sık anlar işe yarar.",
        tag:"Sayma ve Günlük Hayat" },
      { emoji:'👨\u200d🔧', family:"Ankara — 1 çocuk", age:"2. Sınıf", label:"Market Keşfi",
        story:"Fişleri birlikte kontrol etmeye başladık. Bir gün marketten 3 TL hata buldu. O günden beri aile muhasebecimiz oldu. Artık fişi o istiyor.",
        lesson:"Gerçek bir iş, çocuğa sayılar için bir neden verir.",
        tag:"Market Matematiği" },
      { emoji:'👩\u200d🎓', family:"İzmir — 3 çocuk", age:"48-60 ay", label:"Farklı Hızlar",
        story:"Üç çocuğum var, üçü de farklı hızda öğreniyor. Ölçme etkinliklerinde herkes aynı masada farklı şeyler keşfetti. En küçüğü kardeşini izleyerek öğrendi.",
        lesson:"Aynı masada herkes kendi düzeyinde çalışabilir.",
        tag:"Ölçme ve Aile" },
      { emoji:'👨\u200d👩\u200d👧', family:"Konya — 1 çocuk", age:"1. Sınıf", label:"Malzeme Değil, Dikkat",
        story:"Tahta oyuncaklar yoktu. Kuru fasulyeyle saydık, gazete kesimleriyle şekil yaptık. Yan yana oturmak yetti.",
        lesson:"Pahalı araca gerek yok — merak her evde var.",
        tag:"Her Bütçeye Uygun" },
      { emoji:'👩\u200d💼', family:"İstanbul — Çalışan ebeveyn", age:"3. Sınıf", label:"5 Dakika Yeter",
        story:"Sabah 5 dakikam vardı. Takvime baktık, haftaya kaç gün kaldı. Akşam 5 dakika: fişi kontrol ettik. Bir dönem sonra soruları o sormaya başladı.",
        lesson:"Kısa ama düzenli olması yeter.",
        tag:"Zaman Yönetimi" },
      { emoji:'👴', family:"Trabzon — Büyükbaba", age:"Okul öncesi", label:"Kuşaklar Arası",
        story:"Torunumla bahçede sebze yetiştirdik. Büyüme günlüğü tuttuk, her gün cetvel koyduk. Ben matematik bilmiyorum ama sayıları ve ölçmeyi öğrettim. İkimiz de öğrendik.",
        lesson:"Matematiği bilmek zorunda değilsiniz — merak etmeniz yeterli.",
        tag:"Doğa ve Nesil" },
      { emoji:'👩‍👦', family:"Diyarbakır — 2 çocuk", age:"1. ve 3. Sınıf", label:"Dil Köprüsü",
        story:"Evde Kürtçe konuşuyoruz, okulda Türkçe matematik öğreniyorlar. Sayıları her iki dilde birlikte saydık. Mutfakta ölçerken iki dilli konuştuk. Matematik dili ne olursa olsun aynı — bu bizi çok rahatlattı.",
        lesson:"Evde hangi dili konuşuyorsanız matematiği o dilde konuşabilirsiniz.",
        tag:"Çok Dilli Aile" },
      { emoji:'👨‍👩‍👦‍👦', family:"Van — 4 çocuk", age:"Okul öncesi ve 2. Sınıf", label:"Kış Matematiği",
        story:"Van’ın kışı uzun, çok dışarı çıkamıyoruz. Pencereden kar tanelerini saydık, sobanın odunlarını grupladık, yemek tariflerini ölçeklendirdik. Ev zaten bir matematik laboratuvarıymış.",
        lesson:"Her koşulda, her evde matematik var — görmek yeterli.",
        tag:"Ev Ortamı" },
    ];
;

    el.innerHTML = '<div style="padding-bottom:2rem">' +
      '<div class="kutu"><h3>Kurgusal örnekler</h3><p>Farklı koşullardaki ailelerin matematiği günlük hayata nasıl katabileceğini gösterir. Gerçek kişileri anlatmaz.</p></div>' +
      stories.map(s => '<div class="card" style="margin-bottom:.85rem"><div class="card-body">' +
        '<div style="display:flex;align-items:flex-start;gap:.85rem">' +
          '<div style="font-size:2.2rem;flex-shrink:0">' + s.emoji + '</div>' +
          '<div style="flex:1">' +
            '<div style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;margin-bottom:.3rem">' +
              '<strong style="font-size:var(--t-lg)">' + s.label + '</strong>' +
            '</div>' +
            '<p style="font-size:var(--t-sm);color:var(--muted);margin-bottom:.5rem">' + s.family + ' · ' + s.age + '</p>' +
            '<p style="font-size:var(--t-md);line-height:1.6;color:var(--text2);margin-bottom:.5rem">' + s.story + '</p>' +
            '<div style="background:rgba(45,106,79,.08);border-radius:var(--r-sm);padding:.5rem .75rem">' +
              '<p style="font-size:var(--t-sm);color:var(--teal-d);font-weight:700">💡 ' + s.lesson + '</p>' +
            '</div>' +
            this._editBar(stories.indexOf(s).toString(),'story') +
          '</div>' +
        '</div>' +
      '</div></div>').join('') +
      '<div style="background:var(--raised);border-radius:var(--r-md);padding:var(--s-md) var(--s-lg);text-align:center;border:1.5px dashed var(--border)">' +
        '<p style="font-size:var(--t-md);font-weight:700;margin-bottom:.3rem">Siz de paylaşın 💬</p>' +
        '<p style="font-size:var(--t-sm);color:var(--muted);line-height:1.55">ABMATO ile yaşadığınız güzel bir anı gözlem notunuza ekleyin. Her etkinliğin altında not alanı var.</p>' +
      '</div>' +
    '</div>';
  }

  _renderSpatialModule(){
    const el = document.getElementById('spatial-body'); if(!el) return;
    const c = this._getChild();
    const spatialActs = this._repo.byCategory(Category.SPATIAL).filter(a=>
      !c || a.ageGroups.includes(c.ageGroup)
    );
    const done = new Set(c?.completedActivities||[]);

    el.innerHTML=`
      <div class="kutu">
        <h3>Uzamsal düşünme nedir?</h3>
        <p>Şekilleri zihinde çevirmek, bir yolu tarif etmek, parçaları birleştirmek… Blok, yapboz ve harita oyunlarıyla gelişir.</p>
        <p style="margin-top:.5rem">29 çalışmayı birleştiren bir araştırmada uzamsal eğitim, matematik başarısına küçük ama anlamlı bir katkı sağladı; somut malzeme daha etkiliydi (Hawes ve ark., 2022).</p>
      </div>
      <!-- Uzamsal etkinlikler -->
      <div>
        <div class="baslik-satir"><h2>${spatialActs.length} etkinlik</h2></div>
        <div style="display:flex;flex-direction:column;gap:.75rem">
          ${spatialActs.map(a=>this._actCard(a, done.has(a.id))).join('')}
        </div>
      </div>
    `;
  }

  /* ══════════════════════════════════════════════
     RESIMLI KİTAP VIEW
  ══════════════════════════════════════════════ */

  _renderBooks(){
    this._renderBreadcrumb('books-body', [{label:'Akademi',view:'learn'},{label:'Kitap & Sayı Sohbeti'}]);
    const el = document.getElementById('books-body'); if(!el) return;
    const child = this._getChild();
    const books = child
      ? this._bookLibrary.filter(b=>b.ageGroups.includes(child.ageGroup))
      : this._bookLibrary;

    el.innerHTML=`
      <div class="kutu">
        <h3>Okurken bir soru sorun, sonra bekleyin</h3>
        <p>Resimli kitaplar saymak ve karşılaştırmak için hazır bir ortamdır. Her sayfada soru sormayın; hikâye bölünmesin. Kitapların hepsi Türkçedir.</p>
      </div>

      ${!child ? '' : `<p class="muted" style="font-size:var(--t-sm);margin-bottom:.85rem">
        ${this._esc(child.name)} için yaş grubuna uygun kitaplar gösteriliyor.
        <button class="btn btn-soft btn-xs" onclick="App._renderAllBooks()">Tümünü gör</button>
      </p>`}

      <!-- Books -->
      <div style="display:flex;flex-direction:column;gap:1rem">
        ${books.map(b=>`
          <div class="card book-card">
            <div class="card-body">
              ${b.forParents ? `<div style="display:inline-flex;align-items:center;gap:.3rem;background:var(--teal-a);color:var(--teal-d);font-size:var(--t-xs);font-weight:800;padding:.18rem .55rem;border-radius:var(--r-full);margin-bottom:.6rem;letter-spacing:.02em">Ebeveynler için</div>` : ''}
              <div style="display:flex;align-items:flex-start;gap:.9rem;margin-bottom:.75rem">
                ${b.cover
                  ? `<img src="${b.cover}" alt="${this._esc(b.title)} kapak" loading="lazy"
                       style="width:72px;height:104px;object-fit:cover;border-radius:6px;flex-shrink:0;box-shadow:0 3px 10px rgba(0,0,0,.18);background:var(--raised)"
                       onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                     <div style="display:none;font-size:2.4rem;width:72px;height:104px;align-items:center;justify-content:center;background:var(--raised);border-radius:6px;flex-shrink:0">${b.emoji}</div>`
                  : `<div style="font-size:2.4rem;width:72px;height:104px;display:flex;align-items:center;justify-content:center;background:var(--raised);border-radius:6px;flex-shrink:0">${b.emoji}</div>`}
                <div style="flex:1;min-width:0">
                  <strong style="font-size:var(--t-lg);line-height:1.25;display:block">${b.title}</strong>
                  <p class="muted" style="font-size:var(--t-sm);margin-top:.15rem;line-height:1.4">${b.author}</p>
                  ${b.publisher ? `<p style="font-size:var(--t-xs);color:var(--hint);margin-top:.1rem;font-weight:600">${b.publisher}${b.year?' · '+b.year:''}</p>` : ''}
                  <p style="font-size:var(--t-sm);font-weight:700;color:var(--teal-d);margin-top:.35rem">${(b.mathConcepts||[]).join(' · ')}</p>
                </div>
              </div>
              ${b.tip ? `<p style="font-size:var(--t-sm);color:var(--muted);margin:0 0 .8rem;line-height:1.55">${b.tip}</p>` : ''}
              ${(b.mathQuestions||[]).length ? `
                <details class="bolum" style="margin:0"><summary><span aria-hidden="true">💬</span><span>${b.forParents?'Üzerine düşünün':b.mathQuestions.length+' soru önerisi'}</span></summary>
                  <div><ul class="sorular">${b.mathQuestions.map(q=>`<li>${q}</li>`).join('')}</ul></div></details>` : ''}
              ${b.forParents ? '' : ProgramView.bag(this, ICERIK_PROG[b.id])}
              ${b.link ? `<a href="${b.link}" target="_blank" rel="noopener noreferrer" class="btn btn-soft btn-block" style="margin-top:.8rem;text-decoration:none;font-size:var(--t-sm)" onclick="return App._openExternal('${b.link}', event)">${b.linkLabel || '📖 Yayınevi Sayfası →'}</a>` : ''}
              ${this._editBar(b.id,'book')}
            </div>
          </div>`).join('')}
      </div>

    `;
  }

  _renderAllBooks(){
    const el = document.getElementById('books-body'); if(!el) return;
    const books = this._bookLibrary;
    // Geçici olarak tüm kitapları göster
    const savedChild = this._getChild();
    // Tüm gruplara göre ayır
    const groups = {
      'Okul Öncesi & 1. Sınıf': books.filter(b=>b.ageGroups.includes(AgeGroup.PRESCHOOL)||b.ageGroups.includes(AgeGroup.G1)),
      '2. - 3. Sınıf': books.filter(b=>b.ageGroups.includes(AgeGroup.G2)||b.ageGroups.includes(AgeGroup.G3)),
      '3. - 4. Sınıf': books.filter(b=>b.ageGroups.includes(AgeGroup.G3)||b.ageGroups.includes(AgeGroup.G4)),
    };
    el.innerHTML = Object.entries(groups).map(([label, bks]) =>
      bks.length ? `<div class="sec-header" style="margin-top:1rem"><span class="sec-title">${label}</span></div>
      <div style="display:flex;flex-direction:column;gap:.7rem;margin-bottom:.5rem">
        ${bks.map(b=>`<div class="card card-sm" onclick="" style="cursor:default"><div class="card-body">
          <div style="display:flex;gap:.7rem;align-items:center">
            <span style="font-size:1.8rem">${b.emoji}</span>
            <div><strong style="font-size:var(--t-lg)">${b.title}</strong>
            <p class="muted" style="font-size:var(--t-sm)">${b.author}</p></div>
          </div>
        </div></div>`).join('')}
      </div>` : ''
    ).join('') + `<button class="btn btn-soft btn-block" style="margin-top:1rem" onclick="App._renderBooks()">← Yaşa uygun görünüm</button>`;
  }



  /* ══════════════════════════════════════════════
     MATH TALK KARTLARI VIEW
  ══════════════════════════════════════════════ */



  _markSayiSohbetiUsed(){
    const p = this._parent; if(!p) return;
    if(p.mathTalkUsed){ this._toast('Zaten kayıtlı ✓','ok'); return; }
    this._parent = {...p, mathTalkUsed:true};
    this._storage.set('parent', this._parent);
    const child = this._getChild();
    if(child){
      const newBadges = this._badgeEng.evaluate(this._parent, child);
      if(newBadges.length){
        this._parent = {...this._parent, badges:[...(this._parent.badges||[]),...newBadges]};
        this._storage.set('parent', this._parent);
        this._confetti();
        setTimeout(()=>this._badgeModal(newBadges[0]), 350);
        return;
      }
    }
    this._toast('Harika! Sayı Sohbeti başladı 💬','ok');
  }

  /* ══════════════════════════════════════════════
     NEFES EGZERSİZİ VIEW
  ══════════════════════════════════════════════ */

  _renderBreathing(){
    // Delege edildi: js/views/BreathingView.js
    // (App.js monoliti kademeli bölünmesi — refactor seed)
    BreathingView.render(this);
  }

  _startBreathing(){
    const steps = this._breathingSteps;
    const totalRounds = 3;
    let round = 0;
    let stepIdx = 0;

    const btn = document.getElementById('breath-btn');
    if(btn) btn.style.display = 'none';

    const runStep = () => {
      if(round >= totalRounds){
        const icon = document.getElementById('breath-icon');
        const label = document.getElementById('breath-label');
        const inst = document.getElementById('breath-instruction');
        const phase = document.getElementById('breath-phase');
        const bar = document.getElementById('breath-bar');
        if(icon) icon.textContent = '✅';
        if(label) label.textContent = 'Tamamlandı!';
        if(inst) inst.textContent = 'Harika iş çıkardınız. Şimdi biraz daha sakin hissedeceksiniz.';
        if(phase) phase.textContent = `${totalRounds} tekrar tamamlandı`;
        if(bar){ bar.style.transition='none'; bar.style.width='100%'; }
        if(btn){ btn.style.display='block'; btn.textContent='Tekrar Yap'; btn.onclick=()=>App._renderBreathing(); }

        // Rozet ve profil güncelle
        const p = this._parent;
        if(p && !p.breathingDone){
          this._parent = {...p, breathingDone:true};
          this._storage.set('parent', this._parent);
          const child = this._getChild();
          if(child){
            const newBadges = this._badgeEng.evaluate(this._parent, child);
            if(newBadges.length){
              this._parent = {...this._parent, badges:[...(this._parent.badges||[]),...newBadges]};
              this._storage.set('parent', this._parent);
              setTimeout(()=>this._badgeModal(newBadges[0]), 600);
            }
          }
        }
        return;
      }

      const step = steps[stepIdx];
      const icon = document.getElementById('breath-icon');
      const label = document.getElementById('breath-label');
      const inst = document.getElementById('breath-instruction');
      const phase = document.getElementById('breath-phase');
      const bar = document.getElementById('breath-bar');

      if(icon){ icon.textContent = step.icon; icon.style.transform = stepIdx===0?'scale(1.3)':stepIdx===1?'scale(1.3)':'scale(0.9)'; }
      if(label) label.textContent = step.label;
      if(inst) inst.textContent = step.instruction;
      if(phase) phase.textContent = `Tekrar ${round+1}/${totalRounds} · Adım ${stepIdx+1}/${steps.length}`;
      if(bar){ bar.style.transition=`width ${step.duration}s linear`; bar.style.width='100%'; setTimeout(()=>{ if(bar){ bar.style.transition='none'; bar.style.width='0%'; }}, 50); }

      setTimeout(()=>{
        stepIdx++;
        if(stepIdx >= steps.length){ stepIdx=0; round++; }
        runStep();
      }, step.duration * 1000);
    };

    runStep();
  }


  toggleFilter(){
    const p = document.getElementById('act-filter-panel');
    const open = p.style.display === 'none' || !p.style.display;
    p.style.display = open ? 'block' : 'none';
    document.getElementById('act-filter-btn')?.setAttribute('aria-expanded', open);
    this._renderActs();
  }

  _setCatFilter(cat){
    this._filter.category = this._filter.category===cat ? null : cat;
    this._renderActs();
  }
  _clearCatFilter(){ this._filter.category=null; this._renderActs(); }
  _toggleAnxFilter(){ this._filter.anxOnly=!this._filter.anxOnly; this._renderActs(); }
  _toggleFavFilter(){ this._filter.favOnly=!this._filter.favOnly; this._renderActs(); }
  _setAnxFilter(){ this._filter.anxOnly=true; this.show('activities'); }
  _search(v){
    this._filter.searchTerm = v;
    // Arama sırasında skeleton flicker yapmasın
    clearTimeout(this._searchDebounce);
    this._searchDebounce = setTimeout(() => {
      this._renderActs();
      // Input yeniden render edildi — focus + cursor pozisyonunu geri yükle
      // (aksi halde kullanıcı her karakterde input'a tekrar tıklamak zorunda kalır)
      const inp = document.querySelector('#act-body input');
      if(inp){
        inp.focus();
        const end = inp.value.length;
        try { inp.setSelectionRange(end, end); } catch {}
      }
    }, 180);
  }

  _actCard(activity, isDone){
    if(isDone===undefined){ const c=this._getChild(); isDone=(c?.completedActivities||[]).includes(activity.id); }
    const bilgi = [isDone?'✓ Yaptınız':'', activity.dur+' dk', malzemeDuzeyi(activity)===0 && 'Malzemesiz', this._CatLabels[activity.category], this._DiffLabels[activity.difficulty]].filter(Boolean).join(' · ');
    return `<div><button class="etk${isDone?' etk-bitti':''}" onclick="App._openActivity('${activity.id}')">
        <span class="etk-ikon" aria-hidden="true">${activity.emoji}</span>
        <span class="etk-ic"><strong>${activity.title}</strong><span>${activity.desc}</span><small>${bilgi}</small></span>
      </button>${this._editBar(activity.id,'activity')}</div>`;
  }

  /** Aynı etkinliğin kolay ve zor hâli */
  _duzeyKutusu(id){
    const d = ETK_DUZEY[id], c = this._getChild(), k = d && this._filter.kardes && this._activeView==='activities' && this._kardesler().find(x=>x.k===this._filter.kardes);
    if(k && c){ // kardeşlerle: kolay hâl küçüğe, zor hâl büyüğe
      const Y = Object.keys(this._AGLabels), ad = (x) => this._esc(x), ben = c.name, o = k.id ? k.ad : 'Kardeşi';
      const esit = k.yas===c.ageGroup, [kucuk, buyuk] = Y.indexOf(k.yas) < Y.indexOf(c.ageGroup) ? [o, ben] : [ben, o];
      return `<div class="duzey iki-cocuk"><h3>İkisiyle birlikte</h3>${esit
        ? `<p><strong>Zorlanana</strong>${d[0]}</p><p><strong>Kolay gelene</strong>${d[1]}</p>`
        : `<p><strong>${ad(kucuk)} için</strong>${d[0]}</p><p><strong>${ad(buyuk)} için</strong>${d[1]}</p><p><strong>Sıra</strong>Önce küçük olan söylesin. Büyük olan yanıtı vermesin, “Nasıl buldun?” diye sorsun.</p>`}
        ${k.id ? `<label class="iki-isaret"><input type="checkbox" id="kardes-yapti" checked> <span>${ad(k.ad)} için de yapıldı sayılsın</span></label>` : ''}</div>`;
    }
    return d ? `<div class="duzey"><p><strong>Zor geldiyse</strong>${d[0]}</p><p><strong>Kolay geldiyse</strong>${d[1]}</p></div>` : '';
  }

  _openActivity(id){
    const a = this._repo.byId(id); if(!a) return;
    const c = this._getChild();
    const done = (c?.completedActivities||[]).includes(id);

    // Telemetry — kullanım sayacı
    this._trackEvent('activity_open', id);

    const kucuk = (ikon, ad, ic) => `<details class="bolum"><summary><span aria-hidden="true">${ikon}</span><span>${ad}</span></summary><div><p style="font-size:var(--t-md);line-height:1.6">${ic}</p></div></details>`;
    const body = `
      <div style="display:flex;gap:.9rem;align-items:center;margin-bottom:.7rem">
        <span class="etk-ikon" style="width:60px;height:60px;font-size:2.1rem" aria-hidden="true">${a.emoji}</span>
        <div><h2 style="line-height:1.2">${a.title}</h2>
        <p style="font-size:var(--t-sm);font-weight:700;color:var(--muted);margin-top:.2rem">${[a.dur+' dk', this._CatLabels[a.category], this._DiffLabels[a.difficulty]].filter(Boolean).join(' · ')}</p></div>
      </div>
      <p style="font-size:var(--t-lg);line-height:1.55;color:var(--text2);margin-bottom:1rem">${a.desc}</p>
      ${done ? `<div class="kutu" style="background:var(--teal-a)"><h3>✓ Yaptınız</h3><p>${this._growthFor(a)}</p></div>` : ''}

      ${a.materials.length?`<div class="kutu"><h3>Gerekenler</h3><p>${a.materials.join(', ')}</p>
        ${a.sesAlt?`<p style="font-size:var(--t-sm);margin-top:.4rem"><strong>Yoksa:</strong> ${a.sesAlt}</p>`:''}</div>`
        : a.sesAlt?`<div class="kutu"><h3>Malzeme yoksa</h3><p>${a.sesAlt}</p></div>`:''}
      ${malzemeler(id).length ? `<div class="mlz-satir"><span>🖨️ Yazdırıp kullanın:</span>${malzemeler(id).map(k=>`<a href="${MALZEME_YOL}${k}.pdf" target="_blank" rel="noopener">${MALZEME[k].ad}</a>`).join('')}</div>` : ''}
      ${ETK_DIKKAT[id] ? `<p class="dikkat"><strong>Dikkat:</strong> ${ETK_DIKKAT[id]}</p>` : ''}

      <h3 style="font-size:var(--t-lg);margin:0 0 .6rem">Nasıl yapılır?</h3>
      ${ETK_CIZIM[id] ? (([c, y])=>`<figure class="etk-cizim">${c}<figcaption>${y}</figcaption></figure>`)(ETK_CIZIM[id]()) : ''}
      <ol class="adimlar">${a.steps.map(s=>`<li>${s}</li>`).join('')}</ol>

      <div class="kutu" style="background:var(--amber-a)"><h3>💡 İpucu</h3><p>${a.tip}</p></div>
      ${this._duzeyKutusu(id)}
      ${this._renderQuestionPrompts(a)}
      ${kucuk('🧠','Neden işe yarar?',this._factFor(a)+(ETK_KAYNAK[id]?`<small class="kaynak">Etkinliğin kaynağı: ${this._esc(ETK_KAYNAK[id])}</small>`:''))}
      ${ProgramView.activityBox(this, a)}
      <label for="etk-not" style="font-size:var(--t-md);font-weight:800;display:block;margin:1.1rem 0 .4rem">Gözlem notunuz <span style="font-weight:600;color:var(--muted)">(isterseniz)</span></label>
      <textarea id="etk-not" class="input" placeholder="Nasıl geçti? Çocuğunuz ne söyledi?" style="min-height:84px;resize:vertical" oninput="App._saveNote('${id}',this.value)">${this._esc(App._getNote(id)||'')}</textarea>
    `;

    const footer = `
      <div class="modal-footer-row" style="flex-wrap:wrap;gap:.4rem">
        <button class="btn btn-ghost" onclick="App._closeModal()" aria-label="Kapat">Kapat</button>
        <button id="act-fav-btn" class="btn btn-soft" onclick="App._toggleFavorite('${id}')"
          aria-label="${this._isFavorite(id)?'Favoriden çıkar':'Favorilere ekle'}"
          aria-pressed="${this._isFavorite(id)?'true':'false'}"
          title="${this._isFavorite(id)?'Favoriden çıkar':'Favorilere ekle'}"
          style="flex:0 0 auto;min-width:48px;font-size:1.1rem">
          <span aria-hidden="true">${this._isFavorite(id)?'⭐':'☆'}</span>
        </button>
        <button class="btn btn-soft" onclick="App._shareActivityOnWhatsApp('${id}')" aria-label="WhatsApp’ta paylaş" title="WhatsApp’ta paylaş" style="flex:0 0 auto;min-width:48px">
          <span aria-hidden="true">📤</span>
        </button>
        ${!c ? `<button class="btn btn-primary" onclick="App._closeModal();App.beginFree()">Çocuğuma göre öner</button>` : done
          ? `<button class="btn btn-soft" onclick="App._complete('${id}')">✓ Yeniden yaptık</button>`
          : `<button class="btn btn-primary" onclick="App._complete('${id}')" aria-label="Etkinliği tamamla">✓ Tamamladım</button>`
        }
      </div>
    `;

    this._openModal(body, footer);
  }

  /* ══════════════════════════════════════════════
     E — Telemetry (yerel, sunucusuz)
     Sadece localStorage’da sayaç tutar. Hiçbir yere gönderilmez.
     Kullanım:
       _trackEvent('activity_open', 'a01')
       _trackEvent('activity_complete', 'a01')
       _trackEvent('share_whatsapp', 'a01')
     _getPopularActivities() en çok açılan aktiviteleri döndürür.
  ══════════════════════════════════════════════ */

  _trackEvent(event, id){
    try{
      const stats = this._storage.get('telemetry', { open:{}, complete:{}, share:{} });
      const bucket = event === 'activity_complete' ? 'complete'
                   : event === 'share_whatsapp'    ? 'share'
                   : 'open';
      stats[bucket][id] = (stats[bucket][id] || 0) + 1;
      stats.lastUpdated = new Date().toISOString();
      this._storage.set('telemetry', stats);
    }catch(_){ /* sessiz fail */ }
  }

  _getPopularActivities(limit = 3){
    const stats = this._storage.get('telemetry', { open:{}, complete:{}, share:{} });
    // Skor: complete × 3 + open × 1 + share × 2
    const scores = {};
    Object.entries(stats.open || {}).forEach(([id,n]) => { scores[id] = (scores[id]||0) + n; });
    Object.entries(stats.complete || {}).forEach(([id,n]) => { scores[id] = (scores[id]||0) + n * 3; });
    Object.entries(stats.share || {}).forEach(([id,n]) => { scores[id] = (scores[id]||0) + n * 2; });
    return Object.entries(scores)
      .sort((a,b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id, score]) => ({ id, score, activity: this._repo.byId(id) }))
      .filter(x => x.activity);
  }


  /* ══════════════════════════════════════════════
     C — WhatsApp paylaşım (Türkiye’de %97+ penetrasyon)
     wa.me deeplink ile etkinlik özetini paylaşmak için yeni
     bir mesaj penceresi açar. Herhangi bir server veya API
     gerektirmez — doğal tarayıcı yönlendirmesi.
  ══════════════════════════════════════════════ */
  _shareActivityOnWhatsApp(id){
    const a = this._repo.byId(id); if(!a) return;
    const catLabel = this._CatLabels[a.category] || '';
    const parts = [
      `${a.emoji} *${a.title}*`,
      '',
      a.desc,
      '',
      `⏱ ${a.dur} dk · ${catLabel}`,
      `🧺 Gerekenler: ${a.materials.join(', ')}`,
      ...(ETK_DIKKAT[id] ? [`⚠️ Dikkat: ${ETK_DIKKAT[id]}`] : []),
      '',
      '📝 *Nasıl yapılır?*',
      ...a.steps.map((s, i) => `${i+1}. ${s}`),
      '',
      '💡 ' + a.tip,
      ...(ETK_DUZEY[id] ? ['', `🙂 Zor geldiyse: ${ETK_DUZEY[id][0]}`, `🚀 Kolay geldiyse: ${ETK_DUZEY[id][1]}`] : []),
      '',
      '— ABMATO · Anne-Baba Matematik Okulu',
      'https://abmato.com/etkinlikler/' + id,
    ];
    const text = parts.join('\n');
    const url = 'https://wa.me/?text=' + encodeURIComponent(text);
    // Yeni pencerede aç
    try{
      window.open(url, '_blank', 'noopener,noreferrer');
      // Telemetry — paylaşım sayacı
      if(typeof this._trackEvent === 'function') this._trackEvent('share_whatsapp', id);
      this._toast('WhatsApp’ta paylaşılıyor…', 'ok');
    }catch(err){
      this._toast('Paylaşım açılamadı', 'err');
    }
  }

  _complete(id){
    const p=this._parent; if(!p) return;
    const child=this._getChild(); if(!child) return;
    const iki = document.getElementById('kardes-yapti')?.checked && this._filter.kardes; // birlikte yapan kardeş
    const kr = iki && p.children.find(x=>x.id===iki && !(x.completedActivities||[]).includes(id));
    if(kr){ kr.completedActivities = [...(kr.completedActivities||[]), id]; this._storage.set('parent', p); }
    if((child.completedActivities||[]).includes(id)){ // yeniden yapılan etkinlik de haftaya sayılır
      this._bugunIsle('etkinlik', id); this._closeModal(); this._toast('Yeniden yaptınız, haftanıza eklendi ✓','ok');
      if(this._activeView==='dashboard') this._renderDash(); else if(this._activeView==='progress') this.show('progress');
      return;
    }

    // Telemetry — tamamlama
    this._trackEvent('activity_complete', id);

    const updChild = {...child, completedActivities:[...(child.completedActivities||[]), id]};
    const updParent = {...p, children:p.children.map(c=>c.id===child.id?updChild:c)};
    this._parent = updParent;

    // Badges
    const newBadges = this._badgeEng.evaluate(updParent, updChild);
    if(newBadges.length){
      this._parent = {...updParent, badges:[...(updParent.badges||[]), ...newBadges]};
    }
    this._storage.set('parent', this._parent);

    // R5 — Haftalık ritim kaydı (streak yerine)
    this._bugunIsle('etkinlik', id);
    const rhythm = this._streakSvc.getWeeklyProgress();

    this._closeModal();

    if(newBadges.length){
      this._confetti();
      setTimeout(()=>this._badgeModal(newBadges[0]), 350);
    } else if(rhythm.thisWeekCount >= rhythm.goal){
      this._toast(`🌟 Bu haftaki hedefinize ulaştınız (${rhythm.thisWeekCount} gün)`, 'ok');
    } else if(rhythm.thisWeekCount === rhythm.goal - 1){
      this._toast(`Etkinlik tamamlandı 🎉`, 'ok');
    } else {
      this._toast(`Etkinlik tamamlandı 🎉 (bu hafta ${rhythm.thisWeekCount} gün)`, 'ok');
    }

    // Zorluk geri bildirimi iste (3. etkinlikten sonra, her 3'te bir)
    const totalDone = updChild.completedActivities.length;
    if(totalDone >= 2 && totalDone % 3 === 0){
      setTimeout(()=>this._askDifficulty(id), 1200);
    }

    if(this._activeView==='dashboard') this._renderDash();
    if(this._activeView==='activities') this._renderActs();
    if(this._activeView==='progress') this._renderProgress();
  }

  _askDifficulty(actId){
    this._openModal(`
      <div class="center" style="margin-bottom:1rem">
        <div style="font-size:2.5rem;margin-bottom:.4rem">🎯</div>
        <h3>Bu etkinlik nasıldı?</h3>
        <p class="muted" style="font-size:var(--t-md);margin-top:.3rem">Cevabınız bir sonraki öneriyi kişiselleştirmek için kullanılır.</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:.6rem">
        ${[
          {key:'easy', emoji:'😊', label:'Çok kolaydı, daha zorunu deneyelim'},
          {key:'ok',   emoji:'👍', label:'Tam uygundu, böyle devam'},
          {key:'hard', emoji:'😅', label:'Biraz zorlandık, daha kolay olsun'},
        ].map(o=>`
          <button style="display:flex;align-items:center;gap:.9rem;padding:.9rem 1.1rem;border:1px solid var(--border);border-radius:var(--r-md);background:var(--surface);cursor:pointer;transition:var(--t);text-align:left;width:100%"
            onmouseover="this.style.borderColor='var(--teal)'"
            onmouseout="this.style.borderColor='var(--border)'"
            onclick="App._saveDifficulty('${actId}','${o.key}')">
            <span style="font-size:1.6rem">${o.emoji}</span>
            <span style="font-size:var(--t-md);font-weight:700">${o.label}</span>
          </button>`).join('')}
      </div>
    `);
  }

  _saveDifficulty(actId, difficulty){
    this._adaptEng.recordFeedback(actId, difficulty);
    this._closeModal();
    const msgs = {
      easy:'Anladık! Bir sonraki önerimiz daha zorlayıcı olacak 💪',
      ok:'Mükemmel denge! Aynı seviyeye devam 🎯',
      hard:'Tamam, tempo biraz düşürelim 🌱',
    };
    this._toast(msgs[difficulty]||'Kaydedildi ✓','ok');
  }

  /* ══════════════════════════════════════════════
     TEACHER BRIDGE (Faz 2)
  ══════════════════════════════════════════════ */

  _renderTeacher(){
    const note  = this._teacherSvc.getWeeklyNote();
    const notes = this._teacherSvc.getMyNotes();
    document.getElementById('teacher-body').innerHTML=`
      <p style="font-size:var(--t-md);line-height:1.6;color:var(--text2);background:var(--raised);border-radius:var(--r-md);padding:.8rem 1rem;margin-bottom:1.3rem">
        Öğretmenle görüşmeden önce gözlemlerinizi ve sorularınızı burada toplayın. <strong>Notlar yalnız bu cihazda durur; öğretmene kendiliğinden gitmez.</strong> İsterseniz kopyalayıp kendiniz paylaşırsınız.
      </p>

      <div style="margin-bottom:1.5rem">
        <div class="sec-header"><span class="sec-title">📋 Bu hafta okulda ne işleniyor?</span></div>
        <div class="card"><div class="card-body">
          <label for="teacher-note-inp" style="display:block;font-size:var(--t-sm);color:var(--muted);margin-bottom:.45rem">Öğretmenden ya da çocuğunuzdan öğrendiğinizi yazın.</label>
          <textarea class="input" id="teacher-note-inp" maxlength="600" style="font-size:var(--t-md);min-height:74px">${this._esc(note?.text||'')}</textarea>
          <button class="btn btn-soft btn-sm btn-block" style="margin-top:.6rem" onclick="App._saveTeacherNote()">Kaydet</button>
        </div></div>
      </div>

      <div style="margin-bottom:1.5rem">
        <div class="sec-header"><span class="sec-title">💬 Öğretmenle paylaşacaklarım</span></div>
        <div class="card"><div class="card-body">
          <div id="teacher-notes" style="display:flex;flex-direction:column;gap:.5rem;margin-bottom:.9rem">
            ${notes.length?notes.map(n=>`
              <div style="display:flex;gap:.6rem;align-items:flex-start;background:var(--raised);border-radius:var(--r-md);padding:.65rem .8rem">
                <div style="flex:1;min-width:0">
                  <p style="font-size:var(--t-md);line-height:1.5;overflow-wrap:anywhere">${this._esc(n.text)}</p>
                  <span style="font-size:var(--t-xs);color:var(--muted)">${this._relTime(n.date)}</span>
                </div>
                <button onclick="App._deleteTeacherNote('${this._esc(n.id)}')" aria-label="Notu sil" style="background:none;border:none;cursor:pointer;font-size:1rem;min-width:40px;min-height:40px">🗑</button>
              </div>`).join('')
              :`<p class="muted" style="font-size:var(--t-md)">Henüz not yok. Örnek: “Toplarken hep baştan sayıyor. Sınıfta da böyle mi?”</p>`}
          </div>
          <label for="msg-inp" style="display:block;font-size:var(--t-sm);color:var(--muted);margin-bottom:.45rem">Yeni not</label>
          <div style="display:flex;gap:.6rem">
            <input class="input" id="msg-inp" maxlength="400" style="flex:1;min-width:0;padding:.65rem .9rem;font-size:var(--t-md)" onkeydown="event.key==='Enter'&&App._sendMsg()">
            <button class="btn btn-primary btn-sm" onclick="App._sendMsg()">Ekle</button>
          </div>
        </div></div>
      </div>

      <div style="margin-bottom:1.5rem">
        <div class="sec-header"><span class="sec-title">❓ Görüşmede sorabilirsiniz</span></div>
        <ul style="font-size:var(--t-md);line-height:1.65;padding-left:1.2rem;color:var(--text2)">
          <li>Çocuğum matematikte neyi rahat yapıyor, nerede takılıyor?</li>
          <li>Bu konuyu sınıfta hangi yöntemle işliyorsunuz?</li>
          <li>Evde ne yapmam, neyi size bırakmam iyi olur?</li>
        </ul>
      </div>

      <div style="display:flex;gap:.6rem">
        <button class="btn btn-soft" style="flex:1" onclick="App._shareTeacherNotes()">📋 Notları paylaş</button>
        <button class="btn btn-soft" style="flex:1" onclick="App._exportSummary()">🖨️ Özet yazdır</button>
      </div>
      <a class="satir" style="margin-top:1rem;text-decoration:none" href="https://abmato.com/ogretmenler" target="_blank" rel="noopener"><span aria-hidden="true">✉️</span><span><strong>Öğretmeninize önerin</strong><small>Sınıf grubuna gönderilecek hazır aile mesajları</small></span><span aria-hidden="true">›</span></a>
    `;
  }

  _saveTeacherNote(){
    const text = document.getElementById('teacher-note-inp')?.value.trim() || '';
    this._teacherSvc.setWeeklyNote(text);
    this._toast('Kaydedildi ✓','ok');
  }

  _deleteTeacherNote(id){
    this._teacherSvc.removeNote(id);
    this._renderTeacher();
  }

  async _shareTeacherNotes(){
    const note = this._teacherSvc.getWeeklyNote()?.text;
    const notes = this._teacherSvc.getMyNotes();
    if(!note && !notes.length){ this._toast('Önce bir not ekleyin','err'); return; }
    const text = [note?`Bu hafta okulda: ${note}`:'', notes.length?'Paylaşmak istediklerim:':'', ...notes.map(n=>'• '+n.text)].filter(Boolean).join('\n');
    try {
      if(navigator.share) await navigator.share({ title:'Öğretmenle görüşme notlarım', text });
      else { await navigator.clipboard.writeText(text); this._toast('Notlar kopyalandı ✓','ok'); }
    } catch(e){ if(e?.name!=='AbortError') this._toast('Paylaşılamadı','err'); }
  }

  _sendMsg(){
    const inp=document.getElementById('msg-inp'); if(!inp) return;
    const text=inp.value.trim(); if(!text) return;
    this._teacherSvc.addNote(text);
    inp.value='';
    // Badge check
    const p=this._parent;
    if(p){
      if(this._teacherSvc.getMyNotes().length===1){
        this._parent={...p,teacherMessages:[...(p.teacherMessages||[]),{date:new Date()}]};
        this._storage.set('parent',this._parent);
        const badges=this._badgeEng.evaluate(this._parent, this._getChild());
        if(badges.length){ this._parent={...this._parent,badges:[...(this._parent.badges||[]),...badges]}; this._storage.set('parent',this._parent); setTimeout(()=>this._badgeModal(badges[0]),600); }
      }
    }
    this._renderTeacher();
  }

  /* ══════════════════════════════════════════════
     WEEKLY PLANNER (Faz 2)
  ══════════════════════════════════════════════ */

  _renderPlanner(){
    const plan=this._plannerSvc.getWeekPlan();
    const done=new Set(this._getChild()?.completedActivities||[]);
    const todayIdx=(new Date().getDay()+6)%7; // Pzt=0
    const gunler=Object.keys(plan).filter(d=>this._repo.byId(plan[d])).sort((a,b)=>a-b);
    const biten=gunler.filter(d=>done.has(plan[d])).length;

    document.getElementById('planner-body').innerHTML=`
      <p style="font-size:var(--t-md);color:var(--text2);margin-bottom:1rem">Bir güne dokunup etkinlik seçin. Her günü doldurmanız gerekmez; haftada 2–3 gün yeter.</p>
      <div class="hafta">
        ${this._DAYS.map((d,i)=>{
          const act=plan[i]?this._repo.byId(plan[i]):null;
          return `<button class="hafta-gun${act?' dolu':''}${i===todayIdx?' bugun':''}" onclick="App._planDayClick(${i})" aria-label="${d}${i===todayIdx?', bugün':''}: ${act?this._esc(act.title):'boş, etkinlik seç'}">${d}<b aria-hidden="true">${act?act.emoji:'+'}</b></button>`;
        }).join('')}
      </div>

      <div class="baslik-satir"><h2>Bu haftanın planı</h2>${gunler.length?`<span style="font-size:var(--t-sm);font-weight:700;color:var(--muted)">${gunler.length} etkinliğin ${biten} tanesi bitti</span>`:''}</div>
      ${gunler.length?`<div class="etk-liste">${gunler.map(g=>{
          const a=this._repo.byId(plan[g]);
          return `<div style="display:flex;gap:.4rem;align-items:stretch">
            <button class="satir" onclick="App._openActivity('${a.id}')"><span aria-hidden="true">${a.emoji}</span><span><strong>${a.title}</strong><small>${this._DAYS[g]} · ${a.dur} dk${done.has(a.id)?' · ✓ Yaptınız':''}</small></span></button>
            <button class="btn-icon" onclick="App._removeFromPlan(${g})" aria-label="${this._DAYS[g]} gününden kaldır">✕</button></div>`;
        }).join('')}</div>`
        :`<div class="kutu" style="text-align:center"><h3>Henüz plan yok</h3><p style="margin-bottom:.8rem">İsterseniz çocuğunuza uygun bir haftayı biz önerelim.</p><button class="btn btn-primary" onclick="App.autoplan()">Bana bir hafta öner</button></div>`}
    `;
  }

  _planDayClick(dayIdx){
    const c=this._getChild(); if(!c) return;
    const acts=this._repo.byAgeGroup(c.ageGroup);
    this._openModal(`
      <h3 style="margin-bottom:1rem">${this._DAYS[dayIdx]} için etkinlik seç</h3>
      <div style="display:flex;flex-direction:column;gap:.55rem;max-height:55vh;overflow-y:auto">
        ${acts.map(a=>`
          <div style="display:flex;align-items:center;gap:.8rem;padding:.75rem;border:1px solid var(--border);border-radius:var(--r-md);cursor:pointer" onclick="App._assignToPlan(${dayIdx},'${a.id}')">
            <span style="font-size:1.6rem">${a.emoji}</span>
            <div><strong style="font-size:var(--t-lg)">${a.title}</strong><p class="muted" style="font-size:var(--t-sm)">⏱ ${a.dur} dk · ${this._CatLabels[a.category]}</p></div>
          </div>`).join('')}
      </div>
      <button class="btn btn-ghost btn-sm btn-block" style="margin-top:1rem" onclick="App._closeModal()">İptal</button>
    `);
  }

  _assignToPlan(dayIdx, actId){
    this._plannerSvc.setDayActivity(dayIdx, actId);
    const p=this._parent;
    if(p&&!(p.weeklyPlans||[]).length){ this._parent={...p,weeklyPlans:[{date:new Date()}]}; this._storage.set('parent',this._parent); }
    this._closeModal();
    this._toast('Plana eklendi ✓','ok');
    this._renderPlanner();
  }

  _removeFromPlan(dayIdx){ this._plannerSvc.clearDay(dayIdx); this._renderPlanner(); }

  autoplan(){
    const c=this._getChild(); if(!c) return;
    this._plannerSvc.autoGenerate(c);
    this._toast('Otomatik plan oluşturuldu ✨','ok');
    this._renderPlanner();
  }

  /* ══════════════════════════════════════════════
     PROGRESS (Faz 3)
  ══════════════════════════════════════════════ */

  _renderProgress(){
    if(!this._parent) return;
    const c=this._getChild(); if(!c) return;
    const done=(c.completedActivities||[]).filter(id=>this._repo.byId(id));
    const allActs = this._repo.byAgeGroup(c.ageGroup);
    const anx = this._anxInfo();
    const say = {}; done.forEach(id=>{ const k=this._repo.byId(id).category; say[k]=(say[k]||0)+1; });
    const denenen = Object.keys(this._CatLabels).filter(k=>say[k]).sort((a,b)=>say[b]-say[a]);
    const yeni = Object.keys(this._CatLabels).filter(k=>!say[k] && allActs.some(a=>a.category===k));
    const enCok = Math.max(1, ...Object.values(say));

    document.getElementById('prog-body').innerHTML=`
      ${this._renderWeeklyRhythmCard(this._streakSvc.getWeeklyProgress())}

      <button class="satir" style="margin-top:1rem" onclick="App._yolAc()"><span aria-hidden="true">🧭</span><span><strong>Öğrenme haritası</strong><small>Okul konularından hangilerini oynadınız, sırada ne var?</small></span></button>

      <div class="baslik-satir"><h2>${done.length ? `${this._esc(c.name)} ile ${done.length} etkinlik yaptınız` : 'İlk etkinliğiniz sizi bekliyor'}</h2></div>
      ${done.length ? `<div class="kutu" style="background:var(--surface);border:1px solid var(--border)">
          ${denenen.map(k=>`<div class="konu"><span>${this._CatEmoji[k]} ${this._CatLabels[k]}</span><b>${say[k]}</b><i style="width:${Math.round(say[k]/enCok*100)}%"></i></div>`).join('')}
        </div>`
        : `<div class="kutu"><p>Bitirdiğiniz etkinlikler burada konularına göre birikir. Kısa bir etkinlikle başlayın.</p>
          <button class="btn btn-primary" style="margin-top:.8rem" onclick="App.show('activities')">Etkinlik seç</button></div>`}

      ${yeni.length ? `<div class="baslik-satir"><h2>${done.length ? 'Henüz denemediğiniz konular' : 'Konulara göz atın'}</h2></div>
        <div class="secenek sar">${yeni.map(k=>`<button class="sec-dugme" onclick="App._katAc('${k}')">${this._CatEmoji[k]} ${this._CatLabels[k]}</button>`).join('')}</div>` : ''}

      ${done.length ? `<div class="baslik-satir"><h2>Son yaptıklarınız</h2></div>
        <div class="etk-liste">${done.slice().reverse().slice(0,8).map(id=>{
          const a=this._repo.byId(id);
          return `<button class="satir" onclick="App._openActivity('${id}')"><span aria-hidden="true">${a.emoji}</span><span><strong>${a.title}</strong><small>${this._CatLabels[a.category]}${this._getNote(id)?' · 📝 notunuz var':''}</small></span></button>`;
        }).join('')}</div>` : ''}

      <div class="baslik-satir"><h2>Matematikle aranız</h2></div>
      <button class="satir" onclick="App._openAnxAssessment()"><span aria-hidden="true">${anx.assessed?anx.emoji:'📝'}</span>
        <span><strong>${anx.assessed?anx.label:'Yanıtlanmadı'}</strong><small>${anx.assessed?anx.text+' Yeniden yanıtlayabilirsiniz.':'8 kısa soru, 2 dakika. Önerileri size göre düzenler.'}</small></span></button>
      <p style="font-size:var(--t-sm);color:var(--muted);line-height:1.6;margin-top:1.2rem">Bu sayfa birlikte yaptıklarınızı gösterir; çocuğunuzun düzeyini ölçmez.</p>
    `;
  }

  _katAc(k){ this._clearFilters(); this._filter.category = k; this.show('activities'); }


  async showShareProgress(){
    const c=this._getChild(); if(!c) return;
    const done=(c.completedActivities||[]).map(id=>this._repo.byId(id)).filter(Boolean);
    if(!done.length){ this._toast('Paylaşmak için önce bir etkinlik yapın'); return; }
    const text = `ABMATO ile evde ${done.length} matematik etkinliği yaptık. Son yaptıklarımız: ${done.slice(-3).reverse().map(a=>a.title).join(', ')}.\nhttps://abmato.com`;
    try {
      if(navigator.share) await navigator.share({ text });
      else window.open('https://wa.me/?text='+encodeURIComponent(text), '_blank', 'noopener');
    } catch(e) { /* kullanıcı vazgeçti */ }
  }

  /* ══════════════════════════════════════════════
     DYSCALCULIA MODULE (Faz 3)
  ══════════════════════════════════════════════ */

  _renderDysc(){
    const signals=[
      { level:'red',  text:'Sayı sırasını yaşına göre sık karıştırıyor (5, 6, 7 yerine 5, 7, 6)' },
      { level:'red',  text:'Küçük toplamaları uzun süredir her seferinde baştan sayarak buluyor' },
      { level:'red',  text:'Hangi sayının daha büyük olduğunu sık karıştırıyor' },
      { level:'yellow',text:'Rakamları ters yazıyor ya da 6 ile 9’u karıştırıyor (7 yaşa kadar sık görülür)' },
      { level:'yellow',text:'Basit toplama ve çıkarmada yaşıtlarından belirgin biçimde yavaş' },
      { level:'yellow',text:'Saati, takvimi kavramakta güçlük çekiyor' },
      { level:'yellow',text:'Para hesabında çok zorlanıyor' },
      { level:'green', text:'Sözle anlatılan problemi çözüyor, yazılı işlemde zorlanıyor' },
    ];
    const emojiMap={ red:'🔴', yellow:'🟡', green:'🟢' };
    const strategies=[
      { emoji:'🖐️', title:'Somut Nesnelerle Çalışın', desc:'Fasulye, taş, küp gibi nesneler soyut rakamların köprüsüdür. Önce nesneyle, sonra çizimle, en son sembolle çalışın.' },
      { emoji:'🎵', title:'Ritim ve Müzik Kullanın', desc:'Sayı şarkıları ve ritmik sayma, sayı sırasını yinelemenin eğlenceli bir yoludur.' },
      { emoji:'⏱️', title:'Zaman Baskısını Kaldırın', desc:'Süre vermeden çalışın. Çocuğun düşünmesi için bekleyin.' },
      { emoji:'📐', title:'Görsel Temsil Kullanın', desc:'Sayı doğrusu, onluk çerçeve ve çizimler sayıyı göz önüne getirir.' },
      { emoji:'🔄', title:'Tekrar ve Rutinle Pekiştirin', desc:'Kısa ve sık yineleme, uzun tek bir çalışmadan daha kolay sürer. Çocuk yorulunca bırakın.' },
      { emoji:'💬', title:'Öğretmenle İş Birliği Yapın', desc:'Öğretmene hangi konuda takıldığını ve sınıfta hangi yöntemin kullanıldığını sorun; evde aynı yoldan gidin.' },
    ];

    const el = document.getElementById('dysc-body'); if(!el) return;
    const bolum = (ikon, ad, alt, ic) => `<details class="bolum"><summary><span aria-hidden="true">${ikon}</span><span>${ad}<small>${alt}</small></span></summary><div>${ic}</div></details>`;
    const cag = this._getChild()?.ageGroup;
    const etk = this._repo.forDyscalculia().filter(a=>!cag || a.ageGroups.includes(cag));
    el.innerHTML=`
      <div class="kutu">
        <h3>Diskalkuli nedir?</h3>
        <p>Sayıları anlamada ve hesap yapmada süren, gelişimsel bir öğrenme güçlüğüdür. Tembellikle ya da zekâ düzeyiyle ilgisi yoktur. Kullanılan ölçüte göre çocukların yaklaşık %3–8’inde görülür.</p>
        <p style="margin-top:.5rem"><strong>Zorlanan her çocukta diskalkuli yoktur; ama zorlanan her çocuk destek alabilir. Destek için tanı beklenmez.</strong></p>
      </div>
      ${bolum('👀','Nelere dikkat edeyim?','Hangi işaret ne anlama gelir?',`<div style="display:flex;flex-direction:column;gap:.5rem">
          ${signals.map(s=>'<div class="dysc-signal '+s.level+'">'
            +'<span style="font-size:.9rem;flex-shrink:0;margin-top:.05rem">'+emojiMap[s.level]+'</span>'
            +'<span>'+s.text+'</span>'
            +'</div>').join('')}
        </div>
        <p class="muted" style="font-size:var(--t-sm);margin-top:.7rem">🟢 Tek başına anlam taşımaz · 🟡 Gözlemeyi sürdürün · 🔴 Sürüyorsa öğretmeniyle görüşün</p>`)}
      ${bolum('📋','Yaşına göre gözlem listesi','Son iki ayda gördüklerinizi işaretleyin',this._renderDyscChecklist())}
      ${bolum('💭','Üç soruluk gözlem','Çocuğunuzla birlikte, 2 dakika',`<div class="card">
          <div class="card-body" style="padding:var(--s-lg)">
            <p style="font-size:var(--t-md);line-height:1.55;color:var(--muted);margin-bottom:1rem">Bu oyunu <strong>çocuğunuzla birlikte</strong> oynayın. Gözlemlerinizi işaretleyin. Bu üç soru tanı koymaz; yalnız gözleminizi not etmenize yardım eder.</p>
            <div id="dysc-game-container">
              <div id="dysc-game-step-0" style="display:block">
                <div style="background:var(--raised);border-radius:var(--r-lg);padding:var(--s-lg);margin-bottom:.9rem;text-align:center">
                  <div style="font-size:3rem;margin-bottom:.5rem">●  ●  ●</div>
                  <p style="font-weight:700;margin-bottom:.3rem">Kaç nokta var?</p>
                  <p class="muted" style="font-size:var(--t-md)">Çocuğunuza sorun. "Say" demeden yalnız "Kaç tane?" deyin.</p>
                </div>
                <p style="font-size:var(--t-md);font-weight:700;margin-bottom:.6rem">Çocuğunuz ne yaptı?</p>
                <div style="display:flex;flex-direction:column;gap:.5rem" id="dysc-opts-0">
                  ${[
                    {v:'ok', label:'Hemen "3" dedi'},
                    {v:'count', label:'Tek tek saydı (küçük yaşta olağan)'},
                    {v:'wrong', label:'Yanlış söyledi veya çok zorlandı'},
                  ].map(o=>`<button style="display:flex;align-items:center;gap:.75rem;padding:var(--s-sm) var(--s-md);border:1px solid var(--border);border-radius:var(--r-md);background:var(--surface);cursor:pointer;text-align:left;width:100%;transition:var(--t)" onclick="App._dyscGameNext(0,'${o.v}')">
                    <span style="font-size:1.3rem">${o.v==='ok'?'😊':o.v==='count'?'🤔':'💭'}</span>
                    <span style="font-size:var(--t-md)">${o.label}</span>
                  </button>`).join('')}
                </div>
              </div>

              <div id="dysc-game-step-1" style="display:none">
                <div style="background:var(--raised);border-radius:var(--r-lg);padding:var(--s-lg);margin-bottom:.9rem;text-align:center">
                  <div style="font-size:1.8rem;letter-spacing:.3rem;font-weight:900">6  9</div>
                  <p style="font-weight:700;margin-top:.5rem;margin-bottom:.3rem">Hangi rakam daha büyük?</p>
                  <p class="muted" style="font-size:var(--t-md)">Gösterin, birlikte bakın.</p>
                </div>
                <p style="font-size:var(--t-md);font-weight:700;margin-bottom:.6rem">Çocuğunuz ne yaptı?</p>
                <div style="display:flex;flex-direction:column;gap:.5rem">
                  ${[
                    {v:'ok',    label:'Hızlıca doğru cevap verdi'},
                    {v:'slow',  label:'Doğru ama uzun sürdü / emin olamadı'},
                    {v:'wrong', label:'6 ve 9’u karıştırdı veya yanlış seçti'},
                  ].map(o=>`<button style="display:flex;align-items:center;gap:.75rem;padding:var(--s-sm) var(--s-md);border:1px solid var(--border);border-radius:var(--r-md);background:var(--surface);cursor:pointer;text-align:left;width:100%;transition:var(--t)" onclick="App._dyscGameNext(1,'${o.v}')">
                    <span style="font-size:1.3rem">${o.v==='ok'?'😊':o.v==='slow'?'🤔':'💭'}</span>
                    <span style="font-size:var(--t-md)">${o.label}</span>
                  </button>`).join('')}
                </div>
              </div>

              <div id="dysc-game-step-2" style="display:none">
                <div style="background:var(--raised);border-radius:var(--r-lg);padding:var(--s-lg);margin-bottom:.9rem;text-align:center">
                  <p style="font-size:1.3rem;font-weight:900">3 + 2 = ?</p>
                  <p class="muted" style="font-size:var(--t-md);margin-top:.4rem">Sözle sorun. İsterse parmaklarını kullansın.</p>
                </div>
                <p style="font-size:var(--t-md);font-weight:700;margin-bottom:.6rem">Çocuğunuz ne yaptı?</p>
                <div style="display:flex;flex-direction:column;gap:.5rem">
                  ${[
                    {v:'ok',    label:'Hızlı / parmak kullanmadan doğru'},
                    {v:'count', label:'Parmakla sayarak buldu (birçok çocukta olağan)'},
                    {v:'wrong', label:'Parmak saymasına rağmen yanlış / çok uzun sürdü'},
                  ].map(o=>`<button style="display:flex;align-items:center;gap:.75rem;padding:var(--s-sm) var(--s-md);border:1px solid var(--border);border-radius:var(--r-md);background:var(--surface);cursor:pointer;text-align:left;width:100%;transition:var(--t)" onclick="App._dyscGameNext(2,'${o.v}')">
                    <span style="font-size:1.3rem">${o.v==='ok'?'😊':o.v==='count'?'🤔':'💭'}</span>
                    <span style="font-size:var(--t-md)">${o.label}</span>
                  </button>`).join('')}
                </div>
              </div>

              <div id="dysc-game-result" style="display:none;text-align:center;padding:var(--s-lg)">
                <div id="dysc-result-icon" style="font-size:3.5rem;margin-bottom:.5rem"></div>
                <h3 id="dysc-result-title" style="margin-bottom:.5rem"></h3>
                <p id="dysc-result-text" style="font-size:var(--t-md);line-height:1.65;color:var(--muted)"></p>
                <button class="btn btn-ghost btn-sm" style="margin-top:.9rem" onclick="App._resetDyscGame()">Tekrar Oyna</button>
              </div>
            </div>
          </div>
        </div>`)}
      ${bolum('🔍','En çok nerede zorlanıyor?','Dört alan, her birine bir öneri',`<p class="muted" style="font-size:var(--t-sm);margin-bottom:.85rem;line-height:1.6">Güçlük her çocukta aynı görünmez. Aşağıdaki dört alan birbirini dışlamaz; tanı ya da alt tip değildir, evde nereden başlayacağınıza yardım eder.</p>
        <div style="display:flex;flex-direction:column;gap:.7rem;margin-bottom:1rem">
          ${[
            { icon:'🔢', baslik:'Sayı hissi', renk:'var(--blue)',
              belirtiler:'Nesneleri saymakta güçlük, büyüklük karşılaştırmasında tutarsızlık.',
              yaklasim:'Beşlik ve onluk kart, sayı doğrusu, az sayıda nesneyi bir bakışta görme oyunları.' },
            { icon:'⚡', baslik:'Toplama ve çarpma bilgilerini hatırlama', renk:'var(--teal)',
              belirtiler:'4+3 gibi küçük toplamaları her seferinde sayarak çözüyor.',
              yaklasim:'Ezberleme değil strateji: katlar, 10’a tamamlama, sayı ailesi oyunları.' },
            { icon:'🧠', baslik:'Adımları akılda tutma', renk:'var(--purple)',
              belirtiler:'Adım adım işlemlerde ara sonuçları unutuyor, "ne soruluyordu?" diyor.',
              yaklasim:'Görsel destekler — kağıda yaz, adımları parçala, tek anda tek işlem.' },
            { icon:'📍', baslik:'Sayı doğrusu ve konum', renk:'var(--teal-d)',
              belirtiler:'Sayıların sayı doğrusundaki yerini tahmin etmekte zorlanıyor.',
              yaklasim:'Yere büyük sayı doğrusu çiz, sayıları hareketle ilişkilendir.' },
          ].map(t=>`
            <div style="border:1px solid var(--border);border-radius:var(--r-md);overflow:hidden">
              <div style="padding:.6rem .9rem;background:var(--raised);border-bottom:1px solid var(--border);display:flex;align-items:center;gap:.5rem">
                <span style="font-size:1.2rem">${t.icon}</span>
                <strong style="font-size:var(--t-md);color:var(--text)">${t.baslik}</strong>
              </div>
              <div style="padding:.65rem .9rem">
                <p style="font-size:var(--t-sm);color:var(--muted);margin-bottom:.3rem"><strong style="color:var(--text)">Nasıl görünür:</strong> ${t.belirtiler}</p>
                <p style="font-size:var(--t-sm);line-height:1.55"><strong>Ne yapın:</strong> ${t.yaklasim}</p>
              </div>
            </div>
          `).join('')}
        </div>
        <div style="background:var(--amber-a);border-radius:var(--r-md);padding:.75rem .9rem;border:1px solid var(--border);margin-bottom:1.4rem">
          <p style="font-size:var(--t-sm);line-height:1.65">⚠️ <strong>Önemli:</strong> Bu rehber bilgi verir, tanı koymaz. Güçlük sürüyorsa önce sınıf öğretmeni ve okul rehber öğretmeniyle görüşün. RAM eğitsel değerlendirme yapar; tıbbi tanıyı hekim koyar.</p>
        </div>`)}
      ${bolum('🛠️','Evde ne yapabilirim?','Altı basit yol',`<div style="display:flex;flex-direction:column;gap:.75rem">
          ${strategies.map(s=>`<div class="card card-sm">
            <div class="card-body" style="display:flex;gap:.9rem;align-items:flex-start">
              <span style="font-size:1.8rem;flex-shrink:0">${s.emoji}</span>
              <div><strong style="font-size:var(--t-lg)">${s.title}</strong><p style="font-size:var(--t-md);color:var(--muted);margin-top:.2rem;line-height:1.55">${s.desc}</p></div>
            </div>
          </div>`).join('')}
        </div>`)}
      ${bolum('🏛️','Kime başvurayım?','Öğretmen, okul rehberliği ve RAM',`<p style="font-size:var(--t-sm);line-height:1.55;color:var(--text2);margin-bottom:.8rem">
          Gözlemleriniz sürüyorsa önce <strong>sınıf öğretmeni ve okul rehberlik servisiyle</strong> görüşün. Rehberlik ve Araştırma Merkezine (RAM) okulun yönlendirmesiyle ya da doğrudan veli olarak başvurabilirsiniz. Değerlendirme ücretsizdir.
        </p>
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r-sm);padding:.65rem .8rem;margin-bottom:.8rem">
          <p style="font-size:var(--t-xs);font-weight:800;color:var(--muted);margin-bottom:.35rem">Süreç</p>
          <ol style="font-size:var(--t-sm);line-height:1.6;padding-left:1.1rem;color:var(--text2);margin:0">
            <li>Gözlemlerinizi not edin, öğretmeniyle konuşun</li>
            <li>Randevu yolunu, belgeleri ve süreyi bağlı olduğunuz RAM’den öğrenin</li>
            <li>RAM’de Özel Eğitim Değerlendirme Kurulu eğitsel değerlendirme yapar</li>
            <li>Karara göre okulda destek planlanır; tıbbi tanıyı hekim koyar</li>
          </ol>
        </div>
        <button class="btn btn-soft btn-block" style="font-size:var(--t-md)" onclick="App.show('teacher')">🤝 Öğretmenle görüşme notu hazırla</button>
        <p style="font-size:var(--t-xs);color:var(--muted);margin-top:.55rem;line-height:1.5">
          Bu uygulama tanı koymaz. RAM, MEB’e bağlı resmi bir değerlendirme kurumudur. Başvuru zorunlu değildir.
        </p>`)}

      <div class="baslik-satir"><h2>Birlikte oynayın</h2></div>
      <button class="satir" onclick="App.show('games')"><span aria-hidden="true">🎮</span><span><strong>Kısa sayı oyunları</strong><small>Karşılaştırma, bir bakışta görme, sayı doğrusu</small></span></button>

      <div class="baslik-satir"><h2>Somut malzemeli etkinlikler</h2></div>
      <div class="etk-liste">${etk.slice(0,4).map(a=>this._actCard(a)).join('')}</div>
      ${etk.length > (4) ? `<button class="btn btn-ghost btn-block" style="margin-top:.8rem" onclick="this.previousElementSibling.innerHTML=App._dyscEtk();this.remove()">Hepsini göster (${etk.length})</button>` : ''}

      <button class="btn btn-soft btn-block" style="margin-top:1.4rem" onclick="App._completeDyscModule()">Rehberi okudum ✓</button>
    `;
    // Oyun state sıfırla
    this._dyscGameAnswers = [];
  }

  _dyscEtk(){
    const cag = this._getChild()?.ageGroup;
    return this._repo.forDyscalculia().filter(a=>!cag || a.ageGroups.includes(cag)).map(a=>this._actCard(a)).join('');
  }

  _dyscGameNext(stepIdx, answer){
    if(!this._dyscGameAnswers) this._dyscGameAnswers = [];
    this._dyscGameAnswers.push(answer);

    const nextStep = stepIdx + 1;
    const current = document.getElementById(`dysc-game-step-${stepIdx}`);
    if(current) current.style.display = 'none';

    if(nextStep <= 2){
      const next = document.getElementById(`dysc-game-step-${nextStep}`);
      if(next) next.style.display = 'block';
    } else {
      // Sonucu hesapla
      const warningCount = this._dyscGameAnswers.filter(a=>a==='wrong').length;
      const slowCount = this._dyscGameAnswers.filter(a=>a==='slow' || a==='count').length;
      const resultEl = document.getElementById('dysc-game-result');
      const iconEl = document.getElementById('dysc-result-icon');
      const titleEl = document.getElementById('dysc-result-title');
      const textEl = document.getElementById('dysc-result-text');

      if(resultEl) resultEl.style.display = 'block';

      if(warningCount === 0 && slowCount < 2){
        if(iconEl) iconEl.textContent = '🌟';
        if(titleEl) titleEl.textContent = 'Bu üç soruda zorlanmadı';
        if(textEl) textEl.textContent = 'Günlük etkinliklerle devam edin. Üç soru tek başına bir sonuç göstermez.';
      } else if(warningCount <= 1){
        if(iconEl) iconEl.textContent = '🟡';
        if(titleEl) titleEl.textContent = 'Biraz daha gözlemleyin';
        if(textEl) textEl.textContent = 'Saymak ya da yavaş düşünmek birçok çocukta olağandır. Günlük hayatta da benzer güçlük görüyorsanız not alın ve öğretmeniyle paylaşın.';
      } else {
        if(iconEl) iconEl.textContent = '💙';
        if(titleEl) titleEl.textContent = 'Öğretmeniyle konuşmaya değer';
        if(textEl) textEl.textContent = 'Üç soru bir sonuç göstermez ve tanı koymaz. Benzer güçlükleri günlük hayatta da sık görüyorsanız sınıf öğretmeni ve okul rehber öğretmeniyle görüşün.';
      }
      // v4: skorları subtype profiline aktar
      try { this._persistMiniGameToSubtype(); } catch(e) { /* sessiz */ }
    }
  }

  _resetDyscGame(){
    this._dyscGameAnswers = [];
    ['step-0','step-1','step-2'].forEach((s,i)=>{
      const el = document.getElementById(`dysc-game-${s}`);
      if(el) el.style.display = i===0?'block':'none';
    });
    const result = document.getElementById('dysc-game-result');
    if(result) result.style.display = 'none';
  }

  _dyscCheck(){
    // Artık oyun tabanlı _dyscGameNext kullanıyor — eski metod geriye dönük uyumluluk için kaldı
    this._toast('Mini tarama oyununu deneyin ↑','ok');
  }

  /* ══════════════════════════════════════════════
     DİJİTAL SUBİTİZİNG OYUNU (Dehaene Number Race ilhamlı)
     Kanıt: Wilson ve ark. 2006 — 5 hafta × 4 gün × 30 dk
     protokolünde subitizing hızı birkaç yüz ms artıyor.
     Bu bir tarama değil, çocukla ebeveynin birlikte
     oynayacağı kısa bir pratik oyunudur.
  ══════════════════════════════════════════════ */

  _renderOyunlar(){
    const el = document.getElementById('games-body'); if(!el) return;
    const sinif = OyunView.varsayilan(this), c = this._getChild();
    const o = (ikon,ad,ne,is) => `<button class="arac" onclick="${is}"><span aria-hidden="true">${ikon}</span><strong>${ad}</strong><small>${ne}</small></button>`;
    el.innerHTML = `
      <p class="rhb-giris">Çocuğunuzla yan yana oynayın. Süre tutmayın; sıkılınca bırakın.</p>
      <div class="araclar iki birlikte">
        ${o('🎲','Sayı Yolu','2–4 kişilik kutu oyunu',"App.show('sayiyolu')")}
        ${o('🧮','Matematik Masası','Dokunarak kullanılan araçlar',"App._masaAc()")}
      </div>
      <button class="satir pr-ac" onclick="App.show('problem')"><span aria-hidden="true">📖</span><span><strong>Hikâye Problemleri</strong><small>Kaç geldi? Başta kaç vardı? Kim daha çok?</small></span></button>
      ${c ? YolView.kart(this) : ''}
      <div class="baslik-satir"><h2>${this._oyunSinifAdi(sinif)} oyunları</h2><button class="baglanti" onclick="App._okulOyunlari('${sinif}')">Hepsi →</button></div>
      <div class="oyun-izgara">${BugunView.siradakiOyunlar(this, 9).map((x)=>OyunView.kutu(this, x.kod, x.yas)).join('')}</div>
      <div class="baslik-satir"><h2>Sayı duygusu</h2></div>
      <div class="araclar iki">
        ${o('⚖️','Hangisi Büyük?','İki miktarı karşılaştırma',"App.show('magnitude')")}
        ${o('🎲','Bir Bakışta Kaç?','Zar, parmak, onluk kart',"App.show('struct-sub')")}
        ${o('🎯','Kaç Nokta?','Dağınık noktaları görme',"App._oyunAc('sub')")}
        ${o('📏','Sayı Doğrusu','Sayının yerini tahmin etme',"App._oyunAc('nl')")}
        ${o('🧩','Toplama Kartları','Aralıklarla yineleme',"App.show('fact')")}
        ${o('🧠','Hafıza Blokları','Sırayı akılda tutma',"App.show('corsi')")}
      </div>
      <div class="baslik-satir"><h2>Ekransız</h2></div>
      <div class="etk-liste">
        <button class="satir" onclick="App.show('embodied')"><span aria-hidden="true">🚶</span><span><strong>Yer Sayı Doğrusu</strong><small>Yere çizin, yürüyerek sayın</small></span></button>
        <button class="satir" onclick="App.show('strategies')"><span aria-hidden="true">🛠️</span><span><strong>Stratejiler</strong><small>10’a tamamlama, araya ekleme, katlama</small></span></button>
      </div>
      <details class="bolum" style="margin-top:.8rem"><summary><span aria-hidden="true">🧭</span><span>Oyunlardan notlar</span></summary><div class="etk-liste">
        <button class="satir" onclick="App.show('subtype')"><span aria-hidden="true">🧭</span><span><strong>Nerede takılıyor?</strong><small>Oyunlardan toplanan notlar, tanı değildir</small></span></button>
        <button class="satir" onclick="App.show('errreport')"><span aria-hidden="true">🔍</span><span><strong>Yinelenen yanlışlar</strong><small>Ne yineleniyor, ne denenebilir?</small></span></button></div></details>
      <details class="bolum"><summary><span aria-hidden="true">🎓</span><span>Bu oyunların okuldaki karşılığı</span></summary><div>
        ${[['Hikâye Problemleri','oyun-problem'],['Hangisi Büyük?','oyun-magnitude'],['Bir Bakışta Kaç?','oyun-struct'],['Kaç Nokta?','oyun-sub'],['Sayı Doğrusu','oyun-nl'],['Toplama Kartları','oyun-fact'],['Yer Sayı Doğrusu','yer-dogrusu']].map(([ad,k]) => `<h3 style="font-size:var(--t-md);margin:.7rem 0 .1rem">${ad}</h3>${ProgramView.bagListe(this, ICERIK_PROG[k])}`).join('')}
        <p class="prog-not">Hafıza Blokları sırayı akılda tutma oyunudur; matematik programında doğrudan bir karşılığı yoktur.</p></div></details>`;
  }

  /** Kaç Nokta ve Sayı Doğrusu: aynı kart hem oyunlar hem çocuk ekranına çizilir. */
  _oyunCiz(gameId, bodyId, geri){
    ['games-body','kids-body'].forEach(i=>{ const e=document.getElementById(i); if(e && i!==bodyId) e.innerHTML=''; }); // aynı id iki kez bulunmasın
    const el = document.getElementById(bodyId); if(!el) return;
    el.innerHTML = `<button class="baglanti" style="margin-bottom:.6rem" onclick="App.show('${geri}')">← Oyunlar</button>`
      + (gameId==='nl' ? this._renderNumberLineGame() : this._renderSubitizingGame());
    el.scrollTo?.(0,0);
  }
  _oyunAc(gameId){ this._oyunCiz(gameId,'games-body','games'); }

  _renderSubitizingGame(){
    return `
      <div style="margin-bottom:1.4rem">
        <div class="sec-header"><span class="sec-title">Kaç Nokta?</span></div>
        <p class="muted" style="font-size:var(--t-sm);margin-bottom:.85rem;line-height:1.6">
          Az sayıda nesneyi saymadan, bir bakışta görme oyunu. Noktalar kısa süre görünür; çocuğunuz kaç tane gördüğünü söylesin.
        </p>
        <div class="card">
          <div class="card-body" style="text-align:center">
            <div id="sub-score" style="font-size:var(--t-sm);color:var(--muted);margin-bottom:.4rem">Tur: <strong id="sub-turn">0</strong> · Doğru: <strong id="sub-correct">0</strong><span hidden id="sub-fast"></span></div>
            <div id="sub-dots-container" style="min-height:120px;background:var(--raised);border-radius:var(--r-md);padding:1rem;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">
              <div id="sub-message" style="font-size:var(--t-md);color:var(--muted);line-height:1.5">Başlamak için "Başla" düğmesine basın.<br><span style="font-size:var(--t-xs)">1–9 arası rastgele noktalar gösterilecek.</span></div>
            </div>
            <div id="sub-options" style="display:none;flex-wrap:wrap;gap:.35rem;justify-content:center;margin-top:.7rem"></div>
            <div id="sub-feedback" style="display:none;font-size:var(--t-md);font-weight:700;margin-top:.55rem;min-height:1.5rem"></div>
            <div style="display:flex;gap:.45rem;justify-content:center;margin-top:.75rem">
              <button id="sub-start-btn" class="btn btn-primary btn-sm" onclick="App._subStart()">Başla →</button>
              <button id="sub-reset-btn" class="btn btn-ghost btn-sm" onclick="App._subReset()" style="display:none">Sıfırla</button>
            </div>
            <p class="muted" style="font-size:var(--t-xs);margin-top:.55rem;line-height:1.5">
              Yavaş düşünmek sorun değil. Sayarak bulduysa “Nasıl gördün?” diye sorun.
            </p>
          </div>
        </div>
      </div>
    `;
  }

  _subStart(){
    // Oyun durumu
    this._sub = { turn:0, correct:0, fast:0, current:null, showTime:0, maxTurns:8 };
    document.getElementById('sub-start-btn').style.display = 'none';
    document.getElementById('sub-reset-btn').style.display = 'inline-flex';
    document.getElementById('sub-options').style.display = 'flex';
    this._subNextRound();
  }

  _subNextRound(){
    if(this._sub.turn >= this._sub.maxTurns){
      this._subFinish();
      return;
    }
    this._sub.turn++;
    this._updateSubHud();
    // Rastgele 1–9 arası sayı
    const n = 1 + Math.floor(Math.random() * 9);
    this._sub.current = n;
    this._sub.showTime = Date.now();

    // Nokta render et — rastgele ama çakışmayan yerleşim
    const container = document.getElementById('sub-dots-container');
    if(!container) return;
    const dotsHtml = this._subRenderDots(n);
    container.innerHTML = dotsHtml;

    // Seçenekleri oluştur — doğru cevap + 3 yakın yanlış
    const options = new Set([n]);
    while(options.size < 4){
      const delta = (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3));
      const candidate = Math.max(1, Math.min(9, n + delta));
      options.add(candidate);
    }
    const shuffled = [...options].sort(() => Math.random() - .5);

    const optsEl = document.getElementById('sub-options');
    if(optsEl){
      optsEl.innerHTML = shuffled.map(v =>
        `<button class="btn btn-soft btn-sm" style="min-width:44px;font-size:var(--t-lg);font-weight:800" onclick="App._subAnswer(${v})">${v}</button>`
      ).join('');
    }
    const fb = document.getElementById('sub-feedback');
    if(fb){ fb.style.display = 'none'; fb.textContent = ''; }
  }

  // Rastgele yerleştirilmiş noktalar üretir
  _subRenderDots(n){
    const positions = [];
    const size = 18; // nokta çapı
    const maxAttempts = 80;
    for(let i=0; i<n; i++){
      let placed = false;
      for(let attempt=0; attempt<maxAttempts && !placed; attempt++){
        // yüzde cinsinden koordinat (container %100)
        const x = 10 + Math.random() * 80;
        const y = 10 + Math.random() * 80;
        // Çakışma kontrolü
        let ok = true;
        for(const p of positions){
          const dx = p.x - x, dy = p.y - y;
          if(Math.sqrt(dx*dx + dy*dy) < 15){ ok = false; break; }
        }
        if(ok){ positions.push({x,y}); placed = true; }
      }
      if(!placed){
        // Başarısızsa herhangi bir yere
        positions.push({ x: 10 + (i*12)%80, y: 20 + Math.floor(i/7)*25 });
      }
    }
    const dots = positions.map(p =>
      `<div style="position:absolute;left:${p.x}%;top:${p.y}%;width:${size}px;height:${size}px;border-radius:50%;background:var(--teal);box-shadow:0 2px 4px rgba(46,125,50,.3);transform:translate(-50%,-50%)"></div>`
    ).join('');
    return `<div style="position:relative;width:100%;height:120px">${dots}</div>`;
  }

  _subAnswer(val){
    if(!this._sub || !this._sub.current) return;
    const elapsed = Date.now() - this._sub.showTime;
    const isCorrect = (val === this._sub.current);
    const isFast = elapsed < 2000; // 2 saniyeden hızlıysa "subitizing" sayılır
    if(isCorrect){
      this._sub.correct++;
      if(isFast) this._sub.fast++;
    }
    // v4: hata desenleri & subtype skoru için logla
    try {
      this._errPatterns?.logAnswer({
        gameId:'subitizing-classic', q:`n=${this._sub.current}`,
        expected:this._sub.current, given:val, elapsedMs:elapsed,
      });
      if(!isCorrect) this._subtype?.addScores({ number_sense: 1 }, 'subitizing_classic');
    } catch(e) { /* sessiz */ }
    // Feedback
    const fb = document.getElementById('sub-feedback');
    if(fb){
      fb.style.display = 'block';
      if(isCorrect && isFast){
        fb.textContent = '✓ Bir bakışta gördün!';
        fb.style.color = 'var(--success)';
      } else if(isCorrect){
        fb.textContent = '✓ Doğru';
        fb.style.color = 'var(--teal-d)';
      } else {
        fb.textContent = `✗ Doğrusu: ${this._sub.current}`;
        fb.style.color = 'var(--danger)';
      }
    }
    this._updateSubHud();
    // Bir sonraki tur
    setTimeout(() => this._subNextRound(), 1100);
  }

  _updateSubHud(){
    const t = document.getElementById('sub-turn');
    const c = document.getElementById('sub-correct');
    const f = document.getElementById('sub-fast');
    if(t) t.textContent = this._sub.turn;
    if(c) c.textContent = this._sub.correct;
    if(f) f.textContent = this._sub.fast;
  }

  _subFinish(){
    const { correct, fast, maxTurns } = this._sub;
    const container = document.getElementById('sub-dots-container');
    const opts = document.getElementById('sub-options');
    if(opts) opts.style.display = 'none';
    const pct = Math.round((correct / maxTurns) * 100);
    const fastPct = Math.round((fast / maxTurns) * 100);

    let msg, emoji;
    if(correct >= 7 && fast >= 5){
      msg = 'Harika! Çoğunu bir bakışta gördü.';
      emoji = '🌟';
    } else if(correct >= 5){
      msg = 'İyi iş! Düzenli oyun ile daha da hızlanır.';
      emoji = '👍';
    } else {
      msg = 'Pratik ile iyileşir. Endişelenmeyin, bir hafta sonra tekrar deneyin.';
      emoji = '💪';
    }

    if(container){
      container.innerHTML = `
        <div style="text-align:center;padding:.5rem">
          <div style="font-size:2.5rem;margin-bottom:.3rem">${emoji}</div>
          <p style="font-size:var(--t-md);font-weight:700;margin-bottom:.4rem">${msg}</p>
          <p style="font-size:var(--t-sm);color:var(--muted);line-height:1.5">
            Doğru: <strong>${correct}/${maxTurns}</strong> (%${pct})<br>
            Hızlı tanıma: <strong>${fast}/${maxTurns}</strong> (%${fastPct})
          </p>
        </div>
      `;
    }
  }

  _subReset(){
    this._sub = null;
    const container = document.getElementById('sub-dots-container');
    if(container){
      container.innerHTML = `
        <div id="sub-message" style="font-size:var(--t-md);color:var(--muted);line-height:1.5">
          Başlamak için "Başla" düğmesine basın.<br>
          <span style="font-size:var(--t-xs)">1–9 arası rastgele noktalar gösterilecek.</span>
        </div>
      `;
    }
    const opts = document.getElementById('sub-options');
    if(opts){ opts.style.display = 'none'; opts.innerHTML = ''; }
    const fb = document.getElementById('sub-feedback');
    if(fb){ fb.style.display = 'none'; fb.textContent = ''; }
    const s = document.getElementById('sub-start-btn');
    if(s) s.style.display = 'inline-flex';
    const r = document.getElementById('sub-reset-btn');
    if(r) r.style.display = 'none';
    // HUD sıfırla
    ['sub-turn','sub-correct','sub-fast'].forEach(id => {
      const el = document.getElementById(id);
      if(el) el.textContent = '0';
    });
  }

  /* ══════════════════════════════════════════════
     SAYI DOĞRUSU TAHMİN OYUNU (Siegler, 2004; Ramani & Siegler, 2008)
     Kanıt: Lineer sayı çizgisi oyunları düşük-SES çocukların
     matematik başarısını 9 hafta sonra bile koruyor.
     Bu oyun: 0-100 arası bir sayı verilir, çocuk tıklayarak
     yerini tahmin eder; gerçek konumla karşılaştırılır.
  ══════════════════════════════════════════════ */

  _renderNumberLineGame(){
    return `
      <div style="margin-bottom:1.4rem">
        <div class="sec-header"><span class="sec-title">Sayı Doğrusu</span></div>
        <p class="muted" style="font-size:var(--t-sm);margin-bottom:.85rem;line-height:1.6">
          Söylenen sayının sayı doğrusunda nerede olduğunu tahmin edip dokunun.
        </p>
        <div class="card">
          <div class="card-body" style="text-align:center">
            <div id="nl-score" style="font-size:var(--t-sm);color:var(--muted);margin-bottom:.6rem">
              Tur: <strong id="nl-turn">0</strong> · Ortalama uzaklık: <strong id="nl-avg">-</strong>
            </div>
            <div id="nl-question" style="font-size:var(--t-2xl);font-weight:900;color:var(--teal-d);margin-bottom:.6rem;min-height:2.6rem;line-height:1.2">
              Başlamak için düğmeye basın
            </div>
            <!-- Sayı doğrusu: clickable container -->
            <div id="nl-line-wrapper" style="position:relative;margin:1rem .5rem .8rem;padding:1.2rem 0 1.5rem">
              <!-- Ana çizgi -->
              <div style="position:relative;height:4px;background:var(--border2);border-radius:2px">
                <!-- 0 ve 100 etiketi -->
                <div style="position:absolute;left:0;top:-24px;font-size:var(--t-sm);font-weight:800;color:var(--muted)">0</div>
                <div style="position:absolute;right:0;top:-24px;font-size:var(--t-sm);font-weight:800;color:var(--muted)">100</div>
                <!-- Tık alanı — çizgi üstünde geniş bant -->
                <div id="nl-line" onclick="App._nlClick(event)"
                  style="position:absolute;left:0;right:0;top:-20px;bottom:-20px;cursor:crosshair"></div>
                <!-- Kullanıcı marker -->
                <div id="nl-guess-marker" style="display:none;position:absolute;top:-10px;width:3px;height:24px;background:var(--orange);border-radius:2px;transform:translateX(-50%)"></div>
                <!-- Doğru cevap marker -->
                <div id="nl-answer-marker" style="display:none;position:absolute;top:-10px;width:3px;height:24px;background:var(--teal);border-radius:2px;transform:translateX(-50%)"></div>
              </div>
            </div>
            <div id="nl-feedback" style="font-size:var(--t-sm);font-weight:700;min-height:1.5rem;color:var(--muted)"></div>
            <div style="display:flex;gap:.45rem;justify-content:center;margin-top:.75rem">
              <button id="nl-start-btn" class="btn btn-primary btn-sm" onclick="App._nlStart()">Başla →</button>
              <button id="nl-reset-btn" class="btn btn-ghost btn-sm" onclick="App._nlReset()" style="display:none">Sıfırla</button>
            </div>
            <p class="muted" style="font-size:var(--t-xs);margin-top:.55rem;line-height:1.5">
              💡 İpucu: Çocuğunuza "yarısı 50, yarının yarısı 25" gibi referansları hatırlatın.
              Tam isabet gerekmez; yakın olması yeter.
            </p>
          </div>
        </div>
      </div>
    `;
  }

  _nlStart(){
    this._nl = { turn:0, errors:[], target:null, maxTurns:6 };
    document.getElementById('nl-start-btn').style.display = 'none';
    document.getElementById('nl-reset-btn').style.display = 'inline-flex';
    this._nlNextRound();
  }

  _nlNextRound(){
    if(this._nl.turn >= this._nl.maxTurns){
      this._nlFinish();
      return;
    }
    this._nl.turn++;
    // Rastgele hedef (2-98 arası, daha ilginç)
    this._nl.target = 2 + Math.floor(Math.random() * 97);
    // HUD güncelle
    const t = document.getElementById('nl-turn');
    if(t) t.textContent = this._nl.turn;
    const q = document.getElementById('nl-question');
    if(q) q.innerHTML = `<span style="color:var(--orange)">${this._nl.target}</span> nerede?`;
    // Marker'ları gizle
    const gm = document.getElementById('nl-guess-marker');
    const am = document.getElementById('nl-answer-marker');
    if(gm) gm.style.display = 'none';
    if(am) am.style.display = 'none';
    const fb = document.getElementById('nl-feedback');
    if(fb){ fb.textContent = 'Sayı doğrusuna dokunun'; fb.style.color = 'var(--muted)'; }
  }

  _nlClick(event){
    if(!this._nl || this._nl.target === null) return;
    const line = document.getElementById('nl-line');
    if(!line) return;
    const rect = line.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const pct = Math.max(0, Math.min(100, (clickX / rect.width) * 100));
    const guess = Math.round(pct);
    const error = Math.abs(guess - this._nl.target);
    this._nl.errors.push(error);

    // Marker göster
    const gm = document.getElementById('nl-guess-marker');
    const am = document.getElementById('nl-answer-marker');
    if(gm){ gm.style.display = 'block'; gm.style.left = guess + '%'; }
    if(am){ am.style.display = 'block'; am.style.left = this._nl.target + '%'; }

    // Ortalama sapma
    const avg = Math.round(this._nl.errors.reduce((s,v)=>s+v,0) / this._nl.errors.length);
    const avgEl = document.getElementById('nl-avg');
    if(avgEl) avgEl.textContent = avg;

    // Feedback
    const fb = document.getElementById('nl-feedback');
    if(fb){
      if(error <= 5){
        fb.textContent = `🎯 Harika! Sadece ${error} sapma.`;
        fb.style.color = 'var(--success)';
      } else if(error <= 15){
        fb.textContent = `👍 İyi! Sapma: ${error}`;
        fb.style.color = 'var(--teal-d)';
      } else {
        fb.textContent = `Tahmin: ${guess} · Doğru: ${this._nl.target} · Sapma: ${error}`;
        fb.style.color = 'var(--muted)';
      }
    }
    // Sonraki tur
    setTimeout(() => this._nlNextRound(), 1400);
  }

  _nlFinish(){
    const errors = this._nl.errors;
    const avg = Math.round(errors.reduce((s,v)=>s+v,0) / errors.length);
    const q = document.getElementById('nl-question');
    let msg, emoji;
    if(avg <= 8){
      msg = 'Mükemmel sayı hissi!';
      emoji = '🌟';
    } else if(avg <= 15){
      msg = 'İyi gidiyorsunuz — pratikle daha da iyi olacak.';
      emoji = '👍';
    } else {
      msg = 'Sayı çizgisi pratiği işe yarar — düzenli tekrar edin.';
      emoji = '💪';
    }
    if(q){
      q.innerHTML = `<div style="font-size:var(--t-xl)">${emoji} ${msg}</div>`;
    }
    const fb = document.getElementById('nl-feedback');
    if(fb){
      fb.innerHTML = `Ortalama uzaklık: <strong>${avg}</strong> · Toplam: ${errors.length} tur`;
      fb.style.color = 'var(--text2)';
    }
  }

  _nlReset(){
    this._nl = null;
    const q = document.getElementById('nl-question');
    if(q) q.textContent = 'Başlamak için düğmeye basın';
    const t = document.getElementById('nl-turn');
    if(t) t.textContent = '0';
    const avg = document.getElementById('nl-avg');
    if(avg) avg.textContent = '-';
    const gm = document.getElementById('nl-guess-marker');
    const am = document.getElementById('nl-answer-marker');
    if(gm) gm.style.display = 'none';
    if(am) am.style.display = 'none';
    const fb = document.getElementById('nl-feedback');
    if(fb){ fb.textContent = ''; fb.style.color = 'var(--muted)'; }
    const s = document.getElementById('nl-start-btn');
    if(s) s.style.display = 'inline-flex';
    const r = document.getElementById('nl-reset-btn');
    if(r) r.style.display = 'none';
  }

  _setSpatialFilter(){
    this._filter.category = Category.SPATIAL;
    this.show('activities');
  }

  _completeDyscModule(){
    const p=this._parent; if(!p) return;
    this._parent = {...p, dyscModuleDone:true};
    this._storage.set('parent', this._parent);
    const badges = this._badgeEng.evaluate(this._parent, this._getChild());
    if(badges.length){ this._parent={...this._parent,badges:[...(this._parent.badges||[]),...badges]}; this._storage.set('parent',this._parent); this._badgeModal(badges[0]); }
    else this._toast('Diskalkuli modülü tamamlandı! 💙','ok');
  }

  /* ══════════════════════════════════════════════
     LEARN
  ══════════════════════════════════════════════ */

  _renderLearn(){
    const G = [
      ['Buradan başlayın', ['lm1','lm3','lm2','lm-nefes']],
      ['Evde matematik', ['lm10','lm9','lm-skill','lm8','lm4','lm13','lm6','lm14']],
      ['Okulla birlikte', ['lm-tymm','lm7']],
      ['Sayılarla zorlanan çocuk için', ['lm5','lm-belirti','lm-cra','lm-bellek','lm-tani']],
    ];
    const bilinen = new Set([...G.flatMap(g=>g[1]),'lm12']);
    const eklenen = this._learnModules.filter(m=>!bilinen.has(m.id)).map(m=>m.id);
    if(eklenen.length) G.push(['Diğer', eklenen]);
    document.getElementById('learn-body').innerHTML=`
      <p style="font-size:var(--t-md);color:var(--text2);line-height:1.6">Ebeveynler için kısa okumalar ve rehberler. İstediğinizden başlayın.</p>
      <div class="baslik-satir"><h2>Takıldığınızda</h2></div>${RehberView.liste()}
      ${G.map(([ad,ids])=>`<div class="baslik-satir"><h2>${ad}</h2></div><div class="etk-liste">${ids.map(id=>this._learnModules.find(m=>m.id===id)).filter(Boolean).map(m=>`
        <div data-lm-id="${m.id}"><button class="satir" onclick="App._openLearn('${m.id}')"><span aria-hidden="true">${m.emoji}</span>
          <span><strong>${m.title}</strong><small>${m.sub}${m.isSpecial?'':' · '+m.dur}</small></span></button>${this._editBar(m.id,'lm')}</div>`).join('')}</div>`).join('')}
      <button class="baglanti" style="margin-top:1.2rem" onclick="App.show('about')">ABMATO hakkında →</button>`;
  }



  /* ── Loading Skeleton ─────────────────────────────────────
     İçerik yüklenmeden önce kısa süre skeleton göster
  ──────────────────────────────────────────────────────────── */

  /* ── Kaygı Rehberi Modal ───────────────────────────────────
     Maloney ve ark. (2015) bulgularına dayalı pratik rehber
  ──────────────────────────────────────────────────────────── */
  _showAnxGuide(){
    const items = [
      { ok:true,  text:'Soru sorun ve bekleyin — "Peki sen ne düşünüyorsun?"' },
      { ok:true,  text:'Doğruda da yanlışta da "Nasıl buldun?" diye sorun ve bekleyin.' },
      { ok:true,  text:'Sessizliği bozmayın. Çocuğun düşünmesine yer açın.' },
      { ok:false, text:'“Bizde matematik yok” demeyin. “Ben de zorlanırdım, gel birlikte bakalım” diyebilirsiniz.' },
      { ok:false, text:'Cevabı hemen söylemeyin; önce nasıl düşündüğünü dinleyin.' },
      { ok:false, text:'Acele ettirmeyin; düşünmek zaman alır.' },
    ];
    const rows = items.map(i => {
      const bg     = i.ok ? 'rgba(45,106,79,.07)'   : 'rgba(239,68,68,.06)';
      const border = i.ok ? 'var(--teal-d)'         : 'var(--danger)';
      const color  = i.ok ? 'var(--teal-d)'         : 'var(--danger)';
      const emoji  = i.ok ? '✅' : '❌';
      const label  = i.ok ? 'Yapın' : 'Yapmayın';
      return '<div style="display:flex;gap:.75rem;align-items:flex-start;padding:.65rem .85rem;' +
             'background:' + bg + ';border-radius:var(--r-md);border-left:3px solid ' + border + '">' +
             '<span style="font-size:var(--t-xl);flex-shrink:0">' + emoji + '</span>' +
             '<div><strong style="font-size:var(--t-sm);color:' + color + '">' + label + '</strong>' +
             '<p style="font-size:var(--t-md);margin:.1rem 0 0;line-height:1.5">' + i.text + '</p></div></div>';
    }).join('');

    this._openModal(
      '<div style="padding:.3rem 0">' +
      '<h3 style="margin-bottom:.75rem">💛 "Siz İzleyin, Çocuğunuz Yapsın"</h3>' +
      '<p style="font-size:var(--t-md);color:var(--muted);line-height:1.65;margin-bottom:1rem">' +
      'Bir araştırmada, matematik kaygısı yüksek olan ve <strong>ödeve sık yardım eden</strong> ebeveynlerin çocukları ' +
      'yıl boyunca daha az ilerledi. Yardım seyrekse bu ilişki görülmedi. Kaygınız varsa yanında durun, işi ona bırakın.' +
      '<em style="display:block;margin-top:.3rem;font-size:var(--t-sm)">(Maloney ve ark., 2015 — Psychological Science)</em>' +
      '</p>' +
      '<div style="display:flex;flex-direction:column;gap:.65rem;margin-bottom:1.1rem">' + rows + '</div>' +
      '<button class="btn btn-primary btn-block" onclick="App._closeModal();App.show(\'activities\')">Etkinliklere Git →</button>' +
      '</div>'
    );
  }

  _showSkeleton(containerId, rows=3){
    const el = document.getElementById(containerId);
    if(!el) return;
    el.innerHTML = Array.from({length:rows}, ()=>`
      <div style="display:flex;gap:.85rem;padding:.95rem 1rem;background:var(--surface);border:1px solid var(--border);border-radius:var(--r-md);margin-bottom:.7rem">
        <div class="skeleton" style="width:48px;height:48px;border-radius:50%;flex-shrink:0"></div>
        <div style="flex:1;display:flex;flex-direction:column;gap:.45rem;padding-top:.2rem">
          <div class="skeleton" style="height:14px;border-radius:6px;width:60%"></div>
          <div class="skeleton" style="height:12px;border-radius:6px;width:85%"></div>
          <div class="skeleton" style="height:10px;border-radius:6px;width:40%"></div>
        </div>
      </div>`).join('');
  }

  _searchLearn(term){
    const t = term.toLowerCase().trim();
    const el = document.getElementById('learn-modules');
    if(!el) return;
    el.querySelectorAll('[data-lm-id]').forEach(card => {
      const text = card.textContent.toLowerCase();
      card.style.display = (!t || text.includes(t)) ? '' : 'none';
    });
    // Boş section başlıklarını gizle
    el.querySelectorAll('.sec-header').forEach(h => {
      const next = h.nextElementSibling;
      const hasVisible = next && [...next.querySelectorAll('[data-lm-id]')].some(c=>c.style.display!=='none');
      h.style.display = (!t || hasVisible) ? '' : 'none';
    });
  }

  _openLearn(id){
    const m=this._learnModules.find(x=>x.id===id); if(!m) return;
    if(m.isSpecial==='dyscalculia'){ this.show('dyscalculia'); return; }
    if(m.isSpecial==='books')     { this.show('books');       return; }
    if(m.isSpecial==='breathing') { this.show('breathing');   return; }
    if(m.isSpecial==='tymm')      { this.show('tymm');        return; }
    if(m.isSpecial==='stories')   { this.show('stories');     return; }
    if(m.isSpecial==='skill')     { this.show('skill');       return; }
    if(m.isSpecial==='mtext'||m.isSpecial==='mathtalk') { this.show('mtext');       return; }
    if(m.isSpecial==='about')     { this.show('about');       return; }
    if(m.isSpecial==='screener')  { this._openDiskalkuliScreener(); return; }
    this._openModal(`
      <div class="center" style="margin-bottom:1.2rem">
        <div style="font-size:3rem;margin-bottom:.3rem">${m.emoji}</div>
        <h2>${m.title}</h2>
        <p class="muted" style="margin-top:.3rem">${m.sub}</p>
      </div>
      <div style="background:var(--raised);border-radius:var(--r-md);padding:var(--s-lg);line-height:1.7;font-size:var(--t-lg);margin-bottom:1.1rem">${m.text}</div>
      <div style="background:var(--amber-a);border-radius:var(--r-md);padding:var(--s-sm) var(--s-sm) 1rem;margin-bottom:1.2rem">
        <strong style="font-size:var(--t-sm)">💡 Araştırma Notu</strong>
        <p style="font-size:var(--t-sm);margin-top:.2rem;line-height:1.55">Bu içerik ebeveyn katılımı ve matematik eğitimi alan yazınına dayanmaktadır.</p>
      </div>
      <button class="btn btn-primary btn-block" onclick="App._closeModal()">Anladım ✓</button>
    `);
  }

  /* ══════════════════════════════════════════════
     NOTIFICATIONS
  ══════════════════════════════════════════════ */

  _renderNotifs(){
    const notifs = this._notifSvc.getAll();
    this._notifSvc.markAllRead();
    this._updateNotifDot();

    document.getElementById('notif-body').innerHTML = notifs.length ? `<div class="etk-liste">${notifs.map(n=>`
        <button class="satir" onclick="App._bildirimAc('${this._esc(n.hedef || '')}')"><span aria-hidden="true">${this._esc(n.emoji)}</span>
          <span><strong>${this._esc(n.title)}${n.read ? '' : ' <em class="yeni">Yeni</em>'}</strong><small>${this._esc(n.text.replace(' (Sayı Sohbeti+ kütüphanesinden)', ''))}</small><small>${this._relTime(n.date)}</small></span><span aria-hidden="true">›</span></button>`).join('')}</div>`
      : '<div class="kutu" style="text-align:center"><h3>Yeni bildirim yok</h3></div>';
  }
  _bildirimAc(h){ if(h === 'aksam') this._aksamAc(); else this.show(h || 'mtext'); }

  _updateNotifDot(){
    const count = this._notifSvc.unreadCount();
    const dot = document.getElementById('notif-dot');
    if(dot) dot.style.display = count>0 ? 'block' : 'none';
  }

  /* ══════════════════════════════════════════════
     PROFILE
  ══════════════════════════════════════════════ */

  _renderProfile(){
    const p=this._parent; if(!p) return;
    const c=this._getChild();
    const anx=this._anxInfo();
    const styleInfo={
      autonomy:{label:'Alan tanıyan',color:'var(--teal-d)',
        desc:'Soruyu sunuyorsunuz, cevabı değil. Özerklik desteği ile okul başarısı arasında küçük ama olumlu bir ilişki var.'},
      controlling:{label:'Yönlendiren',color:'var(--blue)',
        desc:'Yapılandırılmış destek veriyorsunuz. Özerkliği artırmak için: bazen "nasıl yapardın?" diye sorup bekleyin.'},
      mixed:{label:'Duruma göre',color:'var(--amber)',
        desc:'Esnek yaklaşımınız var. Zor anlarda özerklik destekleyici ipuçlarını deneyin.'},
      unknown:{label:'Belirsiz',color:'var(--muted)'},
    };
    const si=styleInfo[p.parentingStyle]||styleInfo.unknown;

    document.getElementById('prof-body').innerHTML=`
      <section class="prof-ust">
        <span aria-hidden="true">${this._esc((p.name||'?').charAt(0).toLocaleUpperCase('tr-TR'))}</span>
        <div><h1>${this._esc(p.name)}</h1><p>${(c?.completedActivities||[]).length} etkinlik tamamlandı${p.role==='admin'?' · Yönetici':p.role==='editor'?' · İçerik üretici':''}</p>${p.parentingStyle && styleInfo[p.parentingStyle] && p.parentingStyle!=='unknown'?`<p>${si.desc}</p>`:''}</div>
      </section>

      <div style="display:flex;flex-direction:column;gap:1.1rem">

        <!-- Matematikle aranız -->
        <div class="card">
          <div class="card-body">
            <h3 style="margin-bottom:.6rem">Matematikle aranız</h3>
            ${anx.assessed
              ?`<p style="font-weight:700">${anx.emoji} ${anx.label}</p><p style="font-size:var(--t-md);color:var(--muted);margin:.25rem 0 .8rem;line-height:1.5">${anx.text}</p>`
              :`<p style="font-size:var(--t-md);color:var(--muted);margin-bottom:.8rem;line-height:1.5">Henüz yanıtlamadınız. 8 kısa soru, etkinlik önerilerini size göre düzenler.</p>`}
            <button class="btn btn-soft btn-block" style="font-size:var(--t-sm)" onclick="App._openAnxAssessment()">${anx.assessed?'Yeniden yanıtla':'Soruları yanıtla (2 dk)'}</button>
          </div>
        </div>

        <!-- Badges earned -->
        <div class="card">
          <div class="card-body">
            <h3 style="margin-bottom:.8rem">Rozetlerim</h3>
            ${(p.badges||[]).length===0
              ?`<p class="muted" style="font-size:var(--t-md)">Henüz rozet kazanılmadı. İlk etkinlikle başlar.</p>`
              :`<div style="display:flex;flex-wrap:wrap;gap:.6rem">
                ${p.badges.map(b=>`<div style="text-align:center;padding:.6rem .8rem;background:var(--raised);border-radius:var(--r-md);border:1.5px solid rgba(255,209,102,.5)">
                  <div style="font-size:1.8rem">${b.emoji}</div>
                  <div style="font-size:var(--t-xs);font-weight:700;margin-top:.15rem">${b.label}</div>
                </div>`).join('')}
              </div>`}
          </div>
        </div>

        <!-- Çocuklar yönetimi -->
        <div class="card">
          <div class="card-body">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.7rem">
              <h3 style="margin:0">Çocuklarım</h3>
              <span class="muted" style="font-size:var(--t-xs);font-weight:700">${(p.children||[]).length} çocuk</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:.4rem;margin-bottom:.7rem">
              ${(p.children||[]).map(ch => {
                const isActive = ch.id === this._childId;
                return `
                  <div style="display:flex;align-items:center;gap:.6rem;padding:.6rem .75rem;background:${isActive?'var(--teal-a)':'var(--surface)'};border:1.5px solid ${isActive?'var(--teal)':'var(--border)'};border-radius:var(--r-md)">
                    <button onclick="App._setActiveChild('${ch.id}')" aria-label="Bu çocuğu aktif yap"
                      style="flex:1;display:flex;align-items:center;gap:.6rem;background:none;border:none;cursor:pointer;padding:0;font-family:inherit;text-align:left">
                      <span style="font-size:1.4rem">${isActive?'👤':'👶'}</span>
                      <div style="flex:1;min-width:0">
                        <strong style="display:block;font-size:var(--t-md);color:var(--text)">${this._esc(ch.name)}</strong>
                        <span style="font-size:var(--t-xs);color:var(--muted)">${this._AGLabels[ch.ageGroup]||'—'} · ${(ch.completedActivities||[]).length} etkinlik</span>
                      </div>
                      ${isActive?'<span style="color:var(--teal-d);font-weight:900;margin-right:.3rem">✓ Seçili</span>':''}
                    </button>
                    ${(p.children||[]).length > 1
                      ? `<button onclick="App._removeChildPrompt('${ch.id}')" aria-label="${this._esc(ch.name)} sil"
                          style="background:rgba(220,38,38,.08);border:none;color:var(--danger);width:44px;height:44px;border-radius:10px;cursor:pointer;font-size:1rem;-webkit-tap-highlight-color:transparent">🗑</button>`
                      : ''}
                  </div>`;
              }).join('')}
            </div>
            <button class="btn btn-soft btn-block" onclick="App._addChildPrompt()" style="font-size:var(--t-sm);font-weight:800">Çocuk ekle</button>
          </div>
        </div>

        ${this._canEdit()?`
        <div class="card card-sm" style="margin-bottom:.75rem;border:1.5px solid var(--teal-l);background:var(--surface)">
          <div class="card-body" style="display:flex;flex-direction:column;gap:.55rem">
            <h3 style="font-size:var(--t-md);margin-bottom:.15rem;color:var(--teal-d)">🛠️ Yönetici / İçerik</h3>
            <p style="font-size:var(--t-xs);color:var(--muted);line-height:1.5;margin-bottom:.35rem">
              Etkinlik, akademi modülü, kitap, hikaye ve sohbet kartlarını yönetin — düzenleyin, silin veya yenisini ekleyin.
            </p>
            <button onclick="App._openAdmin()" class="btn btn-primary btn-block" style="font-size:var(--t-md);font-weight:800">
              🛠️ Yönetici Paneline Git →
            </button>
            <button onclick="App._toggleEditMode()" class="btn btn-block"
              style="background:${this._isEditMode()?'var(--teal)':'var(--raised)'};
                color:${this._isEditMode()?'#fff':'var(--text)'};
                border:1.5px solid ${this._isEditMode()?'var(--teal)':'var(--border)'};
                font-size:var(--t-sm)">
              ${this._isEditMode()?'✏️ Sayfa İçi Düzenleme Aktif — Kapat':'✏️ Sayfa İçi Düzenleme Modu'}
            </button>
            <p style="font-size:var(--t-xs);color:var(--muted);text-align:center">
              ${this._isEditMode()?'Tüm sayfalarda kartların altında düzenle/sil butonları görünür.':'Sayfalardaki kartların altına düzenle/sil butonları ekler.'}
            </p>
          </div>
        </div>
        ${this._renderUserMgmt()}
        `:''}

${this._canEdit()?`
        <!-- v6 — Hesap & Güvenlik -->
        <div class="card card-sm">
          <div class="card-body" style="display:flex;flex-direction:column;gap:.55rem">
            <h3 style="font-size:var(--t-md);margin-bottom:.15rem">🔐 Hesap & Güvenlik</h3>
            <p style="font-size:var(--t-xs);color:var(--muted);line-height:1.5;margin-bottom:.35rem">
              Şifre değiştir, oturum bilgisi, hesap durumu.
            </p>
            <button class="btn btn-soft btn-block" style="font-size:var(--t-sm)" onclick="App._openAccountSecurity()">🔑 Hesap & Güvenlik →</button>
          </div>
        </div>
`:''}

        <!-- v4 — Erişilebilirlik & Çocuk Modu -->
        <div class="card card-sm">
          <div class="card-body" style="display:flex;flex-direction:column;gap:.55rem">
            <h3 style="font-size:var(--t-md);margin-bottom:.15rem">Görünüm ve ses</h3>
            <p style="font-size:var(--t-xs);color:var(--muted);line-height:1.55;margin-bottom:.35rem">
              Büyük yazı, belirgin renkler, sesli okuma ve süresiz oyun.
            </p>
            <button class="btn btn-soft btn-block" style="font-size:var(--t-sm)" onclick="App._openA11y()">Erişilebilirlik ayarları</button>
            <div style="display:flex;gap:.5rem">
              <button class="btn btn-soft" style="flex:1;font-size:var(--t-sm)" onclick="App._openKidsMode()">Çocuk modu</button>
              <button class="btn btn-soft" style="flex:1;font-size:var(--t-sm)" onclick="App._kidsSetPin()">PIN ayarla</button>
            </div>
            <button class="btn btn-soft btn-block" style="font-size:var(--t-sm)" onclick="App._takvimAc()">Takvime hatırlatma ekle</button>
          </div>
        </div>

        <!-- v4 — Öğretmen Raporu (CSV/PDF) -->
        <div class="card card-sm">
          <div class="card-body" style="display:flex;flex-direction:column;gap:.55rem">
            <h3 style="font-size:var(--t-md);margin-bottom:.15rem">Öğretmen için özet</h3>
            <p style="font-size:var(--t-xs);color:var(--muted);line-height:1.55;margin-bottom:.35rem">
              Yaptığınız etkinlikleri ve notlarınızı öğretmenle paylaşmak için.
            </p>
            <div style="display:flex;gap:.5rem">
              <button class="btn btn-soft" style="flex:1;font-size:var(--t-sm)" onclick="App._exportCsv()">Tablo indir</button>
              <button class="btn btn-soft" style="flex:1;font-size:var(--t-sm)" onclick="App._exportSummary()">Özet yazdır</button>
            </div>
          </div>
        </div>

        <!-- v6 — ABMATO Hakkında -->
        <div class="card card-sm" style="border:1.5px solid var(--teal-l);background:var(--surface)">
          <div class="card-body" style="display:flex;align-items:center;gap:.85rem;padding:.85rem 1rem">
            <img src="./icons/acm-mark.svg" alt="" aria-hidden="true" style="width:46px;height:46px;border-radius:11px;background:#fff;padding:3px;flex-shrink:0;border:1px solid var(--border)">
            <div style="flex:1;min-width:0">
              <strong style="font-size:var(--t-md);color:var(--teal-d);display:block">ABMATO Hakkında</strong>
              <p style="font-size:var(--t-xs);color:var(--muted);margin-top:.15rem;line-height:1.45">Kim hazırladı, neye dayanıyor?</p>
            </div>
            <button class="btn btn-soft btn-sm" onclick="App.show('about')" style="flex-shrink:0">→</button>
          </div>
        </div>

        <!-- Veri Yedekleme -->
        <div class="card card-sm" aria-label="Veri yedekleme">
          <div class="card-body" style="display:flex;flex-direction:column;gap:.55rem">
            <h3 style="font-size:var(--t-md);margin-bottom:.15rem">Yedekleme</h3>
            <p style="font-size:var(--t-xs);color:var(--muted);line-height:1.55;margin-bottom:.35rem">
              Tüm verileriniz cihazınızda saklanır. Cihaz değiştirirken veya ikinci bir ebeveyne aktarırken
              yedek alın. Yedek dosyası yalnız sizde kalır.
            </p>
            <p style="font-size:var(--t-sm);font-weight:700">${this._storage.get('son_yedek') ? 'Son yedek: ' + new Date(this._storage.get('son_yedek')).toLocaleDateString('tr-TR') : 'Henüz yedek alınmadı.'}</p>
            <div style="display:flex;gap:.5rem">
              <button class="btn btn-soft" style="flex:1;font-size:var(--t-sm)" onclick="App._exportData()" aria-label="Verileri JSON dosyasına dışa aktar">Yedek al</button>
              <button class="btn btn-soft" style="flex:1;font-size:var(--t-sm)" onclick="App._promptImportData()" aria-label="JSON yedekten geri yükle">Geri yükle</button>
            </div>
          </div>
        </div>

        <!-- PWA Install (beforeinstallprompt yakalandıysa) -->
        <div id="pwa-install-row" style="display:${this._pwaInstallReady?'block':'none'}">
          <button class="btn btn-soft btn-block" onclick="App._installPwa()"
            style="font-size:var(--t-sm);margin-top:.1rem" aria-label="Uygulamayı ana ekrana ekle">
            Ana ekrana ekle
          </button>
        </div>

        ${this._canEdit()?'<button class="btn btn-soft btn-block" onclick="App._logout()">Çıkış yap</button>':''}<button class="btn btn-ghost btn-block" style="color:var(--muted);border-color:var(--muted)" onclick="App._confirmReset()">Her şeyi sil, baştan başla</button>
        ${!this._canEdit() && this._auth?.needsFirstAdmin?.() ? `<button onclick="App._openAdminSetup()" style="background:none;border:none;color:var(--muted);font-size:var(--t-xs);text-decoration:underline;cursor:pointer;padding:.7rem;font-family:inherit">İçerik ekibi: düzenleyici hesabı kur</button>` : ''}
      </div>
    `;
  }

  /* ══════════════════════════════════════════════
     WEEKLY CHECK-IN
  ══════════════════════════════════════════════ */

  _shouldCheckIn(){
    const p=this._parent;
    if(!p?.weeklyCheckIns?.length) return true;
    const last=p.weeklyCheckIns[p.weeklyCheckIns.length-1];
    return (Date.now()-new Date(last.date).getTime()) > 6*86400000;
  }

  _openCheckIn(){
    this._wqResp={};
    this._openModal(`
      <h2 style="margin-bottom:.3rem">Haftanız nasıl geçti?</h2>
      <p class="muted" style="font-size:var(--t-md);margin-bottom:1.2rem">3 soru, 2 dakika.</p>
      <div style="display:flex;flex-direction:column;gap:.9rem">
        ${this._weekQs.map(q=>`
          <div style="background:var(--raised);border-radius:var(--r-md);padding:var(--s-sm) var(--s-md)">
            <p style="font-size:var(--t-md);font-weight:700;margin-bottom:.6rem">${q.text}</p>
            <div style="display:flex;gap:.5rem;flex-wrap:wrap">
              ${q.opts.map(o=>`<button id="ci-${q.id}-${o.replace(/\s/g,'_')}" class="checkin-opt chip chip-muted" onclick="App._ciSel('${q.id}','${o}')" style="padding:.42rem .85rem;cursor:pointer;border:1px solid var(--border)">${o}</button>`).join('')}
            </div>
          </div>`).join('')}
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:1.2rem" onclick="App._submitCheckIn()">Kaydet ✓</button>
    `);
  }

  _ciSel(qid, val){
    this._wqResp[qid]=val;
    document.querySelectorAll(`[id^="ci-${qid}-"]`).forEach(b=>{
      const isSelected = b.textContent.trim()===val;
      b.style.background = isSelected ? 'var(--teal)' : '';
      b.style.color = isSelected ? '#fff' : '';
      b.style.borderColor = isSelected ? 'var(--teal)' : 'var(--border)';
    });
  }

  _submitCheckIn(){
    if(Object.keys(this._wqResp).length<this._weekQs.length){ this._toast('Tüm soruları yanıtlayın','err'); return; }
    const ci={date:new Date(), responses:this._wqResp};
    this._parent={...this._parent, weeklyCheckIns:[...(this._parent.weeklyCheckIns||[]),ci]};
    this._storage.set('parent',this._parent);

    // Kaygı seviyelini takip et
    const anxResp = this._wqResp['wq3'] || '';
    const newAnxScore = anxResp.includes('Rahat') ? 25 :
                        anxResp.includes('Orta')  ? 55 : 80;
    const newLevel = newAnxScore < 35 ? AnxietyLevel.LOW :
                     newAnxScore < 65 ? AnxietyLevel.MEDIUM : AnxietyLevel.HIGH;
    this._anxTracker.record(newAnxScore, newLevel);

    this._closeModal();
    this._toast('Kaydedildi 🌿','ok');
    if(this._activeView==='dashboard') this._renderDash();
  }

  /* ══════════════════════════════════════════════
     BADGE MODAL + CONFETTI
  ══════════════════════════════════════════════ */

  _badgeModal(badge){
    this._openModal(`
      <div style="text-align:center;padding:1rem">
        <div style="font-size:5rem;animation:popIn .5s var(--spring);margin-bottom:.5rem">${badge.emoji}</div>
        <h2 style="color:var(--teal)">Yeni rozetiniz</h2>
        <h3 style="margin:.4rem 0">${badge.label}</h3>
        <p class="muted" style="font-size:var(--t-md)">Birlikte ayırdığınız zaman için.</p>
        <button class="btn btn-primary btn-lg" style="margin-top:1.3rem" onclick="App._closeModal()">Tamam</button>
      </div>
    `);
  }

  _confetti(){
    const colors=['#FF6B35','#FFD166','#06D6A0','#118AB2','#7B2D8B','#F4845F'];
    const container=document.body;
    for(let i=0;i<28;i++){
      const p=document.createElement('div');
      p.className='confetti-piece';
      p.style.cssText=`
        left:${Math.random()*100}vw;top:-20px;
        background:${colors[Math.floor(Math.random()*colors.length)]};
        transform:rotate(${Math.random()*360}deg);
        animation-delay:${Math.random()*0.5}s;
        animation-duration:${1.2+Math.random()*0.6}s;
        width:${6+Math.random()*8}px;height:${6+Math.random()*8}px;
      `;
      container.appendChild(p);
      setTimeout(()=>p.remove(), 2000);
    }
  }

  /* ══════════════════════════════════════════════
     BOTTOM NAV
  ══════════════════════════════════════════════ */

  _updateBnavs(active){
    // Sub-view'lar için aktif nav item tespiti
    const navMap = {
      'tymm':'learn','stories':'learn',
      'books':'learn','mtext':'learn','aksam':'dashboard','rehber':'learn','dyscalculia':'learn',
      'spatial':'learn','breathing':'learn','skill':'learn','oyun':'games','masa':'games','sayiyolu':'games','problem':'games',
      'strategies':'games','embodied':'games','magnitude':'games','struct-sub':'games','corsi':'games','fact':'games',
      'errreport':'games','subtype':'games',
      'yol':'progress',
      'planner':'activities','teacher':'dashboard','profile':'dashboard','a11y':'dashboard','about':'dashboard',
      'notifications':'dashboard',
    };
    const activeNav = navMap[active] || active;
    const items=[
      {
        id:'dashboard', label:'Bugün',
        svg:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
        svgFill:`<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`
      },
      {
        id:'games', label:'Oyna',
        svg:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor"/></svg>`,
        svgFill:`<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm1.500 4a1.600 1.600 0 100 3.200 1.600 1.600 0 000-3.200zm7 0a1.600 1.600 0 100 3.200 1.600 1.600 0 000-3.200zm-7 7a1.600 1.600 0 100 3.200 1.600 1.600 0 000-3.200zm7 0a1.600 1.600 0 100 3.200 1.600 1.600 0 000-3.200z"/></svg>`
      },
      {
        id:'activities', label:'Etkinlikler',
        svg:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
        svgFill:`<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`
      },
      {
        id:'learn', label:'Akademi',
        svg:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>`,
        svgFill:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 9l4 2.18V17h14v-5.82L23 9zm6 12H6v-4.73L12 13l6-2.73V15zm1-8.19L12 7.1 5 10.81V9l7-4 7 4z"/></svg>`
      },
      {
        id:'progress', label:'Gelişim',
        svg:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
        svgFill:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 13h4v8H4zM10 4h4v17h-4zM16 9h4v12h-4z"/></svg>`
      },
    ];
    const html = items.map(n=>`<button class="nav-btn ${n.id===activeNav?'active':''}" onclick="App.show('${n.id}')" ${n.id===activeNav?'aria-current="page" ':''}aria-label="${n.label}" title="${n.label}">
      <div class="nav-icon">${n.id===activeNav?n.svgFill||n.svg:n.svg}</div>
      <span>${n.label}</span>
    </button>`).join('');
    const noNavViews = new Set(['splash','login','onboarding']);
    const el = document.getElementById('bnav');
    if(!el) return;
    el.hidden = noNavViews.has(active) || !!this._kidsMode?.isOn();
    el.innerHTML = html;
  }

  /* ══════════════════════════════════════════════
     MODAL + TOAST
  ══════════════════════════════════════════════ */

  _openModal(html, footer=''){
    // html  : kayan gövde içeriği
    // footer: (opsiyonel) scroll alanı dışında sabit alt şerit
    // A11y: role=dialog, aria-modal, escape-to-close, focus trap, prev focus restore
    this._prevFocus = document.activeElement;
    document.getElementById('modals').innerHTML=`
      <div class="modal-overlay" onclick="if(event.target===this)App._closeModal()" role="presentation">
        <div class="modal" role="dialog" aria-modal="true" aria-label="Bilgi penceresi" tabindex="-1">
          <div class="modal-handle" aria-hidden="true"></div>
          <button type="button" aria-label="Kapat" onclick="App._closeModal()"
            style="position:absolute;top:.4rem;right:.5rem;width:44px;height:44px;border-radius:50%;background:rgba(0,0,0,.06);border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;color:var(--text);z-index:5;transition:background .15s"
            onmouseover="this.style.background='rgba(0,0,0,.12)'"
            onmouseout="this.style.background='rgba(0,0,0,.06)'">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
          </button>
          <div class="modal-body">${html}</div>
          ${footer?`<div class="modal-footer">${footer}</div>`:''}
        </div>
      </div>`;
    const bas = document.querySelector('#modals .modal-body :is(h1,h2,h3)');
    if(bas){ bas.id ||= 'modal-baslik'; const m = document.querySelector('#modals .modal'); m.removeAttribute('aria-label'); m.setAttribute('aria-labelledby', bas.id); }
    this._bekciKoy();
    // Bind escape-to-close and focus trap
    if(!this._modalKeyHandler){
      this._modalKeyHandler = (e) => this._handleModalKey(e);
    }
    document.addEventListener('keydown', this._modalKeyHandler);
    // Move focus into modal
    setTimeout(() => {
      const modal = document.querySelector('.modal[role="dialog"]');
      if(modal){
        const focusable = this._getFocusableInside(modal);
        (focusable[0] || modal).focus();
      }
    }, 50);
  }

  _getFocusableInside(el){
    if(!el) return [];
    return Array.from(el.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ));
  }

  _handleModalKey(e){
    if(e.key === 'Escape'){
      e.preventDefault();
      this._closeModal();
      return;
    }
    if(e.key === 'Tab'){
      const modal = document.querySelector('.modal[role="dialog"]');
      if(!modal) return;
      const focusable = this._getFocusableInside(modal);
      if(!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if(e.shiftKey && document.activeElement === first){
        e.preventDefault();
        last.focus();
      } else if(!e.shiftKey && document.activeElement === last){
        e.preventDefault();
        first.focus();
      }
    }
  }

  _bdClick(e){ if(e.target.classList.contains('backdrop')) this._closeModal(); }
  _closeModal(){
    document.getElementById('modals').innerHTML='';
    if(this._modalKeyHandler){
      document.removeEventListener('keydown', this._modalKeyHandler);
    }
    // Restore focus
    if(this._prevFocus && typeof this._prevFocus.focus === 'function'){
      try{ this._prevFocus.focus(); }catch(_){}
    }
    this._prevFocus = null;
  }

  _toast(msg, type=''){
    const t=document.createElement('div');
    t.className=`toast ${type}`;
    // Inline style — CSS cache veya specificity sorunlarına karşı garanti beyaz
    t.style.color = '#ffffff';
    t.style.fontWeight = '900';
    t.style.textShadow = '0 1px 2px rgba(0,0,0,.45)';
    t.textContent=msg;
    // A11y: screen reader announcement
    t.setAttribute('role', type === 'err' ? 'alert' : 'status');
    t.setAttribute('aria-live', type === 'err' ? 'assertive' : 'polite');
    document.getElementById('toasts').appendChild(t);
    // Hata 3.5s, bilgi 2.4s görünür kalır; sonra .hide → fade out
    const dur = type === 'err' ? 3500 : 2400;
    setTimeout(() => {
      t.classList.add('hide');
      setTimeout(() => t.remove(), 260);
    }, dur);
  }

  /* ══════════════════════════════════════════════
     HELPERS
  ══════════════════════════════════════════════ */

  /**
   * HTML-escape herhangi bir değer.
   * Kullanıcıdan gelen string'ler (ad, çocuk adı, e-posta, not, vb.)
   * innerHTML veya template literal ile render edilmeden önce
   * MUTLAKA bu fonksiyondan geçmelidir.
   * 5 karakter: & < > " '   → HTML entity karşılıkları.
   */
  _esc(s){
    return String(s ?? '')
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;')
      .replace(/'/g,'&#39;');
  }

  _getChild(){
    const p=this._parent; if(!p?.children?.length) return null;
    return p.children.find(c=>c.id===this._childId)||p.children[0];
  }

  _relTime(isoStr){
    const d=new Date(isoStr);
    const mins=Math.round((Date.now()-d)/60000);
    if(mins<1) return 'şimdi';
    if(mins<60) return `${mins} dk önce`;
    if(mins<1440) return `${Math.round(mins/60)} saat önce`;
    return d.toLocaleDateString('tr-TR');
  }

  _confirmReset(){
    this._openModal(`
      <div class="center">
        <div style="font-size:3rem;margin-bottom:.5rem">⚠️</div>
        <h2>Sıfırla?</h2>
        <p class="muted" style="margin:.6rem auto 1.3rem;max-width:260px">Tüm veriler silinir. Bu işlem geri alınamaz.</p>
        <div style="display:flex;gap:.8rem">
          <button class="btn btn-ghost" style="flex:1" onclick="App._closeModal()">İptal</button>
          <button class="btn btn-danger" style="flex:1" onclick="App._reset()">Sıfırla</button>
        </div>
      </div>
    `);
  }

  _reset(){
    this._storage.clear();
    this._parent=null; this._childId=null;
    this._closeModal();
    this.show('splash');
  }

  /* ══════════════════════════════════════════════
     VERİ YEDEKLEME (EXPORT / IMPORT)
     — Cihaz değişikliği ve aile çocuk profili transferi için.
     — Sunucusuz, dosya tabanlı JSON. Tüm namespace’i kapsar.
  ══════════════════════════════════════════════ */

  _exportData(){
    try {
      const payload = this._storage.exportAll();
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const pname = (this._parent?.name || 'abmat').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
      const stamp = new Date().toISOString().slice(0,10);
      a.href = url;
      a.download = `abmat-yedek-${pname||'kullanici'}-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(()=>URL.revokeObjectURL(url), 1000);
      this._storage.set('son_yedek', stamp);
      this._toast('Yedek dosyası indirildi ✓','ok');
    } catch(err) {
      console.error('[ABMATO] Export failed:', err);
      this._toast('Yedek oluşturulamadı','err');
    }
  }

  _promptImportData(){
    // Kullanıcıya önce uyarı göster — import veriyi üzerine yazar
    this._openModal(`
      <div class="center">
        <div style="font-size:2.6rem;margin-bottom:.3rem">📥</div>
        <h2>Yedekten Geri Yükle</h2>
        <p class="muted" style="margin:.6rem auto 1.1rem;max-width:280px;font-size:var(--t-md);line-height:1.55">
          Yükleyeceğiniz yedek dosyası mevcut tüm ABMATO verilerinin yerini alır.
          Bu cihazda kayıt varsa önce onun yedeğini alın.
        </p>
        <input type="file" id="abmat-import-file" aria-label="Yedek dosyası" accept="application/json,.json"
          style="display:block;margin:0 auto 1rem;max-width:260px;font-family:var(--ff-body);font-size:var(--t-sm)">
        <div style="display:flex;gap:.8rem">
          <button class="btn btn-ghost" style="flex:1" onclick="App._closeModal()">İptal</button>
          <button class="btn btn-primary" style="flex:1" onclick="App._importDataFile()">Yükle</button>
        </div>
      </div>
    `);
  }

  _importDataFile(){
    const input = document.getElementById('abmat-import-file');
    const file = input && input.files && input.files[0];
    if(!file){ this._toast('Bir dosya seçin','err'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(reader.result);
        const result = this._storage.importAll(payload, { replace: true });
        this._closeModal();
        this._toast(`Yedek yüklendi (${result.written} kayıt) ✓`,'ok');
        // Parent'ı yeniden yükle ve dashboard'a dön
        const saved = this._storage.get('parent');
        if(saved?.onboardingComplete){
          this._parent = saved;
          this._childId = saved.children?.[0]?.id || null;
          this.show('dashboard');
        } else {
          this.show('splash');
        }
      } catch(err) {
        console.error('[ABMATO] Import failed:', err);
        this._toast(`Hatalı yedek: ${err.message||'okunamadı'}`,'err');
      }
    };
    reader.onerror = () => this._toast('Dosya okunamadı','err');
    reader.readAsText(file);
  }

  /* ══════════════════════════════════════════════
     PWA — Ana Ekrana Ekle (beforeinstallprompt)
     main.js beforeinstallprompt olayını yakalayıp
     _pwaInstallReady=true + _triggerInstall() ile iletir.
  ══════════════════════════════════════════════ */

  _updateInstallButton(){
    // Profil ekranında PWA install satırını yeniden hesapla
    const row = document.getElementById('pwa-install-row');
    if(row) row.style.display = this._pwaInstallReady ? 'block' : 'none';
    // Banner'ı da güncelle (her view'de tetikleyici olay)
    this._maybeShowInstallBanner();
  }

  async _installPwa(){
    if(typeof this._triggerInstall !== 'function'){
      this._toast('Bu tarayıcıda yükleme desteklenmiyor','err'); return;
    }
    try {
      const ok = await this._triggerInstall();
      if(ok) this._toast('Ana ekrana eklendi ✓','ok');
    } catch(err){
      console.warn('[ABMATO] Install prompt failed:', err);
    }
    this._updateInstallButton();
  }

  /* ── PWA Install Banner ──────────────────────────────────
     Splash veya dashboard’da bottom banner ile davet eder.
     Android Chrome/Edge: beforeinstallprompt yakalandığında "Yükle" native prompt’u açar.
     iOS Safari: API yok — adım adım görsel modal gösterir.
  ──────────────────────────────────────────────────────── */
  _isIOS(){
    return /iPhone|iPad|iPod/.test(navigator.userAgent || '');
  }
  _isStandalone(){
    // Zaten yüklü olarak çalışıyor mu?
    return window.matchMedia?.('(display-mode: standalone)').matches
      || window.navigator.standalone === true;
  }
  _isInstallDismissed(){
    try {
      const ts = parseInt(localStorage.getItem('pwa_install_dismissed_at') || '0', 10);
      if(!ts) return false;
      // 24 saat hatırla
      return (Date.now() - ts) < 24 * 60 * 60 * 1000;
    } catch { return false; }
  }
  _dismissInstall(){
    try { localStorage.setItem('pwa_install_dismissed_at', String(Date.now())); } catch {}
    const el = document.getElementById('pwa-install-banner');
    if(el){
      el.classList.remove('visible');
      setTimeout(() => { el.hidden = true; }, 300);
    }
  }
  /**
   * Yükleme banner'ını uygun koşullarda göster:
   *  - Henüz yüklü değil (standalone değil)
   *  - 24 saat içinde dismiss edilmedi
   *  - Şu anki view splash veya dashboard
   *  - Android: beforeinstallprompt yakalanmış olmalı
   *  - iOS Safari: doğrudan gösterilir (API yok ama modal verilebilir)
   */
  _maybeShowInstallBanner(){
    const el = document.getElementById('pwa-install-banner');
    if(!el) return;
    if(this._isStandalone() || this._isInstallDismissed()){
      el.hidden = true; el.classList.remove('visible'); return;
    }
    const okView = this._activeView === 'splash' || this._activeView === 'dashboard';
    const canInstall = this._isIOS() || this._pwaInstallReady;
    if(!okView || !canInstall){
      el.hidden = true; el.classList.remove('visible'); return;
    }
    el.hidden = false;
    // Bir sonraki frame'de visible class ekle (CSS geçişi için)
    setTimeout(() => el.classList.add('visible'), 50);
  }
  /**
   * "Yükle" tıklandı: Android'de native prompt; iOS'ta görsel rehber modal.
   */
  async _doInstall(){
    if(this._isIOS()){
      this._showIosInstallModal();
      return;
    }
    if(typeof this._triggerInstall === 'function'){
      try {
        const ok = await this._triggerInstall();
        if(ok){
          this._toast('Ana ekrana eklendi ✓','ok');
          this._dismissInstall();
        }
      } catch(err){
        console.warn('[ABMATO] Install prompt failed:', err);
      }
      this._updateInstallButton();
    } else {
      this._toast('Tarayıcı henüz hazır değil — birkaç saniye sonra tekrar dene','err');
    }
  }
  /**
   * Dış linki güvenli şekilde aç — PWA standalone modda
   * <a target="_blank"> bazı tarayıcılarda sessizce engelleniyor.
   * Üç katmanlı fallback: window.open → location.href → kullanıcıya kopya
   */
  _openExternal(url, ev){
    try { ev?.preventDefault?.(); } catch {}
    try {
      const w = window.open(url, '_blank', 'noopener,noreferrer');
      if(w){ try { w.opener = null; } catch {} return false; }
      // popup engellendi — aynı sekmede aç (PDF için tarayıcı viewer açar)
      window.location.href = url;
      return false;
    } catch(e){
      // En son çare: prompt ile URL'yi kopyalanabilir göster
      try {
        navigator.clipboard?.writeText?.(url);
        this._toast?.('Bağlantı kopyalandı — tarayıcıya yapıştırın','ok');
      } catch {
        prompt('Bu bağlantıyı kopyalayıp tarayıcınıza yapıştırın:', url);
      }
      return false;
    }
  }

  /* ══════════════════════════════════════════════
     FAVORİLER ("Sonra Dene" listesi)
     localStorage 'favorites' anahtarında ID dizisi tutulur.
  ══════════════════════════════════════════════ */
  _getFavorites(){
    return this._storage.get('favorites', []) || [];
  }
  _isFavorite(id){
    return this._getFavorites().includes(id);
  }
  _toggleFavorite(id){
    const favs = this._getFavorites();
    const i = favs.indexOf(id);
    if(i >= 0){
      favs.splice(i, 1);
      this._storage.set('favorites', favs);
      this._toast('Favorilerden çıkarıldı', 'ok');
    } else {
      favs.push(id);
      this._storage.set('favorites', favs);
      this._toast('⭐ Favorilere eklendi', 'ok');
    }
    // Modal açıksa butonu yenile (sadece favori butonunu)
    const btn = document.getElementById('act-fav-btn');
    if(btn){
      const nowFav = this._isFavorite(id);
      btn.setAttribute('aria-pressed', nowFav ? 'true' : 'false');
      btn.innerHTML = nowFav ? '<span aria-hidden="true">⭐</span>' : '<span aria-hidden="true">☆</span>';
      btn.title = nowFav ? 'Favoriden çıkar' : 'Favorilere ekle';
    }
    // Aktif view etkinlikler ise yeniden render
    if(this._activeView === 'activities'){
      this._renderActs();
    }
  }

  /* ══════════════════════════════════════════════
     ÇOKLU ÇOCUK YÖNETİMİ
     - _setActiveChild(id)   : aktif çocuğu değiştir
     - _addChildPrompt()     : yeni çocuk modalı
     - _addChild(name, age)  : çocuk ekle (persistant)
     - _removeChild(id)      : çocuk sil (onayla)
     - _openChildSwitcher()  : dashboard’dan açılan switcher modalı
  ══════════════════════════════════════════════ */
  _setActiveChild(id){
    const p = this._parent; if(!p?.children?.length) return;
    const found = p.children.find(c => c.id === id);
    if(!found) return;
    this._childId = id; this._prSinif = null;
    this._storage.set('parent', p);
    this._toast(`👶 Aktif: ${found.name}`, 'ok');
    this._closeModal();
    if(this._activeView === 'dashboard') this._renderDash();
    else if(this._activeView === 'profile') this._renderProfile();
    else if(this._activeView === 'activities') this._renderActs();
  }
  _addChildPrompt(){
    this._openModal(`
      <div style="padding:.3rem .3rem 0">
        <div style="text-align:center;margin-bottom:1rem">
          <div style="font-size:2.4rem">👶</div>
          <h3 style="margin:.4rem 0">Yeni çocuk ekle</h3>
          <p style="font-size:var(--t-sm);color:var(--muted);line-height:1.5">Her çocuğun etkinlikleri ve önerileri ayrı tutulur.</p>
        </div>
        <div class="field">
          <label>Çocuğun adı</label>
          <input id="new-child-name" class="input" placeholder="Örn: Zeynep" autofocus>
        </div>
        <div class="field">
          <label>Sınıf / Yaş grubu</label>
          <div style="display:flex;flex-direction:column;gap:.4rem;margin-top:.3rem">
            ${Object.entries(this._AGLabels).map(([k,v], i)=>`
              <label style="display:flex;align-items:center;gap:.55rem;padding:.55rem .75rem;border:1px solid var(--border);border-radius:var(--r-md);cursor:pointer;background:var(--surface)">
                <input type="radio" name="new-child-age" value="${k}" ${i===0?'checked':''} style="accent-color:var(--teal)">
                <span style="font-size:.95rem">${v}</span>
              </label>`).join('')}
          </div>
        </div>
        <div style="display:flex;gap:.5rem;margin-top:1rem">
          <button class="btn btn-ghost" style="flex:1" onclick="App._closeModal()">İptal</button>
          <button class="btn btn-primary" style="flex:1.4" onclick="App._submitAddChild()">Ekle</button>
        </div>
      </div>
    `);
  }
  _submitAddChild(){
    const nameInp = document.getElementById('new-child-name');
    const ageRadio = document.querySelector('input[name="new-child-age"]:checked');
    const name = (nameInp?.value || '').trim();
    if(!name){
      this._toast('Çocuğun adını gir','err');
      if(nameInp){ nameInp.style.borderColor='var(--danger)'; nameInp.focus(); }
      return;
    }
    const ageGroup = ageRadio?.value || 'grade_1';
    this._addChild(name, ageGroup);
  }
  _addChild(name, ageGroup){
    const p = this._parent;
    if(!p) return;
    if(!Array.isArray(p.children)) p.children = [];
    const id = 'c_' + Date.now().toString(36) + Math.random().toString(36).slice(2,5);
    p.children.push({ id, name, ageGroup, completedActivities:[], badges:[] });
    this._childId = id;
    this._storage.set('parent', p);
    this._closeModal();
    this._toast(`✓ ${name} eklendi`, 'ok');
    if(this._activeView === 'dashboard') this._renderDash();
    else if(this._activeView === 'profile') this._renderProfile();
  }
  _removeChildPrompt(id){
    const c = this._parent?.children?.find(x => x.id === id);
    if(!c) return;
    if(this._parent.children.length <= 1){
      this._toast('Tek çocuk silinemez','err'); return;
    }
    this._openModal(`
      <div style="padding:.5rem .3rem;text-align:center">
        <div style="font-size:2.4rem">⚠️</div>
        <h3 style="margin:.5rem 0">${this._esc(c.name)} silinsin mi?</h3>
        <p style="font-size:var(--t-sm);color:var(--muted);line-height:1.55;margin-bottom:1.2rem">${this._esc(c.name)} için kaydedilen tüm tamamlanan etkinlikler ve rozetler kaybolacak. Bu geri alınamaz.</p>
        <div style="display:flex;gap:.5rem">
          <button class="btn btn-ghost" style="flex:1" onclick="App._closeModal()">Vazgeç</button>
          <button class="btn btn-danger" style="flex:1" onclick="App._removeChild('${id}')">Evet, Sil</button>
        </div>
      </div>
    `);
  }
  _removeChild(id){
    const p = this._parent;
    if(!p?.children?.length) return;
    const idx = p.children.findIndex(c => c.id === id);
    if(idx < 0) return;
    const removed = p.children[idx];
    p.children.splice(idx, 1);
    if(this._childId === id) this._childId = p.children[0]?.id || null;
    this._storage.set('parent', p);
    this._closeModal();
    this._toast(`${removed.name} silindi`, 'ok');
    if(this._activeView === 'dashboard') this._renderDash();
    else if(this._activeView === 'profile') this._renderProfile();
  }
  _openChildSwitcher(){
    const p = this._parent;
    if(!p?.children?.length) return;
    const active = this._childId;
    this._openModal(`
      <div style="padding:.3rem .3rem 0">
        <div style="text-align:center;margin-bottom:1rem">
          <div style="font-size:2.4rem">👨‍👩‍👧‍👦</div>
          <h3 style="margin:.4rem 0">Çocuk Seç</h3>
          <p style="font-size:var(--t-sm);color:var(--muted)">${p.children.length} çocuk kayıtlı</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:.45rem">
          ${p.children.map(c => `
            <button onclick="App._setActiveChild('${c.id}')"
              style="display:flex;align-items:center;gap:.75rem;padding:.8rem .9rem;background:${c.id===active?'var(--teal-a)':'var(--surface)'};border:1.5px solid ${c.id===active?'var(--teal)':'var(--border)'};border-radius:var(--r-md);cursor:pointer;text-align:left;-webkit-tap-highlight-color:transparent">
              <span style="font-size:1.6rem">${c.id===active?'👤':'👶'}</span>
              <div style="flex:1;min-width:0">
                <strong style="display:block;font-size:.95rem;color:var(--text)">${this._esc(c.name)}</strong>
                <span style="font-size:var(--t-xs);color:var(--muted)">${this._AGLabels[c.ageGroup]||'—'} · ${(c.completedActivities||[]).length} etkinlik</span>
              </div>
              ${c.id===active?'<span style="color:var(--teal);font-weight:900">✓</span>':'<span style="color:var(--muted)">›</span>'}
            </button>
          `).join('')}
        </div>
        <button class="btn btn-soft btn-block" style="margin-top:1rem;font-weight:800" onclick="App._closeModal();App._addChildPrompt()">Çocuk ekle</button>
      </div>
    `);
  }

  /* ══════════════════════════════════════════════
     DİSKALKULİ BELİRTİ TARAMA — TIKLAMALI CHECKLIST
     lm-belirti modülünden açılır. 8 madde — 3+ işaret RAM önerir.
  ══════════════════════════════════════════════ */
  get _screenerItems(){
    return [
      'Sayıları sezgisel kavramakta güçlük çekiyor (sayı doğrusunda nerede olduğunu bilmek zor)',
      'Basit toplama-çıkarmayı parmakla yapıyor ve uzun süredir bu alışkanlığı bırakamıyor',
      'Saati okumakta, gün-hafta-ay ilişkisinde belirgin zorluk yaşıyor',
      'Sağ-sol karıştırıyor, yön duygusu zayıf',
      'Bir mesafeyi (10 m mi 20 m mi?) veya bir miktarı (5 mi 50 mi?) gözle tahmin edemiyor',
      'Oyunlarda puan tutmakta zorlanıyor, alışveriş sepetindeki toplamı kavrayamıyor',
      'Matematik konularını ve kuralları kısa sürede unutuyor',
      'Aynı yaştaki arkadaşlarına göre matematik dersinde belirgin geride',
    ];
  }
  _openDiskalkuliScreener(){
    this._screenerState = this._screenerItems.map(() => false);
    const items = this._screenerItems;
    this._openModal(`
      <div style="padding:.3rem .3rem 0">
        <div style="text-align:center;margin-bottom:1rem">
          <div style="font-size:2.4rem">🔍</div>
          <h3 style="margin:.4rem 0">Matematik Güçlüğü Gözlem Listesi</h3>
          <p style="font-size:var(--t-sm);color:var(--muted);line-height:1.55;max-width:340px;margin:0 auto">Son 3–6 ayda sık gördüklerinizi işaretleyin. Geçerliği sınanmış bir ölçek değildir, tanı koymaz.</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:.5rem">
          ${items.map((it, i) => `
            <label class="screener-item">
              <input type="checkbox" onchange="App._screenerToggle(${i}, this.checked)">
              <span>${this._esc(it)}</span>
            </label>
          `).join('')}
        </div>
        <div id="screener-result" class="screener-result screener-result-empty">
          ⬆️ İşaretledikçe ne yapabileceğiniz burada görünür
        </div>
        <p style="font-size:var(--t-xs);color:var(--hint);margin-top:.9rem;line-height:1.5;text-align:center">
          Kaynak: Mutlu &amp; Çalışkan (2023), Gelişimsel Diskalkuli — Ebeveyn Rehber Kitabı
        </p>
      </div>
    `);
  }
  _screenerToggle(i, val){
    if(!this._screenerState) return;
    this._screenerState[i] = !!val;
    this._updateScreenerResult();
  }
  _updateScreenerResult(){
    const el = document.getElementById('screener-result');
    if(!el || !this._screenerState) return;
    const checked = this._screenerState.filter(Boolean).length;
    const total = this._screenerState.length;
    el.classList.remove('screener-result-empty','screener-result-low','screener-result-mid','screener-result-high');
    if(checked === 0){
      el.classList.add('screener-result-empty');
      el.innerHTML = '⬆️ İşaretledikçe ne yapabileceğiniz burada görünür';
      return;
    }
    let level, advice, klass, cta = '';
    if(checked <= 2){
      level = 'Gözlemeyi sürdürün';
      advice = 'Bunlar birçok çocukta zaman zaman görülür. ABMATO etkinlikleriyle desteklemeye devam edin.';
      klass = 'screener-result-low';
    } else if(checked <= 4){
      level = 'Öğretmeniyle konuşun';
      advice = 'İşaretlediklerinizi örnekleriyle sınıf öğretmenine anlatın ve okulda da görülüp görülmediğini sorun.';
      klass = 'screener-result-mid';
    } else {
      level = 'Okul rehberlik servisiyle görüşün';
      advice = 'Bu sayı bir sonuç ya da tanı değildir. Gözlemlerinizi sınıf öğretmeni ve okul rehber öğretmeniyle paylaşın; gerekirse RAM’de ücretsiz eğitsel değerlendirme istenebilir.';
      klass = 'screener-result-high';
      cta = `<button class="btn btn-primary btn-block" style="margin-top:.9rem;font-size:.88rem" onclick="App._closeModal();App._openLearn('lm-tani')">📋 RAM Süreç Rehberini Aç →</button>`;
    }
    el.classList.add(klass);
    el.innerHTML = `
      <div style="font-weight:800;font-size:1.02rem;margin-bottom:.4rem">${checked} / ${total} işaret · ${level}</div>
      <p style="font-size:var(--t-sm);color:var(--text2);line-height:1.55;margin:0">${advice}</p>
      ${cta}
    `;
  }

  _showIosInstallModal(){
    this._openModal(`
      <div style="padding:1.2rem 1.1rem .5rem">
        <div style="text-align:center;margin-bottom:1rem">
          <div style="font-size:2.6rem;margin-bottom:.3rem">📲</div>
          <h3 style="margin:0">Telefonuna kur — iPhone/iPad</h3>
          <p style="font-size:var(--t-sm);color:var(--muted);margin-top:.4rem;line-height:1.5">
            Safari uygulamadan ana ekrana eklemek için:
          </p>
        </div>
        ${this._parent ? `<div class="dikkat"><strong>Önce yedek alın.</strong> Ana ekrana eklenen uygulama Safari’deki kayıtlarınızı görmez. Yedeği alın, ekledikten sonra ilk ekrandaki “Yedeğim var” ile geri yükleyin.
          <button class="btn btn-soft btn-sm" style="margin-top:.5rem" onclick="App._exportData()">Yedek al</button></div>` : ''}
        <ol style="padding-left:1.2rem;margin:0;display:flex;flex-direction:column;gap:.85rem">
          <li style="font-size:.95rem;line-height:1.55">
            Ekranın alt çubuğundaki
            <strong style="display:inline-flex;align-items:center;gap:.25rem;background:var(--raised);padding:.15rem .5rem;border-radius:8px;border:1px solid var(--border)">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle"><path d="M12 16V4M8 8l4-4 4 4"/><path d="M4 12v8h16v-8"/></svg>
              Paylaş
            </strong>
            butonuna dokun.
          </li>
          <li style="font-size:.95rem;line-height:1.55">
            Açılan listede aşağı kaydır → <strong>"Ana Ekrana Ekle"</strong> seçeneğine dokun.
          </li>
          <li style="font-size:.95rem;line-height:1.55">
            Sağ üstte <strong>"Ekle"</strong> tıkla. Bitti! Uygulama ana ekranda. 🎉
          </li>
        </ol>
        <button class="btn btn-soft btn-block" style="margin-top:1.2rem" onclick="App._dismissInstall();App._closeModal()">Anladım</button>
      </div>
    `);
  }


  /* ══════════════════════════════════════════════════════════
     ABMATO — INLINE DÜZENLEME SİSTEMİ
     Profil → "✏️ Düzenleme Modunu Aç" → kart altında ✏️/🗑 çıkar
  ══════════════════════════════════════════════════════════ */

  /* ══════════════════════════════════════════════════════════
     OTURUM SONLANDIRMA
     (Üyelik / giriş şartı yok — uygulama tamamen ücretsiz.)
  ══════════════════════════════════════════════════════════ */

  _logout(){
    // Sadece yerel kullanıcı oturumunu (cihaz üzerindeki admin/editor login'i) kapat
    try { this._auth?.logout(); } catch {}
    this._parent = null; this._childId = null;
    this._toast('Çıkış yapıldı');
    setTimeout(() => this.show('splash'), 300);
  }

  _loginSuccess(u){
    /* Cihaz üzerinde admin/editor olarak yerel giriş yapıldığında çağrılır.
       Üyelik akışı değildir — yalnızca içerik düzenleme yetkisi içindir. */
    const saved = this._storage.get('parent_' + u.id) || this._storage.get('parent');
    if(saved?.onboardingComplete){
      this._parent = { ...saved, id: u.id, name: u.name, email: u.email || saved.email, role: u.role, username: u.username };
      this._storage.set('parent', this._parent);
      this._storage.set('parent_' + u.id, this._parent);
      this._childId = saved.children?.[0]?.id || null;
      this.show('dashboard');
      setTimeout(() => this._toast('Hoş geldiniz, ' + this._parent.name + '! 👋', 'ok'), 400);
    } else {
      this._ob = { step:0, name:u.name, email:u.email||'', childName:'', ageGroup:'', style:'autonomy', anxiety:{}, resources:[] };
      this.show('onboarding');
      this._renderOb();
    }
  }


  _canEdit(){ const r=this._parent?.role; return r==='admin'||r==='editor'; }
  _isAdmin(){ return this._parent?.role==='admin'; }
  _isEditMode(){ return this._canEdit()&&sessionStorage.getItem('abmat_em')==='1'; }
  _toggleEditMode(){
    if(this._isEditMode()) sessionStorage.removeItem('abmat_em');
    else sessionStorage.setItem('abmat_em','1');
    const v=this._activeView; if(v) this.show(v);
    this._renderProfile();
  }

  _editBar(id, type){
    if(!this._isEditMode()) return '';
    return '<div class="edit-bar" onclick="event.stopPropagation()">'
      +'<button class="edit-bar-btn" onclick="App._inlineEdit(\''+type+'\',\''+id+'\')">✏️ Düzenle</button>'
      +(this._isAdmin()?'<button class="edit-bar-del" onclick="App._inlineDel(\''+type+'\',\''+id+'\')">🗑</button>':'')
      +'</div>';
  }

  _inlineEdit(type,id){
    if(type==='activity') this._editActivity(id);
    else if(type==='lm')  this._editLM(id);
    else if(type==='book')this._editBook(id);
    else if(type==='story')this._editStory(id);
    else if(type==='mt')  this._editMT(id);
  }
  _inlineDel(type,id){
    const L={activity:'etkinlik',lm:'modül',book:'kitap',story:'hikaye',mt:'kart'};
    if(!confirm('Bu '+(L[type]||'öğe')+' silinsin mi?')) return;
    if(type==='activity'){ const i=this._repo._data.findIndex(a=>a.id===id); if(i>=0)this._repo._data.splice(i,1); this._persistContent('activities'); }
    else if(type==='lm')  { this._learnModules=this._learnModules.filter(m=>m.id!==id); this._persistContent('learn'); }
    else if(type==='book'){ this._bookLibrary=this._bookLibrary.filter(b=>b.id!==id); this._persistContent('books'); }
    else if(type==='story'){ if(!this._stories)this._stories=[]; this._stories.splice(parseInt(id),1); this._persistContent('stories'); }
    else if(type==='mt')  { this._sayiSohbetiKartlari=this._sayiSohbetiKartlari.filter(m=>m.id!==id); this._persistContent('mt'); }
    this.show(this._activeView); this._toast('Silindi');
  }

  /* ── Form yardımcıları ──────────────────────────────── */
  _ef(id){ return document.getElementById('ef-'+id)?.value?.trim()||''; }
  _echk(nm){ return [...document.querySelectorAll('[name="'+nm+'"]:checked')].map(c=>c.value); }
  _eF(lbl,html){ return '<div style="margin-bottom:.6rem"><div style="font-size:var(--t-xs);font-weight:800;color:var(--muted);">'+lbl+'</div>'+html+'</div>'; }
  _eI(id,v,t,ro){
    t=t||'text'; ro=ro||''; v=this._eesc(v||'');
    return '<input id="ef-'+id+'" type="'+t+'" value="'+v+'" '+ro+' style="width:100%;background:var(--raised);border:1px solid var(--border);border-radius:var(--r-sm);padding:.48rem .75rem;color:var(--text);font-size:var(--t-md);outline:none;font-family:inherit;margin-top:.2rem">';
  }
  _eT(id,v,h){
    h=h||80; v=this._eesc(v||'');
    return '<textarea id="ef-'+id+'" style="width:100%;background:var(--raised);border:1px solid var(--border);border-radius:var(--r-sm);padding:.48rem .75rem;color:var(--text);font-size:var(--t-md);outline:none;font-family:inherit;margin-top:.2rem;resize:vertical;min-height:'+h+'px">'+v+'</textarea>';
  }
  _eS(id,opts,val){
    return '<select id="ef-'+id+'" style="width:100%;background:var(--raised);border:1px solid var(--border);border-radius:var(--r-sm);padding:.48rem .75rem;color:var(--text);font-size:var(--t-md);outline:none;font-family:inherit;margin-top:.2rem">'
      +Object.entries(opts).map(function(e){return '<option value="'+e[0]+'"'+(val==e[0]?' selected':'')+'>'+e[1]+'</option>';}).join('')+'</select>';
  }
  _eAge(sel){
    sel=sel||[];
    var A={PRESCHOOL:'OK.Ö.',G1:'1.S',G2:'2.S',G3:'3.S',G4:'4.S'};
    return Object.entries(A).map(function(e){
      var k=e[0],v=e[1],s=sel.includes(k);
      return '<label style="display:inline-flex;align-items:center;gap:.25rem;'
        +'background:'+(s?'var(--teal-a)':'var(--raised)')+';'
        +'border:1.5px solid '+(s?'var(--teal)':'var(--border)')+';'
        +'border-radius:99px;padding:.16rem .5rem;font-size:var(--t-xs);cursor:pointer;color:var(--muted);margin:.12rem;transition:var(--t)">'
        +'<input type="checkbox" name="eAge" value="'+k+'" '+(s?'checked':'')+' style="display:none">'+v+'</label>';
    }).join('');
  }
  _eBtns(fn){ return '<div style="display:flex;gap:.5rem;margin-top:.75rem"><button class="btn btn-soft btn-block" onclick="App._closeModal()">İptal</button><button class="btn btn-primary btn-block" onclick="'+fn+'">Kaydet ✓</button></div>'; }
  _eesc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  /* ── Etkinlik ───────────────────────────────────────── */
  _editActivity(id){
    var a=this._repo.byId(id); if(!a) return;
    var C={NUMBER:'Sayı',PATTERNS:'Örüntü',GEOMETRY:'Geometri',MEASUREMENT:'Ölçme',DAILY:'Günlük',PROBLEM:'Problem',SPATIAL:'Uzamsal',KITCHEN:'Mutfak',MARKET:'Market',TIME:'Zaman',GAME:'Oyun',NATURE:'Doğa'};
    this._openModal(
      '<h3 style="margin-bottom:.9rem">✏️ Etkinlik Düzenle</h3>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">'
      +this._eF('Emoji',this._eI('emoji',a.emoji))
      +this._eF('Süre (dk)',this._eI('dur',String(a.dur),'number'))
      +'</div>'
      +this._eF('Başlık',this._eI('title',a.title))
      +this._eF('Açıklama',this._eI('desc',a.desc))
      +this._eF('Kategori',this._eS('cat',C,a.category))
      +this._eF('Yaş Grupları','<div style="margin-top:.25rem">'+this._eAge(a.ageGroups)+'</div>')
      +this._eF('Malzemeler (virgülle)',this._eI('mat',(a.materials||[]).join(', ')))
      +this._eF('Adımlar (her satır bir adım)',this._eT('steps',(a.steps||[]).join('\n'),85))
      +this._eF('İpucu',this._eT('tip',a.tip||'',55))
      +'<div style="display:flex;gap:1rem;margin-bottom:.5rem">'
      +'<label style="display:flex;align-items:center;gap:.3rem;font-size:var(--t-sm);cursor:pointer">'
      +'<input type="checkbox" id="ef-anx" '+(a.anxFriendly?'checked':'')+' style="accent-color:var(--teal);width:14px;height:14px"> Kaygı Dostu</label>'
      +'<label style="display:flex;align-items:center;gap:.3rem;font-size:var(--t-sm);cursor:pointer">'
      +'<input type="checkbox" id="ef-dysc" '+(a.dysc?'checked':'')+' style="accent-color:var(--teal);width:14px;height:14px"> Diskalkuli</label>'
      +'</div>'
      +this._eBtns('App._saveActivity(\''+id+'\')')
    );
  }
  _saveActivity(id){
    var a=this._repo.byId(id); if(!a) return;
    a.emoji=this._ef('emoji')||a.emoji; a.title=this._ef('title')||a.title;
    a.desc=this._ef('desc'); a.category=this._ef('cat');
    a.dur=parseInt(this._ef('dur'))||a.dur;
    var ag=this._echk('eAge'); if(ag.length) a.ageGroups=ag;
    a.materials=this._ef('mat').split(',').map(function(s){return s.trim();}).filter(Boolean);
    a.steps=this._ef('steps').split('\n').map(function(s){return s.trim();}).filter(Boolean);
    a.tip=this._ef('tip');
    a.anxFriendly=!!document.getElementById('ef-anx')?.checked;
    a.dysc=!!document.getElementById('ef-dysc')?.checked;
    this._persistContent('activities');
    this._closeModal(); this.show(this._activeView); this._toast('Etkinlik güncellendi ✓','ok');
  }

  /* ── Akademi Modülü ─────────────────────────────────── */
  _editLM(id){
    var m=this._learnModules.find(function(x){return x.id===id;}); if(!m) return;
    this._openModal(
      '<h3 style="margin-bottom:.9rem">✏️ Modül Düzenle</h3>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">'
      +this._eF('Emoji',this._eI('emoji',m.emoji))
      +this._eF('Süre',this._eI('dur',m.dur))+'</div>'
      +this._eF('Başlık',this._eI('title',m.title))
      +this._eF('Alt Başlık',this._eI('sub',m.sub||''))
      +this._eF('Seviye',this._eS('level',{'1':'Başlangıç','2':'Orta','3':'İleri'},String(m.level)))
      +this._eF('İçerik',this._eT('text',m.text||'',110))
      +this._eBtns('App._saveLM(\''+id+'\')')
    );
  }
  _saveLM(id){
    var m=this._learnModules.find(function(x){return x.id===id;}); if(!m) return;
    m.emoji=this._ef('emoji')||m.emoji; m.title=this._ef('title')||m.title;
    m.sub=this._ef('sub'); m.dur=this._ef('dur')||m.dur;
    m.level=parseInt(this._ef('level'))||m.level; m.text=this._ef('text');
    this._persistContent('learn');
    this._closeModal(); this.show(this._activeView); this._toast('Modül güncellendi ✓','ok');
  }

  /* ── Kitap ──────────────────────────────────────────── */
  _editBook(id){
    var b=this._bookLibrary.find(function(x){return x.id===id;}); if(!b) return;
    this._openModal(
      '<h3 style="margin-bottom:.9rem">✏️ Kitap Düzenle</h3>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">'
      +this._eF('Emoji',this._eI('emoji',b.emoji))
      +this._eF('ID',this._eI('bid',b.id,'text','readonly'))+'</div>'
      +this._eF('Başlık',this._eI('title',b.title))
      +this._eF('Yazar / Yayınevi',this._eI('author',b.author||''))
      +this._eF('Yaş Grupları','<div style="margin-top:.25rem">'+this._eAge(b.ageGroups||[])+'</div>')
      +this._eF('Matematik Kavramları (virgülle)',this._eI('conc',(b.mathConcepts||[]).join(', ')))
      +this._eF('Sorular (her satır bir soru)',this._eT('qs',(b.mathQuestions||[]).join('\n'),75))
      +this._eF('Pedagojik Not',this._eI('tip',b.tip||''))
      +this._eBtns('App._saveBook(\''+id+'\')')
    );
  }
  _saveBook(id){
    var b=this._bookLibrary.find(function(x){return x.id===id;}); if(!b) return;
    b.emoji=this._ef('emoji')||b.emoji; b.title=this._ef('title')||b.title;
    b.author=this._ef('author');
    var ag=this._echk('eAge'); if(ag.length) b.ageGroups=ag;
    b.mathConcepts=this._ef('conc').split(',').map(function(s){return s.trim();}).filter(Boolean);
    b.mathQuestions=this._ef('qs').split('\n').map(function(s){return s.trim();}).filter(Boolean);
    b.tip=this._ef('tip');
    this._persistContent('books');
    this._closeModal(); this.show(this._activeView); this._toast('Kitap güncellendi ✓','ok');
  }

  /* ── Başarı Hikayesi ────────────────────────────────── */
  _editStory(idx){
    if(!this._stories) this._stories=[];
    var s=this._stories[parseInt(idx)]; if(!s) return;
    this._openModal(
      '<h3 style="margin-bottom:.9rem">✏️ Hikaye Düzenle</h3>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">'
      +this._eF('Emoji',this._eI('emoji',s.emoji||'🌟'))
      +this._eF('Etiket',this._eI('label',s.label||''))+'</div>'
      +this._eF('Aile / Şehir',this._eI('family',s.family||''))
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">'
      +this._eF('Yaş Grubu',this._eI('age',s.age||''))
      +this._eF('Konu',this._eI('tag',s.tag||''))+'</div>'
      +this._eF('Hikaye Metni',this._eT('story',s.story||'',90))
      +this._eF('Ders / Mesaj',this._eI('lesson',s.lesson||''))
      +this._eBtns('App._saveStory('+idx+')')
    );
  }
  _saveStory(i){
    if(!this._stories) return; var s=this._stories[i]; if(!s) return;
    s.emoji=this._ef('emoji')||s.emoji; s.label=this._ef('label')||s.label;
    s.family=this._ef('family'); s.age=this._ef('age');
    s.story=this._ef('story'); s.lesson=this._ef('lesson'); s.tag=this._ef('tag');
    this._persistContent('stories');
    this._closeModal(); this.show(this._activeView); this._toast('Hikaye güncellendi ✓','ok');
  }

  /* ── Sayı Sohbeti Kartı ─────────────────────────────── */
  _editMT(id){
    var A={PRESCHOOL:'Okul Öncesi',G1:'1.Sınıf',G2:'2.Sınıf',G3:'3.Sınıf',G4:'4.Sınıf'};
    var m=this._sayiSohbetiKartlari.find(function(x){return x.id===id;}); if(!m) return;
    this._openModal(
      '<h3 style="margin-bottom:.9rem">✏️ Kart Düzenle</h3>'
      +this._eF('Bağlam (🚗 Araçta)',this._eI('ctx',m.context||''))
      +this._eF('Soru / İpucu',this._eI('prompt',m.prompt||''))
      +this._eF('Matematik Kavramı',this._eI('conc',m.concept||''))
      +this._eF('Min. Yaş',this._eS('ageMin',A,m.ageMin||'PRESCHOOL'))
      +this._eBtns('App._saveMT(\''+id+'\')')
    );
  }
  _saveMT(id){
    var m=this._sayiSohbetiKartlari.find(function(x){return x.id===id;}); if(!m) return;
    m.context=this._ef('ctx')||m.context; m.prompt=this._ef('prompt')||m.prompt;
    m.concept=this._ef('conc'); m.ageMin=this._ef('ageMin')||m.ageMin;
    this._persistContent('mt');
    this._closeModal(); this.show(this._activeView); this._toast('Kart güncellendi ✓','ok');
  }

  /* ── Kullanıcı Yönetimi (AuthService destekli) ─────── */
  /* Geriye uyumluluk: eski _eGetUsers/_eSaveUsers/_eHashPwd çağrıları AuthService'e proxy'lenir */
  _eGetUsers(){ return this._auth.getUsers(); }
  _eSaveUsers(_u){ /* no-op — AuthService kendisi yönetir */ }
  _eHashPwd(s){ /* sadece legacy doğrulamada — yeni kayıtta KULLANILMAZ */
    let h = 0; for(let i=0; i<s.length; i++) h = (h*31 + s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  _renderUserMgmt(){
    if(!this._isAdmin()) return '';
    const users = this._auth.getUsers();
    const self = this;
    const rows = users.map(u => {
      const lockSec = u.lockedUntil && Date.now() < new Date(u.lockedUntil).getTime()
        ? Math.ceil((new Date(u.lockedUntil).getTime() - Date.now()) / 1000) : 0;
      const isMe = self._parent?.id === u.id;
      return `<div style="display:flex;align-items:center;gap:.6rem;padding:.55rem .8rem;background:var(--surface);border:1px solid var(--border);border-radius:var(--r-md);margin-bottom:.4rem">
        <span style="font-size:1.1rem">${u.role==='admin'?'👑':'✍️'}</span>
        <div style="flex:1;min-width:0">
          <div style="font-size:var(--t-md);font-weight:700;display:flex;align-items:center;gap:.35rem">
            ${self._eesc(u.name)}
            ${lockSec?`<span style="font-size:var(--t-xs);color:var(--danger);font-weight:700">🔒 ${lockSec}s</span>`:''}
          </div>
          <div style="font-size:var(--t-xs);color:var(--muted)">@${u.username}${u.email?' · '+u.email:''} · ${u.role==='admin'?'Yönetici':'İçerik Üretici'}${u.active?'':' · <span style="color:var(--danger)">Pasif</span>'}</div>
          ${u.lastLoginAt?`<div style="font-size:var(--t-xs);color:var(--hint);margin-top:.1rem">Son giriş: ${self._relTime(u.lastLoginAt)}</div>`:''}
        </div>
        <div style="display:flex;gap:.3rem;flex-wrap:wrap;justify-content:flex-end;max-width:130px">
          <button onclick="App._editUserModal('${u.id}')" class="btn btn-soft btn-sm" title="Düzenle">✏️</button>
          ${lockSec?`<button onclick="App._unlockUser('${u.id}')" class="btn btn-sm" style="background:var(--amber-a);color:var(--amber);border:none;font-size:var(--t-xs)" title="Kilidi aç">🔓</button>`:''}
          ${!isMe?`<button onclick="App._toggleUser('${u.id}')" class="btn btn-sm" style="background:${u.active?'rgba(220,38,38,.1)':'var(--teal-a)'};color:${u.active?'var(--danger)':'var(--teal-d)'};border:none;font-size:var(--t-xs)">${u.active?'Pasif':'Aktif'}</button>`:'<span style="font-size:var(--t-xs);color:var(--muted);padding:.3rem">Siz</span>'}
          ${!isMe?`<button onclick="App._deleteUser('${u.id}')" class="btn btn-sm" style="background:rgba(220,38,38,.08);color:var(--danger);border:none;font-size:var(--t-xs)" title="Sil">🗑</button>`:''}
        </div>
      </div>`;
    }).join('');
    return `<div style="margin-top:1.1rem">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.55rem">
        <div style="font-size:var(--t-xs);font-weight:800;color:var(--muted);">Kullanıcılar (${users.length})</div>
        <button onclick="App._openNewUserModal()" class="btn btn-soft btn-sm">+ Ekle</button>
      </div>
      ${rows}
    </div>`;
  }

  _openNewUserModal(){
    this._openModal(
      '<h3 style="margin-bottom:.9rem">👤 Yeni Kullanıcı</h3>'
      + this._eF('Ad Soyad *', this._eI('name',''))
      + this._eF('Kullanıcı Adı * <span style="font-weight:400;color:var(--muted);font-size:var(--t-xs)">(3-30 karakter, harf/rakam/_)</span>', this._eI('uname',''))
      + this._eF('E-posta <span style="font-weight:400;color:var(--muted);font-size:var(--t-xs)">(opsiyonel)</span>', this._eI('email','','email'))
      + this._eF('Şifre * <span style="font-weight:400;color:var(--muted);font-size:var(--t-xs)">(en az 8 karakter)</span>',
          '<input id="ef-pwd" type="password" oninput="App._updatePwdMeter(\'ef-pwd\',\'pwd-meter\')" '
          + 'style="width:100%;background:var(--raised);border:1px solid var(--border);border-radius:var(--r-sm);padding:.48rem .75rem;color:var(--text);font-size:var(--t-md);outline:none;font-family:inherit;margin-top:.2rem">'
          + '<div id="pwd-meter" style="margin-top:.4rem"></div>'
        )
      + this._eF('Rol', this._eS('role',{editor:'✍️ İçerik Üretici',admin:'👑 Yönetici'},'editor'))
      + this._eBtns('App._createUser()')
    );
  }

  /** Şifre güçlülük metresi — input'a bağlanır */
  _updatePwdMeter(inputId, meterId){
    const inp = document.getElementById(inputId);
    const m = document.getElementById(meterId);
    if(!inp || !m) return;
    const r = this._auth.scorePassword(inp.value);
    const segs = [0,1,2,3].map(i => `<div style="flex:1;height:5px;border-radius:3px;background:${i <= r.score - 1 ? r.color : 'var(--border)'};transition:background .2s"></div>`).join('');
    m.innerHTML = `
      <div style="display:flex;gap:3px">${segs}</div>
      <div style="font-size:var(--t-xs);margin-top:.3rem;color:${r.color};font-weight:700">${r.label}</div>
      ${r.issues.length?`<div style="font-size:var(--t-xs);color:var(--danger);margin-top:.15rem">${r.issues.join(' · ')}</div>`:''}
      ${r.suggestions.length && r.score < 3?`<div style="font-size:var(--t-xs);color:var(--muted);margin-top:.15rem">💡 ${r.suggestions.join(' · ')}</div>`:''}
    `;
  }

  async _createUser(){
    const name  = this._ef('name');
    const uname = this._ef('uname');
    const email = this._ef('email');
    const pwd   = document.getElementById('ef-pwd')?.value || '';
    const role  = this._ef('role');
    try {
      await this._auth.createUser({ name, username: uname, email, password: pwd, role });
      this._closeModal();
      this.show('profile');
      this._toast('Kullanıcı oluşturuldu ✓','ok');
    } catch(e) {
      this._toast(e.message || 'Hata','err');
    }
  }

  _editUserModal(userId){
    const u = this._auth.findById(userId); if(!u) return;
    this._openModal(
      '<h3 style="margin-bottom:.9rem">✏️ Kullanıcı Düzenle</h3>'
      + this._eF('Ad Soyad', this._eI('name', u.name))
      + this._eF('Kullanıcı Adı', this._eI('uname', u.username))
      + this._eF('E-posta', this._eI('email', u.email || '','email'))
      + this._eF('Rol', this._eS('role',{editor:'✍️ İçerik Üretici',admin:'👑 Yönetici'}, u.role))
      + '<div style="margin:.7rem 0;padding:.6rem .8rem;background:var(--raised);border-radius:var(--r-sm);border:1px solid var(--border)">'
      + '<p style="font-size:var(--t-xs);color:var(--muted);margin-bottom:.3rem;font-weight:700;">🔑 Şifre Sıfırla (opsiyonel)</p>'
      + '<input id="ef-pwd" type="password" placeholder="Boş bırakırsanız değişmez" oninput="App._updatePwdMeter(\'ef-pwd\',\'pwd-meter\')" '
      + 'style="width:100%;background:var(--surface);border:1px solid var(--border);border-radius:var(--r-sm);padding:.48rem .75rem;color:var(--text);font-size:var(--t-md);outline:none;font-family:inherit">'
      + '<div id="pwd-meter" style="margin-top:.4rem"></div></div>'
      + this._eBtns(`App._saveUser('${userId}')`)
    );
  }

  async _saveUser(userId){
    const name  = this._ef('name');
    const uname = this._ef('uname');
    const email = this._ef('email');
    const role  = this._ef('role');
    const pwd   = document.getElementById('ef-pwd')?.value || '';
    try {
      this._auth.updateUser(userId, { name, username: uname, email, role });
      if(pwd){ await this._auth.adminResetPassword(userId, pwd); }
      this._closeModal();
      this.show('profile');
      this._toast('Güncellendi ✓','ok');
    } catch(e) {
      this._toast(e.message || 'Hata','err');
    }
  }

  _toggleUser(userId){
    const u = this._auth.findById(userId); if(!u) return;
    this._auth.updateUser(userId, { active: !u.active });
    this.show('profile');
    this._toast(!u.active ? 'Kullanıcı aktifleştirildi' : 'Pasifleştirildi');
  }
  _unlockUser(userId){
    if(this._auth.unlockUser(userId)){ this.show('profile'); this._toast('Kilit kaldırıldı 🔓','ok'); }
  }
  _deleteUser(userId){
    const u = this._auth.findById(userId); if(!u) return;
    if(u.id === this._parent?.id){ this._toast('Kendi hesabınızı silemezsiniz','err'); return; }
    if(!confirm(`"${u.name}" kullanıcısını silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`)) return;
    this._auth.deleteUser(userId);
    this.show('profile');
    this._toast('Kullanıcı silindi','ok');
  }

  /* ── Hesap & Güvenlik (kendi hesabı için) ──────────── */
  _openAccountSecurity(){
    const u = this._auth.findById(this._parent?.id);
    if(!u){ this._toast('Hesap bulunamadı','err'); return; }
    const sess = this._auth.session();
    this._openModal(
      '<h3 style="margin-bottom:.9rem">🔐 Hesap & Güvenlik</h3>'
      + '<div style="background:var(--raised);border-radius:var(--r-sm);padding:.65rem .85rem;margin-bottom:.85rem;font-size:var(--t-sm);line-height:1.55">'
      + `<div><strong>Kullanıcı:</strong> ${this._eesc(u.name)} (@${u.username})</div>`
      + (u.email?`<div><strong>E-posta:</strong> ${this._eesc(u.email)}</div>`:'')
      + `<div><strong>Rol:</strong> ${u.role==='admin'?'👑 Yönetici':'✍️ İçerik Üretici'}</div>`
      + `<div><strong>Hesap oluşturma:</strong> ${this._relTime(u.createdAt)}</div>`
      + (u.lastLoginAt?`<div><strong>Son giriş:</strong> ${this._relTime(u.lastLoginAt)}</div>`:'')
      + (sess?`<div><strong>Oturum süresi:</strong> ${this._relTime(sess.expiresAt)} sona erecek${sess.remember?' (Beni hatırla)':''}</div>`:'')
      + '</div>'
      + '<div class="sec-header" style="margin-bottom:.4rem"><span class="sec-title">🔑 Şifre Değiştir</span></div>'
      + this._eF('Mevcut Şifre', this._eI('cur','','password'))
      + this._eF('Yeni Şifre',
          '<input id="ef-new" type="password" oninput="App._updatePwdMeter(\'ef-new\',\'pwd-meter\')" '
          + 'style="width:100%;background:var(--raised);border:1px solid var(--border);border-radius:var(--r-sm);padding:.48rem .75rem;color:var(--text);font-size:var(--t-md);outline:none;font-family:inherit;margin-top:.2rem">'
          + '<div id="pwd-meter" style="margin-top:.4rem"></div>'
        )
      + this._eF('Yeni Şifre (Tekrar)', this._eI('new2','','password'))
      + '<div style="display:flex;gap:.5rem;margin-top:.75rem">'
      + '<button class="btn btn-soft btn-block" onclick="App._closeModal()">Kapat</button>'
      + '<button class="btn btn-primary btn-block" onclick="App._changeMyPassword()">🔑 Şifreyi Değiştir</button>'
      + '</div>'
      + '<div style="margin-top:1rem;padding-top:.7rem;border-top:1px solid var(--border)">'
      + '<button class="btn btn-ghost btn-block" style="color:var(--danger);font-size:var(--t-sm)" onclick="App._logout();App._closeModal()">↩️ Çıkış Yap</button>'
      + '</div>'
    );
  }

  /* ── İlk Yönetici Kurulumu ────────────────────────── */
  _openAdminSetup(){
    if(!this._auth.needsFirstAdmin()){
      this._toast('Zaten bir yönetici hesabı var','err'); return;
    }
    const cur = this._parent || {};
    this._openModal(
      '<h3 style="margin-bottom:.4rem">👑 Yönetici Hesabı Kur</h3>'
      + '<p style="font-size:var(--t-sm);color:var(--muted);line-height:1.55;margin-bottom:.85rem">Bu cihazda içerik yönetimi (etkinlik/kitap/hikaye ekleme) için bir yönetici hesabı oluşturun. Profil bilgileriniz ön doldurulmuştur — değiştirebilirsiniz.</p>'
      + this._eF('Ad Soyad *', this._eI('name', cur.name || ''))
      + this._eF('Kullanıcı Adı * <span style="font-weight:400;color:var(--muted);font-size:var(--t-xs)">(3-30 karakter, harf/rakam/_)</span>',
          this._eI('uname', this._auth.normalizeUsername(cur.name || 'admin')))
      + this._eF('E-posta', this._eI('email', cur.email || '','email'))
      + this._eF('Şifre * <span style="font-weight:400;color:var(--muted);font-size:var(--t-xs)">(en az 8 karakter)</span>',
          '<input id="ef-pwd" type="password" oninput="App._updatePwdMeter(\'ef-pwd\',\'pwd-meter\')" '
          + 'style="width:100%;background:var(--raised);border:1px solid var(--border);border-radius:var(--r-sm);padding:.48rem .75rem;color:var(--text);font-size:var(--t-md);outline:none;font-family:inherit;margin-top:.2rem">'
          + '<div id="pwd-meter" style="margin-top:.4rem"></div>'
        )
      + this._eF('Şifre (Tekrar) *', this._eI('pwd2','','password'))
      + this._eBtns('App._setupFirstAdmin()')
    );
  }

  async _setupFirstAdmin(){
    const name = this._ef('name');
    const uname = this._ef('uname');
    const email = this._ef('email');
    const pwd = document.getElementById('ef-pwd')?.value || '';
    const pwd2 = this._ef('pwd2');
    if(pwd !== pwd2){ this._toast('Şifreler eşleşmiyor','err'); return; }
    try {
      const u = await this._auth.setupFirstAdmin({ name, username: uname, email, password: pwd });
      // Mevcut profil verisini kullanıcıya bağla
      if(this._parent){
        this._parent = { ...this._parent, id: u.id, name: u.name, role: u.role, username: u.username, email: u.email };
        this._storage.set('parent', this._parent);
        this._storage.set('parent_' + u.id, this._parent);
      }
      // Otomatik oturum
      const sess = this._auth._createSession(u.id, true);
      this._closeModal();
      this._toast('Yönetici hesabınız hazır 👑','ok');
      this.show('profile');
    } catch(e) {
      this._toast(e.message || 'Hata','err');
    }
  }

  async _changeMyPassword(){
    const cur = document.getElementById('ef-cur')?.value || '';
    const nw  = document.getElementById('ef-new')?.value || '';
    const nw2 = document.getElementById('ef-new2')?.value || '';
    if(!cur || !nw){ this._toast('Tüm alanlar gerekli','err'); return; }
    if(nw !== nw2){ this._toast('Yeni şifreler eşleşmiyor','err'); return; }
    if(cur === nw){ this._toast('Yeni şifre mevcut ile aynı olamaz','err'); return; }
    try {
      await this._auth.changePassword(this._parent.id, cur, nw);
      this._closeModal();
      this._toast('Şifreniz güncellendi 🔐','ok');
    } catch(e) {
      this._toast(e.message || 'Şifre değiştirilemedi','err');
    }
  }

  _admEsc(str){ return String(str||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  /* ══════════════════════════════════════════════════════════
     v4 — Yeni özelliklerin köprü metodları
     (HTML inline onclick’leri buraya çağırır)
  ══════════════════════════════════════════════════════════ */

  // ─── Magnitude oyunu ─────────────────────────────────────
  _magStart(){ MagnitudeGameView.start(this); }
  _magReset(){ MagnitudeGameView.reset(this); }
  _magAnswer(side){ MagnitudeGameView.answer(this, side); }
  _magSetMode(mode){ MagnitudeGameView.setMode(this, mode); }
  _openMagnitude(){ this.show('magnitude'); }

  // ─── Yapılandırılmış subitizing ─────────────────────────
  _ssubStart(){ StructuredSubitizingView.start(this); }
  _ssubReset(){ StructuredSubitizingView.reset(this); }
  _ssubAnswer(v){ StructuredSubitizingView.answer(this, v); }
  _ssubMode(m){ StructuredSubitizingView.setMode(this, m); }
  _openStructSub(){ this.show('struct-sub'); }

  // ─── Corsi blok ─────────────────────────────────────────
  _corsiStart(){ CorsiBlockGameView.start(this); }
  _corsiReset(){ CorsiBlockGameView.reset(this); }
  _corsiTap(idx){ CorsiBlockGameView.tap(this, idx); }
  _openCorsi(){ this.show('corsi'); }

  // ─── Fact practice (Leitner) ────────────────────────────
  _factOpen(deckId){ FactPracticeView.openDeck(this, deckId); }
  _factHome(){ this._factSession = null; FactPracticeView.render(this); }
  _factAnswer(v){ FactPracticeView.answer(this, v); }
  _openFact(){ this.show('fact'); }

  // ─── Stratejiler ────────────────────────────────────────
  _strategyOpen(id){ StrategyView.renderDetail(this, id); }
  _strategyClose(){ StrategyView.render(this); }
  _strategyComplete(id){
    const done = this._storage.get('strategies_done', []);
    if(!done.includes(id)){ done.push(id); this._storage.set('strategies_done', done); }
    this._toast('Strateji denendi ✓','ok');
    StrategyView.render(this);
  }
  _openStrategies(){ this.show('strategies'); }

  // ─── Subtype profili ────────────────────────────────────
  _openSubtype(){ this.show('subtype'); }
  _subtypeReset(){
    if(confirm('Alt-tip skorlarını sıfırlamak istediğinize emin misiniz?')){
      this._subtype.resetScores();
      this.show('subtype');
      this._toast('Profil sıfırlandı','ok');
    }
  }

  // ─── Embodied number line ───────────────────────────────
  _openEmbodied(){ this.show('embodied'); }
  _embodiedComplete(){
    const done = this._storage.get('embodied_done', 0);
    this._storage.set('embodied_done', done + 1);
    this._toast('Etkinlik kaydedildi 🚶','ok');
    this.show('dyscalculia');
  }

  // ─── Math Talk genişletilmiş ────────────────────────────
  _openMathTalkExt(){ this._mtFilter = { ctx:null, age:null }; this.show('mtext'); }
  _mtFilterCtx(c){ this._mtFilter = { ...(this._mtFilter||{}), ctx: c }; MathTalkExtView.render(this); }
  _mtFilterAge(a){ this._mtFilter = { ...(this._mtFilter||{}), age: a }; MathTalkExtView.render(this); }
  _mtRandom(){
    const soru = MathTalkExtView.rastgele(this);
    const el = document.getElementById('mt-random-q');
    if(el) el.textContent = soru;
    if(this._a11y?.prefs?.ttsEnabled) this._a11y.speak(soru);
  }

  // ─── Hata raporu ────────────────────────────────────────
  _openErrorReport(){ this.show('errreport'); }
  _errReset(){
    if(confirm('Hata geçmişini silmek istiyor musunuz?')){
      this._errPatterns.reset();
      ErrorReportView.render(this);
      this._toast('Geçmiş silindi','ok');
    }
  }

  // ─── Export (CSV/PDF) ───────────────────────────────────
  _exportCsv(){
    const csv = this._exportSvc.activitiesCsv(this._parent, this._getChild());
    const today = new Date().toISOString().slice(0,10);
    this._exportSvc.download(`abmat-etkinlikler-${today}.csv`, csv);
    this._toast('CSV indirildi 📥','ok');
  }
  _exportSummary(){
    if(this._exportSvc.printableReport(this._parent, this._getChild())){
      this._toast('Rapor yeni sekmede açıldı 📄','ok');
    } else {
      this._toast('Açılır pencere engellendi — izin verin','err');
    }
  }

  // ─── A11y ayarları ──────────────────────────────────────
  _openA11y(){ this.show('a11y'); }
  _a11ySet(key, val){
    this._a11y.set(key, val);
    A11ySettingsView.render(this);
  }
  _a11yReset(){
    this._a11y.reset();
    A11ySettingsView.render(this);
    this._toast('Erişilebilirlik ayarları sıfırlandı','ok');
  }

  // ─── Çocuk modu ─────────────────────────────────────────
  _openKidsMode(){
    this._kidsMode.setOn(true);
    this.show('kids');
  }
  _kidsPlay(gameId){
    const map = { mag:'magnitude', ssub:'struct-sub', corsi:'corsi', fact:'fact' };
    if(map[gameId]){ this.show(map[gameId]); return; }
    this._oyunCiz(gameId,'kids-body','kids');
  }
  _kidsExit(){
    if(this._kidsMode.hasPin()){
      let modal = document.getElementById('kids-pin-modal');
      if(!modal){
        modal = document.createElement('div');
        modal.id = 'kids-pin-modal';
        modal.innerHTML = KidsModeView.promptPin(this);
        document.body.appendChild(modal);
        setTimeout(() => document.getElementById('kids-pin-input')?.focus(), 50);
      }
    } else {
      this._kidsMode.setOn(false);
      document.body.classList.remove('kids-mode');
      this.show('dashboard');
    }
  }
  _kidsCancelPin(){
    document.getElementById('kids-pin-modal')?.remove();
  }
  _kidsVerifyPin(){
    const v = document.getElementById('kids-pin-input')?.value;
    if(this._kidsMode.verifyPin(v)){
      document.getElementById('kids-pin-modal')?.remove();
      this._kidsMode.setOn(false);
      document.body.classList.remove('kids-mode');
      this.show('dashboard');
    } else {
      const err = document.getElementById('kids-pin-err');
      if(err) err.style.display = 'block';
    }
  }
  _kidsSetPin(){
    const cur = this._kidsMode.hasPin() ? prompt('Mevcut PIN:') : null;
    if(this._kidsMode.hasPin() && !this._kidsMode.verifyPin(cur)){
      this._toast('Yanlış mevcut PIN','err'); return;
    }
    const np = prompt('Yeni 4-6 haneli PIN (boş bırakırsanız PIN kaldırılır):');
    if(np === null) return;
    if(np === ''){ this._kidsMode.removePin(); this._toast('PIN kaldırıldı','ok'); return; }
    try{
      this._kidsMode.setPin(np);
      this._toast('PIN kaydedildi 🔒','ok');
    }catch(e){ this._toast(e.message,'err'); }
  }

  /* ─── Aile rutin tetikleyicileri ──────────────────────── */
  _checkRoutineTriggers(){
    const now = new Date();
    const hour = now.getHours();
    const today = now.toDateString();
    const fired = this._storage.get('routine_fired', {});
    ROUTINE_TRIGGERS.forEach(r => {
      // hour ± 1 saatlik pencere
      if(Math.abs(hour - r.hour) > 1) return;
      const key = `${today}:${r.time}`;
      if(fired[key]) return;
      fired[key] = true;
      this._notifSvc.addNotif({
        emoji: r.emoji,
        title: r.label,
        text: r.time === 'evening' ? AksamView.baslik() : r.soru,
        hedef: r.time === 'evening' ? 'aksam' : 'mtext',
      });
      this._updateNotifDot?.();
      // Tarayıcı izniyle gerçek push bildirimi (varsa)
      this._sendLocalNotification(`${r.emoji} ${r.label}`, r.time === 'evening' ? AksamView.baslik() : r.soru, r.time === 'evening' ? '#aksam' : '#mtext');
    });
    // Sadece bugünün kayıtlarını tut
    const trimmed = Object.fromEntries(Object.entries(fired).filter(([k]) => k.startsWith(today)));
    this._storage.set('routine_fired', trimmed);
  }

  /* ─── PWA push bildirimi (local, izinle) ──────────────── */
  _sendLocalNotification(title, body, url){
    if(typeof navigator === 'undefined' || !navigator.serviceWorker) return;
    if(typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    navigator.serviceWorker.ready.then(reg => {
      reg.active?.postMessage({ type: 'show-notif', title, body, url: url || './' });
    }).catch(() => {});
  }

  /* ─── Mini gözlem oyunu sonucunu subtype profiline yaz ─── */
  _persistMiniGameToSubtype(){
    if(!Array.isArray(this._dyscGameAnswers) || this._dyscGameAnswers.length < 3) return;
    const delta = this._subtype.scoreFromMiniGame(this._dyscGameAnswers);
    this._subtype.addScores(delta, 'mini_game');
  }

  /* ══════════════════════════════════════════════════════════
     v6 — Yönetici Paneli & Kalıcı İçerik (ContentService)
  ══════════════════════════════════════════════════════════ */

  /** İlk açılışta localStorage snapshot'ları belleğe yükle.
   *  Constructor'dan SONRA, mevcut diziler kurulduktan sonra çağrılır. */
  _hydrateContentOverrides(){
    try {
      const aSnap = this._content.load('activities');
      if(Array.isArray(aSnap)) this._repo._data = aSnap;
      const lSnap = this._content.load('learn');
      if(Array.isArray(lSnap)) this._learnModules = lSnap;
      const bSnap = this._content.load('books');
      if(Array.isArray(bSnap)) this._bookLibrary = bSnap;
      const sSnap = this._content.load('stories');
      if(Array.isArray(sSnap)) this._stories = sSnap;
      const mSnap = this._content.load('mt');
      if(Array.isArray(mSnap)) this._sayiSohbetiKartlari = mSnap;
    } catch(e) { /* sessiz */ }
  }

  /** Tek tipli snapshot kaydet — _saveX / _inlineDelX / _addX sonunda çağrılır. */
  _persistContent(type){
    try {
      if(type === 'activities') this._content.save('activities', this._repo._data);
      else if(type === 'learn') this._content.save('learn', this._learnModules);
      else if(type === 'books') this._content.save('books', this._bookLibrary);
      else if(type === 'stories') this._content.save('stories', this._stories || []);
      else if(type === 'mt') this._content.save('mt', this._sayiSohbetiKartlari);
    } catch(e) { /* sessiz */ }
  }

  /* ─── Admin paneli navigasyonu ──────────────────────────── */
  _openAdmin(){
    if(!this._canEdit()){ this._toast('Yönetici/içerik üretici girişi gerekli','err'); return; }
    if(!this._isEditMode()) sessionStorage.setItem('abmat_em','1');
    this._adminTab = this._adminTab || 'activities';
    this._adminSearch = '';
    this.show('admin');
  }
  _adminSetTab(tab){ this._adminTab = tab; this._adminSearch = ''; AdminPanelView.render(this); }
  _adminSearchSet(v){
    this._adminSearch = v || '';
    const el = document.getElementById('admin-list');
    if(el) el.innerHTML = AdminPanelView._renderList(this, this._adminTab, this._adminSearch);
  }
  _adminDelete(tab, id){
    const map = { activities:'activity', learn:'lm', books:'book', stories:'story', mt:'mt' };
    this._inlineDel(map[tab], id);
    setTimeout(() => AdminPanelView.render(this), 50);
  }
  _adminResetTab(tab){
    if(!confirm('Bu listedeki TÜM düzenlemelerinizi sıfırlayıp varsayılan içeriğe dönmek istediğinize emin misiniz?')) return;
    this._content.reset(tab);
    location.reload();
  }
  _adminResetAll(){
    if(!confirm('TÜM içerik düzenlemelerinizi (etkinlik, akademi, kitap, hikaye, sohbet) sıfırlayıp varsayılana dönmek istediğinize emin misiniz?')) return;
    this._content.resetAll();
    location.reload();
  }

  /* ─── Yeni içerik ekleme (boş form aç) ─────────────────── */
  _adminAdd(tab){
    if(tab === 'activities') return this._addActivity();
    if(tab === 'learn')      return this._addLM();
    if(tab === 'books')      return this._addBook();
    if(tab === 'stories')    return this._addStory();
    if(tab === 'mt')         return this._addMT();
  }

  /* ── Yeni Etkinlik ────────────────────────────────────── */
  _addActivity(){
    const C = {NUMBER:'Sayı',PATTERNS:'Örüntü',GEOMETRY:'Geometri',MEASUREMENT:'Ölçme',DAILY:'Günlük',PROBLEM:'Problem',SPATIAL:'Uzamsal',KITCHEN:'Mutfak',MARKET:'Market',TIME:'Zaman',GAME:'Oyun',NATURE:'Doğa'};
    this._openModal(
      '<h3 style="margin-bottom:.9rem">➕ Yeni Etkinlik</h3>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">'
      +this._eF('Emoji',this._eI('emoji','🎯'))
      +this._eF('Süre (dk)',this._eI('dur','15','number'))
      +'</div>'
      +this._eF('Başlık *',this._eI('title',''))
      +this._eF('Açıklama',this._eI('desc',''))
      +this._eF('Kategori',this._eS('cat',C,'NUMBER'))
      +this._eF('Yaş Grupları','<div style="margin-top:.25rem">'+this._eAge([])+'</div>')
      +this._eF('Malzemeler (virgülle)',this._eI('mat',''))
      +this._eF('Adımlar (her satır bir adım)',this._eT('steps','',85))
      +this._eF('İpucu',this._eT('tip','',55))
      +'<div style="display:flex;gap:1rem;margin-bottom:.5rem">'
      +'<label style="display:flex;align-items:center;gap:.3rem;font-size:var(--t-sm);cursor:pointer">'
      +'<input type="checkbox" id="ef-anx" style="accent-color:var(--teal);width:14px;height:14px"> Kaygı Dostu</label>'
      +'<label style="display:flex;align-items:center;gap:.3rem;font-size:var(--t-sm);cursor:pointer">'
      +'<input type="checkbox" id="ef-dysc" style="accent-color:var(--teal);width:14px;height:14px"> Diskalkuli</label>'
      +'</div>'
      +this._eBtns('App._saveNewActivity()')
    );
  }
  _saveNewActivity(){
    const title = this._ef('title');
    if(!title){ this._toast('Başlık zorunlu','err'); return; }
    const ag = this._echk('eAge');
    const item = {
      id: this._content.newId('a'),
      emoji: this._ef('emoji') || '🎯',
      title,
      desc: this._ef('desc'),
      ageGroups: ag.length ? ag : ['G1'],
      category: this._ef('cat') || 'NUMBER',
      dur: parseInt(this._ef('dur')) || 15,
      materials: this._ef('mat').split(',').map(s=>s.trim()).filter(Boolean),
      steps: this._ef('steps').split('\n').map(s=>s.trim()).filter(Boolean),
      tip: this._ef('tip'),
      anxFriendly: !!document.getElementById('ef-anx')?.checked,
      dysc: !!document.getElementById('ef-dysc')?.checked,
      tags: [],
      _custom: true,
    };
    this._repo._data.push(item);
    this._persistContent('activities');
    this._closeModal();
    if(this._activeView === 'admin') AdminPanelView.render(this);
    else this.show(this._activeView);
    this._toast('Etkinlik eklendi ✓','ok');
  }

  /* ── Yeni Akademi Modülü ───────────────────────────────── */
  _addLM(){
    this._openModal(
      '<h3 style="margin-bottom:.9rem">➕ Yeni Akademi Modülü</h3>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">'
      +this._eF('Emoji',this._eI('emoji','📘'))
      +this._eF('Süre',this._eI('dur','10 dk'))+'</div>'
      +this._eF('Başlık *',this._eI('title',''))
      +this._eF('Alt Başlık',this._eI('sub',''))
      +this._eF('Seviye',this._eS('level',{'1':'Başlangıç','2':'Orta','3':'İleri'},'1'))
      +this._eF('İçerik',this._eT('text','',110))
      +this._eBtns('App._saveNewLM()')
    );
  }
  _saveNewLM(){
    const title = this._ef('title');
    if(!title){ this._toast('Başlık zorunlu','err'); return; }
    const item = {
      id: this._content.newId('lm'),
      emoji: this._ef('emoji') || '📘',
      title,
      sub: this._ef('sub'),
      dur: this._ef('dur') || '10 dk',
      level: parseInt(this._ef('level')) || 1,
      text: this._ef('text'),
      _custom: true,
    };
    if(!this._learnModules) this._learnModules = [];
    this._learnModules.push(item);
    this._persistContent('learn');
    this._closeModal();
    if(this._activeView === 'admin') AdminPanelView.render(this);
    else this.show(this._activeView);
    this._toast('Modül eklendi ✓','ok');
  }

  /* ── Yeni Kitap ─────────────────────────────────────────── */
  _addBook(){
    this._openModal(
      '<h3 style="margin-bottom:.9rem">➕ Yeni Kitap</h3>'
      +this._eF('Emoji',this._eI('emoji','📖'))
      +this._eF('Başlık *',this._eI('title',''))
      +this._eF('Yazar / Yayınevi',this._eI('author',''))
      +this._eF('Yaş Grupları','<div style="margin-top:.25rem">'+this._eAge([])+'</div>')
      +this._eF('Matematik Kavramları (virgülle)',this._eI('conc',''))
      +this._eF('Sorular (her satır bir soru)',this._eT('qs','',75))
      +this._eF('Pedagojik Not',this._eI('tip',''))
      +this._eBtns('App._saveNewBook()')
    );
  }
  _saveNewBook(){
    const title = this._ef('title');
    if(!title){ this._toast('Başlık zorunlu','err'); return; }
    const ag = this._echk('eAge');
    const item = {
      id: this._content.newId('b'),
      emoji: this._ef('emoji') || '📖',
      title,
      author: this._ef('author'),
      ageGroups: ag.length ? ag : ['G1'],
      mathConcepts: this._ef('conc').split(',').map(s=>s.trim()).filter(Boolean),
      mathQuestions: this._ef('qs').split('\n').map(s=>s.trim()).filter(Boolean),
      tip: this._ef('tip'),
      _custom: true,
    };
    if(!this._bookLibrary) this._bookLibrary = [];
    this._bookLibrary.push(item);
    this._persistContent('books');
    this._closeModal();
    if(this._activeView === 'admin') AdminPanelView.render(this);
    else this.show(this._activeView);
    this._toast('Kitap eklendi ✓','ok');
  }

  /* ── Yeni Hikaye ────────────────────────────────────────── */
  _addStory(){
    this._openModal(
      '<h3 style="margin-bottom:.9rem">➕ Yeni Başarı Hikayesi</h3>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">'
      +this._eF('Emoji',this._eI('emoji','🌟'))
      +this._eF('Etiket',this._eI('label',''))+'</div>'
      +this._eF('Aile / Şehir',this._eI('family',''))
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">'
      +this._eF('Yaş Grubu',this._eI('age',''))
      +this._eF('Konu',this._eI('tag',''))+'</div>'
      +this._eF('Hikaye Metni *',this._eT('story','',90))
      +this._eF('Ders / Mesaj',this._eI('lesson',''))
      +this._eBtns('App._saveNewStory()')
    );
  }
  _saveNewStory(){
    const story = this._ef('story');
    if(!story){ this._toast('Hikaye metni zorunlu','err'); return; }
    const item = {
      emoji: this._ef('emoji') || '🌟',
      label: this._ef('label'),
      family: this._ef('family'),
      age: this._ef('age'),
      tag: this._ef('tag'),
      story,
      lesson: this._ef('lesson'),
      _custom: true,
    };
    if(!this._stories) this._stories = [];
    this._stories.push(item);
    this._persistContent('stories');
    this._closeModal();
    if(this._activeView === 'admin') AdminPanelView.render(this);
    else this.show(this._activeView);
    this._toast('Hikaye eklendi ✓','ok');
  }

  /* ── Yeni Sayı Sohbeti Kartı ────────────────────────────── */
  _addMT(){
    const A = {PRESCHOOL:'Okul Öncesi',G1:'1.Sınıf',G2:'2.Sınıf',G3:'3.Sınıf',G4:'4.Sınıf'};
    this._openModal(
      '<h3 style="margin-bottom:.9rem">➕ Yeni Sohbet Kartı</h3>'
      +this._eF('Bağlam (örn. 🚗 Araçta)',this._eI('ctx',''))
      +this._eF('Soru / İpucu *',this._eI('prompt',''))
      +this._eF('Matematik Kavramı',this._eI('conc',''))
      +this._eF('Min. Yaş',this._eS('ageMin',A,'PRESCHOOL'))
      +this._eBtns('App._saveNewMT()')
    );
  }
  _saveNewMT(){
    const prompt = this._ef('prompt');
    if(!prompt){ this._toast('Soru zorunlu','err'); return; }
    const item = {
      id: this._content.newId('mt'),
      context: this._ef('ctx'),
      prompt,
      concept: this._ef('conc'),
      ageMin: this._ef('ageMin') || 'PRESCHOOL',
      _custom: true,
    };
    if(!this._sayiSohbetiKartlari) this._sayiSohbetiKartlari = [];
    this._sayiSohbetiKartlari.push(item);
    this._persistContent('mt');
    this._closeModal();
    if(this._activeView === 'admin') AdminPanelView.render(this);
    else this.show(this._activeView);
    this._toast('Kart eklendi ✓','ok');
  }
}

export { MatEvdeApp, createSkillBridge };
