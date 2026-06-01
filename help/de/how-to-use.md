---
layout: layout.njk
title: Weave verwenden
---

Erstellen Sie immersive, interaktive Abenteuer in der realen Welt, indem Sie diesem strukturierten Design-Workflow folgen. Weave wurde entwickelt, um die Bereitstellung synchronisierter Audioerlebnisse zu unterstützen, die Gäste mit ihrer Umgebung und untereinander verbinden.

### Einführung ins Erlebnisdesign

Beim Erstellen eines Erlebnisses in Weave geht es darum, Aufmerksamkeit, Bewegung und Klang zu choreografieren. Unsere Benutzeroberfläche wurde entwickelt, um Ihnen dabei zu helfen, eine Erzählung zu organisieren, die sich im physischen Raum entfaltet und die Gäste fesselt, ohne sie an ihre Bildschirme zu binden.

### 1. Globale Einrichtung: Das Fundament

Bevor Sie einzelne Beats gestalten, ist es unerlässlich, die übergeordneten Parameter Ihres Projekts festzulegen.

#### Projekteinstellungen (Strg+P)
- **Zweck**: Definiert die Identität und das Kernverhalten Ihres Erlebnisses.
- **Möglichkeiten**: Legen Sie den Projekttitel, den Autor und die primäre Sprache fest. Dies bildet die Metadaten, die den Gästen angezeigt werden.
- **Einschränkungen**: Eine Änderung dieser Einstellungen mitten im Projekt führt nicht zum Verlust bestehender Inhalte, aber ein frühzeitig festgelegter, klarer Titel verhindert Verwirrung.

#### Erscheinungsbild (Strg+A)
- **Zweck**: Steuert die visuelle Ebene des Auslieferungssystems. Obwohl Weave darauf abzielt, die Augen in der physischen Welt zu halten, müssen die kurzen Momente, in denen Gäste mit der App interagieren, zu Ihrer Marke passen.
- **Möglichkeiten**: Konfigurieren Sie Themen, Primärfarben und Logo-Assets, die den Gästen beim Start des Erlebnisses oder bei wichtigen Entscheidungen angezeigt werden.
- **Einschränkungen**: Ziel ist eine ablenkungsfreie Benutzeroberfläche. Sie können keine tiefgehende, mehrseitige App-Navigation erstellen – der Fokus bleibt fest auf Audio und der physischen Welt.

#### Umgebungs-Setup: Zeitzonen & Zeitplanung
- **Zweck**: Stellt sicher, dass synchronisierte, geteilte Erlebnisse korrekt auf die lokale Realität abgebildet werden.
- **Möglichkeiten**: Legen Sie die Projektzeitzone fest, um den physischen Veranstaltungsort widerzuspiegeln. Verwenden Sie Zeitplanblöcke (entweder zu bestimmten Daten/Zeiten oder in wiederkehrenden Intervallen), um zu automatisieren, wann das Erlebnis verfügbar ist oder wann Live-Durchläufe stattfinden.
- **Einschränkungen**: Zeitzonen müssen genau sein, um ordnungsgemäße geplante Starts auf verschiedenen Teilnehmergeräten zu gewährleisten.

### 2. Die Reise organisieren: Akte und Szenen

Nachdem die Einstellungen vorgenommen wurden, gestalten Sie den Ablauf Ihrer Reise.

#### Akte
- **Zweck**: Akte dienen als Makrostruktur Ihrer Erzählung und ermöglichen es Ihnen, große Blöcke des Erlebnisses effektiv zu sequenzieren.
- **Möglichkeiten**: Verwenden Sie Akte, um wichtige physische Orte (z. B. „Die Große Halle“, „Der Garten“) oder narrative Kapitel (z. B. „Einleitung“, „Der Höhepunkt“) zu trennen.
- **Einschränkungen**: Akte verlaufen standardmäßig sequenziell. Sie können nach Abschluss nicht zu vorherigen Akten zurückspringen.

#### Szenen
- **Zweck**: Szenen sind die Mikro-Orte oder spezifischen Momente innerhalb eines Aktes.
- **Möglichkeiten**: Gruppieren Sie zusammengehörige interaktive Beats. Eine Szene kann ein einzelnes Exponat oder eine zeitgesteuerte kollaborative Herausforderung mit mehreren Teammitgliedern darstellen.
- **Einschränkungen**: Das Szenenmanagement muss fokussiert bleiben. Zu viele Szenen in einem Akt können die visuelle Zeitleiste übermäßig komplex machen.

### 3. Das Erlebnis gestalten: Nodes und Audio

Nodes sind die fundamentalen interaktiven Momente Ihres gemeinsamen Abenteuers.

#### Nodes hinzufügen
- **Zweck**: Nodes repräsentieren einen einzelnen Zustand in der Zeit – ein Audiostück, das abgespielt wird, einen Entscheidungspunkt oder einen Umgebungshinweis.
- **Möglichkeiten**: Ziehen Sie Nodes per Drag & Drop in Ihre Szenen. Wählen Sie Beispiel-Audio aus. Erstellen Sie Nodes, die Hintergrundambiente abspielen, während spezifische Dialoge ausgelöst werden.
- **Einschränkungen**: Ein Node ist ein eigenständiger Schritt. Wenn eine Audiodatei mehrere interaktive Berührungspunkte umfasst, sollte sie in diskrete Nodes aufgeteilt werden, die mit der physischen Bewegung synchronisiert sind.

