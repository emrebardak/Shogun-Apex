# Dense, beautiful vegetation without slowness

Collected by a research helper on 27 December 2026. "Read" means the page was opened, "found" means only the search result was seen, "design" is a proposal that nobody has tested.

## What was found
- t3ssel8r-like foliage: leaf and grass cards that face the camera, each lit evenly from one point (read): https://davidholland.netlify.app/articles/3d-pixel-art-rendering
- Fluffy trees: card corners pushed outwards in view space (read): https://douges.dev/blog/threejs-trees-1 ; CC0 shader (read): https://godotshaders.com/shader/stylized-fluffy-tree-leaves/
- Soft canopy: directions copied from a sphere to the leaf cards (found): https://trungduyng.substack.com/p/tutorial-blender-anime-foliage-pipeline
- InstancedMesh has one bounding sphere for all copies, so split it into chunks (read). BatchedMesh sorts and culls every copy on the processor (read).
- Octahedral impostors for Three.js are unfinished (read). Not used.
- Firewatch: 23 tree models, about 4,600 placed, simpler with distance (read): https://pcgamer.com/why-less-is-more-when-it-comes-to-firewatchs-beautiful-trees/
- Overdraw: draw near to far, and measure with and without a depth pre-pass (read): https://gpuopen.com/learn/rdna-performance-guide/ , https://therealmjp.github.io/posts/to-earlyz-or-not-to-earlyz
- Flicker: keep the covered area the same in every mipmap (read): https://ludicon.com/castano/blog/articles/computing-alpha-mipmaps/
- Grass: crossed cards, only the tops move in the wind (read): https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-7-rendering-countless-blades-waving-grass

## Recipe (design, not tested)
Size on screen is about 470 x metres / distance in pixels, so leaf cards only make sense near the road.

| From the road edge | How | Triangles in view | Draw calls |
|---|---|---|---|
| 0-4 m | Grass and pampas as solid blades, chunks of 40 m, up to 50 m away | 35k | 8 |
| 4-14 m, up to 60 m ahead | 3 tree types: trunk and about 100 leaf cards of 1-1.5 m | 70k | 12 |
| 14-40 m, and the front row beyond 60 m | Solid lumpy crowns without see-through parts | 90k | 18 |
| 40-80 m | Two dark jagged silhouette strips | 5k | 8 |
| Far slopes, lower hairpin legs | Merged crowns of 20 triangles, tiles of 200 m | 100k | 12 |
| Horizon | 3 mountain layers with stepped fog | 2k | 3 |
| Leaves in the air | 200 falling, 64 thrown up by the car | 1k | 2 |

- One flat tone per leaf card, light direction from a sphere around the crown, no outlines inside a crown, bright rim against the sun.
- Tree shadows: no shadow map, but one long picture of the road (2048 x 384), worked out once from the fixed sun. The car reads it too, so the sun flickers over it while driving.
- Light shafts: a few stepped, dithered quads between trunks.
- Order: sky and mountains, solid crowns on the whole road and measuring, shadow picture, front trees in one corner, grass, far slopes, leaves and shafts.
- Main risk: the 8 ms per picture are not proven. Overdraw of the leaf cards decides.
