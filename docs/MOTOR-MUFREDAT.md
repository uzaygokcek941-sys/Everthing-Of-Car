# Motor ve Mekanik — Müfredat Araştırması ve Kendi Programımız

Bu belge üç soruyu cevaplar:

1. MEB'in motor müfredatı iyi mi? Neye göre?
2. Motorun bütün parça ve sistemleri, çalışma mantıkları, arızaları, teşhisi ve onarımı nedir?
3. Bizim 28 derslik `motor-mekanik` alanımızda ne eksik ve kendi müfredatımız nasıl olmalı?

## 0. Kaynak durumu — neyi doğruladım, neyi doğrulamadım

Bu belge yazılırken çalışma ortamının ağ çıkışı kısıtlıydı: `meb.gov.tr`, `maol.meb.gov.tr`,
`megep.meb.gov.tr`, `ase.com` ve `aseeducationfoundation.org` adreslerine doğrudan erişim
egress proxy tarafından kapalıydı. Dolayısıyla:

| İddia | Durum |
|---|---|
| MEB 9. sınıf Araç Teknolojisi Atölyesi'nin 11 öğrenme birimi ve sırası | **Doğrulanmış** — `docs/MUFREDAT.md`, daha önce PDF metninden çıkarılıp okunmuş |
| MEB Hareket Kontrol Sistemleri / Ön Düzen kazanımları | **Doğrulanmış** — aynı belge, s. 42 ve 57 |
| Otomotiv Motor Yenileştirmeciliği dalının beş dersi | **Arama özetinden** — birim adları düzeyinde, kazanım metni okunmadı |
| MEB programının sektör taramasıyla hazırlandığı, modüler olduğu, EV dalı eklendiği | **Arama özetinden** (MEB çerçeve program önsözü) |
| ASE A1 içerik alanları ve yüzdeleri | **Arama özetinden** — ASE resmî çalışma kılavuzu özeti |
| MEB'in modern teşhis tekniklerine değinmediği | **ÇIKARIM** — ders/birim adlarından; kazanım metni okunmadığı için kesin değil |

Son satır önemli: "MEB şunu öğretmiyor" cümlesini kesin bir iddia olarak kurmuyorum.
Kazanım metinleri okunana kadar bu bir **hipotez**dir. Belgenin geri kalanı bu ayrımı korur.

---

## 1. MEB programı ne veriyor

### 1.1 Çekirdek: 9. sınıf Araç Teknolojisi Atölyesi (haftada 9 saat)

Öğrenme birimleri, programdaki sırasıyla:

1. İş Sağlığı ve Güvenliği
2. Temel Servis Ekipmanları (anahtar takımları · el takımları · kaldırma ve sehpalama · ölçü aletleri)
3. Temel Mekanik İşlemler (kesme, eğeleme, markalama, taşlama, bileme, delme, kılavuz/pafta ile diş açma, perçinleme, **cıvata sökme-takma**)
4. Motor Terimleri ve Motoru Senteye Getirme
5. Sabit Motor Parçaları (takoz, manifolt, silindir kapağı, silindir bloğu)
6. Supap Sistemleri (kam mili, zaman ayar mekanizması)
7. Motor Donanımları (soğutma, yağlama)
8. Piston-Biyel Krank Mekanizması (piston-biyel, krank, keçe ve yataklar, volan)
9. Araçlarda Temel Elektrik İşlemleri
10. Araçlarda Temel Elektronik İşlemleri
11. Otomotiv Aküleri

### 1.2 Derinlik: Otomotiv Motor Yenileştirmeciliği dalı

Beş ders: Subap Sistemi Yenileştirme · Düz Yüzey Yenileştirme Teknolojisi · Krank Mili ve
Piston-Biyel Yenileştirme · Silindir Yenileştirme · **Motor Yenileştirmede Arıza Tespiti**.
Yani tezgâh seviyesinde (taşlama, honlama, rektifiye) bir dal var — çoğu ülkenin lise
programında bu derinlik yok.

### 1.3 Genişlik

Alanın dokuz dalı var (Elektromekanik, İş Makineleri, Gövde, Boya, Mekanikerlik, Motor
Yenileştirme, Dizel Pompa-Enjektör, LPG, **Elektrikli Araçlar**). Program dört yıl,
modüler ve sektör taramasına dayandığı belirtiliyor; EV dalında hibrit, batarya, otonom ve
yakıt hücresi dersleri planlanıyor.

---

## 2. Karşılaştırma çerçeveleri

### 2.1 MYK 11UY0021-4 — Otomotiv Mekanikçisi Seviye 4 (Türkiye, belgelendirme)

- A1 (zorunlu): İSG, çevre, kalite — teorik 25 soru
- B1 (seçmeli): Araç Üzerinde Periyodik Bakım, Arıza Tespit ve Onarım — teorik 40 soru **+ performans sınavı, kritik adımlarda hata affedilmiyor**

Bu, uygulamadaki `passRequires` mantığının kaynağı. Belgelendirme "bildi mi" değil
"**yaptı mı**" diye soruyor.

### 2.2 ASE A1 — Engine Repair (ABD, teknisyen sertifikası)

İçerik alanları ve ağırlıkları:

| Alan | Ağırlık |
|---|---|
| **A. Genel motor teşhisi** | **%30** |
| B. Silindir kapağı ve supap mekanizması teşhis/onarım | %20 |
| C. Blok teşhis/onarım | %20 |
| D. Yağlama ve soğutma teşhis/onarım | %16 |
| E. Yakıt, elektrik, ateşleme, hava/egzoz muayenesi | %14 |

**En önemli satır bu:** sınavın en büyük tek dilimi (%30) hiçbir parçanın adını taşımıyor —
"genel motor teşhisi". Yani ölçüt, parça tanımak değil, **semptomdan doğru sisteme inmek**.

### 2.3 ASE Education Foundation — MLR / AST / MAST

