---
layout: layout.njk
title: JSON Şemaları
---

Bu bölüm, Weave proje dosyasının yapısını ana hatlarıyla açıklamaktadır.

### Proje Üstverisi

Dışa aktarılan JSON dosyasının kök nesnesi.

| Özellik | Tip | Açıklama |
| :--- | :--- | :--- |
| `projectName` | `string` | Projenin adı. |
| `description` | `string` | Deneyimin kısa bir özeti. |
| `accessCode` | `string` | Proje erişimi için isteğe bağlı parola/kod. |
| `authors` | `string` | Oluşturucu bilgileri veya stüdyo adı. |
| `acts` | `Act[]` | Birincil organizasyon (Perdeler > Sahneler > Düğümler). |
| `selectedActId` | `string` | Varsayılan olarak yüklenecek perdenin kimliği (ID). |
| `projectScheduleType` | `string` | 'User initiated' (Kullanıcı tarafından başlatılan), 'Specified times' (Belirtilen zamanlar) veya 'Recurring' (Yinelenen). |
| `projectTimezone` | `string` | Belirtilen veya yinelenen etkinlikler için varsayılan IANA saat dilimi tanımlayıcısı (örneğin, 'America/New_York'). |
| `projectLanguages` | `string[]` | Desteklenen yerel ayar kodlarının listesi (örneğin, 'en-US', 'es-419'). |
| `projectCCEnabled` | `boolean` | Altyazı ayrıştırmanın küresel olarak etkin olup olmadığını belirtir. |
| `projectCharactersEnabled` | `boolean` | VTT karakter simülasyonu üstverisinin küresel olarak etkin olup olmadığını belirtir. |
| `projectCharacters` | `Character[]` | Karakter tanımlayıcıları, dizinleri ve isimleri için yapılandırma tanımları. |
| `interfaceColors` | `object` | Oynatıcı arayüzü için küresel tema yapılandırması. |
| `localProjectDirectory` | `string` | Proje dosyalarının yerel olarak depolandığı işletim sistemi yolu. |
| `projectTypography` | `object` | Proje için varsayılan yazı tipi aileleri ve ağırlıkları. |
| `schemaVersion` | `string` | Teknik şema sürümü (örneğin, '2026.05.19'). |
| `version` | `string` | Derleme sürümü tanımlayıcısı (YY.AA.GG.SS.dd). |

### Perde (Act) Şeması

Perdeler, en üst düzey anlatı bölümleridir.

| Özellik | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `uuid` | Perde için benzersiz tanımlayıcı. |
| `name` | `string` | Perdenin görünen adı. |
| `displayImage` | `string` | Perde geçişleri için arka plan görseli. |
| `scenes` | `Scene[]` | Bu perde içinde yer alan etkileşimli sahneler. |

### Sahne (Scene) Şeması

Sahneler, anlatı düğümü gruplarını düzenler ve çevresel bağlamı tanımlar.

| Özellik | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `uuid` | Sahne için benzersiz tanımlayıcı. |
| `name` | `string` | Sahnenin görünen adı. |
| `displayImage` | `string` | Varsayılan arka plan medyası (görsel/video). |
| `backgroundLoop` | `string` | Sahne için ortam sesi parçası. |
| `fadeInEnabled` | `boolean` | Sahneye girerken karartma (fade in) uygulanıp uygulanmayacağı. |
| `fadeOutEnabled` | `boolean` | Sahneden çıkarken karartma (fade out) uygulanıp uygulanmayacağı. |
| `nodes` | `Node[]` | Bu sahne içindeki anlatı adımları. |

### Düğüm (Node) Şeması

Ses çalan ve yönlendirmeyi yöneten temel anlatı birimleri.

