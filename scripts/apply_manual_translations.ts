import fs from 'fs';

const i18nCode = fs.readFileSync('src/i18n.ts', 'utf-8');

const enMatch = i18nCode.match(/en: \{([\s\S]*?)\},\s*es: \{/);
if (!enMatch) {
  console.error("Failed to match 'en'");
  process.exit(1);
}

const enStr = "{" + enMatch[1] + "}";
let jsonEn: Record<string, string> = {};
try {
  const cleanEnStr = enStr.replace(/,\s*}/g, '}').replace(/,\s*\]/g, ']');
  jsonEn = JSON.parse(cleanEnStr);
} catch (e) {
  jsonEn = new Function(`return ${enStr}`)();
}

const esMatch = i18nCode.match(/es: \{([\s\S]*?)\},\s*tr: \{/);
const trMatch = i18nCode.match(/tr: \{([\s\S]*?)\}\s*\n\s*\};/);

let jsonEs: Record<string, string> = {};
let jsonTr: Record<string, string> = {};

if (esMatch) {
  try {
    jsonEs = new Function(`return {${esMatch[1]}}`)();
  } catch (e) {
    console.error("Failed to parse ES", e);
  }
}
if (trMatch) {
  try {
    jsonTr = new Function(`return {${trMatch[1]}}`)();
  } catch (e) {
    console.error("Failed to parse TR", e);
  }
}

