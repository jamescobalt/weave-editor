---
layout: layout.njk
title: Esquemas JSON
---

Esta sección describe la estructura del archivo de proyecto de Weave.

### Metadatos del Proyecto

El objeto raíz del archivo JSON exportado.

| Propiedad | Tipo | Descripción |
| :--- | :--- | :--- |
| `projectName` | `string` | El nombre del proyecto. |
| `description` | `string` | Una breve sinopsis de la experiencia. |
| `accessCode` | `string` | Contraseña/código opcional para el acceso al proyecto. |
| `authors` | `string` | Créditos del creador o nombre del estudio. |
| `acts` | `Act[]` | Organización principal (Actos > Escenas > Nodos). |
| `selectedActId` | `string` | El ID del acto a cargar por defecto. |
| `projectScheduleType` | `string` | 'Iniciado por el usuario', 'Horarios específicos' o 'Recurrente'. |
| `projectTimezone` | `string` | El identificador de zona horaria IANA predeterminado (por ejemplo, 'America/New_York') para eventos específicos o recurrentes. |
| `projectLanguages` | `string[]` | Lista de códigos de configuración regional admitidos (por ejemplo, 'en-US', 'es-419'). |
| `projectCCEnabled` | `boolean` | Indica si el análisis de subtítulos está habilitado globalmente. |
| `projectCharactersEnabled` | `boolean` | Indica si los metadatos de simulación de caracteres VTT están habilitados globalmente. |
| `projectCharacters` | `Character[]` | Definiciones de configuración para identificadores, directorios y nombres de personajes. |
| `interfaceColors` | `object` | Configuración global del tema para la interfaz de usuario del reproductor. |
| `localProjectDirectory` | `string` | Ruta del sistema operativo donde se almacenan localmente los archivos del proyecto. |
| `projectTypography` | `object` | Familias de fuentes y pesos predeterminados para el proyecto. |
| `schemaVersion` | `string` | Versión del esquema técnico (por ejemplo, '2026.05.19'). |
| `version` | `string` | Identificador de la versión de compilación (AA.MM.DD.HH.mm). |

### Esquema de Acto

Los actos son los segmentos narrativos de nivel superior.

| Propiedad | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `uuid` | Identificador único para el acto. |
| `name` | `string` | Nombre de visualización del acto. |
| `displayImage` | `string` | Imagen de fondo para las transiciones de acto. |
| `scenes` | `Scene[]` | Escenas interactivas contenidas dentro de este acto. |

### Esquema de Escena

Las escenas organizan grupos de nodos narrativos y definen el contexto ambiental.

| Propiedad | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `uuid` | Identificador único para la escena. |
| `name` | `string` | Nombre de visualización de la escena. |
| `displayImage` | `string` | Medio de fondo predeterminado (imagen/video). |
| `backgroundLoop` | `string` | Pista de audio ambiental para la escena. |
| `fadeInEnabled` | `boolean` | Si se debe hacer un fundido de entrada al entrar en la escena. |
| `fadeOutEnabled` | `boolean` | Si se debe hacer un fundido de salida al salir de la escena. |
| `nodes` | `Node[]` | Los pasos narrativos dentro de esta escena. |

### Esquema de Nodo

Las unidades narrativas fundamentales que reproducen audio y gestionan el enrutamiento.

| Propiedad | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `uuid` | Identificador único para el nodo. |
| `title` | `string` | Nombre de visualización para el nodo. |
| `code` | `string` | Código de referencia corto (por ejemplo, A1-01). |
| `description` | `string` | Notas del director o descripción de la escena. |
| `duration` | `number` | Duración total del nodo en segundos. |
| `audioFile` | `string` | Ruta al archivo de audio predeterminado. |
| `audioFileLength` | `number` | Duración del archivo de audio en segundos. |
| `audioHold` | `number` | Retraso en ms después de que el audio termina antes del enrutamiento. |
| `backgroundVolume` | `number` | Escala de 0-100 para el audio de fondo. |
| `routingType` | `string` | 'Asignar Nodo', 'Botones' o 'Variable'. |
| `routingConfig` | `object` | Configuración específica del tipo (por ejemplo, lista de botones). |
| `audioFiles` | `object` | Anulaciones de archivos de audio localizados (clave-locale: ruta). |
| `displayImages`| `object` | Anulaciones de imágenes localizadas. |

### Colores de la Interfaz

Controla el tema visual en la vista previa móvil.

| Propiedad | Predeterminado | Propósito |
| :--- | :--- | :--- |
| `background` | `#09090b` | Color de fondo de la pantalla principal. |
| `highlights` | `#00E5FF` | Barras de progreso y estados activos. |
| `headings` | `#FFFFFF` | Color del título y texto importante. |
| `text` | `#A1A1AA` | Texto secundario e información de estado. |

### Estilo Global de Botones

Estilos compartidos para todos los botones de elección en la experiencia.

| Propiedad | Tipo | Predeterminado |
| :--- | :--- | :--- |
| `bgHex` | `string` | Color de fondo. |
| `labelHex` | `string` | Color del texto. |
| `borderHex` | `string` | Color del borde. |
| `borderWidth` | `number` | Ancho en píxeles. |
| `borderRadius` | `number` | Radio de la esquina en píxeles. |
| `padding` | `string` | Valores de relleno CSS (por ejemplo, "16px 24px"). |
| `fontSize` | `string` | Tamaño de fuente (por ejemplo, "14px"). |

### Historial de Versiones

