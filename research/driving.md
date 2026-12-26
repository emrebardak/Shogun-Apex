# Research: driving, camera, score, smoke

[S] = read in the source. [E] = estimate by the researcher, nobody has driven it.

## Sources
| Source | Licence | Useful |
|---|---|---|
| Marco Monster, [archive](https://web.archive.org/web/2023id_/https://www.asawicki.info/Mirror/Car%20Physics%20for%20Games/Car%20Physics%20for%20Games.html) | all rights reserved, equations only | tyre forces, spins easily |
| [spacejack/carphysics2d](https://github.com/spacejack/carphysics2d) `public/js/Car.js` | MIT | RWD port, twitchy |
| [jatt47508/f1-racer](https://github.com/jatt47508/f1-racer) `car.js`, `game.js` | MIT | grip x 1/(1+6a^2), forgiving; score |
| [KidsCanCode](https://kidscancode.org/godot_recipes/4.x/2d/car_steering/index.html) | MIT repo | simplest velocity blend |
| [Game_BriaCarDriving](https://github.com/kennyyytu0328/Game_BriaCarDriving) `carPhysics.ts`, `cameraRig.ts` | MIT | closest to us: spline road, rails, camera |
| [ArcadeCarPhysics](https://github.com/SergeyMakeev/ArcadeCarPhysics) | MIT | steer limit against speed |
| [ryouze/vroom](https://github.com/ryouze/vroom) | MIT | tiny 2D |
| [bhaisley/tofu-touge](https://github.com/bhaisley/tofu-touge) | none found: ideas only | Haruna with AE86 and Skyline in Three.js |
| [VDrift scoring](https://github.com/VDrift/vdrift/blob/master/docs/Drift_scoring.md) | GPL: ideas only | drift score |
| [Inertial Drift interview](https://gamingbolt.com/inertial-drift-interview-twin-stick-drifts) | - | drift angle is controlled directly |

## Model [E]
Velocity vector with the drift angle as its own state. State: x, z, y, V, chi (direction of travel), beta (drift angle), betaRate, steer, mode, side. Car yaw = chi + beta, positive = nose into the turn. Step 1/120 s, drawing interpolated.
Order: input, steer filter, road query (s, d, tangent, slope), mode, V, chi and beta, position, wall, score and effects.

- Grip: `chi' = steer * min(aGrip/V, V*tan(delta)/L)`; beta springs to 0
- Drift: `into = steer*side`; `chi' = side * min(aDrift*(1+0.4*into)/V, 3.2)`; beta springs to min / neutral / max for into = -1 / 0 / 1
- `beta'' = w^2 (target-beta) - 2 z w beta'`; mode change over 0.2 s, never snap
- `V' = throttle*min(aMax, k/V) - c V^2 - brake - scrub - 0.6*9.81*sin(slope)`, V >= 0

| | AE86 type | R34 type |
|---|---|---|
| Mass, wheelbase, power [S] | 970 kg, 2.40 m, 130 PS | 1560 kg, 2.665 m, 280 PS |
| Top speed m/s | 54 | 69 |
| aMax ; k W/kg | 5 ; 80 | 8 ; 120 |
| c | 5.1e-4 | 3.65e-4 |
| Brake | 12 | 12 |
| aGrip ; aDrift m/s2 | 13 ; 11.5 | 15 ; 13 |
| delta max | 32 deg | 29 deg |
| Steer in / out 1/s | 8 / 12 | 6 / 10 |
| beta min / neutral / max | 15 / 32 / 52 | 10 / 24 / 40 |
| w ; z | 7 ; 0.8 | 5 ; 1.0 |
| Entry kick rad/s | 2.0 | 1.4 |
| Handbrake m/s2 | 2.5 | 3 |
| Drift scrub at 30 deg | 1.5 | 2 |
| Boost 1.5 s | +2 | +3 |

Steer scale 1 to 0.6 with speed. Enter drift above 9 m/s, leave below 6 (a 12 m hairpin allows sqrt(13*12) = 12.5 m/s).

## Keys [E]
Start: steer + Space, or full steer + brake tap, or lift and throttle again. Hold: throttle. Into key tightens, counter key widens. End: release 0.25 s, or counter 0.5 s with small beta. Link: opposite key + Space tap.
Pitfalls: snap-back, drift by accident, low speed twitch, mode flicker, sliding down slopes.

## Guardrail [E]
First contact: turn chi to the tangent plus 4 deg inward, `V *= 1 - 0.5 sin^2(impact)`. Scraping 2 m/s2. Above 45 deg the drift ends. Below 3 m/s align with the road.

## Camera
Bria [S], smoothing `1-exp(-rate*dt)`: forward 8.5, up 6, speed 5; look ahead 12.5 m; side swing clamp(-slip*1.45, +-0.85) rate 6.5; vertical FOV 56 + 7.5*speed + 1.5 in drift, rate 6; roll clamp(-slip*0.075, +-0.045); shake impact*0.35, decay 2/s.
[E] follow 65 % from heading to direction of travel, 30 % look to the road 0.5 s ahead, 6 m back, 2.2 m up.

## Score [E]
`100 * clamp(V/25,.5,2) * clamp(beta/30,.5,1.7)` points/s above 8 m/s and 10 deg; multiplier +1 per 2 s, max 5; 1.5 s grace between drifts; rail nearer than 1 m x1.5, 0.4 m x2; a hit loses points not yet banked.

## Smoke and skid marks [E]
Instanced billboards, puff drawn in the shader. Cap 256; 30/s per rear wheel * clamp((beta-10)/30,0,1); life 0.9 s; 0.5 to 2.2 m; keeps 0.3 of car speed, drag 3/s, rise 0.6, wind 0.5 m/s. Fake sphere normal, ramp tone from sun, bright rim towards the sun, coverage by Bayer discard, KEEP blend, depthWrite off, fade over 0.4 m above the road. About 0.3 M fragments.
Skid ribbon: ring of 2 x 512 pieces, one each 0.3 m, broken between drifts, 2 cm up plus polygonOffset, one ramp tone darker.