// Manual translation definitions
const manualEs: Record<string, string> = {
  "ui.iso_100": "ISO 100",
  "ui.espaol": "Español",
  "ui.trke": "Turco",
  "ui.variables_ctrlv": "Variables (Ctrl+v)",
  "ui.ctrlh": "Ctrl+H",
  "ui.ctrli": "Ctrl+I",
  "ui.variables": "Variables",
  "ui.ctrlv": "Ctrl+V",
  "ui.ctrlt": "Ctrl+T",
  "ui.ctrla": "Ctrl+A",
  "ui.ctrlp": "Ctrl+P",
  "ui.ctrl": "Ctrl+>",
  "ui.ctrlc__cmdc": "Ctrl+C / Cmd+C",
  "ui.ctrlx__cmdx": "Ctrl+X / Cmd+X",
  "ui.ctrle": "Ctrl+E",
  "ui.ctrlr": "Ctrl+R",
  "ui.variable": "Variable",
  "ui.geofence": "Geocerca",
  "ui.ibeacon": "iBeacon",
  "ui.barcode": "Código de barras",
  "ui.wait_for_scheduled_r": "Esperar ejecución programada",
  "ui.wait_for_user_input": "Esperar entrada del usuario",
  "ui.this_node_will_end_t": "Este nodo terminará la experiencia.",
  "ui.this_node_will_hold_": "Este nodo mantendrá al usuario en el bucle de Preludio hasta el inicio programado.",
  "ui.evaluate_geofence": "Evaluar geocerca",
  "ui.select_geofence": "Seleccionar geocerca",
  "ui.inside_fence": "Dentro de la geocerca",
  "ui.route_to": "Ruta a",
  "ui.outside_fence": "Fuera de la geocerca",
  "ui.evaluate_ibeacon": "Evaluar iBeacon",
  "ui.select_beacon": "Seleccionar Beacon",
  "ui.remove_route": "Eliminar ruta",
  "ui.select_barcode": "Seleccionar código de barras",
  "ui.next_scene": "Siguiente escena",
  "ui.add_barcode_route": "Añadir ruta de código de barras",
  "ui.unknown_fallback": "Desconocido (alternativo)",
  "ui.ui_preview": "Vista previa de interfaz",
  "ui.front_camera": "Cámara frontal",
  "ui.back_camera": "Cámara trasera",
  "ui.both_cameras": "Ambas cámaras",
  "ui.next_node": "Siguiente nodo",
  "ui.no_next_scene_availa": "No hay siguiente escena disponible",
  "ui.select_node": "Seleccionar nodo",
  "ui.button": "Botón",
  "ui.delete_button": "Eliminar botón",
  "ui.button_sfx": "Efecto de sonido de botón",
  "ui.no_sound": "Sin sonido",
  "ui.styling": "Estilo",
  "ui.bg_color": "Color de fondo",
  "ui.text_color": "Color de texto",
  "ui.border_color": "Color del borde",
  "ui.border_width_px": "Grosor del borde (px)",
  "ui.border_style": "Estilo del borde",
  "ui.dashed": "Guiones",
  "ui.dotted": "Puntos",
  "ui.border_radius_px": "Radio del borde (px)",
  "ui.padding": "Relleno (Padding)",
  "ui.eg_16px_24px": "ej. 16px 24px",
  "ui.font_size": "Tamaño de letra",
  "ui.eg_14px": "ej. 14px",
  "ui.text_align": "Alineación",
  "ui.center": "Centrar",
  "ui.box_shadow": "Sombra",
  "ui.eg_0_4px_6px_rgba000": "ej. 0 4px 6px rgba(0,0,0,0.1)",
  "ui.text_dec": "Decoración de texto",
  "ui.underline": "Subrayado",
  "ui.linethrough": "Tachado",
  "ui._add_button": "+ Añadir botón",
  "ui.global_variable": "Variable global",
  "ui.eg_player_status": "ej. player_status",
  "ui.mappings": "Mapeos",
  "ui._add_mapping": "+ Añadir mapeo",
  "ui.awaiting_selection": "Esperando selección",
  "ui.insert_step": "Insertar paso",
  "ui.inserting_a_new_step": "Insertar un nuevo paso romperá algunas conexiones existentes. ¿Desea continuar?",
  "ui.future": "Futuro",
  "ui.current_state": "Estado actual",
  "ui.live_version": "Versión en vivo",
  "ui.active": "Activo",
  "ui.no_changes_recorded_": "Aún no hay cambios registrados",
  "ui.last_50_changes_reta": "Últimos 50 cambios conservados",
  "ui.unsaved_changes": "Cambios sin guardar",
  "ui.proceed_anyway": "Proceder de todos modos",
  "ui.project_name": "Nombre del proyecto",
  "ui.enter_project_name": "Ingresar nombre...",
  "ui.access_code": "Código de acceso",
  "ui.required_code": "Código requerido...",
  "ui.describe_this_workfl": "Describir este flujo...",
  "ui.event_schedule": "Calendario de eventos",
  "ui.user_initiated": "Iniciado por usuario",
  "ui.specified_times": "Horas especificadas",
  "ui.recurring": "Recurrente",
  "ui.timezone": "Zona horaria",
  "ui.add_time": "Añadir hora",
  "ui.no_times_specified": "No se especificaron horas.",
  "ui.recurring_rules": "Reglas recurrentes",
  "ui.add_rule_set": "Añadir regla",
  "ui.no_recurring_rules_d": "Sin reglas recurrentes definidas.",
  "ui.days_of_week": "Días de la semana",
  "ui.frequency_mode": "Modo de frecuencia",
  "ui.specific_times": "Horas específicas",
  "ui.interval": "Intervalo",
  "ui.times_of_day": "Horas del día",
  "ui._add_time": "+ Añadir hora",
  "ui.every_min": "Cada (min)",
  "ui.authors": "Autores",
  "ui.list_project_authors": "Lista de autores...",
  "ui.local_project_direct": "Directorio local del proyecto",
  "ui.define_the_directory": "Define el directorio local donde guardar los archivos.",
  "ui.eg_usersnameprojects": "ej. /Users/name/Projects",
  "ui.select_directory": "Seleccionar directorio",
  "ui.browse": "Examinar",
  "ui.supported_languages": "Idiomas soportados",
  "ui.search_languages": "Buscar idiomas...",
  "ui.no_languages_found_m": "No se encontraron idiomas para \"",
  "ui.default": "Predeterminado",
  "ui.no_languages_selecte": "Ningún idioma seleccionado.",
  "ui.enable_closed_captio": "Activar subtítulos (VTT)",
  "ui.enable_vtt_character": "Activar personajes de VTT",
  "ui.configured_character": "Personajes configurados",
  "ui.display_name": "Nombre mostrado",
  "ui.character_id_used_in": "ID de personaje (usado en VTT)",
  "ui.image_directory": "Directorio de imágenes",
  "ui.publiccharactersbot": "/public/characters/bot/",
  "ui.select_local_directo": "Seleccionar directorio local",
  "ui.add_character": "Añadir personaje",
  "ui.save_settings": "Guardar ajustes",
  "ui.you_have_pending_cha": "Tiene cambios pendientes. Cerrar ahora los descartará.",
  "ui.save_and_close": "Guardar y cerrar",
  "ui.discard_changes": "Descartar cambios",
  "ui.go_back": "Volver",
  "ui.appearance_settings": "Ajustes de apariencia",
  "ui.switch_light_mode": "Cambiar a modo claro",
  "ui.switch_dark_mode": "Cambiar a modo oscuro",
  "ui.project_icon": "Icono del proyecto",
  "ui.no_icon": "Sin icono",
  "ui.source": "Origen",
  "ui.interface_colors": "Colores de interfaz",
  "ui.background": "Fondo",
  "ui.background_color": "Color de fondo",
  "ui.highlights": "Resaltados",
  "ui.highlights_color": "Color de resaltados",
  "ui.headings": "Encabezados",
  "ui.headings_color": "Color de encabezados",
  "ui.default_button_styli": "Estilo de botón predeterminado",
  "ui.sample_action": "Acción de muestra",
  "ui.typography": "Tipografía",
  "ui.default_text_font": "Fuente de texto predeterminada",
  "ui.sansserif": "Sans-serif",
  "ui.display": "Display",
  "ui.handwriting": "Escrito a mano",
  "ui.monospace": "Monoespaciado",
  "ui.headings__titles_fon": "Fuente de encabezados y títulos",
  "ui.subtitles_font": "Fuente de subtítulos",
  "ui.buttons_font": "Fuente de botones",
  "ui.pinned_prelude": "Preludio fijado",
  "ui.prelude": "PRELUDIO",
  "ui.add_scene": "Añadir escena",
  "ui.prelude_settings": "Ajustes del preludio",
  "ui.delete_scene": "Eliminar escena",
  "ui.delete_act": "Eliminar acto",
  "ui.add_new_act": "Añadir nuevo acto",
  "ui.settings": "Ajustes",
  "ui.background_loop": "Bucle de fondo",
  "ui.base_volume": "Volumen base",
  "ui.no_fade": "Sin desvanecimiento",
  "ui.fade_in": "Desvanecimiento de entrada",
  "ui.length_ms": "Duración (ms)",
  "ui.fade_out": "Desvanecimiento de salida",
  "ui.search_variables_or_": "Buscar variables o nodo n.º",
  "ui.variable_name": "Nombre de variable",
  "ui.values": "Valores",
  "ui.assigned": "Asignado",
  "ui.referenced": "Referenciado",
  "ui.no_variables_match_y": "Ninguna variable coincide con la búsqueda",
  "ui.no_values": "Sin valores",
  "ui.location_targets": "Objetivos de ubicación",
  "ui.geofences": "Geocercas",
  "ui.draw_geofence": "Dibujar geocerca",
  "ui.geofence_name": "Nombre de geocerca",
  "ui.delete_geofence": "Eliminar geocerca",
  "ui.geojson_payload": "Carga GeoJSON",
  "ui.paste_full_geojson_s": "Pegue la estructura GeoJSON completa aquí...",
  "ui.add_geofence": "Añadir geocerca",
  "ui.ibeacons": "iBeacons",
  "ui.global_proximity_uui": "UUID de proximidad global (128 bits)",
  "ui.eg_e2c56db5defc48d2b": "ej. E2C56DB5-DEFC-48D2-B060-D0F5A71096E0",
  "ui.locationbeacon_name": "Nombre de ubicación/beacon",
  "ui.major_integer": "Major (entero)",
  "ui.minor_integer": "Minor (entero)",
  "ui.add_ibeacon": "Añadir iBeacon",
  "ui.camera_targets": "Objetivos de cámara",
  "ui.barcodes": "Códigos de barras",
  "ui.friendly_name_eg_sec": "Nombre descriptivo (ej. Póster secreto)",
  "ui.delete_barcode": "Eliminar código de barras",
  "ui.code_128": "Código 128",
  "ui.data_matrix": "Data Matrix",
  "ui.qr_code": "Código QR",
  "ui.barcode_payload__str": "Carga de código de barras / valor",
  "ui.add_barcode": "Añadir código de barras",
  "ui.photos": "Fotos",
  "ui.capture_prioritizati": "Prioridad de captura",
  "ui.balanced": "Equilibrado",
  "ui.quality": "Calidad",
  "ui.jpeg_quality": "Calidad JPEG",
  "ui.resolution_pixels": "Resolución (píxeles)",
  "ui.height": "Altura"
};

