---
layout: layout.njk
title: Schémas JSON
---

Cette section décrit la structure du fichier de projet Weave.

### Métadonnées du projet

L'objet racine du fichier JSON exporté.

| Propriété | Type | Description |
| :--- | :--- | :--- |
| `projectName` | `string` | Le nom du projet. |
| `description` | `string` | Un bref synopsis de l'expérience. |
| `accessCode` | `string` | Mot de passe/code optionnel pour l'accès au projet. |
| `authors` | `string` | Crédits des créateurs ou nom du studio. |
| `acts` | `Act[]` | Organisation principale (Actes > Scènes > Nœuds). |
| `selectedActId` | `string` | L'ID de l'acte à charger par défaut. |
| `projectScheduleType` | `string` | 'User initiated', 'Specified times', ou 'Recurring'. |
| `projectTimezone` | `string` | L'identifiant de fuseau horaire IANA par défaut (ex: 'America/New_York') pour les événements spécifiés ou récurrents. |
| `projectLanguages` | `string[]` | Liste des codes de langue pris en charge (ex: 'en-US', 'es-419'). |
| `projectCCEnabled` | `boolean` | Indique si l'analyse des sous-titres est activée globalement. |
| `projectCharactersEnabled` | `boolean` | Indique si les métadonnées de simulation de personnage VTT sont activées globalement. |
| `projectCharacters` | `Character[]` | Configurations pour les identifiants, répertoires et noms des personnages. |
| `interfaceColors` | `object` | Configuration globale du thème pour l'interface du lecteur. |
| `localProjectDirectory` | `string` | Chemin système où les fichiers du projet sont stockés localement. |
| `projectTypography` | `object` | Familles de polices et graisses par défaut pour le projet. |
| `schemaVersion` | `string` | Version technique du schéma (ex: '2026.05.19'). |
| `version` | `string` | Identifiant de version de build (AA.MM.JJ.HH.mm). |

### Schéma d'Acte

Les actes sont les segments narratifs de haut niveau.

| Propriété | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | Identifiant unique de l'acte. |
| `name` | `string` | Nom d'affichage de l'acte. |
| `displayImage` | `string` | Image d'arrière-plan pour les transitions d'acte. |
| `scenes` | `Scene[]` | Scènes interactives contenues dans cet acte. |

### Schéma de Scène

Les scènes organisent des groupes de nœuds narratifs et définissent le contexte environnemental.

| Propriété | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | Identifiant unique de la scène. |
| `name` | `string` | Nom d'affichage de la scène. |
| `displayImage` | `string` | Média d'arrière-plan par défaut (image/vidéo). |
| `backgroundLoop` | `string` | Piste audio d'ambiance pour la scène. |
| `fadeInEnabled` | `boolean` | Indique s'il faut effectuer un fondu à l'entrée de la scène. |
| `fadeOutEnabled` | `boolean` | Indique s'il faut effectuer un fondu à la sortie de la scène. |
| `nodes` | `Node[]` | Les étapes narratives au sein de cette scène. |

### Schéma de Nœud

Les unités narratives fondamentales qui diffusent l'audio et gèrent le routage.

| Propriété | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | Identifiant unique du nœud. |
| `title` | `string` | Nom d'affichage du nœud. |
| `code` | `string` | Code de référence court (ex: A1-01). |
| `description` | `string` | Notes du réalisateur ou description de la scène. |
| `duration` | `number` | Durée totale du nœud en secondes. |
| `audioFile` | `string` | Chemin vers le fichier audio par défaut. |
| `audioFileLength` | `number` | Longueur du fichier audio en secondes. |
| `audioHold` | `number` | Délai en ms après la fin de l'audio avant le routage. |
| `backgroundVolume` | `number` | Échelle de 0 à 100 pour l'audio d'arrière-plan. |
| `routingType` | `string` | 'Assign Node', 'Buttons', ou 'Variable'. |
| `routingConfig` | `object` | Configuration spécifique au type (ex: liste de boutons). |
| `audioFiles` | `object` | Remplacements de fichiers audio localisés (locale-key: chemin). |
| `displayImages`| `object` | Remplacements d'images localisés. |

### Couleurs de l'interface

Contrôle le thème visuel dans la prévisualisation mobile.

| Propriété | Défaut | Usage |
| :--- | :--- | :--- |
| `background` | `#09090b` | Couleur d'arrière-plan principale de l'écran. |
| `highlights` | `#00E5FF` | Barres de progression et états actifs. |
| `headings` | `#FFFFFF` | Couleur des titres et textes importants. |
| `text` | `#A1A1AA` | Texte secondaire et informations d'état. |

### Style global des boutons

Styles partagés pour tous les boutons de choix dans l'expérience.

| Propriété | Type | Défaut |
| :--- | :--- | :--- |
| `bgHex` | `string` | Couleur d'arrière-plan. |
| `labelHex` | `string` | Couleur du texte. |
| `borderHex` | `string` | Couleur de la bordure. |
| `borderWidth` | `number` | Largeur en pixels. |
| `borderRadius` | `number` | Rayon des coins en pixels. |
| `padding` | `string` | Valeurs de remplissage CSS (ex: "16px 24px"). |
| `fontSize` | `string` | Taille de la police (ex: "14px"). |

### Historique des versions

