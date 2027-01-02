# Jolt physics roadmap

These are proposals for the [Unity guide](README.md). Start with stairs, moving platforms and fast collisions. Each has a visible failure that players can reproduce in seconds.

The list covers **46 card candidates, 12 demos and one shared playground**. Eight rows name an existing card ID to check for overlap. If all eight become updates, that leaves 38 new cards. Confirm the split before changing catalogue totals.

For each card, describe the symptom, explain the technique, write a Unity C# prompt and include a repeatable playtest. Tag relevant genres or use the always-visible **Universal** badge. Check the project's physics system and distinguish built-in Unity features from techniques that need custom code.

## 1. Character movement

| ID | Topic | Playtest | Suggested genres |
|---|---|---|---|
| P01 | Stay grounded going downstairs | Run down steps without bouncing, then jump to check that ground snapping releases. | Platformer, Shooter, RPG |
| P02 | Step over small obstacles | Clear a kerb and stop at a wall just above the step limit. | Adventure, Shooter |
| P03 | Ride moving platforms | Jump from a turning platform and check take-off velocity at the centre and rim. | Platformer, Action |
| P04 | Stand on gentle slopes | Release input on either side of the walkable slope limit. | Universal |
| P05 | Check headroom before standing | Release crouch under a pipe, then walk clear and stand. | Shooter, Horror |
| P06 | Cross invisible seams | Slide a capsule across joined floor tiles without catching on shared edges. | Universal |
| P07 | Push objects naturally | Walk into an empty crate and a loaded one. Check that neither launches. | Adventure, Puzzle |
| P08 | Follow local gravity | Walk around a small planet and jump at the equator and poles. | Platformer, Sandbox |
| P09 | Move inside a vehicle | Walk down a turning ship's aisle, then step off onto a stationary dock. | Simulation, Adventure |
| P10 | Jump through one-way platforms | Pass through from below and land on top, including near an edge. | Platformer |

## 2. Collisions and constraints

| ID | Topic | Playtest |
|---|---|---|
| P11 | Continuous collision detection | Fire increasingly fast projectiles at a thin wall and compare missed hits. |
| P12 | Mass and rotational inertia | Apply equal impulses at the centre and edge of two crates. Compare `physics-reactivity`. |
| P13 | Stable stacks | Let a tower settle and measure residual jitter before sleep. |
| P14 | Friction and bounce | Slide and drop the same ball on ice, wood and rubber. |
| P15 | Centre of mass | Offset a barrel's centre of mass and compare how it rolls and settles. |
| P16 | Extreme mass ratios | Put a heavy block on a light one and watch for sinking or vibration. |
| P17 | Conveyor belts | Reverse the belt while a crate straddles its edge. |
| P18 | Hinged doors | Push a door into its stop and check its motor and damping on return. |
| P19 | Spring tuning | Change frequency and damping separately and count overshoots. |
| P20 | Ropes and bridges | Load a bridge at its midpoint and measure stretch after unloading. |
| P21 | Gears, pulleys and racks | Reverse the drive and verify direction and travel ratios. |
| P22 | Sensors and collision filters | Pass a player and an excluded prop through a trigger. Check entry and exit counts. |

## 3. Vehicles and water

| ID | Topic | Playtest |
|---|---|---|
| P23 | Suspension | Drive over a bump and measure how quickly the chassis settles. |
| P24 | Anti-roll bars | Repeat a sharp turn with different roll stiffness and watch the inside wheels. |
| P25 | Progressive tyre slip | Brake while cornering and compare forward and sideways grip. Compare `weight-transfer`. |
| P26 | Wheel contact on rough ground | Cross a kerb using ray, sphere and cylinder probes. Record lost contact. |
| P27 | Motorbike lean | Turn at two speeds and check recovery when steering returns to neutral. |
| P28 | Tracked steering | Drive the tracks at opposite speeds and check the pivot point. |
| P29 | Buoyancy | Add cargo and observe the waterline as displaced volume increases. |
| P30 | Waves and drag | Turn across a wave and compare one buoyancy sample with several along the hull. |

## 4. Deformation, destruction and animation