#### Audio synchronisieren
- **Zweck**: Dies ist das Herzstück von Weave. Audio verbindet Menschen mit Orten.
- **Möglichkeiten**: Laden Sie Audiospuren hoch und weisen Sie sie Nodes zu. Nutzen Sie verschiedene Ebenen (Voice-over, Umgebung, Effekte), die Spannung aufbauen und die Aufmerksamkeit der Gäste auf bestimmte physische Objekte oder aufeinander lenken.
- **Einschränkungen**: Weave optimiert die Audioauslieferung, aber stellen Sie sicher, dass Ihre Dateien sauber bearbeitet und pegelmäßig ausgeglichen sind, bevor Sie sie importieren, um die besten Ergebnisse bei Feldtests zu erzielen.

### 4. Dynamische Interaktion: Routing und Variablen

Engagement erfordert Handlungsfreiheit. Sie können Pfade erstellen, die auf die Entscheidungen der Gäste reagieren.

#### Variablenverwaltung (Strg+V)
- **Zweck**: Ermöglicht es dem Erlebnis, sich an die Aktionen der Gäste zu „erinnern“.
- **Möglichkeiten**: Verfolgen Sie Punkte bei einer Schnitzeljagd, merken Sie sich frühere Dialogentscheidungen oder zeichnen Sie auf, welchen Pfad ein Team gewählt hat.
- **Einschränkungen**: Variablen sind derzeit einfache Schlüssel-Wert-Paare (Strings) und werden global über die aktuelle Sitzung hinweg ausgewertet.

#### Routing-Regeln festlegen
- **Zweck**: Legt fest, wie Gäste vom aktuellen Node zum nächsten Punkt der Reise gelangen.
- **Möglichkeiten**:
  - **Node zuweisen**: Nahtloser Übergang zum nächsten Track. Ideal für lineare Story-Segmente.
  - **Schaltflächen**: Bieten Sie den Gästen bewusste Entscheidungen an (z. B. „Die Tür untersuchen“, „Die Truhe öffnen“).
  - **Variabler Pfad**: Leiten Sie Gäste automatisch basierend auf früheren Aktionen weiter. (z. B. Wenn `has_key` wahr ist, leite zu „Node entsperren“).
- **Einschränkungen**: Vermeiden Sie „Sackgassen“. Stellen Sie sicher, dass alle benutzerdefinierten Routing-Netzwerke letztendlich in die Hauptzeitleiste zurückführen oder einen zufriedenstellenden Abschluss bieten.

### 5. Das gemeinsame Abenteuer abschließen

#### Ziel-Routing (Strg+T)
- **Zweck**: Bietet einen Überblick über die komplexen Verbindungen, die Sie hergestellt haben.
- **Möglichkeiten**: Überprüfen Sie, ob jeder Zweig korrekt verbunden ist und keine Pfade unterbrochen sind.

#### Der mobile Client & Vorschau
- **Zweck**: Erlebnisse müssen gefühlt werden, um verstanden zu werden.
- **Möglichkeiten**: Verwenden Sie die integrierte Vorschau, um den Erzählfluss zu proben, Variablenbedingungen zu testen und das Audio-Timing zu bestätigen.
- **Einschränkungen**: Die Desktop-Vorschau simuliert den Ablauf. Führen Sie immer eine Generalprobe am tatsächlichen physischen Veranstaltungsort durch, um Timing, Gehstrecken und Audio-Klarheit zu überprüfen.

### Tastenkürzel-Referenz

Beschleunigen Sie Ihren Workflow mit diesen Tastenkürzeln:

#### Bedienfelder
| Aktion | Tastenkürzel |
| :--- | :--- |
| **Projekteinstellungen** | <kbd>Strg</kbd> + <kbd>P</kbd> |
| **Erscheinungsbild** | <kbd>Strg</kbd> + <kbd>A</kbd> |
| **Variablen-Setup** | <kbd>Strg</kbd> + <kbd>V</kbd> |
| **Ziel-Routing-Übersicht** | <kbd>Strg</kbd> + <kbd>T</kbd> |
| **Projektprobleme** | <kbd>Strg</kbd> + <kbd>I</kbd> |
| **Versionsverlauf** | <kbd>Strg</kbd> + <kbd>H</kbd> |

#### Arbeitsbereich-Befehle
| Aktion | Tastenkürzel |
| :--- | :--- |
| **Aktives Modal schließen** | <kbd>Esc</kbd> |
| **Ausgewählten Node löschen** | <kbd>Entf</kbd> |
| **Node kopieren** | <kbd>Strg</kbd> + <kbd>C</kbd> / <kbd>Cmd</kbd> + <kbd>C</kbd> |
| **Node ausschneiden** | <kbd>Strg</g> + <kbd>X</kbd> / <kbd>Cmd</kbd> + <kbd>X</kbd> |
| **Mehrere Elemente auswählen** | <kbd>Umschalt</kbd> + <kbd>Linksklick</kbd> und <kbd>Umschalt</kbd> + <kbd>Klick+Ziehen</kbd> |
| **Schritt in der Historie rückgängig machen** | <kbd>Strg</kbd> + <kbd>&lt;</kbd> |
| **Schritt in der Historie wiederherstellen** | <kbd>Strg</kbd> + <kbd>&gt;</kbd> |
| **Aktuelles Projekt exportieren** | <kbd>Strg</kbd> + <kbd>E</kbd> |
| **Erlebnis testen/ausführen** | <kbd>Strg</kbd> + <kbd>R</kbd> |