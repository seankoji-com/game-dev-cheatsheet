# Game Dev Cheatsheet for Unity

[Open the playground](https://game-dev-cheatsheet.seankoji.com/)

The playground starts on the Platformer course with every skill off. Choose a different genre in **Unity settings** to change the prompt list. Changing genres keeps the same run and skills. On a phone, use ☰ to open or close the list.

Tap a course row or press Enter to turn on a skill and add its prompt to your bundle. Tap it again or press × on its chip to remove it. You can also drag a row onto the game. Hold briefly before dragging on a touchscreen. The **On** and **Off** buttons change the current run without editing your bundle. Reloading keeps saved prompts and settings and turns the effects off.

Try **Coyote time and queued jumps**, **Jump height and gravity**, **Forgiving corners** and **Steering in the air** together. Queue a jump just before you land, reverse in the air and graze the edge of the first overhead beam. The runner can clear a shallow overlap. A direct hit still stops you.

Green checks show active skills. The chips also show when the game has paused a skill, muted audio or reduced motion. Choose a chip or **Details** to read the prompt and adjust settings beside the game. Eleven skills have live course sliders, including the four above. Sliders labelled **Unity prompt settings only** change the text you copy.

## Play Platformer

Run with the arrow keys. Press Space to jump, hold for height and press again to climb a ledge. Down drops you from a ledge or a one-way platform. **Play with one hand** adds WASD controls. On a touchscreen, hold a direction with one finger and jump with another.

Cross the rooftops, ride the mill lift and follow the wind over the ravine. Turn on **Return with a new ability** and **Unlock a shortcut home** to find the boots. Once you have them, turn left and jump again near the top of your jump to reach the star. It opens the bridge home. The lower route works with every switch off.

Turn on **Practice without penalties** to retry from **Field → Pack**. **Jump to the bug** shows your collision box and velocity. **Comfort settings** reduces motion.

To compare two jumps, enable **Coyote time and queued jumps** and jump just after running off the lift. Open the skill's **Details** and choose **Replay without this skill**. The gold ghost repeats your original run. The mint runner gets the same inputs without the selected skill. **Back to run** resumes where you left off.

## Stack prompts in one run

You can select 213 of the 246 prompts on the course. Some change movement, while others need a particular action, location, another skill or a visit to **Field**.

- Turn on **Choosing what to interact with**. Tap a patrol to aim, or press F to fire. Press E to dodge or X to swing.
- In **Workshop**, enable **Physics playground**. In a mixed run, choose **Field → Pack → Show workshop**. Run beside the cart and drag its cargo over the red pressure plate.
- Open **Field** with the button or I. Use **Pack** to forge a stronger weapon or spend ore. Turn on **Undo the last move** before trading if you want to undo a trade. Check **Scout** for clues, pins and room progress.
- Select skills in **Network** and **Runtime**. Open **Field → Stats** to inspect the local peer, frame costs and particle reuse. Choose **Show network markers** in a mixed run to see the peer. Measurements describe this browser. Network messages travel through a local queue.
- Select an **Audio** skill and choose **Enable sound** in **Pack**. Walk and fire on either side of a pillar. Sound starts muted.

Replay compares runner movement and pickups. Combat, cargo and the other systems wait for you to return. Hold **Compare** during play to try the original movement.

The 33 rows marked **Separate lab** run outside the course. Choose **Open separate lab** to try one and save its prompt. **Resume course** returns to the same run with your stack intact. These browser examples illustrate Unity techniques. Profile a Unity build on the target device for real performance numbers.

## Use the prompt

**Copy prompt** combines the selected changes, tuning and playtests. Open **Bundle** to review the text or choose **Assess my game** for a read-only assessment. With no prompts selected, assessment covers the chosen genre and universal tips. Choose **All prompts** for the full catalogue.

Use the destination menu to open a draft in [T3 Code](https://t3.codes/docs/prompt-links), [Claude Code](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link) or [Codex](https://learn.chatgpt.com/docs/reference/commands.md). Check the prompt before sending it. Claude and Codex links require their desktop apps. If an app is unavailable, open **Bundle** and copy the text. Long prompts get a copy-and-open option.

To add project details, open **Unity settings**, copy the inspection prompt to your own agent, then paste its reply into the box below. Check the reply for private details before applying it. The playground validates it locally. Missing fields and question marks keep the previous values. Clear the settings before switching projects. Turn off **Include these project settings when copying** to leave them out.

## Use offline

The [Unity course](unity/README.md) is embedded in the page. The Canvas version runs while Unity loads or if WebGL 2 is unavailable.

Download [index.html](index.html) and open it in a browser. Artwork, simulations and synthesised footsteps run locally. The bundle, settings and destination survive a reload when browser storage is available. Opening external links may require a connection.

## Run checks

Run `node tests/guide.mjs` with Chrome installed and `node tests/scenarios.mjs` with Node. With Playwright and Chrome installed, run `node tests/playground.mjs`, `node tests/course.mjs`, `node tests/stack.mjs`, `node tests/selection.mjs`, `node tests/sunpost.mjs` and `node tests/offline.mjs`. The course check drives keyboard and touch runs on a repeatable clock. The selection check clicks and taps every course row and compares the same jump with each of four skills removed. The stack check uses controlled fixtures to remove one effect at a time from the full set, then combines skills and plays through a fight, a trade and replay. The offline check starts a temporary loopback server and exercises touch, clipboard and service-worker behaviour.

The picker uses [T3 Code’s icon](https://t3.codes/), Claude and Codex marks from [Lobe Icons](https://github.com/lobehub/lobe-icons), and the GitHub mark from [Simple Icons](https://simpleicons.org/).