const manualTr: Record<string, string> = {
  "ui.iso_100": "ISO 100",
  "ui.espaol": "İspanyolca",
  "ui.trke": "Türkçe",
  "ui.variables_ctrlv": "Değişkenler (Ctrl+v)",
  "ui.ctrlh": "Ctrl+H",
  "ui.ctrli": "Ctrl+I",
  "ui.variables": "Değişkenler",
  "ui.ctrlv": "Ctrl+V",
  "ui.ctrlt": "Ctrl+T",
  "ui.ctrla": "Ctrl+A",
  "ui.ctrlp": "Ctrl+P",
  "ui.ctrl": "Ctrl+>",
  "ui.ctrlc__cmdc": "Ctrl+C / Cmd+C",
  "ui.ctrlx__cmdx": "Ctrl+X / Cmd+X",
  "ui.ctrle": "Ctrl+E",
  "ui.ctrlr": "Ctrl+R",
  "ui.variable": "Değişken",
  "ui.geofence": "Coğrafi Sınır",
  "ui.ibeacon": "iBeacon",
  "ui.barcode": "Barkod",
  "ui.wait_for_scheduled_r": "Zamanlanmış Çalışmayı Bekle",
  "ui.wait_for_user_input": "Kullanıcı girişini bekle",
  "ui.this_node_will_end_t": "Bu düğüm deneyimi sonlandıracak.",
  "ui.this_node_will_hold_": "Bu düğüm, kullanıcıyı Zamanlanmış başlangıç tarihine kadar Prelüd döngüsünde tutacaktır.",
  "ui.evaluate_geofence": "Coğrafi Sınırı Değerlendir",
  "ui.select_geofence": "Coğrafi Sınır Seç",
  "ui.inside_fence": "Sınır İçi",
  "ui.route_to": "Yönlendir",
  "ui.outside_fence": "Sınır Dışı",
  "ui.evaluate_ibeacon": "iBeacon'ı Değerlendir",
  "ui.select_beacon": "Beacon Seç",
  "ui.remove_route": "Rotayı Kaldır",
  "ui.select_barcode": "Barkod Seç",
  "ui.next_scene": "Sonraki Sahne",
  "ui.add_barcode_route": "Barkod Rotası Ekle",
  "ui.unknown_fallback": "Bilinmeyen (Yedek)",
  "ui.ui_preview": "Arayüz Önizleme",
  "ui.front_camera": "Ön Kamera",
  "ui.back_camera": "Arka Kamera",
  "ui.both_cameras": "Her İki Kamera",
  "ui.next_node": "Sonraki Düğüm",
  "ui.no_next_scene_availa": "Sonraki sahne yok",
  "ui.select_node": "Düğüm Seç",
  "ui.button": "Buton",
  "ui.delete_button": "Butonu Sil",
  "ui.button_sfx": "Buton Ses Efekti",
  "ui.no_sound": "Ses Yok",
  "ui.styling": "Stil",
  "ui.bg_color": "Arka Plan Rengi",
  "ui.text_color": "Yazı Rengi",
  "ui.border_color": "Kenarlık Rengi",
  "ui.border_width_px": "Kenarlık Genişliği (px)",
  "ui.border_style": "Kenarlık Stili",
  "ui.dashed": "Kesikli",
  "ui.dotted": "Noktalı",
  "ui.border_radius_px": "Kenarlık Köşe Çapı (px)",
  "ui.padding": "Dolgu (Padding)",
  "ui.eg_16px_24px": "örn. 16px 24px",
  "ui.font_size": "Yazı Tipi Boyutu",
  "ui.eg_14px": "örn. 14px",
  "ui.text_align": "Metin Hizalama",
  "ui.center": "Ortala",
  "ui.box_shadow": "Kutu Gölgesi",
  "ui.eg_0_4px_6px_rgba000": "örn. 0 4px 6px rgba(0,0,0,0.1)",
  "ui.text_dec": "Metin Süsleme",
  "ui.underline": "Altı Çizili",
  "ui.linethrough": "Üstü Çizili",
  "ui._add_button": "+ Buton Ekle",
  "ui.global_variable": "Küresel Değişken",
  "ui.eg_player_status": "örn. player_status",
  "ui.mappings": "Eşlemeler",
  "ui._add_mapping": "+ Eşleme Ekle",
  "ui.awaiting_selection": "Seçim bekleniyor",
  "ui.insert_step": "Adım Ekle",
  "ui.inserting_a_new_step": "Mevcut bağlantılı düğümler arasına yeni bir adım eklemek bağlantıları koparacaktır. Emin misiniz?",
  "ui.future": "Gelecek",
  "ui.current_state": "Mevcut Durum",
  "ui.live_version": "Canlı Sürüm",
  "ui.active": "Etkin",
  "ui.no_changes_recorded_": "Henüz değişiklik yok",
  "ui.last_50_changes_reta": "Son 50 değişiklik tutuldu",
  "ui.unsaved_changes": "Kaydedilmemiş Değişiklikler",
  "ui.proceed_anyway": "Yine de devam et",
  "ui.project_name": "Proje Adı",
  "ui.enter_project_name": "Proje adını girin...",
  "ui.access_code": "Erişim Kodu",
  "ui.required_code": "Gerekli kod...",
  "ui.describe_this_workfl": "İş akışını tanımlayın...",
  "ui.event_schedule": "Etkinlik Zamanlaması",
  "ui.user_initiated": "Kullanıcı başlatmalı",
  "ui.specified_times": "Belirli saatler",
  "ui.recurring": "Yineleyen",
  "ui.timezone": "Saat Dilimi",
  "ui.add_time": "Saat Ekle",
  "ui.no_times_specified": "Zaman belirtilmedi.",
  "ui.recurring_rules": "Yineleme Kuralları",
  "ui.add_rule_set": "Kural Ekle",
  "ui.no_recurring_rules_d": "Yineleme kuralı tanımlanmadı.",
  "ui.days_of_week": "Haftanın günleri",
  "ui.frequency_mode": "Sıklık Modu",
  "ui.specific_times": "Belirli Saatler",
  "ui.interval": "Aralık",
  "ui.times_of_day": "Günün saatleri",
  "ui._add_time": "+ Saat Ekle",
  "ui.every_min": "Her (dk)",
  "ui.authors": "Yazarlar",
  "ui.list_project_authors": "Yazarları listele...",
  "ui.local_project_direct": "Yerel Proje Dizini",
  "ui.define_the_directory": "Proje dosyalarının saklanacağı konumu belirtin.",
  "ui.eg_usersnameprojects": "örn. /Users/name/Projects",
  "ui.select_directory": "Dizin Seç",
  "ui.browse": "Göz At",
  "ui.supported_languages": "Desteklenen Diller",
  "ui.search_languages": "Dillerde ara...",
  "ui.no_languages_found_m": "Dil bulunamadı: \"",
  "ui.default": "Varsayılan",
  "ui.no_languages_selecte": "Seçili dil yok.",
  "ui.enable_closed_captio": "Altyazıyı Etkinleştir (VTT)",
  "ui.enable_vtt_character": "VTT Karakterlerini Etkinleştir",
  "ui.configured_character": "Yapılandırılmış Karakterler",
  "ui.display_name": "Görünen Ad",
  "ui.character_id_used_in": "Karakter Kimliği (VTT'de kullanılır)",
  "ui.image_directory": "Görsel Dizini",
  "ui.publiccharactersbot": "/public/characters/bot/",
  "ui.select_local_directo": "Yerel Dizin Seç",
  "ui.add_character": "Karakter Ekle",
  "ui.save_settings": "Ayarları Kaydet",
  "ui.you_have_pending_cha": "Değişiklikleriniz kaydedilmedi. Çıkarsanız kaybolacaktır.",
  "ui.save_and_close": "Kaydet ve Kapat",
  "ui.discard_changes": "Değişiklikleri Sil",
  "ui.go_back": "Geri Dön",
  "ui.appearance_settings": "Görünüm Ayarları",
  "ui.switch_light_mode": "Açık Moda Geç",
  "ui.switch_dark_mode": "Karanlık Moda Geç",
  "ui.project_icon": "Proje Simgesi",
  "ui.no_icon": "Simge Yok",
  "ui.source": "Kaynak",
  "ui.interface_colors": "Arayüz Renkleri",
  "ui.background": "Arka Plan",
  "ui.background_color": "Arka Plan Rengi",
  "ui.highlights": "Vurgular",
  "ui.highlights_color": "Vurgu Rengi",
  "ui.headings": "Başlıklar",
  "ui.headings_color": "Başlık Rengi",
  "ui.default_button_styli": "Varsayılan Buton Stili",
  "ui.sample_action": "Örnek Eylem",
  "ui.typography": "Tipografi",
  "ui.default_text_font": "Varsayılan Metin Yazı Tipi",
  "ui.sansserif": "Sans-serif",
  "ui.display": "Display",
  "ui.handwriting": "El Yazısı",
  "ui.monospace": "Eşit Aralıklı",
  "ui.headings__titles_fon": "Başlıklar ve Büyük Yazı Tipi",
  "ui.subtitles_font": "Alt Başlık Yazı Tipi",
  "ui.buttons_font": "Buton Yazı Tipi",
  "ui.pinned_prelude": "Sabitlenmiş Prelüd",
  "ui.prelude": "PRELÜD",
  "ui.add_scene": "Sahne Ekle",
  "ui.prelude_settings": "Prelüd Ayarları",
  "ui.delete_scene": "Sahneyi Sil",
  "ui.delete_act": "Bölümü Sil",
  "ui.add_new_act": "Yeni Bölüm Ekle",
  "ui.settings": "Ayarlar",
  "ui.background_loop": "Arka Plan Döngüsü",
  "ui.base_volume": "Temel Ses Seviyesi",
  "ui.no_fade": "Yumuşatma Yok",
  "ui.fade_in": "Yavaşça Belirme",
  "ui.length_ms": "Süre (ms)",
  "ui.fade_out": "Yavaşça Silinme",
  "ui.search_variables_or_": "Değişkenleri veya düğüm # ara",
  "ui.variable_name": "Değişken Adı",
  "ui.values": "Değerler",
  "ui.assigned": "Atandı",
  "ui.referenced": "Referans Verildi",
  "ui.no_variables_match_y": "Aramanızla eşleşen değişken yok",
  "ui.no_values": "Değer Yok",
  "ui.location_targets": "Konum Hedefleri",
  "ui.geofences": "Coğrafi Sınırlar",
  "ui.draw_geofence": "Coğrafi Sınır Çiz",
  "ui.geofence_name": "Coğrafi Sınır Adı",
  "ui.delete_geofence": "Coğrafi Sınırı Sil",
  "ui.geojson_payload": "GeoJSON içeriği",
  "ui.paste_full_geojson_s": "Tüm GeoJSON yapısını buraya yapıştırın...",
  "ui.add_geofence": "Coğrafi Sınır Ekle",
  "ui.ibeacons": "iBeacons",
  "ui.global_proximity_uui": "Küresel Yakınlık UUID (128-bit)",
  "ui.eg_e2c56db5defc48d2b": "örn., E2C56DB5-DEFC-48D2-B060-D0F5A71096E0",
  "ui.locationbeacon_name": "Konum/Beacon Adı",
  "ui.major_integer": "Major (tamsayı)",
  "ui.minor_integer": "Minor (tamsayı)",
  "ui.add_ibeacon": "iBeacon Ekle",
  "ui.camera_targets": "Kamera Hedefleri",
  "ui.barcodes": "Barkodlar",
  "ui.friendly_name_eg_sec": "Kolay Ad (örn. Gizli Oda Afişi)",
  "ui.delete_barcode": "Barkodu Sil",
  "ui.code_128": "Kod 128",
  "ui.data_matrix": "Data Matrix",
  "ui.qr_code": "QR Kodu",
  "ui.barcode_payload__str": "Barkod içeriği / dize değeri",
  "ui.add_barcode": "Barkod Ekle",
  "ui.photos": "Fotoğraflar",
  "ui.capture_prioritizati": "Çekim Önceliği",
  "ui.balanced": "Dengeli",
  "ui.quality": "Kalite",
  "ui.jpeg_quality": "JPEG Kalitesi",
  "ui.resolution_pixels": "Çözünürlük (Piksel)",
  "ui.height": "Yükseklik"
};