Okul programları için üç kademe (Bakım-Hafif Onarım → Servis Teknisyeni → Usta Teknisyen)
ve görevler P-1/P-2/P-3 önceliğiyle işaretli. Yani "her şeyi eşit öğret" yok; **hangi
becerinin önce ve mutlaka geleceği** açıkça derecelendirilmiş.

---

## 3. Değerlendirme — MEB'in müfredatı iyi mi?

**Kısa cevap: kapsam olarak iyi, biçim olarak eski.**

### 3.1 İyi olan yanları (bunlar korunmalı)

1. **Sıra doğru.** Güvenlik → alet → temel mekanik işlem → motor terimleri → parçalar.
   Bu, uydurulmuş bir sıra değil ve uluslararası programların sırasıyla da uyumlu. Bizim
   uygulamanın aşama sırası zaten bunu izliyor.
2. **El becerisine gerçek zaman ayrılmış.** 9. sınıfta haftada 9 saat atölye; alan/dal
   saatleri 10-11-12. sınıfta 16/22/28 saat. Bu ciddi bir pratik yük.
3. **Yenileştirme dalı gerçek derinlik veriyor.** Taşlama/honlama/rektifiye seviyesi,
   "parça değiştiren" ile "parçayı ölçüp karar veren" arasındaki farkı öğretebilecek tek yer.
4. **Belgelendirmeye bağlı.** MYK ile hizalı olması, öğrencinin elinde sonunda gerçek bir
   belge olması demek. Bizim gibi bir uygulamanın tek başına veremeyeceği şey bu.
5. **Güncelleniyor.** EV dalının eklenmiş olması programın donmadığını gösteriyor.

### 3.2 Zayıf yanları (fırsatımız burada)

1. **Parça-merkezli, arıza-merkezli değil.** Birim adları bileşen adı: "Sabit Motor
   Parçaları", "Supap Sistemleri", "Piston-Biyel Krank". ASE A1 aynı işi yaparken sınavın
   %30'unu tek başına "genel teşhis"e ayırıyor. MEB'de arıza tespiti çoğunlukla **bir dalın
   içindeki tek ders** olarak görünüyor, programın omurgası olarak değil.
2. **Fiil zayıf.** Kazanım fiilleri ağırlıkla "kontrol eder", "değiştirir", "yapar".
   Ustalığın asıl fiili eksik: **ölçer → toleransla karşılaştırır → kullanılabilir mi diye
   karar verir → kararını gerekçelendirir.** Aynı parçayı söküp takan iki kişiden biri usta
   biri değil; farkı bu fiil yaratıyor.
3. **Belge okuma öğretilmiyor.** Gerçek ustanın en çok kullandığı beceri "üreticinin onarım
   kılavuzuna, tork tablosuna, ölçü limitine bakmak". Programda ayrı bir kazanım olarak
   görünmüyor. *(Çıkarım — kazanım metni okunmadı.)*
4. **Modern teşhis teknikleri temsil edilmiyor gibi görünüyor.** Bugünün atölyesinde
   standart olan yöntemler: osiloskop + akım pensesiyle **bağıl kompresyon**, silindir içi
   basınç transduseri ile supap zamanlaması okuma, **çalışır durumda kompresyon**, marş
   vakumu, egzoz karşı basıncı. Sektör yayınları bunları "hızlı ve sökmeden karar" yöntemi
   olarak anlatıyor. *(Çıkarım.)*
5. **Modern motor gerçekleri klasik motor anlatımının gölgesinde.** GDI'da emme supabı
   kurumu (benzin artık supabın arkasını yıkamıyor), zincir uzaması ve kam korelasyon
   hatası, turbo/VNT, EGR-DPF-SCR, start-stop, düşük viskoziteli yağ. Bunlar bugün
   **serviste en çok para kazandıran işler**. *(Çıkarım.)*
6. **Ölçme çoğunlukla teorik.** MYK B1'in performans sınavı doğru kurgulanmış ama okul içi
   değerlendirme ağırlıkla bilgi düzeyinde kalıyor.
7. **Öncelik derecelendirmesi yok.** ASE Education Foundation P-1/P-2/P-3 diyor; MEB'de
   bütün kazanımlar aynı ağırlıkta duruyor. Sınırlı zamanda neyin mutlaka öğretileceği
   belirsiz kalıyor.

### 3.3 Karar

**MEB'i çöpe atmıyoruz, tersine çeviriyoruz.**

- **Kapsam kaynağı olarak MEB kalır.** Meşruiyet, sıra ve MYK bağı oradan geliyor. Bunu
  atmak, "biz uydurduk" konumuna düşmek olur — projenin en değerli belgesi (`docs/MUFREDAT.md`)
  tam da bunu önlemek için yazılmış.
- **Öğretim biçimi bizim olur.** Omurga parça değil **arıza** olur; her parça dersi bir
  semptomun içinden anlatılır; her ders bir **ölçüm ve karar** ile biter.
- **Eksik olanı biz ekleriz:** genel teşhis omurgası, belge okuma, modern teşhis yöntemleri,
  modern motor sistemleri, ses/kaçak teşhisi, yenileştirme kararı.

Bunu bir okul yapamaz: 40 öğrenciye 40 farklı bozuk motor veremez. **Biz verebiliriz.**
Uygulamanın gerçek rekabet üstünlüğü 3B model değil, **sınırsız arızalı motor senaryosu**.

---

## 4. Motorun tam haritası

Her sistem için aynı dörtlü: **görev · nasıl çalışır · ne bozulur ve nasıl belli eder ·
nasıl teşhis ve onarılır.** Hiçbir yerde üretici değeri (tork, tolerans, sıcaklık, basınç)
yazılmadı — bunlar araca özgüdür ve dersin içinde `sourceRequired` künyesiyle boş bırakılır.

### 4.1 Temel çevrim ve kavramlar

