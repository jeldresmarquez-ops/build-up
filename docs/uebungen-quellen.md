# BUILD UP – Übungsprüfung und Quellen

Stand: 29.11.2026 · App-Version 2.3.0

## Original-Videos (seit 2.1.0)

Alle 18 Übungen zeigen den passenden Abschnitt aus den Original-YouTube-Videos. Die Videos werden **eingebettet** (über YouTube abgespielt, Host youtube-nocookie), nicht kopiert; ein Hinweis „YouTube · Kanal“ verlinkt das Original. Daten: `js/data/clips.js`, Player: `js/clip.js` (stumm, Endlosschleife des Abschnitts). Ohne Internet oder bei Fehlern erscheint automatisch der 3D-Avatar. Auf der Übungsseite kann man zwischen „Original-Video“ und „3D-Avatar“ wechseln.

| Übung | Video | Abschnitt |
|---|---|---|
| Kniebeugen | RenderFit dj5ddZWIYPA | 0:02–0:41 |
| Liegestütze | RenderFit | 1:08–1:36 |
| Ausfallschritte | RenderFit | 2:12–2:40 |
| Rumpfdrehung im Stand | RenderFit | 3:52–4:30 |
| Crunches | RenderFit | 4:57–5:25 |
| Unterarmstütz | RenderFit | 6:01–6:29 |
| Kniehebelauf | RenderFit | 6:47–7:15 |
| Hampelmann | Muscle Built W-Ku6viqTtg | 0:07–0:50 |
| Skater-Sprünge | Muscle Built (Skater hops) | 3:10–3:53 |
| Beckenheben | Muscle Built | 6:31–7:14 |
| Wandsitzen | Muscle Built | 8:33–9:16 |
| Mountain Climber | Muscle Built | 16:16–16:59 |
| Burpees | Muscle Built | 19:19–20:02 |
| Wadenheben | Muscle Built q5VTW62eLok | 8:35–9:18 |
| Erhöhte Liegestütze | Muscle Built q5VTW62eLok (Hände auf Stuhl) | 10:55–11:38 |
| Superman | Muscle Built q5VTW62eLok („Superman Hold“, gehaltene Variante) | 15:00–15:43 |
| Sit-ups | Muscle Built 3TGVqK9I2xc | 23:43–24:26 |
| Seitstütz | Muscle Built Lj9sXMNSOhk (eine Seite) | 5:32–6:15 |

Zeiten der ersten 13 Übungen: aus den lokalen Videodateien (Fitness1/Fitness2) anhand der eingeblendeten Übungs-Timer. Zeiten der letzten 5: aus den YouTube-Vorschaubildern (alle 5–10 s) und den eingeblendeten Timern berechnet. Alle 18 in der App angesehen und geprüft (v2.3.0).

## Technische Grundlage

- **Skelett:** `js/skeleton.js` – ein 3D-Skelett mit festen Knochenlängen (Becken, Lendenwirbel, Brustkorb, Hals, Kopf, Schultern, Ellbogen, Handgelenke, Hüften, Knie, Sprunggelenke, Füße). Arme und Beine werden mit Zwei-Knochen-IK und fester Beugerichtung berechnet. Hand-/Fußziele, Beugerichtungen und Fußrichtungen werden im Weltraum überblendet (keine Sprünge, kein Umklappen).
- **Bewegungen:** `js/data/moves.js` (alle 18 Übungen).
- **Avatar:** `js/avatar.js` (three.js), Stil nach Referenzbild „2 · Sportlicher Avatar“: petrolfarbenes Shirt, navy Shorts, navy Laufschuhe mit weißer Sohle und petrolfarbenen Schnürsenkeln, kurze dunkle Haare, neutrales Gesicht.
- **Automatische Prüfung:** `node scripts/audit-moves.mjs` – prüft bei 60 fps: Knochenlängen, Kontaktpunkte (Hände/Füße am Boden bzw. Kasten, Hände auf Oberschenkeln), Boden-Durchdringung, Gelenkwinkel (Überbeugung, falsche Beugerichtung des Knies), Sprünge zwischen Frames, Übergang Ende → Anfang, Hände/Knie im Rumpf. **Ergebnis: alle 18 Übungen bestanden.**

