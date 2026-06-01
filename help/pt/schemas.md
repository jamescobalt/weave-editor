---
layout: layout.njk
title: Esquemas JSON
---

Esta seção descreve a estrutura do arquivo de projeto do Weave.

### Metadados do Projeto

O objeto raiz do arquivo JSON exportado.

| Propriedade | Tipo | Descrição |
| :--- | :--- | :--- |
| `projectName` | `string` | O nome do projeto. |
| `description` | `string` | Uma breve sinopse da experiência. |
| `accessCode` | `string` | Senha/código opcional para acesso ao projeto. |
| `authors` | `string` | Créditos do criador ou nome do estúdio. |
| `acts` | `Act[]` | Organização principal (Atos > Cenas > Nós). |
| `selectedActId` | `string` | O ID do ato a ser carregado por padrão. |
| `projectScheduleType` | `string` | 'User initiated', 'Specified times' ou 'Recurring'. |
| `projectTimezone` | `string` | O identificador de fuso horário IANA padrão (ex: 'America/New_York') para eventos especificados ou recorrentes. |
| `projectLanguages` | `string[]` | Lista de códigos de localidade suportados (ex: 'en-US', 'es-419'). |
| `projectCCEnabled` | `boolean` | Indica se a análise de legendas está habilitada globalmente. |
| `projectCharactersEnabled` | `boolean` | Indica se os metadados de simulação de personagem VTT estão habilitados globalmente. |
| `projectCharacters` | `Character[]` | Definições de configuração para identificadores, diretórios e nomes de personagens. |
| `interfaceColors` | `object` | Configuração de tema global para a interface do player. |
| `localProjectDirectory` | `string` | Caminho do SO onde os arquivos do projeto estão armazenados localmente. |
| `projectTypography` | `object` | Famílias de fontes e pesos padrão para o projeto. |
| `schemaVersion` | `string` | Versão técnica do esquema (ex: '2026.05.19'). |
| `version` | `string` | Identificador da versão de build (AA.MM.DD.HH.mm). |

### Esquema de Ato

Atos são os segmentos narrativos de nível superior.

| Propriedade | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `uuid` | Identificador único para o ato. |
| `name` | `string` | Nome de exibição do ato. |
| `displayImage` | `string` | Imagem de fundo para transições de ato. |
| `scenes` | `Scene[]` | Cenas interativas contidas neste ato. |

### Esquema de Cena

Cenas organizam grupos de nós narrativos e definem o contexto ambiental.

| Propriedade | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `uuid` | Identificador único para a cena. |
| `name` | `string` | Nome de exibição da cena. |
| `displayImage` | `string` | Mídia de fundo padrão (imagem/vídeo). |
| `backgroundLoop` | `string` | Faixa de áudio ambiente para a cena. |
| `fadeInEnabled` | `boolean` | Se deve aplicar fade in ao entrar na cena. |
| `fadeOutEnabled` | `boolean` | Se deve aplicar fade out ao sair da cena. |
| `nodes` | `Node[]` | Os passos narrativos dentro desta cena. |

### Esquema de Nó

As unidades narrativas fundamentais que reproduzem áudio e gerenciam o roteamento.

| Propriedade | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `uuid` | Identificador único para o nó. |
| `title` | `string` | Nome de exibição para o nó. |
| `code` | `string` | Código de referência curto (ex: A1-01). |
| `description` | `string` | Notas do diretor ou descrição da cena. |
| `duration` | `number` | Duração total do nó em segundos. |
| `audioFile` | `string` | Caminho para o arquivo de áudio padrão. |
| `audioFileLength` | `number` | Comprimento do arquivo de áudio em segundos. |
| `audioHold` | `number` | Atraso em ms após o término do áudio antes do roteamento. |
| `backgroundVolume` | `number` | Escala de 0-100 para áudio de fundo. |
| `routingType` | `string` | 'Assign Node', 'Buttons' ou 'Variable'. |
| `routingConfig` | `object` | Configuração específica do tipo (ex: lista de botões). |
| `audioFiles` | `object` | Substituições de arquivos de áudio localizados (locale-key: caminho). |
| `displayImages`| `object` | Substituições de imagens localizadas. |

### Cores da Interface

Controla o tema visual na pré-visualização móvel.

| Propriedade | Padrão | Objetivo |
| :--- | :--- | :--- |
| `background` | `#09090b` | Cor de fundo da tela principal. |
| `highlights` | `#00E5FF` | Barras de progresso e estados ativos. |
| `headings` | `#FFFFFF` | Cor de títulos e textos importantes. |
| `text` | `#A1A1AA` | Texto secundário e informações de status. |

### Estilização Global de Botões

Estilos compartilhados para todos os botões de escolha na experiência.

| Propriedade | Tipo | Padrão |
| :--- | :--- | :--- |
| `bgHex` | `string` | Cor de fundo. |
| `labelHex` | `string` | Cor do texto. |
| `borderHex` | `string` | Cor da borda. |
| `borderWidth` | `number` | Largura em pixels. |
| `borderRadius` | `number` | Raio do canto em pixels. |
| `padding` | `string` | Valores de preenchimento CSS (ex: "16px 24px"). |
| `fontSize` | `string` | Tamanho da fonte (ex: "14px"). |