<details open>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.28.04.15')">Schéma v26.05.28.04.15 (Dernière)</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.28.04.15')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduction de la propriété racine `projectTimezone` pour conserver les fuseaux horaires IANA personnalisés (tels que America/New_York) pour les expériences utilisant des plannings récurrents ou spécifiés.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.11.17')">Schéma v26.05.26.11.17</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.11.17')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduction du paramètre de configuration de routage `waitForUserInput`, permettant aux auteurs de suspendre l'exécution du nœud indéfiniment jusqu'à ce qu'une interaction utilisateur explicite résolve la séquence, même si le média principal a fini d'être diffusé.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.05.05')">Schéma v26.05.26.05.05</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.05.05')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduction de `projectPhotoConfig` dans la configuration racine, gérant les paramètres de priorité de capture d'image, les algorithmes de compression JPEG et les dimensions géométriques des pixels en sortie. Promotion d'un nouveau `routingType: 'Photo'` capable de dicter les états de la caméra et de diriger les utilisateurs après la capture. Ajout de l'option pour des surfaces d'affichage dynamiques exploitant les références `displayRecentNodePhotoId` sur les nœuds suivants pour afficher les images précédemment capturées sur la scène cible.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.24.18.01')">Schéma v26.05.24.18.01</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.24.18.01')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduction globale de `projectBarcodes`, ajout de `Barcode` au tableau `routingType` des nœuds, et ajout de contraintes de routage par code-barres.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.23.07.54')">Schéma v26.05.23.07.54</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.23.07.54')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduction de la configuration d'acte standard `prelude` et ajout de `Wait for Scheduled Run` au tableau `routingType` des nœuds.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.22.04.10')">Schéma v26.05.22.04.10</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.22.04.10')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduction de mappages de télémétrie pour les installations physiques (`projectGeofences`, `projectIBeacons`, `projectIBeaconUUID`), et extension de la définition de nœud pour prendre officiellement en charge les états d'évaluation Geofence et iBeacon.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.26')">Schéma v26.05.20.05.26</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.26')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduction du support des sous-titres au niveau du projet (`projectCCEnabled`) et des références de fichiers VTT audio au niveau du nœud (`audioVttFile`, `audioVttFiles`).
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.15')">Schéma v26.05.20.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.15')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Extension du schéma `projectTypography` pour introduire des mappages de style dédiés pour les `headings` de l'interface, tout en maintenant une compatibilité ascendante complète.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.03.34')">Schéma v26.05.20.03.34</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.03.34')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduction des paramètres `localProjectDirectory` et `projectTypography`. Cette mise à jour permet à l'éditeur de suivre le chemin de stockage physique des ressources du projet et offre un contrôle granulaire sur les familles de polices et les graisses utilisées dans toute l'expérience.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.05.15')">Schéma v26.05.19.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.05.15')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduction du type de routage `End`. L'option `End` arrête le flux de l'expérience, empêchant l'exécution de tout nœud ultérieur.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.03.45')">Schéma v26.05.19.03.45</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.03.45')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Extension de la gestion d'état. Introduction des champs `variableName` et `variableValue` dans `routingConfig` pour les événements "Assign Node", permettant aux nœuds de définir des variables globales lors de la transition vers la scène cible.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.18.05.42')">Schéma v26.05.18.05.42</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.18.05.42')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Simplification du modèle de routage. Suppression des types expérimentaux 'Link to External' et 'End Sequence' pour maintenir un flux de travail plus ciblé et fiable. Chaque nœud doit désormais mener explicitement à un autre nœud ou attendre une interaction utilisateur via des boutons.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.19')">Schéma v2026.05.19</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.19')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Définition de schéma en ligne. Refactorisation du schéma JSON principal (`/public/schemas/`) pour fournir une définition imbriquée complète (Actes > Scènes > Nœuds) au lieu d'utiliser `$defs` et `$ref`. Cela aligne plus étroitement la syntaxe du schéma avec sa hiérarchie conceptuelle, supprimant l'abstraction pour faciliter les flux de travail d'analyse et de validation.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.18')">Schéma v2026.05.18</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.18')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Changement architectural majeur vers une hiérarchie entièrement imbriquée. Les nœuds narratifs sont désormais directement contenus dans les Scènes, qui sont elles-mêmes contenues dans les Actes. Cela préserve l'intégrité relationnelle et simplifie l'analyse pour les projets complexes.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.2.0')">Schéma v1.2.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.2.0')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Expansion du support multilingue (localisation) pour les médias d'affichage des nœuds et les étiquettes des boutons de nœuds. Inclut une logique de secours vers la langue par défaut lorsque les ressources localisées sont manquantes.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.1.0')">v1.1.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.1.0')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Ajout de métadonnées de sauvegarde de projet (`interfaceColors`, `projectButtonStyling`, `projectIcon`) et prise en charge des types de routage narratif dynamiques. Inclut un chemin de mise à niveau automatisé depuis les anciennes versions.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.0.0')">v1.0.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.0.0')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Schéma initial prêt pour la production avec support intégré du site d'aide, configurations de style de bouton personnalisées et mappages de routage dynamiques basés sur des variables.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('0.8.0')">v0.8.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('0.8.0')" title="Prévisualiser le schéma JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduction de `routingType: 'Variable'` et de la configuration `variableMappings` pour un flux narratif conditionnel.
</details>