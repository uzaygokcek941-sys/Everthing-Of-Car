# 3B Varlıklar: Ne Üretiyoruz, Neyi İndiriyoruz

## 1. İki kaynak, iki gerekçe

| | Kod ile üretilen | İndirilen (CC0) |
|---|---|---|
| Nerede | `scripts/build-models.mjs` → `web/public/models/*.glb` | `scripts/fetch-assets.mjs` → `web/public/models/vendor/` |
| Ne | Motor, tezgâh, atölye, kabin, elektrik, lastik, direksiyon, aksesuar, kaporta sahneleri | El aletleri, alet arabası, ampul, kablo demeti, örtülü araç |
| Neden | **Parça adları tanım gereği doğru.** `part.*` anahtarı doğrudan mesh adına bağlanır; indirilen modelde bu eşlemeyi Blender'da elle kurmak gerekir | Foto-taranmış gerçekçilik; dekor ve el aletlerinde geometri doğruluğu ders açısından kritik değil |
| Lisans borcu | Yok, kendi kodumuz | CC0 — atıf hukuken zorunlu değil, yine de `vendor/LICENSES.md`'ye yazılır |

Kural şu: **bir parça bir dersin hedefiyse (`interaction.target`) kod ile üretilir.**
Dekorsa indirilebilir. Sebep lisans değil, isimlendirme: hedef parçanın adı
sözleşmedir ve `node scripts/validate-parts.mjs` onu denetler.

## 2. Yeni varlık nasıl eklenir

```bash
# 1. Ara — slug tahmin edilmez, aranır
NODE_OPTIONS=--use-system-ca node scripts/fetch-assets.mjs --ara radiator

# 2. Bulduğun slug'ı VARLIKLAR dizisine gerekçesiyle yaz, sonra doğrula
NODE_OPTIONS=--use-system-ca node scripts/fetch-assets.mjs --dogrula

# 3. İndir (indirme öncesi zaten otomatik doğrulanır)
NODE_OPTIONS=--use-system-ca node scripts/fetch-assets.mjs
```

`--dogrula` üç ayrı sonuç verir ve üçünü karıştırmaz: **OK**, **YOK** (Poly Haven'da
böyle bir varlık yok) ve **ağ kapalı** (hiçbir şey söylenemez, çıkış kodu 2).
Bu ayrım şart: erişimi kapalı bir makinede her slug "yok" görünür ve doğrulama
yalan söylerdi.

## 3. Kullanılabilir kaynaklar

| Kaynak | Lisans | Otomatikleştirilebilir mi | Not |
|---|---|---|---|
| [Poly Haven](https://polyhaven.com/models) | CC0 | **Evet** — açık API, giriş yok | Şu an tek bağlı kaynağımız |
| [ambientCG](https://ambientcg.com/) | CC0 | Evet | Ağırlıkla doku; birkaç model var |
| [awesome-cc0](https://github.com/madjin/awesome-cc0) | derleme | Hayır | CC0 kaynaklarının küratörlü listesi, tarama noktası |
| [Sketchfab CC0 koleksiyonları](https://sketchfab.com/plaggy/collections/cc0-public-domain-free-models-c1af6539a9ee49f4b3d51fabd6c25a85) | CC0 (varlık başına doğrulanmalı) | Hayır — indirme girişi ister | Lisans varlık başına kontrol edilir; koleksiyon adı yeterli değil |
| [Free CC0 Industrial](https://3dmodelscc0.itch.io/free-cc0-industrial-3d-models) | CC0 | Hayır | Sanayi propları |

**Kırmızı çizgiler (değişmedi):**

- **GrabCAD** — "ticari olmayan" lisans, projede yasak.
- **Gerçek marka/model araç geometrisi** — marka lisansı gerekir, 6-7 haneli.
- **AI ile 3B üretim (Meshy, TRELLIS, Hunyuan)** — tek mesh üretirler; parça
  adı çıkmaz, yani bu proje için ölü uç. Lisans sorunu değil, yapı sorunu.
- Lisansı varlık başına doğrulanmamış hiçbir dosya `vendor/` altına girmez.

## 4. Sahneye eklenen parçalar (2026-08, aşama 6 ve 7)

Soğutma dersleri için gereken beş parça **indirilmedi, üretildi**: su pompası,
pompa kasnağı, alt hortum, fan ve fan müşürü — `scripts/build-models.mjs`
içinde. Radyatör zaten modelde vardı ama `part.radyator` olarak eşlenmemişti;
eşlendi.

Gerekçe: beşi de ders hedefi. İndirilen bir radyatör modelinde mesh adı
`Cube.003` olurdu ve `part.fan-musuru` gibi küçük bir parçayı ayrı mesh olarak
bulmak mümkün olmazdı. Şematik ama adı doğru bir geometri, gerçekçi ama
adsız bir geometriden bu uygulama için daha değerlidir.

**Aşama 7 (emme ve turbo)** için sekiz parça daha üretildi: debimetre, emme
borusu, gaz kelebeği, turbo türbini, turbo kompresörü, VNT aktüatörü,
intercooler ve intercooler borusu. Aynı gerekçe: sekizi de ders hedefi.
Motor sahnesi 42 düğümden 55 düğüme çıktı, dosya 118 KB — hâlâ 15 MB
hedefinin çok altında.

**Aşama 8 (egzoz ve emisyon)** için sekiz parça daha: egzoz saplaması, egzoz
borusu, ön ve arka lambda sensörleri, katalizör, DPF, EGR valfi ve EGR borusu.
Motor sahnesi 63 düğüm, 136 KB.

**Aşama 10 (supap ve zaman ayarı)** için on parça: zincir, zincir kızağı,
zincir gergisi, VVT ünitesi, VVT selenoidi, VVT süzgeci, hidrolik itici,
supap tırnağı, supap yayı ve supap keçesi. Motor sahnesi 73 düğüm, 156 KB.
Bu sahnede artık hem triger kayışı hem zincir duruyor; gerçek bir motorda
ikisi bir arada olmaz ama ikisinin de dersi var. Sahne bir öğretim modelidir,
bir motorun kopyası değil — bu ayrım `build-models.mjs` içinde de yazılı.

**Bu oturumda indirme denenmedi mi?** Denendi: `api.polyhaven.com`,
`dl.polyhaven.org` ve `ambientcg.com` çalışma ortamının çıkış proxy'si
tarafından kapalı (CONNECT'e 403). Bu yüzden yeni varlık indirilmedi ve
`vendor/` değişmedi; onun yerine indirme hattı arama ve doğrulama modlarıyla
güçlendirildi. İnternete açık bir makinede `--ara` ile keşif tek komuttur.