| Özellik | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `uuid` | Düğüm için benzersiz tanımlayıcı. |
| `title` | `string` | Düğüm için görünen ad. |
| `code` | `string` | Kısa referans kodu (örneğin, A1-01). |
| `description` | `string` | Yönetmen notları veya sahne açıklaması. |
| `duration` | `number` | Düğümün saniye cinsinden toplam süresi. |
| `audioFile` | `string` | Varsayılan ses dosyasına giden yol. |
| `audioFileLength` | `number` | Ses dosyasının saniye cinsinden uzunluğu. |
| `audioHold` | `number` | Ses bittikten sonra yönlendirme öncesindeki milisaniye cinsinden gecikme. |
| `backgroundVolume` | `number` | Arka plan sesi için 0-100 arası ölçeklendirme. |
| `routingType` | `string` | 'Assign Node', 'Buttons' veya 'Variable'. |
| `routingConfig` | `object` | Tipe özel yapılandırma (örneğin, düğme listesi). |
| `audioFiles` | `object` | Yerelleştirilmiş ses dosyası geçersiz kılmaları (yerel ayar-anahtar: yol). |
| `displayImages`| `object` | Yerelleştirilmiş görsel geçersiz kılmaları. |

### Arayüz Renkleri

Mobil önizlemedeki görsel temayı kontrol eder.

| Özellik | Varsayılan | Amaç |
| :--- | :--- | :--- |
| `background` | `#09090b` | Ana ekran arka plan rengi. |
| `highlights` | `#00E5FF` | İlerleme çubukları ve aktif durumlar. |
| `headings` | `#FFFFFF` | Başlık ve önemli metin rengi. |
| `text` | `#A1A1AA` | İkincil metin ve durum bilgisi. |

### Küresel Düğme Stili

Deneyimdeki tüm seçim düğmeleri için paylaşılan stiller.

| Özellik | Tip | Varsayılan |
| :--- | :--- | :--- |
| `bgHex` | `string` | Arka plan rengi. |
| `labelHex` | `string` | Metin rengi. |
| `borderHex` | `string` | Kenarlık rengi. |
| `borderWidth` | `number` | Piksel cinsinden genişlik. |
| `borderRadius` | `number` | Piksel cinsinden köşe yarıçapı. |
| `padding` | `string` | CSS dolgu değerleri (örneğin, "16px 24px"). |
| `fontSize` | `string` | Yazı tipi boyutu (örneğin, "14px"). |

### Sürüm Geçmişi

