# Sunpost

Open the root `index.html` to play offline. The course loads Unity WebGL from four gzip streams in the page. Browsers without WebGL 2 or gzip stream support use the Canvas course.

JavaScript owns the 120 Hz simulation, keyboard and touch input, skill switches, checkpoints and replay. Each paint writes the view, pose, nearby platforms, pickups and enemies into a float array. Unity reads it through `Course.jslib`. The camera projects the collision plane at z = 0. Each positive unit of depth raises the projected point by 0.245 course units. The Canvas layer above Unity draws cues, HUD elements and the optional Workshop.

## Rebuild the embedded player

Use Unity 6000.7.1f1 with Web build support. Run these commands from the repository root with `UNITY` set to the editor executable.

```sh
"$UNITY" -batchmode -nographics -quit -projectPath "$PWD/unity" -buildTarget WebGL -executeMethod Bake.Web -logFile "$PWD/unity/build.log"
node unity/embed.mjs
node tests/sunpost.mjs
```

The editor generates the scene from code. Edit the meshes in `Assets/Geometry.cs`, `Assets/Landscape.cs` and `Assets/Stage.cs`. The shaders live in `Assets/Resources`. Both river shaders use `Assets/Water.cginc`. Only `ReflectingRiver` copies the scene for reflections. Keep the frame layout in `stageFrame` and `Stage.cs` in sync. The embed step replaces only the inline player payload. The regression test needs Chrome and Playwright. Set `COURSE_SHOTS` to an existing directory to keep captures.