Dört zaman: emme → sıkıştırma → iş → egzoz. Krank iki tur, kam mili bir tur döner.
Kavramlar: üst/alt ölü nokta, strok, kurs hacmi, sıkıştırma oranı, volumetrik verim,
tork ve güç ilişkisi, ateşleme sırası, supap bindirmesi, motor tipleri (sıra/V/boxer),
supap yerleşimi (OHV/OHC/DOHC), besleme (atmosferik/turbo/kompresör), yakıt (benzin/dizel/LPG).

**Neden önce bu:** kompresyonun ne işe yaradığını bilmeyen biri kompresyon testini yorumlayamaz.
Bütün teşhis bu üç şeyin üstünde durur: **hava, yakıt, ateş — ve üçünü tutan sızdırmazlık.**

### 4.2 Sabit parçalar

| Parça | Görevi | Tipik arızalar ve belirtileri |
|---|---|---|
| Silindir bloğu | Silindirleri, ana yatakları, su ve yağ galerilerini taşır | Çatlak (su-yağ karışması, basınç kaybı), gömlek aşınması/konikleşme (yağ tüketimi, mavi duman), tapa (freze) kaçağı |
| Silindir kapağı | Yanma odasını kapatır, supap mekanizmasını taşır | Isınmadan eğilme (kapak contası patlaması, su kaçağı), çatlak (silindire su), supap yuvası çökmesi (kompresyon kaybı) |
| Kapak contası | Yanma basıncını, suyu ve yağı ayrı tutar | Patlama: soğutma suyuna kabarcık, yağın süt rengi olması, egzozdan beyaz duman, ısınma, marşta zorlanma |
| Karter | Yağ deposu ve alt sızdırmazlık | Darbe ile ezilme, conta/silikon kaçağı, dişlerin sıyrılması |
| Manifoltlar | Havayı içeri, gazı dışarı taşır | Emme: conta kaçağı → rölanti düzensiz, yalancı hava. Egzoz: çatlak/kaçak → sıcak tıslama sesi, oksijen sensörü hatası |
| Gömlek (kuru/ıslak) | Aşınan yüzeyi değiştirilebilir kılar | Islak gömlekte oturma yüzeyi kaçağı → suya basınç |

**Teşhis:** gözle çatlak muayenesi, gönye + sentil ile düzlem sapması, basınç testi (soğutma
sistemi ve silindir kaçağı), yanma gazı test sıvısı (soğutma suyunda egzoz gazı arama),
boya penetrant / basınç altında sızdırmazlık kontrolü.

**Onarım:** düzlem taşlama, çatlak dikişleme veya kapak/blok değişimi, gömlek değişimi,
diş onarımı (helicoil / timesert). Karar her zaman **ölçü limiti** ile verilir, gözle değil.

### 4.3 Hareketli parçalar

| Parça | Görevi | Tipik arızalar ve belirtileri |
|---|---|---|
| Piston | Yanma basıncını doğrusal harekete çevirir | Etek aşınması (soğukken tıkırtı, ısınınca azalır), tepe delinmesi (vuruntu/erken ateşleme sonrası kompresyon kaybı) |
| Segmanlar | Sızdırmazlık, yağ sıyırma, ısı iletimi | Yapışma/kırılma → yağ tüketimi, mavi duman, karter basıncı artışı, kompresyon düşüşü |
| Piston pimi | Pistonu biyele bağlar | Boşluk → soğuk çift vuruş sesi, devirle değişen tıkırtı |
| Biyel | Doğrusal hareketi krank'a taşır | Eğilme (piston yan aşınması), yatak yenmesi → derin metalik vuruntu, yağ basıncı düşüşü |
| Krank mili | Dönme hareketi ve güç çıkışı | Muylu aşınması/ovalleşme, çatlak, kama/dişli sıyrılması → zaman kayması |
| Ana ve biyel yatakları | Yağ filmi üzerinde krank'ı taşır | Yağsız kalma, kirli yağ, aşırı yük → mavileşme, sıyrılma, düşük yağ basıncı, vuruntu |
| Volan / esnek volan | Atalet, marş dişlisi, debriyaj yüzeyi | Diş kırılması (marşta gıcırtı), yay/ikili kütle bozulması (rölantide titreşim ve takırtı) |
| Kasnak/damperli kasnak | Burulma titreşimini söndürür | Kauçuk ayrışması → kayış hizası bozulur, zaman işareti kayar, düşük devirde gürültü |

**Teşhis:** kompresyon ve silindir kaçak testi, karter havalandırmasından üfleme miktarı,
plastigage ile yatak boşluğu, mikrometre ile muylu ovalleşme/konikleşme, kumpas/komparatör
ile silindir çapı ve konikleşme, segman ağız açıklığı, eksenel boşluk ölçümü, dinleme çubuğu
ile ses yerini daraltma.

**Onarım:** krank taşlama + büyük yatak, silindir honlama/rektifiye + büyük piston, segman
değişimi, biyel doğrultma veya değişim. **Her biri bir ölçüm kararının sonucudur** —
"nasılsa açtık, değiştirelim" ustalık değil, israftır.

### 4.4 Supap mekanizması ve zaman ayarı

**Nasıl çalışır:** kam mili, krank'tan kayış/zincir/dişli ile tahrik alır; kam supabı
belirlenen açıda açar. Boşluk (mekanik) veya hidrolik itici (kendi ayarlar) supabın tam
kapanmasını garanti eder. VVT/kam faz ayarı, kam milini yağ basıncıyla ileri/geri kaydırarak
düşük devirde tork, yüksek devirde dolgu kazandırır.