### Histórico de Versões

<details open>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.28.04.15')">Esquema v26.05.28.04.15 (Mais recente)</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.28.04.15')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduzida a propriedade raiz `projectTimezone` para persistir fusos horários IANA personalizados (como America/New_York) para experiências que utilizam agendamentos recorrentes ou especificados.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.11.17')">Esquema v26.05.26.11.17</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.11.17')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduzido o parâmetro de configuração de roteamento `waitForUserInput`, permitindo que autores pausem a execução do nó indefinidamente até que uma interação explícita do usuário resolva a sequência, mesmo que o ativo de mídia principal termine de ser reproduzido.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.05.05')">Esquema v26.05.26.05.05</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.05.05')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduzido `projectPhotoConfig` na configuração raiz, lidando com parâmetros para Priorização de Captura de imagem, algoritmos de compressão JPEG e tamanhos de geometria de pixel de saída. Promovido um novo `routingType: 'Photo'` capaz de ditar estados da câmera e rotear usuários após a captura. Adicionada a opção para superfícies de exibição dinâmicas, aproveitando referências `displayRecentNodePhotoId` em nós subsequentes para pintar imagens capturadas anteriormente na cena alvo.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.24.18.01')">Esquema v26.05.24.18.01</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.24.18.01')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduzido `projectBarcodes` globalmente, adicionado `Barcode` ao array `routingType` do Nó e adicionadas restrições de roteamento por código de barras.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.23.07.54')">Esquema v26.05.23.07.54</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.23.07.54')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduzida a configuração de ato padrão `prelude` e adicionado `Wait for Scheduled Run` ao array `routingType` do Nó.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.22.04.10')">Esquema v26.05.22.04.10</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.22.04.10')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduzidos mapeamentos de telemetria para instalações físicas (`projectGeofences`, `projectIBeacons`, `projectIBeaconUUID`) e expandida a definição de nó para suportar formalmente estados de avaliação de Geofence e iBeacon.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.26')">Esquema v26.05.20.05.26</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.26')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduzido suporte a legendas em nível de projeto (`projectCCEnabled`) e referências de arquivo VTT de áudio em nível de nó (`audioVttFile`, `audioVttFiles`).
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.15')">Esquema v26.05.20.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.15')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Expandido o esquema `projectTypography` para introduzir mapeamentos de estilo dedicados para `headings` da interface, mantendo total compatibilidade com versões anteriores.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.03.34')">Esquema v26.05.20.03.34</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.03.34')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduzidas as configurações `localProjectDirectory` e `projectTypography`. Esta atualização permite que o editor rastreie o caminho de armazenamento físico para ativos do projeto e fornece controle granular sobre as famílias e pesos de fontes usados em toda a experiência.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.05.15')">Esquema v26.05.19.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.05.15')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduzido o tipo de roteamento `End`. A opção `End` interrompe o fluxo da experiência, impedindo que quaisquer nós subsequentes sejam executados.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.03.45')">Esquema v26.05.19.03.45</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.03.45')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Gerenciamento de estado estendido. Introduzidos os campos `variableName` e `variableValue` dentro do `routingConfig` para eventos "Assign Node", permitindo que nós definam variáveis globais enquanto fazem a transição para a cena alvo.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.18.05.42')">Esquema v26.05.18.05.42</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.18.05.42')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Modelo de roteamento simplificado. Removidos os tipos experimentais 'Link to External' e 'End Sequence' para manter um fluxo de trabalho mais focado e confiável. Cada nó agora deve levar explicitamente a outro nó ou aguardar a interação do usuário via botões.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.19')">Esquema v2026.05.19</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.19')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Definição de esquema em linha. Refatorado o JSON Schema principal (`/public/schemas/`) para fornecer uma definição em linha e totalmente aninhada (Atos > Cenas > Nós) em vez de usar `$defs` e `$ref`. Isso alinha mais estreitamente a sintaxe do esquema com sua hierarquia conceitual, removendo a abstração para fluxos de trabalho de análise e validação mais fáceis.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.18')">Esquema v2026.05.18</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.18')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Mudança arquitetural importante para uma hierarquia totalmente aninhada. Nós narrativos agora estão contidos diretamente dentro de Cenas, que estão contidas dentro de Atos. Isso preserva a integridade relacional e simplifica a análise para projetos complexos.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.2.0')">Esquema v1.2.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.2.0')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Expansão do suporte a múltiplos idiomas (localização) para mídia de exibição de Nó e rótulos de NodeButton. Inclui lógica de fallback para o idioma padrão quando ativos localizados estão ausentes.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.1.0')">v1.1.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.1.0')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Adicionados metadados de backup de projeto (`interfaceColors`, `projectButtonStyling`, `projectIcon`) e suporte para tipos de roteamento narrativo dinâmico. Inclui um caminho de atualização automatizado de versões mais antigas.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.0.0')">v1.0.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.0.0')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Esquema inicial pronto para produção com suporte integrado ao site de ajuda, configurações personalizadas de estilo de botão e mapeamentos de roteamento dinâmico baseados em variáveis.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('0.8.0')">v0.8.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('0.8.0')" title="Pré-visualizar Esquema JSON">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduzidos `routingType: 'Variable'` e configuração `variableMappings` para fluxo narrativo condicional.
</details>