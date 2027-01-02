# Game Dev Cheatsheet for Unity

[Open the interactive guide](https://game-dev-cheatsheet.seankoji.com/)

Explore 203 illustrated Unity concepts with 43 interactive demos and C# prompts you can adapt to your project. Each concept includes a quick playtest to check what changed.

Drag prompts onto the platformer or press **+**. Use **Live** to find the nine effects you can try together. Move with the arrow keys and hold Space to jump, or use the on-screen controls. Hold **Compare** to try the original movement. Select a chip to tune it, or press **×** to remove it.

**Copy bundle** combines every selected prompt, its playtest and your tuning values into one Unity request. **Bundle only** prompts contribute to that request without changing the platformer. Open **Guide** for genre filters, Unity settings and individual demos.

With Playwright and Chrome installed, run `node tests/playground.mjs` to check the playground.

Open the [Physics playground](https://game-dev-cheatsheet.seankoji.com/#card=physics-playground) to drag balls, link them and fire a shot at a thin wall. Switch detection modes and step through the impact. Copy the settings into a Unity prompt or search for **Jolt physics** to find the related cards. The browser experiments use simplified models inspired by [Jolt Physics samples](https://github.com/jrouwe/JoltPhysics/tree/master/Samples/Tests). Measure the results in your own Unity build.

Choose a genre under **What are you making?** to see its core mechanics first. **More genres** opens the full list of 16. Use **Change genres** to combine picks, such as Action and RPG. Tips marked **Universal** appear after the genre picks and cover topics like frame budgets and accessibility. Choose **All genres** to see the full catalogue again.

The guide remembers your choices in this browser when storage is available. **Copy filter link** shares the current selection and filters. A direct card link opens that card regardless of saved genres.

Start **Visuals & Camera** with **Building up visual quality**. Drag the divider across the lighthouse and switch individual layers on or off. The demos illustrate visual differences. The cost scale is a rough guide, so measure frame times on your target device.

Explore **Risk, reward & mastery** for 14 mechanics, from a well-timed reload to racing your personal best. Search for **exploration** or **shopping list** to find ideas for quieter moments.

Choose **Player experience** to explore everyday details like fast retries, reliable saves and readable subtitles. Try the demos to compare frame timing, see how a pillar can fade to keep the hero visible, or practise selecting a key beside a door.

## Search by symptom

Try **everything looks plastic**, **grass sparkles when moving** or **game freezes the first time I shoot**. The guide matches common phrases offline alongside ordinary text searches. Use the filters to narrow the suggestions.

Under **Visuals & Camera**, open **Reflections** to move a light out of frame, **Shadow quality** to adjust bias and softness, or **Anti-aliasing** to inspect a moving edge. Each comparison illustrates a visual symptom. Profile the actual effect in your Unity build.

## Review a project

Choose **Assess my game** to copy a review prompt for every card in your bundle. With an empty bundle, the review covers your selected genres, including universal tips. Choose **All genres** with an empty bundle to review the whole guide. Search and other filters only change what you see. The prompt asks your assistant to inspect the project without editing it, rank gaps by impact and effort, and propose stages and acceptance tests. The website has no access to your project.

Use **Bundle** for implementation. Each prompt includes a playtest. The assistant checks dependencies, conflicts and performance budgets before making changes in small batches.

## Try the simulations

- In **Performance & Rendering**, open **Draw a thousand props**. Toggle instancing, culling and level of detail separately. Compare submitted objects, draws and triangles. See Unity's [draw call guidance](https://docs.unity3d.com/Manual/optimizing-draw-calls.html) for pipeline differences.
- Open **Where the frame goes**. Inspect frames 11 and 12 to see an allocation burst followed by a collection. The numbers illustrate a 60 Hz budget. Measure your own build on the target device with the [Unity Profiler](https://docs.unity.com/en-us/engine/6000.7/manual/analysis/profiler/visualizing-data).
- In **Animation**, scrub **Walk, run, turn and stop**. Switch off blending and foot placement separately. Unity explains [blend weights](https://docs.unity.com/en-us/engine/6000.7/manual/animation-section/animation-mecanim/animation-animator-controller/animation-state-machines/animation-blend-trees/blend-tree-1dblending) and [inverse kinematics](https://docs.unity.com/en-us/engine/6000.7/manual/animation-section/animation-mecanim/avatar-creationand-setup/inverse-kinematics).

## Texture detail

Search for **anti-tiling** to break up repeated marks or **procedural materials** to grow moss with a noise mask. Use **Texture streaming and filtering** to diagnose blurry roads. **Budget a scene by distance** covers compression and memory limits for each quality preset.

## Surface depth

Search for **POM** and play **Surface depth**. Slide the camera past the same brick wall with a flat texture, a normal map and parallax occlusion mapping. Watch the mortar between the bricks.

## Compare two builds

Search for **benchmarking** under **Player experience**. In **Benchmarking without distorting performance**, run the harbour crossing to compare browser frame callbacks with and without pixel reads. In **Benchmarking perceived quality**, watch both crossings and lock your ratings before the reveal.

## Try a late jump

Choose **Demos only**, open **Coyote time and queued jumps**, then select **Play demo**. Watch the runner jump just after leaving the ledge. Switch off coyote time and replay the jump to see why it fails. Use **Slow motion** to see when the input arrives.

## Find a prompt

- Search for a problem or API, or choose a category. **Build early** highlights decisions that affect the rest of the project. **Polish** covers refinements.
- Pick a recipe to polish a prototype, prepare for mobile or diagnose low FPS. Narrow it with search or **Demos only**. **Copy filter link** shares the search and filters. **Copy card link** opens one concept. Offline copies link to the public guide so your local path stays private.
- Open **Unity settings** to record your editor version, 2D or 3D setup, pipeline, input, networking, target platform, device budget and optional genre. Leave unknowns blank. Turn off the context header if you don’t need it.
- Expand a concept and click the prompt text to copy it. Paste it into your AI assistant with the relevant code. Choose **Add to bundle** without expanding a card. Selected cards show **✓ In bundle**. Choose **− Remove** to take one out. Open **Bundle** to review them before copying. Selected rows stay green when collapsed.

## Use offline

Download [index.html](index.html) and open it in a browser. The artwork, animations and synthesised footsteps run locally. No build step or external assets are required. Your bundle and Unity settings survive a reload when browser storage is available. Copied prompts include only relevant settings.