| Arıza | Belirti | Teşhis | Onarım |
|---|---|---|---|
| Supap boşluğu kaçmış (dar) | Rölanti düzensiz, soğukta tekleme, supap yanması | Sentil ile ölçüm, kompresyon düşüklüğü | Ayar (şim/külbütör), gerekirse supap ve yuva taşlama |
| Supap boşluğu geniş | Tıkırtı, devirle artar | Sentil | Ayar |
| Hidrolik itici havası/tıkanması | Soğuk çalıştırmada tıkırtı, kısa sürede geçer/geçmez | Yağ seviyesi ve kalitesi, sesin devirle ilişkisi | Yağ+filtre, gerekirse itici değişimi |
| Supap keçesi sertleşmesi | Rölanti sonrası gaz verince mavi duman | Duman zamanlaması, silindir kaçak testi | Keçe değişimi (kapak sökmeden yapılabilen yöntem dahil) |
| Supap yanması/oturmama | Tek silindirde kompresyon kaybı, kaçak testinde egzozdan hava | Kaçak testinde havanın nereden geldiğini dinlemek | Supap ve yuva taşlama veya değişim |
| Triger kayışı yıpranması/kopması | Çatlak, diş kaybı; kopunca motor durur, serbest olmayan motorda supap-piston teması | Görsel muayene, değişim periyodu | Kayış+gergi+su pompası birlikte |
| Zincir uzaması | Soğuk çalıştırmada kısa süreli takırtı, kam korelasyon hata kodu | Gergi konumu, işaret sapması, kam/krank sinyal karşılaştırması | Zincir, gergi ve kızak takımı |
| Zaman bir diş kaymış | Güç kaybı, geri tepme, zor çalışma | İşaret hizası kontrolü, silindir içi basınçla supap olayı okuma | Yeniden zamanlama |
| VVT ünitesi/valfi tıkanması | Rölanti dalgalanması, düşük devirde tork kaybı, kod | Yağ kalitesi, valf süzgeci, kam açısı takibi | Süzgeç temizliği/valf/ünite değişimi |

**Bu aşamanın kuralı:** işaretleri hizalamadan kayış takılmaz; takıldıktan sonra **elle iki
tur çevrilip işaretler tekrar kontrol edilir**. Bu tek alışkanlık motorun yarısını kurtarır.

### 4.5 Yağlama sistemi

**Zincir:** karter → süzgeç → pompa → filtre (ve by-pass valfi) → ana galeri → ana yataklar →
krank içi kanallar → biyel yatakları → kapak/kam mili → püskürtme jetleri → geri dönüş.
Basınç regülatörü aşırı basıncı boşaltır. PCV/karter havalandırması blow-by gazını emmeye
geri gönderir.

| Arıza | Belirti | Teşhis | Onarım |
|---|---|---|---|
| Düşük yağ basıncı | Lamba, sıcakken rölantide düşme, vuruntu | **Mekanik manometre ile ölçüm** (müşüre güvenilmez), yağ seviyesi/viskozitesi, yatak boşluğu | Sebebe göre: yağ, pompa, regülatör, yatak |
| Yağ pompası aşınması | Basınç düşüşü, gecikmeli basınç | Pompa boşluk ölçümü | Pompa değişimi |
| Emiş süzgeci tıkanması | Sıcakta basınç kaybı, karterde çamur | Karter açılınca görülür | Temizlik + yağ rejimi düzeltmesi |
| Filtre by-pass sürekli açık | Kirli yağ dolaşımı, hızlı aşınma | Filtre kesip inceleme | Doğru filtre + periyot |
| PCV tıkanması | Karter basıncı, keçe fırlaması, yağ tüketimi, yağ çubuğunun itilmesi | Karter havalandırma akış kontrolü | Valf/hortum temizliği veya değişimi |
| Yağ kaçağı | Damla, koku, duman | UV boyalı yağ, temizle-çalıştır-izle yöntemi | Keçe/conta değişimi; **önce sebep**: karter basıncı |
| Yağ tüketimi | Seviye düşüşü, mavi duman | Segman mı supap keçesi mi? Duman zamanlaması + kaçak testi | Kaynağa göre |

### 4.6 Soğutma sistemi

**Zincir:** su pompası → blok → kapak → termostat → radyatör → geri. Kalorifer radyatörü ve
(varsa) EGR/turbo soğutması paralel kollar. Genleşme kabı ve **basınç kapağı** kaynama
noktasını yükseltir. Fan (viskoz veya elektrikli) düşük hızda hava sağlar.

| Arıza | Belirti | Teşhis | Onarım |
|---|---|---|---|
| Termostat açık kalması | Motor geç ısınır, kalorifer üflemez, yakıt artar | Isınma süresi, hortum sıcaklık farkı | Termostat |
| Termostat kapalı kalması | Hızlı ısınma, üst hortum sıcak alt soğuk | Aynı test | Termostat |
| Su pompası | Sızdırma deliğinden damla, uğultu/oynama, ısınma | Kayış sökülü elle boşluk, sızıntı izi | Pompa (triger tahrikliyse kayışla birlikte) |
| Radyatör tıkanması | Yüksek hızda değil düşük hızda ısınma, peteklerde soğuk bölge | Yüzey sıcaklık dağılımı, akış testi | Temizlik veya değişim |
| Fan/ fan müşürü / viskoz | Trafikte ısınma, yolda normal | Fan devreye giriyor mu, viskoz tutuyor mu | İlgili parça |
| Basınç kapağı zayıf | Erken kaynama, taşma kabına itme | Kapak basınç testi | Kapak |
| Hava kilidi | Isı iğnesi oynak, kalorifer kesik üflüyor | Doldurma prosedürü/vakumlu doldurma | Usulüne göre hava alma |
| Kapak contası / çatlak | Suda kabarcık, yağda süt, egzozdan tatlı beyaz duman | **Yanma gazı test sıvısı** + basınç testi | Kapak sökümü |

**Kural:** ısınma şikâyetinde önce **nerede ısınıyor** sorulur (rölantide mi, yolda mı,
yokuşta mı) — bu tek soru arızayı yarıya indirir.

### 4.7 Emme yolu ve aşırı doldurma

Hava filtresi → debimetre → gaz kelebeği → (turbo/intercooler) → emme manifoldu → supap.
Turbo egzoz enerjisiyle döner; wastegate veya değişken kanat (VNT) basıncı sınırlar/ayarlar.

