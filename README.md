# Game Dev Cheatsheet for Unity

[Open the playground](https://game-dev-cheatsheet.seankoji.com/)

Try all 246 Unity prompts in the browser. Tap a row or press Enter for a preview, then choose **Try in game**. You can also drag the whole row onto the game. On a touchscreen, hold briefly before dragging. Scroll the list to stack category headings and select a heading to jump back to its first prompt.

## Play Platformer

Choose **Play Platformer** or open [the course](https://game-dev-cheatsheet.seankoji.com/#genre=Platformer). Run with the arrows or A and D. Press Space or W to jump, hold for height and press again to climb a ledge. Down or S drops you from a ledge or a one-way platform. On a touchscreen, hold a direction with one finger and jump with another.

Cross the rooftops, ride the mill lift and follow the wind over the ravine. When you get the boots, turn left and jump again near the top of your jump to reach the star. It opens the bridge home. The lower route works with every switch off.

The **On** switches change this run. They leave your prompt bundle alone. Use **Timing** for jump cues, **Trace** for the collision box and velocity, and **Calm** for reduced motion. **Retry** returns to a checkpoint. **Restart** starts a fresh course.

For a close comparison, jump just after running off the lift. Choose **Coyote time and queued jumps** and **Replay without this skill**. The gold ghost repeats your original run. The mint runner gets the same inputs without the selected skill. The comparison keeps the last eight to nine seconds of play, including the lift position and any skill changes. **Back to run** resumes where you left off.

The course uses 22 of the 23 Platformer prompts. Local gravity has a separate planet lab. Nine universal tips affect the course through input hints, one-handed keys, legibility, action feedback, wind captions, shape cues, comfort settings, slope handling and the trace overlay. The other 16 have separate labs for measurement, rendering, device and settings changes, runtime behaviour and collider seams. Four extra effects add an outline, mist, camera shake and a short landing pause.

## Try a technique

- In **All prompts**, combine the nine rows marked **Platformer** in the short jump experiment. Hold **Compare** to try the original movement.
- Open [Unlock a shortcut home](https://game-dev-cheatsheet.seankoji.com/#card=shortcut) and tap the scene to open the gate. Hold **Compare** to see how much farther you would have to walk. Each scenario has its own instructions and settings.
- In the [Physics playground](https://game-dev-cheatsheet.seankoji.com/#card=physics-playground), drag balls, link them or fire a shot at a thin wall. Choose **Pin frame**, change a setting, then hold **Reference** to see the earlier frame. The experiments use simplified models inspired by [Jolt Physics samples](https://github.com/jrouwe/JoltPhysics/tree/master/Samples/Tests).
- Check the FPS counter during animation. It averages frames drawn by your browser and shows a dash while idle. The simulations illustrate costs and behaviour. Profile a Unity build on the target device for real performance numbers.

Green rows are in your bundle. Choose a chip to switch scenes, choose the current chip again to tune it, or press × to remove it. The platformer combines its selected effects. Other experiments run one at a time and keep their settings in the same bundle.

## Use the prompt

**Copy prompt** combines the selected changes, tuning and playtests. Open **Bundle** to review the text or choose **Assess my game** for a read-only assessment. With no selection, assessment covers the full catalogue.

Use the destination menu to open a draft in [T3 Code](https://t3.codes/docs/prompt-links), [Claude Code](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link) or [Codex](https://learn.chatgpt.com/docs/reference/commands.md). Check the prompt before sending it. Claude and Codex links require their desktop apps. If an app is unavailable, open **Bundle** and copy the text. Long prompts get a copy-and-open option.

To add project details, open **Unity settings**, copy the inspection prompt to your own agent, then paste its reply into the box below. Check the reply for private details before applying it. The playground validates it locally. Missing fields and question marks keep the previous values. Clear the settings before switching projects. Turn off **Include these project settings when copying** to leave them out.

## Use offline

Download [index.html](index.html) and open it in a browser. Artwork, simulations and synthesised footsteps run locally. The bundle, settings and destination survive a reload when browser storage is available. Opening external links may require a connection.

## Run checks

Run `node tests/guide.mjs` with Chrome installed and `node tests/scenarios.mjs` with Node. With Playwright and Chrome installed, run `node tests/playground.mjs`, `node tests/course.mjs` and `node tests/offline.mjs`. The course check drives keyboard and touch runs on a repeatable clock. The offline check starts a temporary loopback server and exercises touch, clipboard and service-worker behaviour.

The picker uses [T3 Code’s icon](https://t3.codes/), Claude and Codex marks from [Lobe Icons](https://github.com/lobehub/lobe-icons), and the GitHub mark from [Simple Icons](https://simpleicons.org/).
