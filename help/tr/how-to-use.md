---
layout: layout.njk
title: Weave Nasıl Kullanılır
---

Bu yapılandırılmış tasarım iş akışını takip ederek sürükleyici, etkileşimli ve gerçek dünya maceraları yaratın. Weave, konukları çevrelerine ve birbirlerine bağlayan senkronize ses deneyimlerinin sunumunu desteklemek için oluşturulmuştur.

### Deneyim Tasarımına Giriş

Weave'de bir deneyim oluşturmak; dikkati, hareketi ve sesi kurgulamakla ilgilidir. Arayüzümüz, konukları ekranlarına hapsetmeden fiziksel alanda gelişen bir anlatıyı düzenlemenize yardımcı olmak için tasarlanmıştır.

### 1. Genel Kurulum: Temel

Bireysel bölümleri (beats) oluşturmadan önce, projenizin genel parametrelerini belirlemek esastır.

#### Proje Ayarları (Ctrl+P)
- **Neden var**: Deneyiminizin kimliğini ve temel davranışını tanımlar.
- **Olanaklar**: Proje başlığını, yazarını ve birincil dili ayarlayın. Bu, konukların göreceği meta verileri oluşturur.
- **Sınırlamalar**: Bunları proje ortasında değiştirmek mevcut içeriği bozmaz, ancak net ve nihai bir başlığı erkenden belirlemek kafa karışıklığını önler.

#### Görünüm (Ctrl+A)
- **Neden var**: Dağıtım sisteminin görsel katmanını kontrol eder. Weave, gözlerin fiziksel dünyada kalmasına önem verse de, konukların uygulamayla etkileşime girdiği kısa anlar markanızla uyumlu olmalıdır.
- **Olanaklar**: Konukların deneyimi başlatırken veya önemli seçimler yaparken görecekleri temaları, birincil renkleri ve logo varlıklarını yapılandırın.
- **Sınırlamalar**: Amaç, dikkat dağıtmayan bir kullanıcı arayüzüdür. Derin, çok sayfalı bir uygulama navigasyonu oluşturamazsınız; odak noktası ses ve fiziksel dünyada kalmaya devam eder.

#### Çevresel Kurulum: Zaman Dilimleri ve Zamanlama
- **Neden var**: Senkronize ve paylaşımlı deneyimlerin yerel gerçeklikle doğru şekilde eşleşmesini sağlar.
- **Olanaklar**: Proje Zaman Dilimini fiziksel mekanı yansıtacak şekilde ayarlayın. Deneyimin ne zaman kullanılabilir olacağını veya canlı oturumların ne zaman gerçekleşeceğini otomatikleştirmek için zamanlama bloklarını (belirli tarihler/saatler veya tekrarlayan aralıklar) kullanın.
- **Sınırlamalar**: Farklı katılımcı cihazlarında planlanmış başlatmaların düzgün çalışması için zaman dilimleri doğru olmalıdır.

### 2. Yolculuğu Düzenleme: Perde ve Sahneler

Ayarlar belirlendikten sonra yolculuğunuzun akışını mimari olarak kurgulayacaksınız.

#### Perdeler (Acts)
- **Neden var**: Perdeler, anlatınızın makro yapısı olarak hizmet eder ve deneyimin büyük bloklarını etkili bir şekilde sıralamanıza olanak tanır.
- **Olanaklar**: Perdeleri büyük fiziksel konumları (örneğin, "Büyük Salon", "Bahçe") veya anlatı bölümlerini (örneğin, "Giriş", "Doruk Noktası") ayırmak için kullanın.
- **Sınırlamalar**: Perdeler varsayılan olarak sırayla ilerler. Tamamlandıktan sonra önceki Perdelere geri dönemezsiniz.

#### Sahneler
- **Neden var**: Sahneler, bir Perde içindeki mikro konumlar veya belirli anlardır.
- **Olanaklar**: İlgili etkileşimli bölümleri bir araya getirin. Bir sahne, tek bir sergiyi veya birden fazla ekip üyesini içeren zaman ayarlı bir iş birliği görevini temsil edebilir.
- **Sınırlamalar**: Sahne yönetimi odaklı kalmalıdır. Bir perdede çok fazla sahne olması, görsel zaman çizelgesini aşırı karmaşıklaştırabilir.

### 3. Deneyimi Oluşturma: Düğümler ve Ses

Düğümler (Nodes), paylaşımlı maceranızın temel etkileşimli anlarıdır.

#### Düğüm Ekleme
- **Neden var**: Düğümler, zamandaki tek bir durumu temsil eder; çalınan bir ses parçası, bir karar noktası veya çevresel bir ipucu.
- **Olanaklar**: Düğümleri sahnelerinize sürükleyip bırakın. Örnek sesleri seçin. Belirli diyalog tetikleyicileri sırasında arka plan ambiyansı çalan düğümler oluşturun.
- **Sınırlamalar**: Bir düğüm ayrı bir adımdır. Bir ses dosyası birden fazla etkileşimli temas noktasını kapsıyorsa, fiziksel hareketle senkronize edilmiş ayrı düğümlere bölünmelidir.