| Arıza | Belirti | Teşhis | Onarım |
|---|---|---|---|
| Kirli hava filtresi | Güç kaybı, tüketim artışı, siyah duman | Görsel + karşı basınç | Filtre |
| Yalancı hava (vakum kaçağı) | Yüksek/dalgalı rölanti, fakir karışım kodu | Duman makinesi, vakum ölçümü, dinleme | Conta/hortum |
| Gaz kelebeği kurumu | Rölanti düşüklüğü, geç tepki | Görsel, adaptasyon değeri | Temizlik + öğrenme |
| Turbo yatak aşınması | Islık, mavi duman, yağ kaçağı, güç kaybı | Şaft boşluğu, emme yolunda yağ | Turbo revizyon/değişim; **önce sebep**: yağ besleme/dönüş |
| VNT kanatlarının kurumla sıkışması | Değişken güç kaybı, basınç kodu | Kumanda hareketi, gerçek/hedef basınç | Temizlik veya değişim |
| Intercooler/boru kaçağı | Yükte güç kaybı, "puf" sesi | Basınç testi | Kelepçe/hortum |
| GDI'da emme supabı kurumu | Soğukta tekleme, rölanti düzensizliği, güç kaybı | Endoskop ile supap arkası görüntüleme | Ceviz kabuğu/kimyasal temizlik |

### 4.8 Egzoz ve emisyon kontrol

Manifold → turbin → katalizör → (dizelde DPF, SCR/AdBlue) → susturucu. EGR yanmış gazın bir
kısmını emmeye geri döndürerek NOx'u düşürür.

| Arıza | Belirti | Teşhis | Onarım |
|---|---|---|---|
| Katalizör tıkanması | Yüksek devirde boğulma, ısınma, kükürt kokusu | **Egzoz karşı basıncı ölçümü**, sıcaklık farkı | Katalizör; sebebi bulunmadan değiştirmek yeni katalizörü de öldürür |
| DPF dolması | Rejenerasyon uyarısı, güç kısıtlama | Kurum/kül yükü, fark basıncı | Zorlu rejenerasyon veya temizlik |
| EGR sıkışması | Rölanti düzensizliği (açık kalırsa), NOx/kurum (kapalı kalırsa) | Kumanda-konum takibi, görsel kurum | Temizlik/değişim |
| Egzoz kaçağı | Manifoltta soğukken tıslama, sensör hatası | Dinleme, duman | Conta/saplama; kırık saplama çıkarma işi |

**Sınır dersi:** DPF/EGR **iptali** öğretilmez. Teknik olarak motoru ve katalizörü öldürür,
hukuken muayeneden geçmez. Uygulama bunu "yapılmaz" diye geçmez, **neden yapılmadığını**
anlatır — bu da bir derstir.

### 4.9 Yakıt sisteminin mekanik ayağı

