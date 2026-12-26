# Known Issues & Limitations (v0.5.0)

1. **Not React Native/Expo yet.** The build environment cannot install packages. The app is a dependency-free PWA, and the TypeScript core (about 2,000 lines, no DOM) is ready to port.
2. **Item pictures are device emoji.** They look different across platforms, and a few newer emoji (🪇 🫘 🪥 🩲) may not show on older devices. Replace them with commissioned illustrations before native release.
3. **Speech uses device voices.** Quality varies, and many devices have no South African English voice. Devices only allow speech after the first touch, so the opening screen waits for the play button. Not yet tested on a physical iPhone or Android device. Recorded audio is planned.
4. **English only.** Afrikaans and isiZulu need human translation and review. No machine translation is shipped.
5. **No Makaton content** (by design, until licensed). Sign to Picture stays blocked.
6. **Storage:** localStorage is about 5 MB. Many photos in cards or personal stories can fill it. Move to IndexedDB/SQLite.
7. **iOS Safari** may clear data for sites that are not installed. Families should install to the Home Screen and make backups.
8. **The parent gate is a simple arithmetic question.** It keeps young children out, but it is not real security.
9. **Hosted preview limits:** in the Claude artifact viewer, printing, the microphone, service workers and plain downloads are blocked. The app offers copy-text and capability downloads instead. Everything works when the app is self-hosted.
10. **Story word highlighting** depends on browser speech events.
11. **Content needs specialist review**, especially Social Choices, Asking for Help and Safety Signs. The distractor answers (e.g. "Push them off") need review by SLTs, educators and safeguarding specialists.
12. **Tracing** checks that the dots are reached in order, not how neatly a letter is formed. That is intentional, so it never fails a child.
13. **Not yet audited** with screen readers or switch hardware, and not tested on low-end physical devices.
14. **Background music** is generated tones. Commissioned original music is planned.
15. **New support features need specialist review:** the sensory, body and chat cards, My Day, the timer and Regulate have not been checked by speech-language or autism specialists.
16. **The visual timer** only runs while the app is open. Phones may pause it when the screen locks, and it catches up when the app is opened again.
17. **Conditions guide:** the settings and tips for 43 conditions are general starting points written by the development team, not clinical advice, and need specialist review. There is no sign language, braille or eye-gaze support. "No confetti or movement" does not guarantee seizure safety. "Less food" hides the main food games only.
18. **Family signs** are kept in IndexedDB, are not in the encrypted backup, and are not checked for accuracy.
19. **Trademark/domain** checks for the name have not been done.
