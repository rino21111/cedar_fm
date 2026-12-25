# Cedar FM

An unhurried morning in a house above the trees. Explore in any order. Headphones make it easier to hear the difference between standing by the synth, crossing the kitchen and stepping onto the deck.

[Play Cedar FM](https://rino21111.github.io/cedar_fm/)

## Art trials

Use the [Cedar FM art bible](docs/art-bible.md) for the Refined lake benchmark and the room-by-room plan. The [illustrated edition](docs/art-bible.pdf) includes in-game comparisons and a clickable room index on page 10. The [room audit](docs/room-audit.csv) can be sorted by pass or type of work.

Refined is the default for new games. Open the [art trials](https://rino21111.github.io/cedar_fm/art-trials.html) for 28 locations and [17 activities and close-ups](https://rino21111.github.io/cedar_fm/art-trials.html#Activities). Press **H** or select **Original** and **Refined** to compare. Tap a picture to enlarge it, then use the arrow keys to browse. Select the title or **Play** to enter the game.

Each location has a save separate from [the regular game](https://rino21111.github.io/cedar_fm/). Activity links use their location's save and direct the player to the object when present. Choose a location in the index to return to it with your trial inventory. Refresh the game to resume where you left off. A fresh [Camp Sundown](https://rino21111.github.io/cedar_fm/?camp=refined) trial has the boat and key. The [Night Line](https://rino21111.github.io/cedar_fm/?carriage=refined) and [Glasshouse](https://rino21111.github.io/cedar_fm/?glasshouse=refined) start after sunset. Try **N** at [Cedar Falls](https://rino21111.github.io/cedar_fm/?ravine=refined) for the binoculars. Press **P** after picking up the camera at the [hobby bench](https://rino21111.github.io/cedar_fm/?basement=refined).

In an art trial, press **H** to compare while walking. To compare a close-up, close it, switch styles and open it again. **Shift + H** goes back. On a phone, open **… → Settings** and choose the artwork for the room you're in. Rooms remember their choices independently.

Press **G** while walking, or open **Settings → Walk cycle**, to switch between **Original** and **2× frames**. The player and dog keep their original pace. Each step has one extra drawing between every pair of original poses. The choice is saved with that game or trial.

At **Intake No. 4**, spin the flywheel, try the four valves and watch their reflections on the wet stone. The direct trial starts with the west hatch open after two dry nights. The valves are yours to solve.

On **One Pine Island**, look under the overturned canoe, try the five stones and watch the dog’s tracks fade. The direct trial gives you the boat key and opens the boathouse for the trip home.

At **Fern Falls**, follow the three streams into the pool. Tap the rope and release with **Space**. Swim with the dog, then tap the bank. Enter the **tea house** on the right and slide the window open to see the same falls. Watch sunlight spread across the cedar boards as the center rails slide apart. Walk left to the kiln or right to the pump. The tea house keeps the historic `sauna` room key for saved games.

On **Cedar Trail**, walk in either direction and compare **Original** with **Refined** at the same spot. Watch the gap between the near cedars and the far shore as the view moves. Sit on the bench, then follow the dog to the ferns.

In the **boathouse**, compare the door hardware, the reflected light on the boards and the ropes as the boat rises and falls. Pull the lamp chain, tune the red radio or launch the boat. Only the direct boathouse trial starts with the door unlocked so you can step onto the beach and come back. The regular game keeps its key puzzle.

The deck and yard each have **Original** and **Refined** views. Walk right across both bays of the deck to see the lake through the cedars. The distant train crosses the ravine a few seconds after you arrive. Pan with the wheel or trackpad and press **H** in the trial to compare from that spot. In the yard, unplug the wagon, turn on the bicycle light and watch the wind move the branches above the path. Press **T** to try evening light.

The kitchen and music room switch between **Original** and **Refined**. In the kitchen, cook pancakes, make toast and run the tap. Open the deck door and watch the herbs and tea towel. In the music room, slide the glass door and watch its reflection on the floor. Start a record or play the synth with sound enabled to see the speakers and meters respond.

At the lake, **H** cycles through **Original → 80/20 → Clean → Refined**. Look along the wooded banks and at the boathouse steps. Hold **→** to follow the footprints in the sand. Swipe from the ball toward the lake to play fetch across the moving waterline. The trial starts with the clock held on a clear morning. Press **T** to change the time or resume the clock.

In the bedroom trial, **H** cycles through **Original → Clean → Refined**. Drag the curtain and follow the light across the boards and rug. Switch off the fan and watch the curtain edge and nearby leaves settle. The earlier **Hybrid** bedroom is still in Settings and keeps its two-way comparison with Original.

## Start here

Use the play link above or build and open **Cedar-FM.html** for offline play. Each hosting domain keeps its own local save. The optional Bannerfolk table needs a connection on first use. It keeps the last working version in browser storage when available. To run this source folder instead, use `python3 -m http.server 8000 --bind 127.0.0.1` in the folder and go to `http://127.0.0.1:8000/`. The source version loads its sound files over HTTP. It needs no package installation or accounts.

Your first tap or keypress enables sound. Tap the bedside clock to snooze for six more minutes, or tap the floor to get up. Tap any object to walk over and use it. Point at something to see its name. When you stop beside it, a tag shows what E or a tap will do. Hidden things keep quiet.

Tap the small clock to wait or check the forecast. When you’re away from home, tap the house beside the clock and confirm **Teleport home** to return to the bedroom with your dog at the current time. The journal stays in the top-right corner as you explore. Open **…** for sound, fullscreen, controls or settings.

The small row at the bottom changes as you explore. Hover or hold a button to see its name. Tap the binoculars on the low bedroom shelf by the window seat to pocket them. Pick up the recorder and headphones from the bedroom dresser. Once collected, the binoculars appear at viewpoints and the recorder travels with you. A drink or toy in your hand has its own button. With a record in hand, step up to the player. You can always tap a visible object directly to walk over to it.

On a phone, swipe sideways in portrait to look around. Turn the phone sideways to see more of the room at once. Tap an open passage to walk through it. The bedroom has a picture window. Step onto the covered deck from the kitchen or the music room by tapping the door once to open it and again to walk through. The handle closes it.

The deck spans both rooms. Walk to either end, swipe in portrait, or scroll with a trackpad or mouse wheel. Tap a doormat or walk down over it to step back inside. The rust mat leads to the kitchen and the blue mat to the music room.

## Your pocket journal

Open the book in the top right or press **J** while exploring. The **Index** shows the size of each collection. Select a row to turn to that section. On a phone, tap the section name above an entry to return to its list. On a keyboard, use left and right for tabs and up and down for entries. Esc goes back. If you opened the journal during an activity, closing it returns you there.

* **Places** fills in as you visit. Blank lines give nothing away. You can leave a personal note on each page.
* **Activities** fills in when you try something, even if you leave before finishing. Each page keeps a space for your notes. Older saves recover activities from past play without inventing dates.
* **Birds** gives each species a numbered silhouette. Photograph it to add the color portrait. **Hear call** plays its song. Choose your best or latest photo and **Pin** a favorite. Tap the photo count to see field notes.
* **Fish** keeps a spot for every species. A release counts. Select a catch to see your best length. **Catch log** shows the recent history. The rod has its own field guide.
* **Finds** holds the records from the hi-fi shelf, pantry additions, puzzle books and secret items. Blank mounts keep surprises hidden. Use the controls under a keepsake to change its place in the house.
* **Days** keeps recent memories in order, with a space to write about each day. Select **Scrapbook** here or in the index for developed prints, recordings, homemade records, saved pizzas and personal keepsakes. Tap **Play tape** or **Play record** to listen. Turning the page stops the preview.
* Each favorite pizza keeps its name, ingredients, photo and score. Newer bakes include launch temperature and turns. Open **Notes** to revisit the grades. You can rename a pizza or remove the photo without losing your handwritten note for that day.

The log keeps 120 recent moments and 60 recent catches. The collections and your own notes live beyond those lists. Returning to an older save fills in the guide quietly, leaving unknown dates blank. A few first discoveries get a short line in the center of the scene. There’s no need to dismiss it.

## A slow morning

* Drag the bedroom curtain. A postcard you choose to display goes on the low shelf by the window.
* Browse the bedroom bookshelf. Its contents change as you explore. Pencil marks, unfinished pages and completed puzzles stay with each book. Finish an entire volume to earn a gold star on its cover.
* Tap the freezer door with the photo for an ice cream sandwich, or open the lower door for an apple.
* Sit down for breakfast. Try the folded newspaper. The three puzzles in each issue grow from five squares across to seven. Visit each square once and take the numbered stops in order. Use the arrows or draw the route. Back up over a line to erase it. Page Up and Page Down move between puzzles. You can leave your pencil marks and come back later.
* The chimes at the kitchen end of the deck play with a tap or keys 1–5. Put seed out at the far end. Come back to see which birds visit.
* The long deck table has a coffee flask. Tap a dish to sit down and eat, or sit on the stool and press E or Space for each bite. The table holds both pizza and fish. Tap a slice at the oven to sit down and eat that slice. Walking away before the bite leaves it on the table. Leftovers stay there when you leave.
* The basement photo album remembers your page. You can read it from either end of the sofa.

### Paper airplanes

Tap the paper beside the **bedroom reading cushion**. For a first throw, try a Dart on letter paper. The Jet likes a fast flick. A Glider or a Floater will hang in the air on a much gentler push. To try a roll, fold a Tumbler.

1. Turn the pages of the guide to see all seventeen patterns. Five are ready to fold. The other twelve show **???** until you earn them. Tap a mystery plan to see its goal and your progress. Earlier deck records count. Choose a pattern or use **Custom** to set the nose tuck, sweep, grip and folded tips. Watch the shape, wingspan and ratings change as you work. Try the same design on letter paper, heavier graph paper or thin newsprint.
2. Drag the green dot to the ring. Press the spine all the way to the tail. A crooked spine or uneven wings can cause a bank. **Undo** backs up one fold. **Fix fold** takes you back to the biggest miss. To fly an older plane partway through a fold, open **Drawer**. Choose **Resume** to pick up your unfinished sheet.
3. **Fly** opens the flight view. You start in **Valley** and can switch to **Deck** or **Basket** at any time between throws. **Put away** files it in the drawer, which holds eighteen planes. **Refold** starts a copy from the crease you want to improve. Tap the plane on the deck rail to fly it again.
4. On **Deck** and in **Basket**, pull back and flick right. Angle the end of the stroke up or down to aim. A quick flick gives the plane a burst of speed. A gentle push works well for a close basket. Pause before letting go to cancel. For a roll on Deck, flick a Tumbler right quickly and curl upward in the last quarter of the stroke. You can also lower its tips all the way in **Trim** and throw hard and level. For a skip, try a medium throw with the Jet. Distance and time count up to the first touch. After landing, you can start the next throw directly by swiping again.
5. Watch the wind streamer. Use **Trim** to steer, adjust the nose or raise the tips for stability. Lower them for faster rolls. **Log** overlays the last two throws of this plane from above and from the side. Try changing just one thing between throws. **Basket** sets out a laundry basket that moves after each catch. Watch the strength and angle at release to fine-tune your next throw.
6. In **Valley**, pull down, flick up over the rail and let go. The plane always launches straight. The speed of the upward flick sets the launch speed. Once airborne, drag left or right to bank, push up to dive and pull down to climb. Let go to level out. Holding the nose too high can stall the plane. Ease it down to recover.
7. To **roll**, double-tap or double-click the left or right half of the flight view. Try the Tumbler first. Broad wings and heavier paper need more airspeed. A short dive helps, and lowering the tips makes rolling easier.
8. Follow the rising leaves to catch updrafts. A broad glider rides them well, while folded tips help you turn quickly. Try linking two updrafts over the meadow before heading out across the lake. **2×** speeds up the flight, including the time you have to steer.
9. **Valley plans** are on the last guide page. For one, finish a roll in each direction in a single flight. For the other, catch two different updrafts before landing. You can use any plane in the drawer.
10. In Valley mode, **Log** compares height, drift, airtime and roll directions on your last two flights. Gold ovals mark updrafts you caught. The journal keeps separate records for the valley and the deck, even if you replace a plane in the drawer.

On a keyboard, use **Page Up** and **Page Down** to turn the guide or drawer pages, then the arrows and **Enter** at the desk. Hold **Shift** for fine adjustments. **Z** undoes a fold. Use **← / →** to set power. On Deck and in Basket, use **↑ / ↓** to aim and **Q / E** for a left or right wrist flick on the next throw. Press the same letter again to cancel the flick. In Valley, **↑ / ↓** also adjust power before launch. **Space** throws or resets. **T** opens trim, where the arrows adjust bank and nose, **− / +** bend the tips and **R** resets. **L** opens the log, **B** switches the basket and **D** returns to the desk. **V** switches between deck and valley. During a Valley flight, hold **← / →** to bank or tap the same arrow twice to roll. Hold **↑** to dive and **↓** to climb. Use **Space** to change the viewing speed.

The game estimates wing area from the exposed paper and balance from all folded layers. It uses a simplified flight model. The speed, glide and aim ratings are relative guides inspired by [Foldable Flight’s Arrowhead](https://www.foldableflight.com/planes/arrowhead) and [Unite](https://www.foldableflight.com/planes/unite).

### Pancakes at the nook

Tap the skillet on the kitchen stove. Closing it pauses your batch, even with pancakes on the heat.

1. Hold the flour bag and milk jug to measure. Crack the egg and whisk in circles. Watch how the batter moves. A few little lumps are fine.
2. Adjust the flame and give the iron time to warm. Add butter and hold an open spot in the pan to pour. The longer you hold, the bigger the pool. Cook one at a time or juggle three.
3. To draw, press and drag before you pour. Give the thin lines a few seconds to brown, then hold to pour a pancake over them. The picture shows when you flip it, back to front. Lines that reach just past the edge become ears and whiskers. A quick tap leaves a dot. **Butter** wipes away burnt scraps.
4. The dish beside the stove holds something different each morning. Tap a wet pancake to drop a piece in, or drag one over. Early fruit sinks through and shows on the finished side.
5. Watch for bubbles to open and the edges to set. Hold to peek underneath, swipe up to flip, then tap to plate the second side. Give a thick pancake time to cook through.
6. Finish with butter, fruit, maple syrup or any meadow honey you’ve found. Choose **To table**.
7. He climbs up across from you. **Take a bite** or **Give him one**, with a tap on the plate or on him, or keys 1 and 2. What he does with it depends on how you cooked it. After the last bite, the journal keeps a tasting note. Go back to the skillet for scores and another batch.

On a keyboard, hold F for flour, M for milk and Space to whisk. E cracks the egg. At the stove use the arrows for heat, B for butter, Space to pour and F to add fruit. Drawing needs a mouse or a finger. Hold a number from 1 to 3 to peek or tap it to flip or plate that pancake. Enter moves to the next step.

### Stocking the pizza oven

The oven starts with tomato sauce, mozzarella and pepperoni. Pick basil by the kitchen sink, rosemary at the spring and oyster mushrooms on a fallen birch along Cedar Trail. Look for a packet of dried chilies in the glasshouse. Each find stocks the oven permanently.

### Pour-over coffee

Tap the V60 beside the kitchen fridge. Choose beans on the card and adjust the burrs before you grind. Each lot has its own roast, sweetness and ideal contact time.

1. Crank the hand mill clockwise, trace the folded edge of the filter, pull the sheet open and nest the paper in the dripper.
2. Rinse, set the kettle down and tip the water out of the server. Drag the grounds into the filter. Nudge the cone to level the bed, set the kettle temperature and choose **Brew**.
3. Hold to pour and release to pause. The recipe card gives the water weight, bloom and total time. The timer runs at four times real speed. Aim by moving the spout, adjust the flow and watch the bed swell and drain.
4. Choose **Drain** when you finish pouring. Wait for the last drops or lift the cone early. Tap each mark on the tasting card for a note about the result. **Take cup** gives you a mug to carry. **Fill flask** sends the coffee to the deck. **Again** starts another batch. You can set a cup down while seated at home and pick it back up before leaving.

On a keyboard use B to change beans, − and + for the current setting, and hold Space for each hand movement. Release between steps. Aim with the arrows, then press Enter to advance when a button appears. You can step away mid-brew and come back. The mill remembers your best cup for each bean. Your first serving and new overall bests go into **Days**.

### Weather and water

Tap the clock or press T. The valley gets a new forecast each day. The clock shows the lake level and tomorrow’s outlook. The newspaper and FM receiver carry short weather reports. Look for mist in the early hours, puddles after a storm and fireflies on warm evenings. Expect fish to move with temperature and light.

**Sleep until dawn** advances a day. The other time buttons move within the same day. You can follow a stretch of weather in one sitting.

<details>
<summary>A hint for low water</summary>

Two dry days expose the old stonework to the left of the pier the following morning. Look for the brass catch on the hatch. Inside, the service log by the gauge explains the brass marks. Turning a wheel sends a fixed amount of water to the next pipe. Drag left or use Shift with 1–4 to reverse a turn. Z undoes a move and Space tests the pipes. Restoring the works keeps the route open through high water.

**Water organ.** Hold one or more brass keys to sustain a chord, or use the number keys 1–8. Slide along the keys to change notes. **Space** starts and stops the drum. In **Close-up**, tap a pin to add or remove a note, or drag to edit a row. **T** changes tempo and **Z** undoes the last edit. Your pin pattern stays on the drum when you leave.

**Weather glass.** Once you balance the pipes, look above the bedroom fan. Mark today’s pressure with the red hand and compare it with the black needle tomorrow. Choose **Low** (1) for wetter weather, **Natural** (2) to restore the forecast or **High** (3) for drier weather. The glass picks a weather pattern for the day and resets at midnight. Listen at the intake window for the shape of the change in pressure.

</details>

## Going outside

Take the door on the far-right wall of the music room, past the record shelf. The wide glass doors still lead onto the deck. The charger, bike and woodpile all respond to a tap. Tap the saddle to ride with your poodle in the basket. Tap the handlebars to ring the bell. Follow the little wooden signs or walk off the end of the path. Bring coffee if you like. Tap the mug at the bottom or press V to take a sip, even from a seat at home, on the bench or on the pier.

* **Cedar Trail** — Let the dog explore the edges of the path. If he stops, sniffs and turns to look at you, take a closer look where his nose was. A little distance and a quiet seat are good for watching wildlife.
* **Birdwatching** — Tap the binoculars at the bottom or press **N** at a viewpoint. The windows and deck at home share one view, including the feeder. You can also watch from the boat, from windows at the tea house and refuge, at the bike stops, and along the hike. A visit follows the game clock, even with the glasses down. Give the view a little time. You’ll hear fewer calls in heavy rain, and some ridges are silent all night. Drag to look around, tap to zoom and hold a bird to photograph it. With a keyboard, pan with arrows or WASD and hold Space. Use + and − for zoom, R to recenter and B or J for the journal. Different birds visit as the light changes.
* **Reading the lake** — Tap the rod at the end of the dock. Fish cruise past in plain view, so pick the one you want. Something is also feeding wherever you see widening rings. Look for dimples under flies, a back rolling through the surface, a V through scattering minnows or bubbles rising from the bottom. The same signs appear from the boat. Those fish don’t show themselves first.
* **Casting** — Tap the water just ahead of a fish to cast there. With a mouse or keyboard you can also hold for distance and release. Land it in front and the fish swims over. Land it on its back and the fish bolts. Big fish are wary and stop short. A plain bait that has settled is easy to miss, so cast again if nothing is heading for it. Tap the float once to twitch it and settle a wary fish, but don’t twitch when one is already at the hook. Cast into the rings to reach a fish you can’t see. Tap open water to cast again, or choose **Wind in**.
* **Landing a fish** — Ignore the first little dips. Tap when the float goes under. Hold to reel and pull down for an extra turn. Watch the wake and listen for the spool. Ease off as the rod bends under a run, then take up the slack. Sweeping against a sideways run will turn most fish and tire them. Off the pier, strong fish run for the reeds and the sunken log. Lean the other way before they wrap the line. A good fish goes once more when it sees the pier or the boat.
* **Different fights** — Watch what the fish does between runs. Trout, bass and kokanee come up under the line and leap. Let go until they splash down, or they may throw the hook. A pike or muskie stops and lies still. Leave it be and it swims in. Pull and it charges, and the third charge bites through the line. Catfish, lake trout, carp and sturgeon are too heavy to turn. Let them run, or swing the rod the way they are going to tire them sooner. Then reel hard while they rest.
* **Live bait** — Look along the trail on the way down. Two of three baits turn up each day: a grasshopper, a mayfly on the fence or a grub under a stone. Pick up both if you like. Fish notice live bait from much farther away, and even the wary ones take it without stopping. Each bite uses one.
* **Field guide** — Browse 16 species between casts. The last row gives clues to four unusual visitors. Their names and colors appear when you land them. A release counts in both the guide and the journal. Choose **Keep for grill** to cook an eligible catch. The grill holds one fish at a time.
* **Fishing keys** — Aim or steer with left and right. Hold and release Space to cast. Tap Space to twitch the float or strike, and hold it to reel. Down adds a turn. R retrieves the line. G or L opens the field guide. J opens your fishing log between casts. K keeps a catch you can cook. The release button or R sends a fish back to the lake.
* **Shore grill** — Choose lemon dill, maple miso (M) or, for trout, alder smoke (S). Tap to turn the fish and drag between the hot middle and cooler rim. Larger fish yield a fillet or steak. Watch the skin, listen to the sizzle and check the flesh at the edge. The center keeps cooking after you move it. **Plate it** commits the result. A fish taken off early finishes under cover and loses its crisp crust. Leaving pauses the grill. Use Space to turn, arrows to move and Enter to plate. Choose **Eat by the water** to carry the plate to the beach chair and take the first bite. Tap the plate or press your use key for another forkful. If you get up, the plate stays on the chair. **Pack for the deck** (P) serves the fish at the long table back home.
* **The last bite** — With one forkful left, finish it, give it to the dog or toss it in the lake. Use the buttons or 1–3. He remembers a shared supper on his next trail walk. Scraps by the pier bring bigger fish in for a few minutes.
* **Fetch** — Swipe from the tennis ball into the lake. You can also pick up the ball and tap the water, or use E, aim with the arrows and press Space. Whistle if your dog decides to keep it.
* **Skipping stones** — Tap the stones by the water. Drag along the sand to search the shore, then tap one to lift it into your hand. Drag up or down to tip it over and sideways to turn it between your fingers. Choose **Ready** to step up to the water, **Inspect** for another look or **Put back** to leave it where you found it. Each morning brings a fresh beach.
  * In the side view, flick right across the lake. A quick, straight stroke keeps the stone spinning. Keep your release low and watch the approaching ripples. You can also swipe up from the stones while walking to throw the nearest one without looking it over.
  * On a keyboard, search with the arrows and pick up with **Enter**. Turn the stone using the arrows and press **Enter** when ready. Press **I** for another look. Adjust your angle with **↑ ↓**. Hold **Space** and release at the end of the backswing. **Escape** sets the stone down.
  * Keep exploring as long as you like. The journal saves your best single throw and your best three consecutive throws in a day under Activities.
* **Field recordings** — Pick up the cassette recorder on the bedroom dresser. Try listening to the same rain through a closed window, an open window and out on the deck.

### Field recording

Open the recorder with **R** or the cassette button. Pick a cassette with **1–3** and press **Rec** or **R**. The recorder goes back in your pocket while you move. Press **R** again or tap the recording indicator to stop. It stops automatically after 30 seconds. **Field** hears the surroundings and physical sounds such as footsteps and wind chimes. **F** switches to **Mix** to include music and controls. Both inputs record only the game.

Try the end of the pier, a damp meadow at dusk or a quiet spot near the dog as he sleeps. Sometimes a loon gets an answer from across the lake. A field tape remembers where and when you started it.

* The tape saves when you stop. Tap the label to name it. **Keep copy** puts a spare in your **Case** so you can record over this cassette. If another cassette is empty you can switch to it when prompted.
* Choose **Sample** to keep just one sound. Slide the counter to find it, then drag slowly across the reels to wind by ear. You can also mark **In** and **Out** with **I** and **O** during playback. **Preview** or **P** plays between the marks. **Reset** clears both marks. Set at least one mark, name the sample and press **Keep cut**. The original tape stays intact.
* Tap a label in the case to load it. **Eject** returns to your working cassette. During field playback, **Loop** or **L** repeats the sound. **Wake** sets the alarm and **WAV** downloads a copy.
* Hear your recordings again in the journal’s Scrapbook. The 808, modular field sampler and four-track share a single collection of sounds. Tap the triangle to listen, then tap a name to use it. Each pad, patch and track keeps its own choice. Photographed birds add their calls.
* A **Live slot** follows the working cassette if you record over it. Choose a kept tape or sample for a sound you want to keep playing. Removing that copy from the case silences pads and patches that use it. Recorded takes, four-track transfers and finished records keep their audio.
* A whole tape goes straight to the record lathe. Mixing is optional.

### The cuckoo clock

Tap the clock on the music room wall, then tap its dial to see the works behind it.

* **Wheels** — Drag a wheel from the drawer onto each empty post. Its teeth should just reach the little gear on the next post. Drag it off to try another.
* **Key and pendulum** — Turn the key clockwise to wind the spring. Swing the pendulum to one side and let go.
* **Setting it** — With the dial closed, drag the long hand. The bird calls as it passes the hour. The clock starts out slow. Slide the bob up or down the pendulum, then see how it did by morning. Each result is pencilled on the scale beside it.

On a keyboard, **Enter** opens and closes the dial. Pick a wheel with **← →** and use **1–3** for the posts. **W** winds, **Space** swings the pendulum and **↑ ↓** move the bob. With the dial closed, the arrows set the hands.

<details>
<summary>If the key is missing</summary>

Red curls are caught on the chain. Look behind the cushion on the sofa in the music room.

</details>

### The bicycle workstand

In the driveway, tap the tools on the siding or the floor pump. You can still hop straight on the bike. Each job has different pressures, dirty links and a wheel to straighten. Work in any order.

* **Tyres** — Pump up and down and hold the red valve to bleed off excess air. Check both tyres against the pressures on the card. On keys, use **F** or **R** to choose, **↑ ↓** to pump and **B** to bleed.
* **Chain** — Choose a rag, oil or inspection. Turn the pedals backwards. Follow the red link to see when the whole chain has come round. Wipe off excess oil. On keys, use **R**, **O** or **I** and hold **Space**.
* **Wheel** — Spin the wheel, watch the gap at each pad and stop where the rim rubs. Work it towards the wider gap with the brass wheels. A turn affects nearby spokes too. **Space** starts and stops the wheel, **↑ ↓** step between spokes and **← →** make adjustments.

Switch tools with **1–3**. **Check bike** or **Enter** tests your work. Adjust the same bike, take another job or go riding. Good tyre pressure helps the bike roll farther from the lookout, a clean chain improves acceleration and a straight rim helps braking. Your normal ride stays available even if you leave a repair unfinished.

### A two-line kite

Look in the grass beyond the honey stand in **Bluebell Meadow**. On the first ride past the signal works, listen for your dog and ring the bike bell by the hanging bell. You can also tap the hanging bell itself.

* Pull with both thumbs to launch. Hold one side to turn towards that hand. Ease both lines upwards with the nose up to land. With one finger or a mouse, tap the kite and drag from the middle to steer.
* In **Free flight**, try a loop, a figure eight, a low pass and a soft landing. Open the flight menu for **Ribbon run**. Fly through five hoops in order and try to beat your time. The route changes each game day.
* On keys, **Space** pulls both lines. **A** and **D** or **← →** steer. Hold **↓** to ease both lines. **M** opens the flight menu and **R** resets.

### Hiking Bellweather Peak

From the driveway, head right on the gravel below the lake sign. At the lower tram station, walk right past the car to the **PEAK** sign. The trail stays open even if the lift has no power.

**PEAK** leads straight into **Cedar Run**. Run left or right and hold **Space**, **Up** or **▲** for a higher jump. Cross the creek on the drifting logs or spring off the first bough to the fallen cedar. A bough gives under your weight. Keep jump held as you land and it throws you. Keep holding jump to catch the edge and pull yourself up. On a thin crack, move along it and jump again. Hold jump to catch a rope, lean into the swing and jump again on the rise. A low landing can still lead up. Above the falls, jump as the last rope swings toward you. If you miss, steer for whatever is below and carry on from where you land. Lit lanterns mark checkpoints. The last one takes you back only when there’s nothing left to land on. After going home, take the same sign back to your last lantern or lookout.

From **Cedar Falls**, run right. Follow the rising steps to the first rope or stay low and cross the stream to climb the dry side of **the Granite Wall**. At the gorge, wait until you’re swinging up the far side before you leap. The last rope sways in the wind, so watch the knot come toward you. Where leaves rise in the spray, ride the center all the way up for the biggest lift. The upper spray curls back to the left. If you land on the right, use the pale cracks to climb back up. Some of the springs run in pulses. The trickle thickens before each one, so cross while it’s thin. Take a running jump from the edge over the last waterfall. The lanterns save your climb.

Rest at **Blue Tarn** above the wall. Cross **Tarn Boulders** on the high blocks or take the low line at the water’s edge. Some of the slabs balance on a point. Stand on the near end of a long one until it settles, then run up it and jump from the high end. In **The Chimney**, jump against a wall, then press jump again to kick across. Grit comes down ahead of a falling stone. Wait on the other wall until it passes. Wedged stones slip a moment after you land.

Follow **PEAK** from High Saddle to **Windward Ice**. Keep moving across the thin snow bridges. If one gives way, look for a crack or a shelf below. Blue ice is slick, so brake early. Past the last lantern before the cornice the bridges go one after another. Don’t stop. On **Summit Ridge**, the flags show the wind. Let a gust carry you across, or wait for the lull if it’s in your face. There, jump from the first rope and keep holding to catch the second. The needle between them gives you another chance. Head left for the pennant.

Each place on the climb has its own hour, and the clock turns to it as you walk in. You start in the morning, reach High Saddle at sunset, spend the night there and come out on top soon after sunrise. **Hold time** in the clock keeps the hour you have.

The climb is one way. From **Bellweather Peak** you can ski down or take the gondola. It stops at the tram station, **Cedar Falls**, the observatory, **Blue Tarn**, **High Saddle** and **Bellweather Peak**, once you've been there on foot. Walk up to the car, or tap the gondola by the clock from anywhere on the mountain, even halfway up a climb. Pick a place on the board and ride straight there. A climb you leave keeps its last lantern, so tap its name to carry on. At the peak the wheel is iced over. Choose **Free the last wheel** and the line runs all the way to the top. **Home** works anywhere too, and the **PEAK** sign at the station takes you back to where you stopped.

Hold **Shift** to jog on foot. Tap the clock for the local temperature and forecast. At a tricky stretch, **… → Controls** explains how to move there.

### Skiing down

The skis stand at the far end of **Bellweather Peak**, past the cairn, beside a red flag. Choose **Ski down to the forest** or just walk off the end of the peak. You go back past every place you climbed and stop beside the gondola at the lower tram station. It takes two to three minutes.

There is one thing to press: **Space**, **Up** or the mouse button. On a phone, tap anywhere on the picture. Held upright, the hill fills the whole screen. Press it and he jumps, the same as on the climb. Keep holding and he turns over. Press again in the air for another flip. Land one and the skis run faster for a while. Nothing on the hill can stop you.

* **Summit Ridge** ends with the cornice letting go. Ride the front of the avalanche down through the clouds.
* **Windward Ice** goes under the glacier. Break the icicles and go round the frozen waves.
* **The Chimney** drops away in steps, then winds three times round a pillar. Hop on the way round for the bells.
* **Blue Tarn** is frozen flat. Press as you touch the ice to skip like a stone. Something under there is keeping up with you.
* **The Granite Wall** has gondola roofs to bounce along, three ropes in a row and the falls, frozen top to bottom.
* **Cedar Run** has snow to knock off the boughs, a fallen cedar to ride and a tree to ski through. Keep a chain going and see who joins you.

The last jump goes over the lake in slow motion, with time for as many flips as you like, and somebody takes a photo.

Everything scores. Link things before the bar under the score runs out and they multiply, up to ten times. A flip you don't finish ends the chain, but you keep what it was worth. At the station you get the photo, what the run came to and how you did in each place. The photo and a trail map with your line on it go into **Journal → Finds**. Your best run skis with you next time as a pale figure. New snow, wind and fast days take turns, and the bells hang a little differently each morning. The skis stay by the car, so you can ride up and go again. After your first run the way down is marked on the gondola map. **Home** ends the run.

<details>
<summary>Lookouts and the refuge</summary>

* Ring a bell at each elevation by tapping the brass or pressing **E** beside it. The tune goes into **Journal → Finds**. Tap the tarn to sit by the water.
* At the cairn, tap the brass plate. Drag the view or use the arrows. Tap a landmark or press **Space** to focus. Take a steady look at home to make a postcard you can turn over in the journal.
* Use the red door to enter the refuge. Light the stove, choose a cocoa blend, pour, stir and sip. You can hold Space to pour and stir. The register keeps your dated entries and stamps your journal. The bunk offers a place to rest until the light changes.
* Try visiting the peak after dark. The high slopes can get snow while rain falls by the house.

</details>

## Off the path

Your dog sometimes stops to investigate something in the woods. Give him a moment. Listen for machinery above the trees, keep an eye on the shallows and take a closer look when you pull a record off the shelf. You can follow any of these leads first.

The **Controls** panel has tips for wherever you are standing. You can always come back later. Discoveries are saved in the same browser as your records, catches and tapes.

<details>
<summary>Extra controls for the places you find</summary>

* At the swimming hole, tap or press Space to let go of the rope. Swim with the arrows or tap the water. R gets you back on the rope. Slide the glass open from the bench in the little hideaway to hear the falls.
* At the Fern Falls wheel, start with a lump of clay. Tap its name to change the clay before you begin. Stoneware is forgiving.
* Set the speed with the pedal. Brace the lower front of the lump and press up toward the center until the wobble settles. Drag down from the top center, then sideways from the well to widen it.
* Pull up from the bottom edge in steady passes. Drag sideways at the height you want to shape. Pinch in for a neck or pull out to flare a lip. Wet your fingers if the clay drags. Hold the sponge over the lip to take up excess water.
* Press **Stop** to inspect the piece. Drag left or right to turn it, up or down to tilt. Press **Spin** to keep shaping. On a keyboard use P to stop or start, arrows to move, Space to press, W to wet your fingers and S for the sponge.
* Press **Wire** to choose a use for the finished shape. Pick a mug, planter, vase, water bowl, fruit bowl or coffee dripper. Choose **Display** to keep it on the shelf without putting it to work. You can go back to shaping or reclaim the wet clay until you start cutting.
* Pull the wire down to free the piece. Turn it over to trim the foot, add your mark and pierce a drain if needed. A mug handle needs a firm join at both ends. Select **Bisque** and **Fire** to harden the clay and move straight to glazing.
* Dip, pour or brush glaze onto the bisque. Overlaps can run as the glaze melts. Wipe the foot clean before loading. Tap **Kiln** and choose a firing length. Six hours gives a satin finish, eight a gloss and ten lets the glaze flow farther. The result appears immediately. On a keyboard, use **1**, **2** or **3** to fire, or **Backspace** to go back to glazing.
* Choose a front and name your piece. Each firing is final. The journal keeps a picture and notes. Use the **Home** shelf to put a planter under the kitchen basil, try a vase with meadow flowers, take an apple from a bowl or brew through your own cone. A leaky mug can still hold pencils.
* Fill the kettle at the spout and choose a jar. Watch the water and pour at the stage marked on the tin. When the liquid matches the dot, pour from the pot and take the cup. The plant book on the rug holds your notes. You can mark a favorite with a ribbon, tap the copper kettle beside the coffee dripper at home and tap it again after the whistle to pour. Tap the cup or press V to sip.
* Tap a bowl to turn it, or drag to exchange two bowls. With keys, use the arrows to select, Enter to turn, and Shift with an arrow to swap.
* On the mountain, **G** opens the gondola's route board. Use the arrows to pick a place and Enter to go.
* At the tram, use 1–4 for the switches and Enter for the starter. Tap out your initials on the line key with dots and dashes. Enter ends a letter. S stamps your call.
* At the summit telescope, wait in the loft if it’s still light. The paper chart shows the shape, relative brightness and compass bearing. Drag the sky or the brass scale beneath it. Turn the page with the arrows on the paper.
* Tap any two stars of the pattern in the sky. A good pair inks both on the chart. Fill in the rest in any order. Confirmed stars stay marked between visits. Pinch, scroll or tap **1×** for a closer look. **Hint** points out one star.
* Each completed shape plays a tune. Tap its stars to play them yourself. Choose **To radio** to arrange or broadcast the melody on 94.7 FM. A copy goes into your patch book at home.
* On keys, **Page Up** and **Page Down** turn the chart. Use the arrows to move between stars and **Space** to mark one. Use **+** and **−** for magnification and **H** for a hint. After a find, **Enter** takes you to the radio. There, **A** opens the arrangement, **Space** previews it and **Enter** saves it.
* Three things are afloat on the lake each day. The dog looks toward the nearest one. Tap it to set a course, then tap the water to cut the motor early and glide alongside. You can also steer over yourself and let go. The motor drops as you get close. Come in fast and your bow wave pushes it away. Some finds go up in the boathouse, some are for the dog or the hook, and some have a note inside.
* A loon and her chick keep to one part of the lake each day. If she calls, ease off the motor. Drift with it cut and she may come over. On dry nights, pull up slowly beside the camp’s paper lanterns to light them. A fast pass puts them out.
* In the boat, tap a destination or steer with a drag or the arrows. Let go to coast. A landing is the same as a find. Tap to go, then tap again or press Space to cut the motor and slide in. Leave it running and you’ll bump the dock. Tap feeding rings to ease up to that school and get the rod out. Tap the boat or press F to cut the motor and fish where you are. If you steer up to the rings yourself, you’ll have the same few seconds to cast. Press E to land at a jetty. Home sets a course back to the boathouse.
* On the island, tap the little sailboat. Pick one of three courses with the flags or 1–3. Steer toward the red buoy with taps or arrows. Zigzag to sail into the wind. Tap the watch or press R to try again.
* Play the rec hall upright with the letters on its keys, or touch nearer the front lip for a brighter attack. Hold **Pedal** or **Space** to let notes ring. Start the projector first to accompany a film live. Press **R** to arm a take, then press **R** again to keep it as a soundtrack. Switch views during the take to follow the sheet music.
* On the old forest road, hold left or right to pedal and let go to roll. Steer around the puddles with up and down. Brake with Space, ring the bell with B and park at a turnoff with E. On a phone, hold an arrow to pedal and tap the road to steer. You can also tap the wooden signs to ride to each stop.
* The road climbs to a lookout between the signal works and the meadow. Let go by the **Let it roll** board and see how far the bike carries you. A red ribbon marks your farthest roll in each direction. The faded ones were there first. Puddles slow you down and move each game day, and a doe sometimes stands in the road. Ring early and she’ll run beside you. At the handcar, alternate the left and right arrows or tap Enter to pump. Brake with Space. The signal levers take keys 1–5.
* Once the shed doors are open, trains ring in at the green cabinet. A card in the corner of the glass shows what each one carries. Logs go to the mill, passengers to the platform and boats to the quay. No. 8 runs straight through. Set the road with the orange, cream and blue levers, then pull a red one to clear the signal. The points stay locked until the train is past. Two trains can’t cross the same track, so decide who goes first. Tap a signal or a colored disc in the view to see which lever works it. Later turns are busier. You can leave halfway and pick it up again.
* In the meadow, tap the swing or use Space to push. Look for flowers. You can take a bunch home on the bike and rearrange it in the kitchen.
* At the glasshouse potting bench, drag the lamp and hold the key for mist. Each plant grows overnight in the way you left it, so the bends in its stem are yours. Bells follow the lamp, irises lean a little and the lotus turns away. A lamp too close singes the leaves and one too far leaves them thin. Water lasts two or three nights. Dry plants wait for you. After four nights a plant flowers and you can take it to the kitchen counter. If two pots flower together, a butterfly carries colour to the next seed. On a keyboard, use 1–3 for the pots, the arrows for the lamp, hold Space for mist and press Enter to take a flower home.
* Try the pool in the glasshouse. Pick a flower with 1–3 and drop a pebble with a tap. You can also aim with the arrows, use Shift to fine-tune the position and press Space to let go.
* Downstairs, steer in Dusk Line by dragging or using the arrows. Launch a pinball by dragging down and releasing, or hold and release Space. Press each side of the table or use the left and right arrows to flip. Swipe or press Up to nudge. P pauses the table and opens the rules.
* Open the basement railway and look at the bundle of photographs (P). The tray shows the five spaces for the missing parts. Tap a slot or press 1–5 to inspect it or fit a find. Each repair changes the layout. Try the whistle with W and turn the speed dial with Up and Down.
* When the Night Line ticket is in place, compare its times with the timetable (H). Use A, B and C to line up the switches and follow the lit rails. Enter or Space sends the train. The conductor punches each stop as you go.

### Photography and the darkroom

* Pick up the **Cedar 35** on the basement workbench. Open it with **P** or the camera icon. Drag to frame a shot, or use the arrows with Shift for small adjustments. Pinch, scroll or use **+** and **−** to change lenses. The grid stays off the film.
* Watch the scene in the finder. Tap the red shutter or press **Space** to catch a precise moment. **Timer 7s** or **T** gives you time to walk into the frame. The roll holds six undeveloped shots. The album holds eighteen photographs.
* Tap the film cartridge or press **F**, then **1–3**. Daylight 100 is fine-grained in bright sun. Color 400 holds detail in open shade. Silver 1600 is a fast, grainy black-and-white film. You can change stock between shots.
* The needle reads the light inside the center brackets. **EV** changes exposure in half stops. Tap **Instant** for a quarter-second or one-second exposure. Longer exposures gather more light and leave trails. A bright sky can lose detail even when your subject is well exposed. Grain and clipped highlights stay with each negative.
* Tap the film strip above the basement workbench, select a negative and choose **Print by hand**. Each shot gets one finished print. You can make test strips before you expose the full sheet. Once the lamp comes on for that sheet, your choices stay with the photograph.

#### A print by hand

1. Pick paper and contrast. The easel shows the negative. More light makes darker paper. Turn the dial, use **+** and **−**, or make a **Test strip**. Drag the band over a detail you care about and expose it. Five copies will get different times. Take the strip through the baths just like a full sheet. In daylight, tap a band to set that time. **Last strip** brings it back while you work.
2. Press **Expose sheet** when you’re ready to commit. Hold a card over the projected image to dodge an area lighter. You can also start the exposure by holding directly on the negative. After the timer ends, hold to burn a detail darker through an opening. A still card leaves a rim. Small circles soften it. Use the arrows and hold **Space** on a keyboard. **R** changes tool size. Try darkening a bright sky while leaving the trees alone.
3. Choose the developer temperature. Transfer the sheet and rock gently from side to side by dragging across the tray or holding the left and right arrows in turn. Watch the shadows fill in. At 20°C, try about 10–14 seconds. Warm developer works faster. Too little development leaves weak blacks, uneven rocking can leave one side pale, and waiting too long can fog the whites.
4. Transfer to the **stop bath** to halt development, then to **fixer**. Rock to help the film of milky silver salts clear. The sheet rinses and dries automatically. The game compresses bath times and uses a visible safelight for all papers, including color.
5. The print goes into your scrapbook as soon as it dries. Hold it up to inspect the grain, then choose **To album**. Use **Frame at home** for the bedroom or **For sleeve** for the lathe in the music room. To try a different approach, take another photograph.

Press **?** for bench notes and a pause. Leaving the darkroom puts your unfinished sheet aside. **Resume print** picks up where you left off, including any time already spent under the lamp or in the developer.

### The game room

* At the foot of the basement stairs, follow the little rug to the left. The same rug takes you back to the right.
* The eight cubbies beneath the plant start with just **BannerFolk**. Drag a box to move it or tap an empty space. **Turn box** lays it flat or stands it upright. Tap the spine to see the cover. On a keyboard use the arrows to move, **R** to turn and **Enter** to inspect. **P** takes you to the table. The shelf remembers each position.
* Tap the board, or sit and press E or Space. Rearrange the two armies and choose Fight. For a campaign, pick The March at the table. On a small screen, look in Bannerfolk’s menu.
* On a phone, tap **Roster** to show or hide the pieces. Pinch to zoom and drag with two fingers to pan. Use **+** and **−** to adjust the view or tap the four corners to switch between the armies and the full field.
* Use × or Escape to step away. Return to resume the same battle. Reloading Cedar FM restores your sandbox setup and your March checkpoint. A fight in progress restarts from its deployment after a reload.
* Win your first field in The March to earn a cup. Take a wizard, minotaur, hydra, baby dragon or valkyrie into battle and look above the paintbrushes. Choose which miniature to display at the desk.

### Make a record

1. In the music room, open the lathe on the low shelf beside the guitar. A new sleeve starts with your newest recording. If you have more than one choice, **Choose tape** opens the box of takes, loops, mixes, patterns, field tapes and bird calls. To save your first performance, play an instrument and choose **Keep take**. Use **Listen** to hear the side. The sleeve keeps the version you heard, even if you record a new take or change your mix later.
2. Give it a title and pick a developed photograph for the sleeve. The liner note is optional. **Style sleeve** opens a proof. Pick a paper, zoom in and drag the photo under the border. Tap the percentage to reset the framing. If you need to go downstairs to develop film, your draft waits here.
3. Press **Cut disc**. The needle travels across the blank as the record plays. **Finish** sleeves the full recording early. Choose **Play on turntable** to hear it immediately, or find your album on the shelf later. Open the paper tab for the liner and **WAV** download. The stereo file includes the cover where supported.
4. Take the tram to the summit. Choose your sleeve at the transmitter and press **Broadcast**. Your song stays on 94.7 FM as you go about your day. Tune in at home, in the boathouse, in the mountain refuge or in the railway carriage. Look on the liner for the first broadcast stamp.
   * Stay by a radio for a little while after a song goes out. Someone in the valley may join in. Choose **Look out** at the transmitter, or step onto the deck after dark, and watch for a light that moves with their part. Tap it from the summit window to hear them better.
   * Leave 94.7 on the next morning. They’ve been practicing. Try a slow song, a quick one and a field recording. Star songs count too.
5. With music playing, walk into the middle of the music room with empty hands. Tap the note or press Z to dance with your dog. Walk away to stop.

**Bring your own music**

* Choose a field cassette, save an instrument performance with **Keep take** or use a current jam. For free playing, **Keep take** saves the latest phrase, up to 30 seconds, along with any playing layers. A new note after five seconds of silence starts a fresh phrase. You can also make a four-track mix on the open reels. The lathe takes any of these directly.
* On the four-track, tap **+ Track** or press **1–4**. Tap the triangle to hear a part and its name to add it. Look under **Tapes** for a whole recording, **Samples** for a cut or **Birds** for a call. **My loops**, **My takes** and **Patterns** appear as you make music. Tap a filled track to replace or clear it.
* To play a new part, press **Record** or **R** and choose an instrument. If you have no recordings yet, **+ Track** takes you straight to the instruments. Your first note starts the tape. Shorter backing parts repeat while you play. Watch the time counter and press **Stop** to keep the part on the track. The recorder only hears the game.
* Space plays or pauses. Drag the reels to wind or press Home to rewind.
* Adjust the levels and pan, mute parts and watch the needles. SAT warms up the tape. Speed (S) changes both pitch and playback time. To keep a stereo copy while you change the mix, use **Save Mix** (M). A new mix replaces **Saved mix** at the lathe. Finished records keep their sound.

</details>

## Controls

| In the house | Action |
|---|---|
| Mouse or touch | Tap to walk or use an object. Drag to walk in landscape, or swipe to pan in portrait. |
| WASD or arrows | Walk. Hold Shift to jog, including when walking to a point you clicked. |
| E, Space or Enter | Use the nearest object or the one you selected. |
| C | Whistle, or throw a duck if you are carrying it. |
| J or N | Journal or binoculars at a viewpoint. |
| T or R | Time and weather or recorder. |
| M, F or ? | Mute, fullscreen, or controls. |
| Esc | Leave a close-up, stop walking to a target, stand up or open settings. |

Settings include key rebinding for walking, using objects and calling the dog. You can also choose a mixer, mono, less motion, sound captions and a slower walk. Close-ups use their own keys.

## A session at home

Tap an instrument to play right there. Choose **Close-up** for a closer look, then **Room** to look up again. You can switch views in the middle of a loop recording. **Esc** or **×** puts the instrument down. Try a new instrument where you find it. **Take home** or **Move upstairs** gives it a permanent spot in the music room and adds it to **Finds**.

With the guitar or your own sax in hand, tap the floor or use the **arrow keys** to walk as you play. On a narrow screen, drag to the edge and hold to keep walking. Tap a doorway to carry a phrase into the next room, down to the game room or out onto the deck. The band keeps playing as you go. Put the instrument down away from the music room or head out to the driveway to end the session.

* **Parlor guitar.** Choose a chord with **1–6**. Swipe across the strings or pluck with **A S D F G H**. Brush faster for a stronger attack, nearer the bridge for brightness or nearer the neck for warmth. **Space** strums down, **Shift + Space** brushes back up. Tap **Mute** or the bridge, or press **M**, to damp the strings. **Z** returns to the last chord.
* **Tenor saxophone.** Hold a pearl key or use **A S D F G H J K**. Slide sideways to slur, up for more breath, or down to soften the note and let its pitch fall. Hold two keys and release the second to return to the first. While walking is available, use **Shift + ↑ / ↓** to change breath and **Shift + ← / →** to bend pitch. In close-up, the arrows work on their own. Tap the scale or press **X** to change it. **Z** raises the octave. **L** starts a short performance. Take over at any time by playing a note.
* **Synth.** Play the keyboard directly through your patch. Touch toward the front of the keys or hold **Shift** for a firmer attack. The brass dots show the notes of the tenor’s starting scale, D major pentatonic. Try them over a guitar chord. Open **Close-up** to change the wiring or edit a sequence.
* **Cedar 808.** At home, tap the machine on the coffee table to play it on your lap on the couch. Tap it again for the full pattern editor. Pick a groove with A, B or C on the machine. D starts empty. Hit a pad to select a sound, then tap or drag along the sixteen steps. Hold a step to accent it. Drag the dials up or down to change tempo, swing or the selected sound. Hold Restore to return just that pattern to its original state. **1–8** play the pads, **M** mutes a part, the left and right arrows switch patterns, and **Space** starts and stops playback.
* **Sample a pad.** Tap a pad, then **Sample** or **S**. Try a deck chime in place of the bell while the groove runs. Adjust Tune and Decay on the machine. Each pattern has its own sounds. **Restore** inside the sampler puts the original drum back on that pad and leaves its steps and dials alone.
* **Play together.** Choose **2, 4 or 8 bars** beside **Loop** on the guitar, keys or sax. Tap **Loop** or press **R** and play. Your first note starts the recording. Try one chord per bar on guitar using D, G, Bm7 and A. When it repeats, switch instruments and play along. The lights mark the beats and the counter shows your current bar. The 808 only joins when you turn it on. **Keep take** saves the performance with the other audible layers under **My takes**. **At lathe** means the current version is already saved there.
* **Layers.** The guitar, desk keys and tenor each keep a separate take. The desk keys use the current patch. In **Layers**, bring parts in and out, adjust BPM, or undo the last take. The 808 and the desk sequence also have independent switches. The leftmost square stops the entire mix. Use the triangle to bring it back. When you leave the music room empty-handed the loops and drums stop, and the desk sequence follows the house stereo. Completed takes stay in your save.
* **Timing.** The desk, 808 and loops share tempo and swing. Try turning the tempo on either machine while another part plays. **Snap 1/16** aligns new notes to the nearest sixteenth and preserves each brush across the strings. Switch it off for looser phrasing. The clock still carries the whole performance through tempo changes.
* **Retakes.** Changing the bar count sets up your next recording. Choose **Replace** to record over just the current instrument. Canceling it or closing the instrument early keeps your old part. **R** arms or cancels, and **P** brings the current part in or out. On the desk, use **V** instead of **P** to keep every piano key playable. Leave the desk’s step editor before playing a live take.

<details>
<summary>Where to find the instruments</summary>

* The tenor stands beside the Camp Sundown rec hall piano. At home it's next to the parlor guitar.
* The 808 is tucked under the model railway in the basement. It moves to the coffee table by the orange sofa.

</details>

## The two-rack synth

Open the little book next to the keys or press **B**. Choose **Play** to hear one of the four scores. **Load patch** puts the same settings, cables and notes on the rack with the clock stopped. The music keeps playing around the house when you leave the synth running.

* **Play.** Hold the piano keys with a pointer or several fingers. The white keys on a computer are A S D F G H J K L and semicolon. The black keys are W E T Y U O P. The minus and equals keys shift the octave.
* **Shape the tone.** Drag a knob up or down, holding Shift for smaller changes. Double-tap a knob to reset it. Z undoes a change. On smaller screens, tap the magnifying glass for a closer look and drag the wooden rails to pan.
* **Patch.** Left-click two compatible jacks or drag between them. Left-click a wire to branch from its output. Right-click a cable or either plug to unplug it. On touch, tap its input twice. With an input focused, Delete or Backspace unplugs it. Z undoes the last change. Outputs with a solid label can feed several inputs. Gold carries audio, green carries control voltage and red carries the gate.
* **Follow the signal.** The two oscillators feed the mixer, then the low-pass filter, amplifier, echo and output. Try connecting Mixer Sum directly to VCA In to bypass the filter. Press Z to put the filter back. Try connecting Envelope ENV to VCF CV to make the filter open with every note.
* **Sequence.** Press Space or the red button to start or stop. In **Edit**, select a step and play a note to write it and advance. **Rest** clears that step. The arrows change bars. A step replaces all notes starting there, including a chord. For a fresh bar, open **My patches** and choose **New loop**.
* **Keep a patch.** Save a score, its cables and knob settings together in one of three slots under **My patches**. **Recall** brings it back. **Reset patch** restores the current demo.

<details>
<summary>When a new row appears above the synth</summary>

Look under **Inserts** in the patch book. Listen with **Play**, or use **Load patch** to change the routing yourself.

* The field sampler starts with a whistle. Tap its display to open the same sounds as the 808 and four-track. **To Keys** connects the gate, pitch and output for you. **Z** undoes the wiring. If you already have a working signal path, **Test** plays it as wired. Use Start and Length to isolate a slice, then reverse or pitch it. Trimming a patch leaves the cut in the case unchanged.
* The divider produces a lower pitch or a slower pulse. The spring adds a decaying tail, with separate decay, tone and mix controls.
* The radio can tune to rain, a live summit broadcast or Relay. A chart that you arrange at the summit can travel home as an editable score. The insert copies the notes, leaving the original arrangement at the transmitter intact.

</details>

## Other close-ups

* **Records** — Browse your whole collection on the hi-fi shelf to the right of the turntable in the music room. You start with Ridgeline and Aurora. Choose **Take home** when you find a record and it goes straight to that shelf. The little paper tabs open the liner notes. Earlier saves keep their collection and can still find the notes. Pick a sleeve, walk over to the turntable and tap the platter or drag the record onto it. Space puts it on or pauses and resumes playback. Drag the needle to start anywhere on the side, or back to its rest to stop. Left and right nudge it while a record plays. Drag the record itself to scratch it, or hold it still and let go. Take it off with R, then tap its cover on the shelf to put it away. Swapping records puts the old one back for you. Stepping outside returns a record in your hands to the shelf. The record on the turntable stays put.
* **Pizza oven** — Tap the red oven on the deck. Close it to step away at any point. The fire can preheat while you’re elsewhere. If there’s a pizza in the oven, its bake pauses until you return.
  * **Heat the stone.** Tap the kindling or press Space to light it, then choose **Dough**. You can start immediately. The stone heats more slowly than the air. Tap the temperature or press O during prep to check the fire. Add wood to raise the flame or bank a strong fire to slow it down.
  * **Stretch.** Drag a little dough outward, then work your way around the edge. Watch for thin spots and push those edges back in. Tap a hole to pinch it shut. You can make a smaller, thicker pizza, but leave enough room for the sauce. On a keyboard use left and right to move around the rim, Space to pull, down to tuck and Shift for finer adjustments. Space also repairs a tear. Press Enter to move to the next step.
  * **Dress.** Everything you’ve collected is on the same board. Tap any bowl to switch tools. Sweep the spoon for sauce, tap to pinch mozzarella or drag to scatter it. Go back to any bowl as often as you like. The layers stay in the order you put them down, including in your journal. A white pizza can skip tomato, and a marinara can skip cheese.
  * **Toppings.** Drag from a bowl or select one and tap to add pieces. With a topping selected, drag a piece to reposition it or drag it off the pizza. **Undo** or Z reverses the last gesture across all ingredients.
  * **Keyboard.** S selects red sauce, C selects mozzarella and number keys select toppings. If you’ve found them, G selects golden tomato sauce and H selects honey. Aim with the arrows and use Space to apply the ingredient. Hold Space while moving to draw with the spoon or sprinkle cheese. Press Enter to visit the oven.
  * **Test and launch.** Tap the stone or press F to toss in a pinch of flour. A slow toast to hazelnut brown is a good sign. If the flour burns immediately, expect a much shorter bake. Choose **Launch** or press Enter to slide the pizza in.
  * **Bake.** Watch the rim nearest the fire. Tap the pizza or **Turn** to turn it a quarter turn. Drag sideways to move closer to or farther from the flame, or hold Shift and use the left and right arrows. Hold down on the pizza to lift it and inspect the underside. Release to lower it. Choose **Take out** or drag down when it looks ready. Space turns the pizza, holding the up arrow lifts it and Enter takes it out.
  * You can also use honey after baking. Tap the pot before the first cut and draw the glaze. Tap it again to return to the knife. H changes tools, Space adds a drizzle and Z undoes one.
  * Swipe from crust to crust three times through the same point to make six slices. On a keyboard, aim with the arrows and cut with Space. Hold Shift for finer adjustments.
  * Tap any grade after slicing to read a tasting note. The score out of ten covers the stretch, the sauce and cheese you used, the bake and slice area. The bottom and the rim cook independently. Topping count and placement are up to you. Tap a slice to eat it or press Space.
  * Tap **Photo** or press **P** on the result screen, name your pizza and choose **Save**. The photo shows the whole pizza with your cuts, even if you’ve eaten a slice. Close the journal to finish eating. Choose **To table** or press Enter to walk over and eat the first remaining slice. Closing the oven also leaves the slices on the table. **Again** or R starts a fresh pizza and clears the old one.
* **Crokinole** — You play red against your poodle. First to 100 wins. Take eight shots each, alternating who goes first from round to round. Tap to shoot or slide your disc along the near edge, pull back and release. A longer pull gives you more power. Once per round, tap the biscuit on the table or press B before your pup shoots. He’ll be distracted and send his next disc into the gutter. Both players follow the [NCA shot and scoring rules](https://nationalcrokinoleassociation.com/resources/) for each shot.
  * The two large numbers on the slip are your game totals. The dots show discs left to play. The smaller numbers beside the round show what’s on the board, including sunk twenties. At the end of each round, only the winner adds the difference. A 55–40 round earns 15 points. A tie earns neither player any points.
  * With an opposing disc on the board, hit one directly or through a chain of discs.
  * With no opposing discs, the shooter or any disc struck in that shot must **finish** touching or inside the 15 line. A center drop counts. Passing through the circle or leaving an untouched disc there doesn’t count.
  * A foul costs the shot and every disc struck, including any 20s from that shot. Other discs stay put.
  * The rings score 5, 10 and 15 from the outside in. Touching a line scores the lower value, so a disc on the 15 line makes a legal opening shot worth 10. Touching the outer line scores zero and removes the disc. A disc hanging over the hole is still in play for 15. A later shot can knock it in or away. A hard shot can bounce off the far lip or skip over the hole. Only a full drop on a valid shot banks 20 for the disc’s owner.
  * A/D move, left/right aim and up/down change power. E flicks, Z undoes the exchange and R restarts the current round while keeping earlier scores. Select Next round or press Enter to continue. You can leave and return mid-game.
* **Binoculars** — Drag or use the arrows to pan. Pinch or use + and − to zoom. R recenters the view.

<details>
<summary>Two things to try by the water</summary>

Photograph a bird catching its meal. Look for a small school rippling near where it fed, and cast there while the fish are still rising. A successful catch puts the photograph and fish on the same journal page. Follow the link from the bird to your catch, or from the fish back to the dive.

For trout at the shore grill, choose alder smoke before starting, or press S. Give both sides time on the cooler rim. Watch the color and the smoke before plating. A well-smoked catch gives the pizza oven a new ingredient.

</details>

## Saving

The house saves to local browser storage. Bannerfolk loads from its own website. The table retries missed files, then checks a tested revision in Bannerfolk’s own GitHub repository. It caches a complete version once the board starts. The table has its own save in this browser’s Cedar FM storage, separate from the standalone game. The three cassettes, tape case, saved takes, four-track session, master and records use IndexedDB where available. If a case entry says **This visit only**, export it before leaving. If storage is unavailable, your studio work lasts only for this visit. Use **WAV** to keep an independent audio file. Browser data is tied to the site or file you open. A new device, a different preview address or a moved offline file can have separate saves. Clearing site data can erase the house, tapes and records. Private browsing and some file viewers may limit storage or audio.

## Source

For changes to how an activity feels, start with the [activity design guide](docs/activity-design.md) and [lessons from play](docs/activity-lessons.md). The examples include spoilers and suggested playtests.

`js/neighbors.js` listens to a finished record, or reads a star chart, and writes the part that a neighbor plays back. `js/summit.js` decides when they come in. `js/valleyday.js` handles daily conditions and runoff. `js/weatherart.js` paints the moving weather. The shoreline in `js/lowwater.js` and the machinery in `js/passage.js` share the lake’s state. `js/waterorgan.js` voices the four ranks and the stereo reflections in the pump house. The counter in `js/brewstation.js` and the close-up in `js/coffeeart.js` reflect the brewing stages in `js/pourover.js`.

Vanilla JavaScript, Canvas, SVG, CSS and Web Audio. All game assets are in this folder. The interiors use separate painted lighting plates with dynamic scenery, props and animated sprites. Room geometry and object destinations live in `js/home.js`. The simulation is in `js/game.js` and the renderer in `js/scenes.js`. The renderer keeps a 960 × 540 coordinate system for movement and touch. Each room is drawn on a 1280 × 720 grid. The outdoor scene in `js/terrace.js` uses a double-width 2560 × 720 grid. The skyline, railway, forest and two nearest cedars in `js/valley.js` follow the camera at different speeds. The same landscape shows through every gap in the railing, even at the two ends of the porch. `js/raster.js` keeps the original colors of the paintings and character frames, sampling both on the same grid. The display scales the finished scene with nearest-neighbor sampling. The music room's two rows of modules, cables, book and sleeves are painted into the room before it is scaled. The LEDs follow the live synth. Its full controls and labels appear when you open it. The record catalog and illustrations live in `js/records.js`. Only one vinyl side is decoded at a time. The floor light and character shadows share the window geometry in `js/lighting.js`. In `js/windows.js`, the window frames stay fixed while the distant hills, trees, railing and deck respond to the camera pan. The train in `js/rail.js` follows a shared clock across the bedroom, deck and music room. The synth's live audio engine is in `js/voice.js`. The signal routing and original scores are in `js/patches.js` and `js/scores.js`. The rack, desk and book are in `js/rack.js`, `js/instruments.js` and `js/book.js`. Cedar Valley Sans adapts Pixelify Sans for small screens. Both faces are included under the SIL Open Font License in `assets/OFL.txt`. Short instrument labels and scales use the hand-drawn glyphs in `js/lettering.js`.

The foreground planks and checkerboard tiles continue to the edge of each room in `js/floors.js`. The patio and baking view share the enamel oven in `js/hearth.js`. The dough, melting cheese, toppings and browning are drawn by `js/pie.js`. The elastic rim and tears live in `js/dough.js`, the fire and stone in `js/woodfire.js`, and the heat zones, slice geometry and scoring in `js/technique.js`. The board layout lives in `js/mise.js` and layer order in `js/assembly.js`. The oven and controls in `js/pizza.js` use the drawings in `js/peel.js`, `js/ladle.js` and `js/roller.js`.

The driveway, scrolling trail and lake share the room renderer. The view down the hill in `js/inlet.js` uses separate layers for the skyline, water, headland and stands of firs. Only the camera changes the parallax. `js/woods.js` layers the scenery, weather and light. `js/boots.js` matches hiking boots to the character frames. Fetch lives in `js/shore.js`, with the dog's water animation in `js/swimmer.js`. The throws and moving wave fronts in `js/skipping.js` share the close-up lake view with the rod. The binocular view and field notes live in `js/birding.js`. The rod, line, fish behavior and log are in `js/fishing.js`, with fish illustrations and animation in `js/fishart.js`. The shore grill uses `js/grill.js` for cooking, `js/coals.js` for the kettle and `js/cookfish.js` for the fish. The recorder in `js/tape.js` taps ambience and physical sounds in `js/audio.js` before playback and controls join the mix. Site and shelter sounds live in `js/places.js` and `js/shelter-sounds.js`. The tape case and reel controls live in `js/sampler.js`. The shared catalog, playback buffers and sampler controls live in `js/sounds.js`.

The pocket journal in `js/journal.js` reads permanent collections through `js/collections.js`. The media in `js/scrapbook.js` comes from the existing photo, tape and record stores. `js/notices.js` handles first visits and quiet discoveries. Run `node tests/journal.cjs` to check migration, history limits and notification timing. The shared viewpoints are in `js/habitats.js`. See `js/pantry.js`, `js/sleeves.js`, `js/expansion.js`, `js/library.js` and `js/mementos.js` for finds that change the house.

The little objects in the house have separate scripts. The curtain lives in `js/linen.js`, the newspaper in `js/dispatch.js`, and the deck table and bird feeder in `js/patio.js` and `js/perch.js`.

The rider and controls are in `js/bike.js`. The moving layers, road and signposts share a camera in `js/road.js`. The workbench, railway and pinball table use `js/basement.js`, `js/model.js` and `js/pinball.js`. The hideaway retains the original room key in `js/spring.js`. The window, bench and wildlife use `js/tealife.js`. The pottery studio uses `js/ceramics.js` and `js/clay-*.js`. Household use and the firing journal live in `js/pottery-home.js` and `js/potterybook.js`. Tea blends and recipes use `js/blends.js`. The railway discoveries, passenger car and nursery use `js/line.js`, `js/nursery.js` and `js/glasshouse.js`. The camera stores exposures separately from the house save in `js/film.js`.

### Keeping new art consistent

Start with the [shared drawing tools](docs/art-bible.md#what-to-reuse), find the location in the [room index](docs/art-bible.md#room-index) and review the change in motion with the [play checks](docs/art-bible.md#review-sheet).

Each room uses a 960 × 540 camera and a 1280 × 720 drawing surface. For a small object, start with its size on that surface. Draw the design at that size with `SceneRaster.pens`, or sample a larger illustration once with `SceneRaster.prepare`. Cache the result and position it with `SceneRaster.stamp`. Use a separate detailed drawing when the player picks it up. A thin highlight that works on a close-up can cover an entire screw or stem from across a room.

Check a prop against its support in daylight, dusk and darkness. Keep highlights inside its silhouette and apply lighting on a separate transparent surface before compositing. Include the object’s shadow, its reflection if needed, and any foreground edges that pass in front of it. For animated scenes, compare the same object at either end of the camera pan and while it moves.

Check the empty spot after pickup, the shelf or desk at home, and the journal entry. Try returning to the room with a saved game. Compare desktop with portrait and landscape phone layouts, including the expanded rack and all other objects on the same shelf.

Run `python3 build.py` in this folder to create the standalone file and a source archive in its parent directory. The build uses only the Python standard library.
