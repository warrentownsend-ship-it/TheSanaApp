# The Sana App — Project Notes

**Working Title:** The Sana App  
**Status:** Active Build (building step-by-step together)

## Vision
A personal, cloud-hosted browser virtual scrapbook created for a specific person (Sana), where:
- Photos, videos, notes, and gentle animations live inside framed single-page spreads
- Embedded music tracks play from a top-middle Winamp-style player while browsing
- Accessible from a cloud web address in any browser

## Completed Milestones
1. **Top-Middle Winamp-Style Music Player (`SANA AMP`)**
   - Docked at the top middle in a small windowshade bar by default, expands smoothly into a full classic deck with spectrum visualizer, seek bar, volume/mute, shuffle, repeat, 5-band real equalizer, and playlist.
   - Connected directly to **Firebase Storage** (`music/`) + **Cloud Firestore** (`tracks`) with Google Sign-In owner protection and public read/playback for anyone visiting the scrapbook.
2. **Framed Scrapbook Pages Stage (8 Pages)**
   - Positioned directly below the music player with Left (previous) and Right (next) arrow buttons placed strictly outside the frame.
   - All pages fit inside the fixed-aspect frame, and page-turn animations happen cleanly inside the clipped viewport so only one page is visible at a time after each turn.
3. **Page 1 — Sana's First Hello (April 28, 1994)**
   - Embeds the ultrasound video (`/assets/aistudio/SanaUltrasound_93962a8f.mp4`) surrounded by pastel streamers, top bunting, cute smiley stickers, and gently animated cartoon stuffed animals.
4. **Page 2 — Sana's Baptism (June 14, 2014)**
   - Painterly meandering river descending from clouds with trees dotting the curving banks, fading bluish-white top light veil, and framed baptism video (`/assets/aistudio/Copy_of_VID-20140614-00002_96e8aa92.mp4`).
5. **Page 3** — Reserved blank for future images.
6. **Page 4 — Sagwa (Interactive)**
   - Full-color Chinese palace courtyard with interactive Sagwa kitten (purrs, hops, talks), glowing hanging red lanterns, cherry blossom shower, paintable calligraphy scroll, and lotus pond ripples.
7. **Page 5 — Robotics Class (Interactive)**
   - Full-color high-school robotics lab with students coding on laptops, clickable robots & laptops, live whiteboard code readout, and command buttons (`drive()`, `spin()`, `lights()`, `dance()`).
8. **Page 6 — Sushi Making (Interactive)**
   - Warm sunlit Japanese sushi counter with clickable rice vinegar, sesame oil, soy sauce, pickled ginger, dipping dish indicator, and interactive bamboo rolling mat that turns into tap-to-eat sushi rolls.

## Topics to Build Next
1. **Page 3 Images & Pages 7–8** — Adding photos to Page 3 and designing Pages 7–8.