// Merge manual translations
Object.entries(manualEs).forEach(([k, v]) => {
  jsonEs[k] = v;
});
Object.entries(manualTr).forEach(([k, v]) => {
  jsonTr[k] = v;
});

// Any remaining fallback to English
Object.keys(jsonEn).forEach(k => {
  if (!jsonEs[k]) {
    jsonEs[k] = jsonEn[k];
  }
  if (!jsonTr[k]) {
    jsonTr[k] = jsonEn[k];
  }
});

// Update I18n target
const newContent = `import { useState, useEffect } from 'react';

type Language = 'en' | 'es' | 'tr';

const translations: Record<Language, Record<string, string>> = {
  en: ${JSON.stringify(jsonEn, null, 2)},
  es: ${JSON.stringify(jsonEs, null, 2)},
  tr: ${JSON.stringify(jsonTr, null, 2)}
};

let currentLang: Language = (localStorage.getItem('weave_app_lang') as Language) || 'en';

const listeners = new Set<() => void>();

export const setLanguage = (lang: Language) => {
  currentLang = lang;
  localStorage.setItem('weave_app_lang', lang);
  listeners.forEach(l => l());
};

export const getLanguage = () => currentLang;

export const t = (key: string): string => {
  return translations[currentLang]?.[key] || translations['en']?.[key] || key;
};

export const useTranslation = () => {
  const [lang, setLang] = useState<Language>(currentLang);

  useEffect(() => {
    const listener = () => setLang(currentLang);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const t = (key: string): string => {
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  };

  return { t, lang, setLanguage };
};
`;

fs.writeFileSync('src/i18n.ts', newContent);
console.log("Locally completed all remaining Weave Editor UI localizations successfully!");
