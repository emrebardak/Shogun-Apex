# Research: sounds

Nobody has listened to these yet. FS = https://freesound.org/people/ . Licence and length were read on each page. Freesound originals need a login; the previews (MP3, about 128 kbps) do not.

## First set
| Need | File | Licence, length | Note |
|---|---|---|---|
| Four-cylinder | FS lovretta/sounds/141240/ | CC0, 82 s | Renault 19: start, pulls to 6000, coasting, blips to 7000 |
| Six-cylinder | FS editboy23/sounds/496171/ | CC0, 35 s | Supra on a dyno with turbo whine. Straight six is an inference; page warns of distortion |
| Blow-off | FS EwanPenman11/sounds/659544/ | CC0, 5.3 s | pass-by from outside |
| Pops | FS modusmogulus/sounds/797835/ | CC0, 11 s | antilag |
| Screech | FS audible-edge/sounds/71736/ and /71739/ | CC0, 10 and 16.5 s | second one a little distorted |
| Scrape, hit | FS Halleck/sounds/121677/ and /121669/ | CC BY 4.0, 6.3 and 5.6 s | film foley |
| Handbrake | FS ninebilly/sounds/173007/ | CC0, 0.7 s | |
| Shift | FS UnplugTheFridge/sounds/529222/ | CC0, 29.5 s | cut the clicks |
| Start, idle | FS RutgerMuller/sounds/50898/ | CC0, 4.8 s | |
| Wind, road | FS gsparrysound/sounds/582529/ | CC BY 4.0, 4:03 | motorway from inside a car |
| Higurashi cicada | https://commons.wikimedia.org/wiki/File:Tanna_japonensis_v01.ogg | Σ64, CC BY 4.0, 96 s | 1.1 MB |
| Forest wind | FS Anya_Media/sounds/523389/ | CC0, 2:20 | |
| Birds | FS Benboncan/sounds/116667/ | CC BY 4.0, 6:51 | not Japanese |

Missing: clean turbo whistle, flutter, pure tyre roll.

## Alternatives
4A-GE: FS qopsinonstudios/sounds/509628/ (CC BY, 7 s), 509626, 509627 (CC0): origin doubtful. Screech: FS craigsmith/sounds/675286/ (origin unclear). Cicada: FS xserra/sounds/320519/ (CC BY, 2:19, Tokyo evening). Shift: FS qubodup/sounds/157451/ (CC BY). https://muted.io/performance-cars : 68 CC0 car recordings, cars not named.

## Do not use
Stunt Rally engines (computer-made), WAVs of markeasting/engine-audio (no origin), Sonniss (not in a public repository), Pixabay (no standalone files), BBC (non-commercial).

## How to play an engine
- `playbackRate = rpm / loopRpm`. Two neighbouring loops at a time, equal power: `cos((1-x)*pi/2)` and `cos(x*pi/2)`.
- Idle, 4 loops with throttle, 3 without, each stretched 0.7 to 1.4 times. Low-pass from load. On a shift the rpm drops by the gear ratio.
- Cut 1 to 3 s at whole engine cycles, crossfade the seam. Rpm of a clip: firing frequency is rpm/30 Hz for a four, rpm/20 Hz for a six.
- Screech (VDrift numbers): `s = clamp(slip^2 * min(v^2,1) - 0.4, 0, 1)`, gain 0.3 s, rate 1 - 0.4 sqrt(s); light and hard loop crossfaded, +-3 % random rate.
- [engine-audio](https://github.com/markeasting/engine-audio) MIT for the code. VDrift is GPL: read, do not copy.

## Music, optional, all CC BY 4.0
[Neon Night](https://fatalexit.itch.io/neon-night-free-cca-synthwave-music-for-games) (ZIP about 14 MB), [DOS-88](https://dos88.itch.io/dos-88-music-library), [Retro Arcade](https://freemusicarchive.org/music/beat-mekanik/single/retro-arcade).