<details open>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.28.04.15')">Esquema v26.05.28.04.15 (Más reciente)</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.28.04.15')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se introdujo la propiedad raíz `projectTimezone` para mantener zonas horarias IANA personalizadas (como America/New_York) para experiencias que utilizan horarios recurrentes o específicos.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.11.17')">Esquema v26.05.26.11.17</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.11.17')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se introdujo el parámetro de configuración de enrutamiento `waitForUserInput`, que permite a los autores pausar la ejecución del nodo indefinidamente hasta que una interacción explícita del usuario resuelva la secuencia, incluso si el recurso multimedia principal termina de transmitirse.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.05.05')">Esquema v26.05.26.05.05</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.05.05')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se introdujo `projectPhotoConfig` en los parámetros de manejo de la configuración raíz para la Priorización de Captura de imagen, algoritmos de compresión JPEG y tamaños de geometría de píxeles de salida. Se promovió un nuevo `routingType: 'Photo'` capaz de dictar los estados de la cámara y enrutar a los usuarios después de la captura. Se añadió la opción de superficies de visualización dinámicas que aprovechan las referencias `displayRecentNodePhotoId` en nodos posteriores para pintar imágenes capturadas previamente en la escena de destino.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.24.18.01')">Esquema v26.05.24.18.01</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.24.18.01')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se introdujo `projectBarcodes` globalmente, se añadió `Barcode` al array `routingType` de Nodo y se agregaron restricciones de enrutamiento de códigos de barras.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.23.07.54')">Esquema v26.05.23.07.54</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.23.07.54')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se introdujo la configuración de acto estándar `prelude` y se añadió `Wait for Scheduled Run` al array `routingType` de Nodo.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.22.04.10')">Esquema v26.05.22.04.10</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.22.04.10')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se introdujeron mapeos de telemetría para instalaciones físicas (`projectGeofences`, `projectIBeacons`, `projectIBeaconUUID`), y se amplió la definición de nodo para soportar formalmente los estados de evaluación de Geofence e iBeacon.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.26')">Esquema v26.05.20.05.26</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.26')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se introdujo el soporte de subtítulos a nivel de proyecto (`projectCCEnabled`) y referencias de archivos VTT de audio a nivel de nodo (`audioVttFile`, `audioVttFiles`).
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.15')">Esquema v26.05.20.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.15')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se amplió el esquema `projectTypography` para introducir mapeos de estilo dedicados para los encabezados de la interfaz, manteniendo una compatibilidad total con versiones anteriores.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.03.34')">Esquema v26.05.20.03.34</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.03.34')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se introdujeron las configuraciones `localProjectDirectory` y `projectTypography`. Esta actualización permite al editor rastrear la ruta de almacenamiento físico de los activos del proyecto y proporciona un control granular sobre las familias de fuentes y los pesos utilizados en toda la experiencia.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.05.15')">Esquema v26.05.19.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.05.15')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se introdujo el tipo de enrutamiento `End`. La opción `End` detiene el flujo de la experiencia, impidiendo la ejecución de cualquier nodo subsiguiente.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.03.45')">Esquema v26.05.19.03.45</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.03.45')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Gestión de estado extendida. Se introdujeron los campos `variableName` y `variableValue` dentro de `routingConfig` para eventos de "Asignar Nodo", permitiendo a los nodos establecer variables globales mientras se transiciona a la escena de destino.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.18.05.42')">Esquema v26.05.18.05.42</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.18.05.42')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Modelo de enrutamiento simplificado. Se eliminaron los tipos experimentales 'Link to External' y 'End Sequence' para mantener un flujo de trabajo más enfocado y fiable. Cada nodo ahora debe conducir explícitamente a otro nodo o esperar la interacción del usuario a través de botones.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.19')">Esquema v2026.05.19</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.19')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Definición de esquema en línea. Se refactorizó el Esquema JSON central (`/public/schemas/`) para proporcionar una definición en línea, completamente anidada (Actos > Escenas > Nodos) en lugar de usar `$defs` y `$ref`. Esto alinea más estrechamente la sintaxis del esquema con su jerarquía conceptual, eliminando la abstracción para facilitar los flujos de trabajo de análisis y validación.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.18')">Esquema v2026.05.18</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.18')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Cambio arquitectónico importante a una jerarquía completamente anidada. Los nodos narrativos ahora están directamente contenidos dentro de Escenas, que a su vez están contenidas dentro de Actos. Esto preserva la integridad relacional y simplifica el análisis para proyectos complejos.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.2.0')">Esquema v1.2.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.2.0')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Expansión del soporte multi-idioma (localización) para medios de visualización de Nodos y etiquetas de `NodeButton`. Incluye lógica de respaldo al idioma predeterminado cuando faltan activos localizados.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.1.0')">v1.1.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.1.0')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se añadieron metadatos de respaldo del proyecto (`interfaceColors`, `projectButtonStyling`, `projectIcon`) y soporte para tipos de enrutamiento narrativo dinámico. Incluye una ruta de actualización automatizada desde versiones anteriores.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.0.0')">v1.0.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.0.0')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Esquema inicial listo para producción con soporte integrado para el sitio de ayuda, configuraciones de estilo de botón personalizadas y mapeos de enrutamiento dinámico basados en variables.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('0.8.0')">v0.8.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('0.8.0')" title="Previsualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Se introdujo `routingType: 'Variable'` y la configuración `variableMappings` para el flujo narrativo condicional.
</details>