#### Sesi Senkronize Etme
- **Neden var**: Bu, Weave'in kalbidir. Ses, insanları mekana bağlar.
- **Olanaklar**: Ses dosyalarını yükleyin ve düğümlere atayın. Gerilimi artıran ve konukların dikkatini belirli fiziksel nesnelere veya birbirlerine yönlendiren farklı katmanlar (seslendirme, ortam, efektler) kullanın.
- **Sınırlamalar**: Weave ses iletimini optimize eder, ancak saha testlerinde en iyi sonuçları almak için dosyalarınızın temiz bir şekilde düzenlendiğinden ve ses seviyelerinin dengelendiğinden emin olun.

### 4. Dinamik Etkileşim: Yönlendirme ve Değişkenler

Katılım, irade gerektirir. Konukların seçimlerine tepki veren yollar oluşturabilirsiniz.

#### Değişken Yönetimi (Ctrl+V)
- **Neden var**: Deneyimin konuk eylemlerini "hatırlamasını" sağlar.
- **Olanaklar**: Bir çöpçü avındaki puanları takip edin, geçmiş diyalog seçimlerini hatırlayın veya bir ekibin hangi yolu seçtiğini kaydedin.
- **Sınırlamalar**: Değişkenler şu anda basit anahtar-değer çiftleridir (dizeler) ve mevcut oturum genelinde küresel olarak değerlendirilir.

#### Yönlendirme Kurallarını Ayarlama
- **Neden var**: Konukların mevcut Düğümden yolculuktaki bir sonraki noktaya nasıl ilerleyeceğini belirler.
- **Olanaklar**:
  - **Düğüm Ata**: Bir sonraki parçaya sorunsuz geçin. Doğrusal hikaye bölümleri için idealdir.
  - **Düğmeler**: Konuklara bilinçli seçimler sunun (örneğin, "Kapıyı incele", "Sandığı aç").
  - **Değişken Yolu**: Konukları önceki eylemlerine göre otomatik olarak yönlendirin. (örneğin, `has_key` doğruysa, "Kilidi Aç Düğümü"ne yönlendir).
- **Sınırlamalar**: "Çıkmaz sokaklar" oluşturmaktan kaçının. Tüm özel yönlendirme ağlarının sonunda ana zaman çizelgesine geri döndüğünden veya tatmin edici bir sonuç sunduğundan emin olun.

### 5. Paylaşımlı Macerayı Tamamlama

#### Hedef Yönlendirme (Ctrl+T)
- **Neden var**: Yaptığınız karmaşık bağlantıların genel bir görünümünü sağlar.
- **Olanaklar**: Her dalın doğru bağlandığını ve hiçbir yolun kopuk olmadığını doğrulayın.

#### Mobil İstemci ve Önizleme
- **Neden var**: Deneyimlerin anlaşılması için hissedilmesi gerekir.
- **Olanaklar**: Anlatı akışını prova etmek, değişken koşullarını test etmek ve ses zamanlamasını doğrulamak için yerleşik önizlemeyi kullanın.
- **Sınırlamalar**: Masaüstü önizlemesi akışı simüle eder. Zamanlamayı, yürüme mesafelerini ve ses netliğini doğrulamak için her zaman gerçek fiziksel mekanda bir genel prova yapın.

### Klavye Kısayolları Referansı

İş akışınızı bu klavye kısayollarıyla hızlandırın:

#### Arayüz Panelleri
| Eylem | Kısayol |
| :--- | :--- |
| **Proje Ayarları** | <kbd>Ctrl</kbd> + <kbd>P</kbd> |
| **Görünüm** | <kbd>Ctrl</kbd> + <kbd>A</kbd> |
| **Değişken Kurulumu** | <kbd>Ctrl</kbd> + <kbd>V</kbd> |
| **Hedef Yönlendirme Genel Bakış** | <kbd>Ctrl</kbd> + <kbd>T</kbd> |
| **Proje Sorunları** | <kbd>Ctrl</kbd> + <kbd>I</kbd> |
| **Sürüm Geçmişi** | <kbd>Ctrl</kbd> + <kbd>H</kbd> |

#### Çalışma Alanı Komutları
| Eylem | Kısayol |
| :--- | :--- |
| **Aktif pencereyi kapat** | <kbd>Esc</kbd> |
| **Seçili düğümü sil** | <kbd>Delete</kbd> |
| **Düğümü kopyala** | <kbd>Ctrl</kbd> + <kbd>C</kbd> / <kbd>Cmd</kbd> + <kbd>C</kbd> |
| **Düğümü kes** | <kbd>Ctrl</kbd> + <kbd>X</kbd> / <kbd>Cmd</kbd> + <kbd>X</kbd> |
| **Çoklu öğe seçimi** | <kbd>Shift</kbd> + <kbd>Sol Tık</kbd> ve <kbd>Shift</kbd> + <kbd>Tıkla+Sürükle</kbd> |
| **Geri al** | <kbd>Ctrl</kbd> + <kbd>&lt;</kbd> |
| **Yinele** | <kbd>Ctrl</kbd> + <kbd>&gt;</kbd> |
| **Mevcut projeyi dışa aktar** | <kbd>Ctrl</kbd> + <kbd>E</kbd> |
| **Deneyimi test et/çalıştır** | <kbd>Ctrl</kbd> + <kbd>R</kbd> |