<details open>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.28.04.15')">Şema v26.05.28.04.15 (En Son)</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.28.04.15')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Yinelenen veya belirtilen zamanlamaları kullanan deneyimler için özel IANA saat dilimlerini (America/New_York gibi) kalıcı hale getirmek amacıyla `projectTimezone` kök özelliği eklendi.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.11.17')">Şema v26.05.26.11.17</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.11.17')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`waitForUserInput` yönlendirme yapılandırma parametresi eklendi; bu, birincil medya öğesi akışı bitse bile yazarların düğüm yürütmesini açık bir kullanıcı etkileşimi diziyi çözümleyene kadar süresiz olarak duraklatmasına olanak tanır.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.05.05')">Şema v26.05.26.05.05</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.05.05')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Görsel Yakalama Önceliklendirme, JPEG sıkıştırma algoritmaları ve çıktı piksel geometri boyutları için parametreleri işleyen kök yapılandırmada `projectPhotoConfig` tanıtıldı. Kamera durumlarını belirleyebilen ve yakalama sonrası kullanıcıları yönlendirebilen yeni bir `routingType: 'Photo'` eklendi. Daha önce yakalanan görüntüleri hedef sahneye yansıtmak için sonraki düğümlerde `displayRecentNodePhotoId` referanslarından yararlanan dinamik görüntüleme yüzeyleri seçeneği eklendi.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.24.18.01')">Şema v26.05.24.18.01</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.24.18.01')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`projectBarcodes` küresel olarak tanıtıldı, Düğüm `routingType` dizisine `Barcode` eklendi ve barkod yönlendirme kısıtlamaları getirildi.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.23.07.54')">Şema v26.05.23.07.54</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.23.07.54')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`prelude` standart perde yapılandırması tanıtıldı ve Düğüm `routingType` dizisine `Wait for Scheduled Run` eklendi.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.22.04.10')">Şema v26.05.22.04.10</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.22.04.10')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Fiziksel kurulumlar için telemetri eşlemeleri (`projectGeofences`, `projectIBeacons`, `projectIBeaconUUID`) tanıtıldı ve düğüm tanımı, Geofence ve iBeacon değerlendirme durumlarını resmi olarak destekleyecek şekilde genişletildi.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.26')">Şema v26.05.20.05.26</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.26')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Proje düzeyinde altyazı desteği (`projectCCEnabled`) ve düğüm düzeyinde ses VTT dosyası referansları (`audioVttFile`, `audioVttFiles`) tanıtıldı.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.15')">Şema v26.05.20.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.15')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`projectTypography` şeması, geriye dönük tam uyumluluğu koruyarak arayüz `headings` (başlıkları) için özel stil eşlemeleri içerecek şekilde genişletildi.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.03.34')">Şema v26.05.20.03.34</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.03.34')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`localProjectDirectory` ve `projectTypography` ayarları tanıtıldı. Bu güncelleme, düzenleyicinin proje varlıkları için fiziksel depolama yolunu izlemesini sağlar ve deneyim boyunca kullanılan yazı tipi aileleri ve ağırlıkları üzerinde ayrıntılı kontrol sunar.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.05.15')">Şema v26.05.19.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.05.15')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`End` yönlendirme tipi tanıtıldı. `End` seçeneği, deneyimin akışını durdurarak sonraki düğümlerin yürütülmesini engeller.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.03.45')">Şema v26.05.19.03.45</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.03.45')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Durum yönetimi genişletildi. "Assign Node" etkinlikleri için `routingConfig` içinde `variableName` ve `variableValue` alanları tanıtıldı; bu, düğümlerin hedef sahneye geçerken küresel değişkenleri ayarlamasına olanak tanır.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.18.05.42')">Şema v26.05.18.05.42</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.18.05.42')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Yönlendirme modeli basitleştirildi. Daha odaklı ve güvenilir bir iş akışı sağlamak için deneysel 'Link to External' ve 'End Sequence' tipleri kaldırıldı. Artık her düğüm açıkça başka bir düğüme yönlendirmeli veya düğmeler aracılığıyla kullanıcı etkileşimini beklemelidir.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.19')">Şema v2026.05.19</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.19')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Satır içi şema tanımı. `$defs` ve `$ref` kullanmak yerine satır içi, tamamen iç içe geçmiş bir tanım (Perdeler > Sahneler > Düğümler) sağlamak için temel JSON Şeması (`/public/schemas/`) yeniden düzenlendi. Bu, şema sözdizimini kavramsal hiyerarşisiyle daha yakından hizalayarak, daha kolay ayrıştırma ve doğrulama iş akışları için soyutlamayı kaldırır.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.18')">Şema v2026.05.18</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.18')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Tamamen iç içe geçmiş bir hiyerarşiye büyük mimari geçiş. Anlatı düğümleri artık doğrudan Perdeler içinde yer alan Sahnelerin içinde bulunur. Bu, ilişkisel bütünlüğü korur ve karmaşık projeler için ayrıştırmayı basitleştirir.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.2.0')">Şema v1.2.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.2.0')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Düğüm görüntüleme medyası ve NodeButton etiketleri için çoklu dil desteğinin (yerelleştirme) genişletilmesi. Yerelleştirilmiş varlıklar eksik olduğunda varsayılan dile geri dönme mantığını içerir.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.1.0')">v1.1.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.1.0')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Proje yedekleme üstverisi (`interfaceColors`, `projectButtonStyling`, `projectIcon`) ve dinamik anlatı yönlendirme tipleri için destek eklendi. Eski sürümlerden otomatik yükseltme yolu içerir.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.0.0')">v1.0.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.0.0')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Entegre yardım sitesi desteği, özel düğme stili yapılandırmaları ve dinamik değişken tabanlı yönlendirme eşlemeleri ile üretime hazır ilk şema.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('0.8.0')">v0.8.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('0.8.0')" title="JSON Şemasını Önizle">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Koşullu anlatı akışı için `routingType: 'Variable'` ve `variableMappings` yapılandırması tanıtıldı.
</details>