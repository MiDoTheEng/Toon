# Toon

Android app that makes vertical cartoon Shorts. The first screen is a grid of squares; each square shows a small live drawing of what it makes: stick-figure fight, cartoon story, explainer, moving text, marble race, shadow play, endless shape morph, and "draw anything".

- Every picture is drawn by code and depends only on its frame number, so the preview is exactly the saved video.
- «فكرة تانية» and all the editing work offline with no key. Gemini is called only when its button is pressed (one request; "draw anything" may use a second one to repair its own drawing).
- "Draw anything": Gemini writes the drawing code. It runs in a worker with no network, no page and no access to the phone.
- Made for YouTube Shorts: words and faces stay clear of the Shorts buttons, channel and title (a switch shows them over the preview), the film starts on the action, the end leads back into the first picture, and a thumbnail image is made with each video. One button opens YouTube with the video and copies its title.
- Videos: 1152×2048 (or 1080×1920) full frame, 30 fps, saved to Movies/Toon, with optional light effects and no music.

The drawing engine is in `app/src/main/assets/www`, the phone part in `app/src/main/java/app/toon`.

APK: GitHub Actions → latest run → Toon-apk.