## Ursachen der alten Fehler (v1.9.0, gemessen)

| Problem | Beispiele |
|---|---|
| Hände/Füße erreichen Zielpunkt nicht (bis ~20 cm) | Skater-Sprung, Wandsitzen, Burpee, Hampelmann |
| Körperteile unter dem Boden | Beckenheben, Burpee, Liegestütz, Unterarmstütz |
| Sprünge bis 19 Einheiten/Frame | Burpee, Mountain Climber, Hampelmann |
| Knochenlängen ändern sich (bis 5 %) | Seitstütz, Rumpfdrehung |
| Ursache | flaches 2D-Modell, nachträglich in 3D „angehoben“, ohne Wirbelsäule, Gelenkgrenzen und Fußausrichtung |

## Pro Übung: Quelle und geprüfte Punkte

Geprüft wurden jeweils Ausgangsposition, Haltung (Rücken/Kopf/Arme/Beine), Bewegungsrichtung und -umfang, Endposition/Rückbewegung und häufige Fehler – soweit die Quelle sie beschreibt. **Demonstrationsvideos wurden pro Übung nicht angesehen** (nur Textbeschreibungen; das RenderFit-Video wurde früher nur für Ablauf und Stil gesichtet).

| Übung | Quelle(n) | Umsetzung / Korrekturen |
|---|---|---|
| Kniebeugen | [ACE Bodyweight Squat](https://www.acefitness.org/resources/everyone/exercise-library/135/bodyweight-squat/) | Füße etwas breiter als hüftbreit, Zehen leicht aus; Hüfte zurück und runter; Oberschenkel ~parallel; Fersen bleiben am Boden; Knie über den Zehen; Arme nach vorne zum Ausbalancieren (ACE nennt Hände seitlich als Start). |
| Ausfallschritte | [ACE Forward Lunge](https://www.acefitness.org/resources/everyone/exercise-library/94/forward-lunge/) | **Korrigiert:** echter Schritt nach vorne aus dem Stand (vorher statische Schrittstellung); vorderer Oberschenkel parallel, Schienbein leicht nach vorne; hinteres Knie Richtung Boden; Oberkörper aufrecht; Zurückdrücken mit dem vorderen Bein; abwechselnd. |
| Liegestütze | [ACE Push-Up](https://www.acefitness.org/resources/everyone/exercise-library/41/push-up/) | Hände schulterbreit unter den Schultern, flach am Boden; Körper gerade; Brust bis knapp über den Boden; Ellbogen ~45° nach hinten-außen; ganz hochdrücken. |
| Erhöhte Liegestütze | [NASM Incline Push-Up](https://www.nasm.org/resource-center/exercise-library/incline-push-up) | Hände auf Kasten, Körper gerade Linie; Brust bis kurz vor die Kante; Ellbogen ~45°. |
| Crunches | [Healthline – Crunches](https://www.healthline.com/health/exercise-fitness/how-to-do-crunches) | **Korrigiert:** Arme vor der Brust gekreuzt (Healthline: Hände hinter dem Kopf belasten den Nacken); nur Schulterblätter heben, unterer Rücken bleibt am Boden. Mayo-Clinic-Seite war nicht abrufbar (403). |
| Sit-ups | [StrengthLog – Sit-Up](https://www.strengthlog.com/?p=2313) | Knie ~90°, Füße am Boden, Hände vor der Brust; Oberkörper ganz nach vorne aufrollen, kontrolliert zurück. |
| Unterarmstütz | [ACE Front Plank](https://www.acefitness.org/resources/everyone/exercise-library/32/front-plank/) | Ellbogen unter den Schultern, Unterarme am Boden, Beine gestreckt auf Zehen; gerade Linie; Kopf in Verlängerung der Wirbelsäule. |
| Seitstütz | [ACE Side Plank](https://www.acefitness.org/resources/everyone/exercise-library/303/side-plank/) | Ellbogen unter der Schulter, Füße übereinander, gerade Linie Kopf–Fersen, oberer Arm zur Decke. ACE-Seite zeigt eine BOSU-Variante; die App zeigt die Bodenvariante. |
| Wandsitzen | [Physitrack – Wall sit](https://www.physitrack.com/exercise-library/how-to-perform-the-wall-sit-exercise) | Rücken und Gesäß an der Wand, Hüfte und Knie 90°, Knie über den Sprunggelenken, Füße schulterbreit, Zehen leicht aus. Armhaltung nicht beschrieben → Hände auf den Oberschenkeln. |
| Wadenheben | [ACE Standing Calf Raises – Wall](https://www.acefitness.org/resources/everyone/exercise-library/73/standing-calf-raises-wall/) | Knie gestreckt, Fersen heben, kurz halten, langsam senken. ACE nutzt Hände an der Wand; App zeigt freistehend. |
| Hampelmann | [NASM Jumping Jacks](https://www.nasm.org/resource-center/exercise-library/jumping-jacks) | Füße zusammen, Arme seitlich → Sprung, Beine auseinander, Arme über den Kopf, weich landen → zurück. |
| Burpees | [ACE Burpee](https://www.acefitness.org/resources/everyone/exercise-library/306/burpee/) | **Unsicherheit:** ACE beschreibt nur eine BOSU-Variante. Die App zeigt die übliche Standardform (Stand → Hocke mit Händen am Boden → Füße nach hinten in den Stütz → zurück → Strecksprung). Dafür keine geprüfte Primärquelle. |
| Mountain Climber | [Healthline (Abschnitt Mountain Climber)](https://www.healthline.com/health/exercise-fitness/how-to-do-crunches), [ACE 10-Minuten-Core-Workout](https://www.acefitness.org/resources/everyone/blog/5602/10-minute-core-workout/) | **Korrigiert:** Hüfte höher (Rumpf fest, etwa auf Schulterhöhe), Knie wird unter dem Körper Richtung Brust gezogen (vorher Knie durch den Boden), Arme bleiben still. NASM-Seite war nicht abrufbar (404). |
| Beckenheben | [ACE Glute Bridge](https://www.acefitness.org/resources/everyone/exercise-library/66/glute-bridge/) | Rückenlage, Knie gebeugt, Füße hüftbreit; Hüfte heben bis gerade Linie Schultern–Knie (nachgerechnet); kein Hohlkreuz; langsam senken. ACE-Seite nutzt einen Ball; App zeigt Bodenvariante. |
| Superman | [ACE Supermans](https://www.acefitness.org/resources/everyone/exercise-library/9/supermans/) | **Korrigiert:** Kopf bleibt in Verlängerung der Wirbelsäule (vorher angehoben); Arme und Beine nur wenige cm heben; kein starkes Hohlkreuz. |
| Kniehebelauf | [ACE 15-Minuten-Cardio](https://www.acefitness.org/resources/pros/expert-articles/5744/15-minute-cardio-workout-using-nontraditional-equipment/) | Auf der Stelle laufen, Knie bis Hüfthöhe, Arme gegengleich. NASM-Seite nicht abrufbar (404); nur kurze Beschreibung verfügbar. |
| Skater-Sprünge | [Physitrack – Lateral bounds/Skater Jumps](https://us.physitrack.com/home-exercise-video/skate-jumps) | Hüfte gebeugt, Knie leicht gebeugt; seitlich von einem Bein abspringen, weich auf dem anderen landen; freies Bein kreuzt hinten; Arme schwingen mit. |
| Rumpfdrehung im Stand | [Physitrack – Standing twisting](https://www.physitrack.com/exercise-library/how-to-perform-the-standing-twisting-exercise) | Füße hüftbreit, Knie leicht gebeugt, Rücken gerade, Hüfte bleibt nach vorne, Oberkörper und Kopf drehen mit. **Variante:** Physitrack schwingt einen Arm vor und einen zurück; die App zeigt (wie im Video/der App-Beschreibung) beide Arme nach vorne gestreckt. |

## Offene Punkte / Unsicherheiten

- Burpee: Standardform ohne geprüfte Primärquelle (ACE nur BOSU-Variante).
- Kniehebelauf, Mountain Climber: nur kurze Beschreibungen verfügbar (NASM-Seiten 404).
- Mehrere ACE-Seiten beschreiben Varianten mit Geräten (BOSU, Ball, Wand) – die App zeigt die Bodenvariante ohne Geräte.
- Demonstrationsvideos wurden pro Übung nicht angesehen.
- Der Avatar ist ein in Echtzeit gerenderter, vereinfachter 3D-Körper – nicht fotorealistisch wie das Referenzbild.

## Übungen mit Ausrüstung (seit 2.5.0)

14 Übungen in `js/data/exercises-gear.js` (Kurzhanteln, Kettlebell, Langhantel, Widerstandsband, Klimmzugstange, Stuhl/Bank, Hütchen, Springseil, Ball). Sie erscheinen in Trainings nur, wenn die passende Ausrüstung unter „Meine Ausrüstung“ markiert ist (`js/logic/gear.js`: eigenes Training „Mit meiner Ausrüstung“ + Tausch einzelner Übungen in den normalen Trainings).

- **Texte:** gängige Standardbeschreibungen; anders als bei den 18 Grundübungen **nicht** einzeln gegen Quellen geprüft.
- **Bilder:** noch keine Videos/Animationen – die App zeigt ein Platzhalterbild mit der benötigten Ausrüstung und die schriftliche Anleitung.
- **Foto-Erkennung:** MobileNet v1 (TensorFlow.js) direkt auf dem Gerät, Schwelle 20 %. Test mit Beispielfotos (Wikipedia): Kurzhanteln 76–79 %, Langhantel 97 %, Klimmzugstange 99 %, Fußball 55 %; Kettlebell, Hütchen, Widerstandsband nicht erkannt → werden von Hand angetippt.

## Weitere Übungen aus den Videos (seit 2.6.0)

25 neue Übungen in `js/data/exercises-more.js`, jeweils mit Original-Video-Abschnitt (`js/data/clips.js`). Zeiten aus den YouTube-Vorschaubildern (alle 5–10 s) und den eingeblendeten Timern berechnet und in der App angespielt.

- **Muscle Built q5VTW62eLok:** Hüftkreisen, Ausfallschritte rückwärts, Seitliche Ausfallschritte, Sumo-Kniebeugen, Trizeps-Dips am Boden, Schulter-Taps, Pike-Liegestütze, Beinheben, Russian Twists, Dead Bug, Anfersen, Kobra-Dehnung.
- **RenderFit U7yaej5qf4k:** Bicycle Crunches, Reverse Crunches.
- **RenderFit 1TlMp_uGP4k (Dehnen):** Kinn zur Brust, Katze-Kuh, Faden einfädeln, Kindhaltung, Vorbeuge im Sitzen, Knie zur Brust, Figur-4-Dehnung, Dehnung Beinrückseite, Drehdehnung im Liegen, Happy Baby, Beine an die Wand. Bei einseitigen Dehnungen zeigt das Video die erste Seite.
- Neues Training „Abend-Dehnen“ (12 Dehnungen, ohne Bewertungsfrage); Oberkörper-, Unterkörper- und Rumpf-Training haben mehr Übungen zur Auswahl.
- Texte: gängige Beschreibungen passend zum Video, nicht einzeln gegen Fachquellen geprüft.

## 3D-Avatar entfernt (seit 2.7.0)

Auf Wunsch gibt es den 3D-Avatar nicht mehr (Dateien avatar.js, skeleton.js, moves.js, figure2d.js, animations.js, three.js und das Prüfskript wurden gelöscht). Übungen zeigen nur noch das Original-Video. Ohne Internet erscheint eine Bildkarte „Das Video braucht eine Internetverbindung“; Übungen mit Ausrüstung ohne Video zeigen das Gerät. Die älteren Abschnitte oben zu Skelett und Animationsprüfung beschreiben den früheren Stand.