| ID | Topic | Playtest |
|---|---|---|
| P31 | Cloth stretch and bend | Pin two corners and compare sag under different loads. |
| P32 | Soft-body pressure | Drop a soft cube and measure how much volume it recovers. |
| P33 | Hair inertia and collisions | Turn the head quickly and check for clipping through shoulders. |
| P34 | Clothing on animated characters | Move from standing to crouching and inspect the transition from pinned to free cloth. |
| P35 | Deformable terrain | Dig a trench and roll a ball through it to check the updated collider. |
| P36 | Breakable compound shapes | Knock off one part and check the remaining collision shape. Compare `break-props`. |
| P37 | Ragdoll recovery | Fall face down and face up, then blend into the matching stand-up pose. Compare `active-ragdolls`. |
| P38 | Impacts through joints | Strike a shoulder and check how joint limits and motors affect the torso. |

## 5. Performance and debugging

| ID | Topic | Playtest |
|---|---|---|
| P39 | Sleep and wake | Count active bodies before and after nudging one settled pile. |
| P40 | Collider cost | Compare primitive, compound, convex and mesh shapes for fit and physics time. |
| P41 | Collision layers | Exclude unnecessary object pairs and check that required interactions still fire. |
| P42 | Large-world precision | Repeat a contact test far from the origin and after shifting the origin. |
| P43 | Ticks and substeps | Compare missed contacts and CPU time across step sizes. Compare `fixed-timestep`. |
| P44 | Physics snapshots | Restore a failing scene and measure when replay diverges. Compare `input-replay`. |
| P45 | Destruction stress tests | Break several structures together and record peak frame time and debris count. Compare `frame-budget`. |
| P46 | Physics overlays | Toggle contact points, normals, forces and constraints to explain a snag. Compare `debug-overlay`. |

## 6. Interactive demos

Use the guide's pixel art. Give each experiment a reset button and a repeatable comparison. Label illustrative results separately from measured Unity performance.

| Demo | Cards | Controls | What to watch |
|---|---|---|---|
| Staircase | P01, P02 | Step height, ground snapping | Bouncing and missed steps |
| Moving platform | P03 | Platform speed, momentum inheritance | Landing position after jumping |
| Bullet tunnelling | P11 | Speed, wall thickness, detection mode | Missed hits |
| Suspension | P23 | Stiffness, damping, mass | Bouncing and bottoming out |
| Friction playground | P14 | Material, incline | Distance travelled before stopping |
| Buoyancy | P29, P30 | Density, water level, waves | Floating, tilting and sinking |
| Tower of crates | P13, P16 | Mass ratio, solver iterations | Stack jitter and collapse |
| Wrecking ball | P12, P20 | Mass, chain length, damping | Momentum transferred on impact |
| Collision shapes | P40 | Box, capsule, convex hull, mesh | Gaps between artwork and contact surfaces |
| Planet gravity | P08 | Gravity, radius | Jump direction and landing point |
| Soft body | P32 | Pressure, stiffness | Deformation and recovery |
| Physics debugger | P46 | Overlay toggles, frame stepping | Contact normals and forces during impact |

## 7. Physics Playground

Prototype a shared sandbox where players can spawn and drag bodies, adjust gravity, mass, friction and bounce, connect joints, fire projectiles and switch collision detection modes. Include pause, single-tick stepping, debug overlays, reset and a copyable Unity prompt reflecting the selected experiment.

Evaluate [JoltPhysics.js](https://github.com/jrouwe/JoltPhysics.js) against a lightweight simulation before choosing a runtime. Compare download size, mobile frame time and offline use from a local file. Keep the guide usable without loading the playground.

## Source material

Use Jorrit Rouwe's [sample catalogue](https://github.com/jrouwe/JoltPhysics/blob/master/Samples/Samples.cmake) and [architecture notes](https://github.com/jrouwe/JoltPhysics/blob/master/Docs/Architecture.md) to design experiments. Start with the [character controller](https://github.com/jrouwe/JoltPhysics/blob/master/Samples/Tests/Character/CharacterVirtualTest.cpp), [high-speed collisions](https://github.com/jrouwe/JoltPhysics/blob/master/Samples/Tests/General/HighSpeedTest.cpp) and [boat](https://github.com/jrouwe/JoltPhysics/blob/master/Samples/Tests/Water/BoatTest.cpp).

Jolt is a C++ reference for the behaviours above. If distributing copies or substantial portions, retain its [MIT copyright and permission notice](https://github.com/jrouwe/JoltPhysics/blob/master/LICENSE). Check separate licences for any third-party assets or dependencies before reuse.
