// BUILD UP quote collection.
// English: exact wording as provided. German: natural translations (QUOTES_DE). No authors are attributed.
export const QUOTES = [
  'If you want to be the best, you have to do more than everyone else.',
  'Once you get serious about your goals, you will lose a lot of friends. That’s why a bus has 50 seats, but a Lambo only has 2.',
  'Sometimes you have to sacrifice your queen to win the game.',
  'How it feels when they hate me, but they keep watching my profile',
  'Don’t be scared to be alone, the sun is alone everyday and shines.',
  'Don’t break hearts, break the egos of those who think they’re better than you.',
  'Call me crazy but I will get everything I want in this life.',
  'The ones talking behind your back are usually the ones watching you the most.',
  'Winners don’t wait for motivation, they create it.',
  'No luck. Just hard work and discipline.',
  'Always Remember: You can only win when your mind is stronger than your emotions…',
  'Nothing feels better than watching yourself slowly become the best version of yourself.',
  'Do it alone. Stay silent. Keep working.',
  'Born normal. Forced to be the best.',
  'Don’t let anyone who hasn’t been in your shoes tell you how to tie your laces.',
  'A legend once said: Suffer now and live your life as a champion later.',
  'Not gifted with talent, but gifted with hunger.',
  'The best feeling is knowing you will comeback stronger.',
  'You’ve chosen this path. Now finish it.',
  'Reminder: Only ego will help you to achieve more than your potential.',
];

// German versions – same order (favourites are stored by position).
export const QUOTES_DE = [
  'Wenn du der Beste sein willst, musst du mehr tun als alle anderen.',
  'Wenn du deine Ziele ernst nimmst, verlierst du einige Freunde. Ein Bus hat 50 Plätze – ein Lambo nur zwei.',
  'Manchmal musst du deine Dame opfern, um das Spiel zu gewinnen.',
  'Dieses Gefühl, wenn sie dich hassen – aber trotzdem ständig dein Profil anschauen.',
  'Hab keine Angst, allein zu sein. Die Sonne ist auch allein – und scheint trotzdem jeden Tag.',
  'Brich keine Herzen. Brich das Ego derer, die glauben, sie wären besser als du.',
  'Nenn mich verrückt, aber ich hole mir alles, was ich in diesem Leben will.',
  'Die hinter deinem Rücken reden, schauen dir meistens am genauesten zu.',
  'Gewinner warten nicht auf Motivation – sie erschaffen sie.',
  'Kein Glück. Nur harte Arbeit und Disziplin.',
  'Denk immer dran: Du gewinnst nur, wenn dein Kopf stärker ist als deine Gefühle …',
  'Nichts fühlt sich besser an, als zuzusehen, wie du Schritt für Schritt die beste Version von dir wirst.',
  'Mach es allein. Bleib leise. Arbeite weiter.',
  'Normal geboren. Gezwungen, der Beste zu sein.',
  'Lass dir von niemandem, der nie in deinen Schuhen gelaufen ist, erklären, wie du sie binden sollst.',
  'Eine Legende hat mal gesagt: Leide jetzt – und lebe später wie ein Champion.',
  'Nicht mit Talent gesegnet, aber mit Hunger.',
  'Das beste Gefühl: zu wissen, dass du stärker zurückkommst.',
  'Du hast diesen Weg gewählt. Jetzt geh ihn zu Ende.',
  'Denk dran: Nur dein Ego bringt dich über dein Potenzial hinaus.',
];

import { lang } from '../i18n.js';

// Short BUILD UP messages (app copy, not quotes from people).
const MESSAGES_DE = {
  discipline: [
    'Disziplin heißt, das zu wählen, was du am meisten willst – nicht das, was du jetzt willst.',
    'Zieh es durch, auch an langsamen Tagen.',
    'Motivation vergeht. Gewohnheiten bleiben.',
    'Mach die Arbeit. Und morgen wieder.',
    'Du musst dich nicht bereit fühlen. Du musst anfangen.',
  ],
  training: [
    'Kleine Schritte. Große Ergebnisse.',
    'Eine Wiederholung mehr ist ein Schritt mehr.',
    'Trainiere für die Person, die du wirst.',
    'Erst saubere Technik. Dann kommt die Kraft.',
    'Zehn Minuten zählen auch.',
  ],
  consistency: [
    'Beständigkeit schlägt Intensität.',
    'Jedes Training ist ein Baustein. Bau weiter.',
    'Fortschritt ist leise. Bleib dran.',
    'Einen Tag verpassen, nie zwei.',
    'Die Routine ist die Belohnung.',
  ],
};

const MESSAGES_EN = {
  discipline: [
    'Discipline is choosing what you want most over what you want now.',
    'Show up, even on the slow days.',
    'Motivation fades. Habits stay.',
    'Do the work. Then do it again tomorrow.',
    'You don’t need to feel ready. You need to start.',
  ],
  training: [
    'Small steps. Big results.',
    'One more rep is one more step.',
    'Train for the person you are becoming.',
    'Good form first. Strength follows.',
    'Ten minutes still counts.',
  ],
  consistency: [
    'Consistency beats intensity.',
    'Every session is a brick. Keep building.',
    'Progress is quiet. Keep going.',
    'Miss one day, never two.',
    'The routine is the reward.',
  ],
};

export const MESSAGES = lang === 'de' ? MESSAGES_DE : MESSAGES_EN;
