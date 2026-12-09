---
title: Datenschutzerklärung
description: Was die offiziellen Libre Bots und diese Website über dich speichern, warum, wie lange und wie du es einsehen oder löschen kannst.
updated: "08-12-2026"
---

Diese Datenschutzerklärung zeigt, was die offiziellen Libre Bots und diese Website über dich speichern, warum, wie
lange wir es aufbewahren und wie du es einsehen oder löschen lassen kannst.

## Wer verantwortlich ist

Verantwortlich für die hier beschriebenen Daten ist Libre Bots, das Open-Source-Projekt, das die offiziellen Bots
entwickelt und betreibt. Damit sind wir Verantwortlicher im Sinne der DSGVO.

Schreib uns an [privacy@librebots.org](mailto:privacy@librebots.org), wenn du Fragen zu deinen Daten oder zu dieser
Datenschutzerklärung hast. An dieselbe Adresse kannst du Probleme mit einem Bot melden, auch Sicherheitslücken. Du
erreichst uns auch auf unserem [Discord-Server](https://discord.librebots.org/); poste dort bitte keine
personenbezogenen Daten.

## Wofür diese Erklärung gilt

- Die offiziellen Bots: die, deren `/info` Libre Bots als Betreiber nennt.
- Der Hub, der Dienst, der die Daten der offiziellen Bots speichert.
- Diese Website, librebots.org.

Der Code ist Open Source, also kann jeder eine eigene Kopie eines Bots betreiben. Für eine Kopie, die jemand anderes
betreibt, ist diese Person verantwortlich, nicht wir. `/info` und `/datenschutz` in dieser Kopie zeigen, wer sie
betreibt, wie man sie erreicht und wo ihre Datenschutzerklärung steht.

## Was jeder Bot speichert

Jeder offizielle Bot speichert Folgendes im Hub:

- **Zu jedem Server, auf dem er ist:** die ID des Servers, die Sprache, in der der Bot dort schreibt, die Zahl der
  Mitglieder und wann der Bot dem Server beigetreten ist und ihn verlassen hat.
- **Zu dir, während eine Löschung läuft:** Wenn du einen Bot bittest, deine Daten zu löschen, speichert er deine
  Nutzer-ID und den Zeitpunkt der Anfrage, bis die Löschung abgeschlossen ist. So läuft sie weiter, auch wenn der Bot
  neu startet.
- **Tageszahlen:** Einmal am Tag die Zahl der Server und Mitglieder für jeden Bot und für alle zusammen. Diese
  Einträge enthalten keine IDs und sagen nichts über einen einzelnen Server oder eine einzelne Person aus.

Wenn etwas schiefgeht, schreiben die Bots und der Hub eine Fehlermeldung in ihre Logs. Eine solche Meldung kann die ID
des betroffenen Servers, Nutzers oder der betroffenen Nachricht enthalten.

## Was LibreStarboard speichert

LibreStarboard kopiert Nachrichten, die genug Reaktionen bekommen, in einen Board-Kanal. Dafür speichert es:

- **Zu jeder Nachricht, die aufs Board kommt:** die IDs der Nachricht, ihres Kanals und ihres Autors, die Zahl der
  Reaktionen dafür und dagegen und die IDs ihres Posts auf dem Board.
- **Zu jedem Server:** die Starboard-Einstellungen, etwa den Board-Kanal, die Emojis, die zählen, und wie Posts
  aussehen, und die Entscheidungen von Moderatoren zu einzelnen Nachrichten, etwa sie einzufrieren oder vom Board zu
  nehmen.
- **Posts, die noch gelöscht werden müssen:** die Kanal- und Nachrichten-IDs von Board-Posts, die der Bot noch löschen
  muss, zum Beispiel nachdem jemand seine Daten gelöscht hat.

LibreStarboard speichert nie Text, Bilder oder Dateien einer Nachricht. Ein Post auf dem Board ist eine normale
Discord-Nachricht im Board-Kanal des Servers, also speichert Discord ihn, nicht wir. Wenn du deine Daten löschst,
löscht der Bot auch die Posts deiner Nachrichten.

## Was die Bots lesen, aber nicht speichern

Discord schickt den Bots Ereignisse, und manche davon enthalten personenbezogene Daten. Die Bots nutzen, was sie im
Moment brauchen, und speichern den Rest nicht.

- **Nachrichteninhalt:** Um einen Post zu bauen, liest LibreStarboard die Nachricht, die aufs Board kommt: ihren
  Text, ihren Autor, Bilder, Dateien und die Nachricht, auf die sie antwortet. Hat ein Server das erneute Hochladen
  von Anhängen eingeschaltet, lädt der Bot die Dateien herunter und in den Post hoch. Dabei hält er sie nur im
  Arbeitsspeicher.
- **Reaktionen:** Um die Reaktionen auf eine Nachricht zu zählen, liest LibreStarboard, wer reagiert hat, damit jede
  Person nur einmal zählt. Es speichert nur die Summen.
- **Serverdetails:** Solange ein Bot läuft, hält er im Arbeitsspeicher, was Discord ihm über einen Server mitteilt,
  etwa Kanäle, Rollen, Emojis und die Mitglieder, die er gesehen hat. Nach einem Neustart des Bots ist das weg.

## Warum wir das dürfen

Nach der DSGVO dürfen wir personenbezogene Daten nur auf einer Rechtsgrundlage verarbeiten. Wir stützen uns auf zwei.

- **Um den Dienst bereitzustellen (Art. 6 Abs. 1 lit. b DSGVO).** Wenn ein Server einen Bot hinzufügt und seine
  Mitglieder ihn nutzen, speichern wir, was der Bot für seine Aufgabe braucht: die Einstellungen des Servers, welche
  Nachrichten auf seinem Board sind, und eine Löschanfrage, bis sie ausgeführt ist.
- **Berechtigte Interessen (Art. 6 Abs. 1 lit. f DSGVO).** Manche Personen haben den Bot nie selbst gewählt, etwa
  wer eine Nachricht geschrieben hat, die aufs Board kommt. Bei ihnen stützen wir uns auf das Interesse des Servers
  und unser eigenes, das Board zu betreiben, das der Server eingerichtet hat. Auf berechtigte Interessen stützen wir
  uns auch, um Fehlerlogs zu führen, damit wir Fehler beheben können, um Server und Mitglieder zu zählen, damit wir
  wissen, wie die Bots genutzt werden, und um diese Website an deinen Browser auszuliefern. Wir nutzen dafür nicht
  mehr Daten als nötig und nichts davon für Werbung oder Profiling.

Verarbeitungen, die auf berechtigten Interessen beruhen, kannst du jederzeit widersprechen (Art. 21 DSGVO); siehe
[Deine Rechte](#deine-rechte).

## Wo deine Daten gespeichert sind

Die Bots, der Hub mit seiner Datenbank und diese Website laufen auf unserem eigenen Server in Deutschland. Die
Datenbank ist verschlüsselt gespeichert. Wir nutzen keinen Cloud-Anbieter und keinen anderen Dienst, der Daten in
unserem Auftrag verarbeitet (Auftragsverarbeiter).

## Wer deine Daten erhält

Niemand. Wir verkaufen deine Daten nicht, teilen sie nicht und geben sie nicht weiter, und niemand verarbeitet sie in
unserem Auftrag.

Discord ist ein eigener Verantwortlicher. Was du auf Discord tust, auch die Posts, die ein Bot dort sendet, fällt
unter die [Datenschutzrichtlinie von Discord](https://discord.com/privacy).

## Wie lange wir deine Daten speichern

- **Solange der Bot sie braucht:** Die Einstellungen eines Servers und seine Starboard-Einträge bleiben, solange der
  Bot auf dem Server ist.
- **30 Tage, nachdem ein Bot einen Server verlassen hat:** Dann löschen wir alles, was der Bot über diesen Server
  gespeichert hat.
- **Sofort, wenn du es verlangst:** wenn du deine Daten löschst oder der Eigentümer eines Servers die Daten des
  Servers mit `/datenschutz` löscht. Das Löschen deiner Daten läuft im Hintergrund und dauert meist ein paar Minuten.
- **Löschanfragen** entfernen wir, sobald die Löschung abgeschlossen ist.
- **Fehlerlogs** bewahren wir nur so lange auf, wie wir sie brauchen, um den Fehler zu finden und zu beheben.
- **Tageszahlen** enthalten keine personenbezogenen Daten, und wir behalten sie.
- **Wenn wir einen Bot nicht mehr betreiben,** löschen wir seine Daten.

## Deine Rechte

Nach der DSGVO hast du das Recht auf:

- Auskunft über die Daten, die wir über dich speichern (Art. 15), und eine Kopie davon (Datenübertragbarkeit,
  Art. 20),
- Berichtigung falscher Daten (Art. 16),
- Löschung deiner Daten (Art. 17),
- Einschränkung ihrer Verarbeitung (Art. 18),
- Widerspruch gegen Verarbeitungen, die auf berechtigten Interessen beruhen (Art. 21).

Am schnellsten geht es mit `/datenschutz` in jedem der Bots. Der Befehl zeigt, was der Bot über dich speichert,
gezählt nach Art, und bietet:

- **Meine Daten exportieren:** eine Datei mit allem, was der Bot über dich speichert.
- **Meine Daten löschen:** löscht sie auf jedem Server, nachdem du zur Bestätigung deinen Nutzernamen eingegeben
  hast. Bei LibreStarboard gehören dazu auch die Board-Posts deiner Nachrichten.
- **Daten dieses Servers löschen:** nur für den Eigentümer des Servers. Löscht die Einstellungen des Servers und alles
  andere, was der Bot über den Server speichert, nachdem der Eigentümer den Namen des Servers eingegeben hat. Die
  Nachrichten des Bots bleiben.

Eine Löschung lässt sich nicht rückgängig machen. Exportiere deine Daten also vorher, wenn du eine Kopie willst. Die
[Dokumentation](/de/docs/getting-started/every-bot/#privacy) erklärt den Befehl genauer.

Für alles, was `/datenschutz` nicht abdeckt, schreib an [privacy@librebots.org](mailto:privacy@librebots.org). Wir
können dich bitten, über dein Discord-Konto zu bestätigen, dass es deine Daten sind.

Du hast außerdem das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO), insbesondere
in dem EU-Staat, in dem du lebst oder arbeitest oder in dem deiner Ansicht nach gegen das Recht verstoßen wurde.

## Diese Website

[//]: # "Zugriffslogs: diesen Punkt ändern, wenn der Reverse Proxy anfängt, IP-Adressen zu protokollieren."

- **Keine Cookies,** keine Analyse und kein Tracking.
- **Keine Anfragen an andere Seiten:** Schriften, Bilder und Skripte kommen alle von unserem eigenen Server. Links zu
  Discord und GitHub führen dich auf diese Seiten, die eigene Datenschutzerklärungen haben.
- **Die Seitenleiste der Dokumentation** merkt sich im Session Storage deines Browsers, welche Gruppen du aufgeklappt
  hast. Das verlässt deinen Browser nie und ist weg, wenn du den Tab schließt.
- **Deine IP-Adresse:** Dein Browser sendet sie mit jeder Anfrage, und unser Server braucht sie, um dir die Seite
  zurückzuschicken.
- **Zugriffslogs:** Unser Server speichert keine IP-Adressen in seinen Logs.

## Änderungen an dieser Erklärung

Das Datum oben zeigt, wann diese Datenschutzerklärung zuletzt geändert wurde. Wichtige Änderungen kündigen wir auf
unserem [Discord-Server](https://discord.librebots.org/) an. Alle früheren Fassungen findest du in der
[Versionsgeschichte der Website auf GitHub](https://github.com/libre-bots/web/commits/main/site/src/content/legal).
