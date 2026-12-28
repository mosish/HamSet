# Phase 0 · HamSet-HD exercise media

HD clips autoplay muted and loop. Tap the video to pause or resume. HamSet stills cover unavailable clips. The 360° viewer is disabled. Change models in mobile/display.json and rebuild to restore it.

The exercise player, session, library and swap dialog no longer load the old Planfit MP4s or their external animation and alternative links. Existing planfit:slug identifiers and instructions remain compatible with saved workouts. No new exercise models were synthesized. The original 73 native exercises retain their own models. A linked entry can reuse the same model where an exact relationship exists.

## What was checked

- 648 original slug-to-file mappings joined the source manifest by string ID. Comparing the old video and GIF at the first frame, one third and two thirds gave minimum grayscale frame correlation 0.955 at 96 × 54. This checks video identity, not expert validation of every exercise label.
- 36 additional named exercises were selected from unused HD IDs by name and preview review. Native matches include 18 previously unlinked exercises and three overrides for a single-arm shoulder press, static plank and standing lateral stretch. See [the mapping](../mobile/hd.matches.json).
- Of 715 default entries, 702 have motion and 13 are illustration-only. The optional extended catalog can still show text-only entries. Several entries share an animation. The bundle includes 694 unique 720p files including alternate original variants. Duration and first-frame comparisons passed for all 694 against the GIF masters. The minimum resized grayscale correlation was 0.99993.
- 20 previously bundled exercises retain inline HD playback. Other animations are served on demand. Downloading the full package for self-hosting is distinct from caching every animation on an installed phone.
- Alternatives use the local category, movement family and equipment. Up to three appear initially. گزینه‌های بیشتر expands additional choices. During replacement, already scheduled exercises and incompatible options are filtered. A short list is intentional when no further candidates qualify.

## Needs an exact source match

| Native ID | Exercise |
|---|---|
| 0 | Three-quarter sit-up |
| 50 | Barbell glute bridge |
| 224 | Alternating dumbbell curl |
| 226 | Neutral-grip dumbbell bench press |
| 310 | Groin and back stretch |
| 484 | Narrow-stance hack squat |
| 490 | Oblique crunch with legs supported |
| 491 | Floor oblique crunch |
| 536 | Overhead stretch with interlocked fingers |
| 581 | Close and wide push-up |
| 614 | Rocking standing calf raise |
| 756 | Squat with plate movers |
| 859 | Upper back stretch |

## Build and test

Use the original HamSet-HD folder with its manifest, gif and preview directories. Generated distributions are external to Git. From mobile/ with Python 3, Node, npm and FFmpeg with libx264:

```sh
npm ci
python prepare_hd.py /path/to/HamSet-HD
python encode_hd.py
npm test
python package_hd.py
```

On the same volume, --link on the preparation command avoids a second copy of the large GIFs. Never edit linked assets in place. The archive produced one directory above mobile/ contains the complete static deployment. Serve it at an isolated HTTPS origin. A source-only checkout does not contain the streaming media. Preserve existing legacy files as rollback inputs only.

Run node tests/legacy.cjs from the repository root with Playwright installed. MOBILE=ios and MOBILE=android select WebKit and Chromium emulation. These do not replace physical checks. In the installed app test «پرس سینه دمبل» for HD autoplay and tap to pause or resume, Ab Wheel for streaming and the alternatives list on both. Test the bundled standard bench press after going offline. The previous six-video test limitation no longer applies to this package.