Depo → pompa → filtre → (dizel/GDI'da yüksek basınç pompası) → rail → enjektör.
GDI ve common rail'de yüksek basınç pompası **kam milinden tahrik alır** — yani mekanik bir
parçadır ve kam lobu aşınırsa basınç düşer.

| Arıza | Belirti | Teşhis | Onarım |
|---|---|---|---|
| Tıkalı yakıt filtresi | Yükte kesme, zor çalışma | Basınç/debi ölçümü | Filtre |
| Enjektör geri dönüş fazlalığı (dizel) | Zor çalışma, sıcakken durma | **Geri dönüş testi** (silindir kıyaslaması) | Enjektör revizyonu |
| Enjektör bakır pulu/oturması | "Ateşleme kaçağı" sesi, kurum sızıntısı | Görsel + dinleme | Pul değişimi, yuva temizliği |
| HP pompa kam aşınması | Basınç kurulmuyor, metal talaşı | Basınç takibi, filtrede talaş | Pompa + sistem temizliği |

### 4.10 Ateşleme ve bujinin okunması

Buji sadece değişen parça değil, **motorun içinden gelen rapor**dur: elektrot rengi ve durumu
karışımı, yağ kaçağını, aşırı ısınmayı, yanlış ısı derecesini ve vuruntuyu anlatır. Uygulamada
bu zaten `inspect-and-choose` ile öğretiliyor ve doğru yaklaşım budur.

### 4.11 Motor bağlantıları, kayış ve takozlar

Aksesuar kayışı (alternatör, kompresör, direksiyon pompası, su pompası), otomatik gergi,
rulmanlar, motor takozları ve tork kolu.

Belirtiler: soğukta gıcırtı (kayış/gergi), rölantide direksiyonda titreşim (takoz), gaz
kesince tokmak sesi (takoz/egzoz askısı), uğultu (rulman). Teşhis: kayış sökülü deneme,
takoz hareketinin gözlenmesi, dinleme çubuğu.

### 4.12 Motor yönetiminin mekanikle kesiştiği yer

Krank ve kam sensörleri motorun **zaman referansı**dır. Zincir uzadığında ECU bunu kam-krank
korelasyon hatası olarak görür — yani bir "elektronik hata kodu" aslında **mekanik bir
aşınmayı** haber verir. Aynı şekilde marş sırasında krank ivmesindeki düzensizlik silindir
kompresyon farkını ele verir; bağıl kompresyon testi bu prensibe dayanır.

**Bu bölüm, uygulamadaki `motor-mekanik` ile `arac-elektrik` alanlarının sınırıdır ve
öğretilmesi gereken bir sınırdır:** kodu okumak elektriktir, kodun sebebini bulmak mekaniktir.

---

## 5. Teşhis omurgası — ustanın yöntemi

### 5.1 Beş adım

1. **Şikâyeti doğrula.** Aracı kendin çalıştır, arızayı kendi gözünle gör. Doğrulanmamış
   şikâyet üzerine parça değişmez.
2. **Ucuz ve hızlı olanı ele.** Seviyeler, filtre, gözle görülür kaçak, kayış, aküyle
   marş kalitesi. Arızaların büyük kısmı burada biter.
3. **Ölçerek daralt.** Aşağıdaki testler. Tahminle değil, sayıyla.
4. **Onar** — ve **sebebi** onar. Yanan yatağı değiştirip yağ yolunu tıkalı bırakmak onarım değil.
5. **Aynı testle doğrula.** Onarımdan sonra ilk testi tekrarla; rakam düzelmediyse iş bitmemiştir.

### 5.2 Ölçüm envanteri — hangi test neyi söyler

| Test | Neyi söyler | Ne zaman |
|---|---|---|
| Kompresyon (marşta) | Silindirin sızdırmazlığı, toplu karar | Tekleme, güç kaybı, yağ/su tüketimi |
| Silindir kaçak testi | **Nereden** kaçtığı: emme (yalancı hava sesi), egzoz (supap), karter (segman), radyatör (conta/çatlak) | Kompresyon düşük çıktığında |
| Çalışır durumda kompresyon | Supap zamanlaması ve solunum kısıtı | Kompresyon normal ama güç yok |
| Marş vakumu / vakum eğrisi | Genel solunum sağlığı, tıkalı egzoz, kaçak supap | Hızlı ön eleme |
| Bağıl kompresyon (osiloskop + akım pensesi) | Silindirler arası fark, **sökmeden** | Hızlı ön eleme, marş problemleri |
| Silindir içi basınç transduseri | Supap açma/kapama olayları, kam zamanlaması, egzoz kısıtı | İleri seviye, tek silindir şüphesi |
| Egzoz karşı basıncı | Katalizör/DPF tıkanması | Yüksek devirde boğulma |
| Yağ basıncı (mekanik manometre) | Yağlama sağlığı | Lamba, vuruntu, sesli motor |
| Soğutma basınç testi | Kaçağın yeri | Su eksiltme, ısınma |
| Yanma gazı test sıvısı | Soğutma suyunda egzoz gazı | Kapak contası şüphesi |
| Karter basıncı / blow-by | Segman durumu | Yağ tüketimi, keçe fırlaması |
| Duman makinesi | Yalancı hava, emme/egzoz kaçağı | Rölanti düzensizliği |

### 5.3 Semptomdan sisteme

| Şikâyet | İlk bakılacaklar | Ayırt edici test |
|---|---|---|
| Marş dönüyor, çalışmıyor | Yakıt, ateş, kompresyon, zaman | Kıvılcım + yakıt basıncı + bağıl kompresyon |
| Zor çalışıyor (soğuk) | Karışım zenginleştirme, kompresyon, ısıtma (dizel) | Kompresyon, geri dönüş testi |
| Zor çalışıyor (sıcak) | Yakıt buharlaşması, enjektör geri dönüşü | Sıcakken basınç takibi |
| Rölanti düzensiz | Yalancı hava, kurum, tekleyen silindir, VVT | Duman makinesi + silindir kesme |
| Tek silindir tekleme | Buji/bobin/enjektör mü, kompresyon mu | Kompresyon + kaçak testi |
| Güç kaybı | Solunum (filtre, egzoz), turbo, zaman | Karşı basınç + çalışır kompresyon |
| Aşırı ısınma | Sıvı, termostat, fan, radyatör, kapak contası | Basınç testi + yanma gazı testi |
| Mavi duman | Segman mı supap keçesi mi | Dumanın **ne zaman** geldiği + kaçak testi |
| Beyaz duman (tatlı) | Kapak contası/çatlak | Yanma gazı testi |
| Siyah duman | Zengin karışım, hava kısıtı | Filtre, debimetre, enjektör |
| Yağ tüketimi | Kaçak mı yakıyor mu | Zemin + UV boya, karter basıncı |
| Düşük yağ basıncı | Seviye/viskozite, pompa, yatak | Mekanik manometre |
| Vuruntu / tıkırtı | Derinlik ve devirle ilişki | Dinleme çubuğu + silindir kesme |

---

## 6. Mevcut 28 dersimizde ne eksik

`web/public/curriculum/motor-mekanik.json` — 10 aşama, 28 ders. Yukarıdaki haritayla
karşılaştırınca **var olanlar sağlam, eksikler sistemli**:

**Var ve iyi:** güvenlik, alet, ölçü, tork, cıvata/sıkışmış cıvata/diş açma, çevrim ve sente,
buji/yağ/hava filtresi, soğutma bakımı + termostat + yağ basıncı, manifolt + silindir kapağı +
kapak contası, supap ayarı + triger + kam mili, piston-biyel + krank-yatak + volan-keçe,
kompresyon testi + çalışmama teşhisi + performans kaybı.

**Hiç yok:**

| Eksik | Neden önemli |
|---|---|
| Turbo ve aşırı doldurma | Türkiye parkının büyük kısmı turbo dizel; en pahalı ikinci arıza |
| Egzoz ve emisyon (katalizör, DPF, EGR) | Serviste en sık gelen "güç kaybı" sebebi |
| Emme yolu ve yalancı hava | Rölanti şikâyetlerinin en yaygın sebebi |
| Karter havalandırma (PCV) ve yağ tüketimi teşhisi | "Yağ yakıyor" şikâyetinin doğru okunması |
| Yağ kaçağı bulma yöntemi | Ustanın günlük işi |
| Su pompası / radyatör / fan / basınç kapağı | Soğutma aşamamız termostatta kalıyor |
| Aşırı ısınma teşhis ağacı | Ayrı bir ders olmalı |
| Duman rengi teşhisi | Klasik ve öğretici |
| Ses ve titreşim teşhisi (vuruntu/tıkırtı/takoz/kayış) | Ustayı ustadan ayıran beceri |
| Zincir uzaması ve kam korelasyonu | Modern motorda triger kayışının yerini aldı |
| VVT / kam faz ayarı | Bugünün her motorunda var |
| Vakum ve çalışır kompresyon | Sökmeden karar verme |
| Bağıl kompresyon (osiloskop) | Modern atölye standardı |
| Egzoz karşı basıncı | Tıkalı katalizörü ayırt eden tek test |
| Yenileştirme kararı (honlama/taşlama/rektifiye sınırı) | MEB'in güçlü olduğu yer, bizde yok |
| Segman montaj ve ağız açıklığı | Toparlama sırasındaki klasik hata |
| Conta, keçe ve sızdırmazlık macunu seçimi | Yanlış macun = ikinci kez sökme |
| Motoru araçtan indirme/bağlama | Büyük onarımın çerçevesi |
| Belge okuma: onarım kılavuzu, tork tablosu, ölçü limiti | Projenin `sourceRequired` felsefesinin ders hâli |
| MEB birim 3'ün kalanı (markalama, delme, eğeleme, perçin) | Kapsam iddiamızda boşluk |
| DPF/EGR iptalinin neden yapılmadığı | Sınır dersi — uygulamanın karakteri |

**Ayrıca yapısal bir eksik:** 28 dersin ölçüm adımları şu an kaydırıcının ortasında geçiyor
(bkz. önceki inceleme). Teşhis ağırlıklı yeni müfredat bu kaçak kapatılmadan yazılırsa,
eklenen bütün ölçüm dersleri de bedava puana dönüşür. **Sıra önemli: önce kaçak, sonra içerik.**

---

## 7. Önerilen kendi müfredatımız

16 aşama, 75 ders. Mevcut 28 ders korunuyor (yeniden yazılmıyor, yerleri değişiyor);
**47 yeni ders** ekleniyor. `[V]` = mevcut, `[Y]` = yeni.

> Bu satır önce "15 aşama, 62 ders / 34 yeni" diyordu; tablo sayılınca tutmadı.
> Doğrusu tablonun kendisidir, özet yanlış yazılmıştı.

| # | Aşama | Dersler | MEB karşılığı | ASE A1 |
|---|---|---|---|---|
| 0 | Atölye ve güvenlik | KKD ve çalışma alanı `[V]` · Kaldırma ve sehpalama `[V]` | Birim 1 | — |
| 1 | Alet, ölçü ve **belge** | El aletleri `[V]` · Ölçü aletleri `[V]` · Tork anahtarı `[V]` · **Onarım kılavuzu, tork tablosu, ölçü limiti okuma** `[Y]` | Birim 2 | — |
| 2 | Temel mekanik işlemler | Cıvata sökme-takma `[V]` · Sıkışmış cıvata `[V]` · Diş açma ve helicoil `[V]` · **Markalama, delme, eğeleme, perçin** `[Y]` | Birim 3 | — |
| 3 | Motorun dili | Terimler ve çevrim `[V]` · Senteye getirme `[V]` · **Motor tipleri ve ateşleme sırası** `[Y]` | Birim 4 | A |
| 4 | Periyodik bakım | Buji `[V]` · Yağ ve filtre `[V]` · Hava filtresi `[V]` · **Sıvı seviyeleri ve kaçak taraması** `[Y]` · **Kayış ve gergi kontrolü** `[Y]` | Birim 7 + MYK B1 | E |
| 5 | Yağlama sistemi | Yağ basıncı ölçümü `[V]` · **Pompa, by-pass, galeri** `[Y]` · **Karter havalandırma (PCV)** `[Y]` · **Yağ tüketimi teşhisi** `[Y]` · **Yağ kaçağı bulma** `[Y]` | Birim 7 | D |
| 6 | Soğutma sistemi | Kontrol ve hava alma `[V]` · Termostat `[V]` · **Su pompası** `[Y]` · **Radyatör, fan, basınç kapağı** `[Y]` · **Aşırı ısınma teşhis ağacı** `[Y]` | Birim 7 | D |
| 7 | Emme yolu ve turbo | **Emme manifoldu ve yalancı hava** `[Y]` · **Gaz kelebeği ve kurum** `[Y]` · **Turbo çalışma ve arızaları** `[Y]` · **VNT ve basınç kontrolü** `[Y]` · **GDI supap kurumu** `[Y]` | Birim 5 (kısmen) | E |
| 8 | Egzoz ve emisyon | **Egzoz kaçağı ve kırık saplama** `[Y]` · **Katalizör tıkanması ve karşı basınç** `[Y]` · **EGR** `[Y]` · **DPF ve rejenerasyon** `[Y]` · **Sınır: iptal neden yapılmaz** `[Y]` | — | E |
| 9 | Sabit parçalar ve sızdırmazlık | Manifolt `[V]` · Silindir kapağı `[V]` · Kapak contası `[V]` · **Blok ve gömlek muayenesi** `[Y]` · **Düzlem ölçümü (gönye + sentil)** `[Y]` · **Conta, keçe ve macun seçimi** `[Y]` | Birim 5 | B, C |
| 10 | Supap ve zaman ayarı | Supap ayarı `[V]` · Triger kayışı `[V]` · Kam mili `[V]` · **Zincir uzaması ve gergi** `[Y]` · **VVT / kam faz ayarı** `[Y]` · **Hidrolik itici sesi** `[Y]` · **Supap keçesi ve mavi duman** `[Y]` | Birim 6 | B |
| 11 | Piston, biyel, krank | Piston-biyel `[V]` · Krank ve yatak `[V]` · Volan ve keçe `[V]` · **Silindir ölçümü: konikleşme ve ovalleşme** `[Y]` · **Segman ağız açıklığı ve montaj sırası** `[Y]` · **Damperli kasnak** `[Y]` | Birim 8 | C |
| 12 | Yenileştirme kararı | **Honlama mı taşlama mı: sınır nerede** `[Y]` · **Kapak düzlem taşlama kararı** `[Y]` · **Supap ve yuva taşlama** `[Y]` · **Motoru araçtan indirme ve bağlama** `[Y]` | Motor Yenileştirme dalı | B, C |
| 13 | Ses, titreşim ve kaçak | **Vuruntu mu tıkırtı mı** `[Y]` · **Dinleme çubuğu yöntemi** `[Y]` · **Motor takozları** `[Y]` · **Kayış gıcırtısı ve rulman uğultusu** `[Y]` | — | A |
| 14 | Ölçerek teşhis | Kompresyon ve kaçak testi `[V]` · **Vakum eğrisi okuma** `[Y]` · **Çalışır durumda kompresyon** `[Y]` · **Bağıl kompresyon (osiloskop)** `[Y]` · **Silindir içi basınçla supap olayı** `[Y]` | Motor Yenileştirmede Arıza Tespiti | A |
| 15 | Ustalık sınavı | Çalışmayan motor `[V]` · Performans kaybı `[V]` · **Aşırı ısınma senaryosu** `[Y]` · **Duman rengi teşhisi** `[Y]` · **Karma senaryo: iki arıza aynı anda** `[Y]` | MYK B1 performans | A |

### 7.1 Bu müfredatın MEB'den farkı

1. **Teşhis üç yere dağıtıldı, sona bırakılmadı.** Aşama 5-8 arasındaki her sistem dersi
   kendi arıza teşhisiyle biter; aşama 13-15 bunu birleştirir. ASE A1'in %30'luk "genel
   teşhis" ağırlığı böyle karşılanır.
2. **Her ders bir kararla biter.** "Söktün, ölçtün — bu parça kullanılır mı?" Fiil
   "değiştirir" değil, "ölçer ve karar verir".
3. **Belge okuma ders oldu** (Aşama 1). Uygulamanın `sourceRequired` politikası böylece
   bir kısıt olmaktan çıkıp **öğretilen becerinin kendisi** hâline gelir.
4. **Modern motor eklendi:** turbo/VNT, GDI kurumu, zincir, VVT, DPF/EGR, osiloskopla teşhis.
5. **Sınır dersi eklendi:** emisyon sistemi iptali. Uygulamanın diğer alanlarındaki
   (SRS, immobilizer, HV) sınır dersleriyle aynı mantık.
6. **MEB kapsamı korundu ve tamamlandı:** birim 3'ün eksik kalan işlemleri ve yenileştirme
   dalının karar becerileri eklendi.

### 7.2 Etkileşim tipi dağılımı — bilinçli hedef

Mevcut alanın sorunu ders sayısı değil, **etkileşim dengesizliği**: uygulamadaki 1.122
adımın %79'u çoktan seçmeli. Yeni 47 dersin hedefi:

- `measure` — silindir ölçümü, segman ağzı, düzlem sapması, karşı basınç, yağ basıncı, vakum
  (**önce kaydırıcı kaçağı kapatılmalı**)
- `rotate-to-torque` / `rotate-to-angle` — kapak, biyel kapağı, volan; şu an tüm uygulamada
  sadece 4 adım var, bu aşamalarda onlarca olmalı
- `inspect-and-choose` — teşhis derslerinde kalır ama artık **ölçüm sonucunu yorumlamak**
  için kullanılır, bilgi sorusu için değil
- `unscrew` + `pull` — söküm sırası öğreten adımlar (kapak cıvata sırası, manifolt)

---

## 8. Kapsam dışı ve kırmızı çizgiler (motor tarafı)

- **Emisyon sistemi iptali (DPF/EGR/katalizör çıkarma, yazılım):** öğretilmez; neden
  öğretilmediği öğretilir.
- **ECU yazılımı değiştirme / güç artırma:** kapsam dışı.
- **Gerçek marka/model motor ve ticari CAD:** kullanılmaz (mevcut kural).
- **Üretici değeri uydurulmaz:** tork, tolerans, boşluk, sıcaklık, basınç — hepsi
  `sourceRequired` künyesiyle boş bırakılır; ölçüm adımları iki okuma verip **farkı** sorar.
- **Usta onayı olmadan yayın yok:** `reviewedByMechanic` bu 47 yeni ders için de geçerlidir;
  şu an 164 dersin hiçbiri onaydan geçmemiştir.

---

## 9. Uygulama sırası

1. **Ölçüm kaçağını kapat.** Kaydırıcı sınırlarını kabul aralığına göre değil sabit/rastgele
   bir tabana göre kur; hata metninden kabul aralığını kaldır. Aksi hâlde eklenecek ölçüm
   ağırlıklı 47 ders de bedava puan olur.
2. **Aşama 1 ve 2'nin eksik derslerini yaz** (belge okuma, temel mekanik işlemler) — kapsam
   iddiasındaki en görünür boşluk burası.
3. **Aşama 5-8'i yaz** (yağlama, soğutma, emme/turbo, egzoz) — serviste en çok karşılaşılan
   işler ve mevcut müfredatın en zayıf yeri.
4. **Aşama 13-14'ü yaz** (ses/kaçak, ölçerek teşhis) — ürünün asıl farkı burada görünür.
5. **Aşama 12'yi yaz** (yenileştirme kararı) — MEB'in güçlü olduğu alanda paritenin sağlanması.
6. **Kaynak kapısını genişlet:** `validate-parts.mjs` şu an yalnız `interaction.sourceRequired`
   bayrağına bakıyor ve bu bayrak tüm depoda tek bir adımda açık. Yeni derslerin ölçüm
   adımları bu kapının içine alınmalı.
7. **Usta onayı** — Faz 4. Bu belge kapsam iddiasıdır, doğruluk iddiası değildir.

---

## 10. Bu belge neyi kanıtlamaz

`docs/MUFREDAT.md`'deki uyarı burada da geçerlidir: müfredat karşılaştırması bir **kapsam**
iddiasıdır. "MEB'in şu birimini karşılıyoruz, şurada da onu aşıyoruz" demek, verdiğimiz
teknik içeriğin doğru olduğunu göstermez. Bu bölümdeki arıza-belirti-teşhis eşleşmeleri
mesleğin yerleşik bilgisidir ama **bir usta tarafından okunmadan** ders hâline getirilmemelidir.

Kaynaklar (bu oturumda tam metinleri okunamadı, arama özetlerinden yararlanıldı):
MEB Motorlu Araçlar Teknolojisi Çerçeve Öğretim Programı · MEB MEGEP Otomotiv Motor Mekaniği
modülleri · MYK 11UY0021-4 · ASE Automobile Study Guide (A1 Engine Repair) ·
ASE Education Foundation Automobile Program Standards.
