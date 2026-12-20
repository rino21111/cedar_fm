# Cedar FM activity audit

[Design principles](activity-design.md) · [Activity audit](activity-audit.md) · [Filterable CSV](activity-audit.csv) · [Art guide](art-bible.md)

**Design notes with spoilers**

Design review of the 65 entries in the activity journal at [`5f54fe4`](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/activities.js). Evidence comes from the code and game guide, with isolated checks for the shutter and sleeve draft. Each listed playtest is a proposal. Handling, visual polish and player comprehension still need observation in play.

The journal covers 28 pursuits, 28 pastimes and 9 little moments under this classification. Each entry gets one primary purpose and one decision. **Keep** allows bug fixes and craft improvements. **Remove** applies to one task, with its object and discovery preserved.

| Recommendation | Count | Activities |
| --- | ---: | --- |
| Keep | 49 | See the full review below. Avoid new progression requirements. |
| Deepen | 7 | [Photography](#photography), [Stargazing](#stargazing), [Shore grilling](#shore-grilling), [Boating](#boating), [Cycling](#cycling), [Survey table](#survey-table), [Night nursery](#night-nursery) |
| Connect | 2 | [Film projection](#film-projection), [Water organ](#water-organ) |
| Simplify | 6 | [Cutting records](#cutting-records), [Fishing](#fishing), [Clock repair](#clock-repair), [Telegraph](#telegraph), [Mountain cocoa](#mountain-cocoa), [Dusk Line](#dusk-line) |
| Remove | 1 | [Photo puzzle](#photo-puzzle) |

## What to change first

Finish one small journey and test it before starting another.

**A photograph for a record**

Keep the chosen audio with the sleeve. In an isolated test, saving take B switched a draft away from A. Both recordings survived. Only an explicit choice at the lathe should switch the draft. Keep the mixer optional.

**Then give the shutter a moment**

A simulated scene change left the camera one view behind. Test a moving dog with two still-camera shots. Develop one for take A, leave to record B and return. Check that the pose, title and sound of A survive reload and playback.

**Stars and fish**

Give players a decision they can read. Try orienting the first star pair and judging the edge of a fillet before adding any content. Keep guided tracing and explicit control help. Test with a beginner and someone who already knows the hobby.

**The road and lake**

Prototype just one coast into a familiar stop and one motor-off approach to a dock. Compare with sign travel and tap-to-land. Keep the change only if a player can anticipate the difference and still travel easily.

**The first cut**

Test turning over the camp photograph directly. Keep the worn photo, timetable, model deduction and old journal credit. Compare comprehension with the six-strip version. Restore the puzzle if players miss the repair itself.

**Hold for later**

Once the recording path is dependable, capture a water organ phrase. Use the glasshouse as a model. The train radio carries both the notes and the timing of the ripple the player made.

## All 65 activities

[A morning at home](#a-morning-at-home) · [Little moments](#little-moments) · [The table and the desk](#the-table-and-the-desk) · [Looking closely](#looking-closely) · [Playing together](#playing-together) · [From a sound to a record](#from-a-sound-to-a-record) · [Water’s edge](#waters-edge) · [Across the lake](#across-the-lake) · [The spring and the intake](#the-spring-and-the-intake) · [The forest road](#the-forest-road) · [Clocks, signals and rail](#clocks-signals-and-rail) · [Above the treeline](#above-the-treeline) · [After dark](#after-dark)

## A morning at home

The best test of a handmade object is whether you reach for it the next morning.

### Tending plants

**Keep** · Pastime · Utility · [garden.js L9](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/garden.js#L9)

Basil branches after a pinch. The first harvest stocks the oven. A wilted plant can recover.

Protect the first harvest and the game clock. Real time away should cost nothing.

*Playtest*  Leave a pot dry, come back and nurse it back to life. The oven should still have basil.

### Pottery

**Keep** · Pursuit · Creation · [ceramics.js L23](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/ceramics.js#L23) · [ceramics.js L824](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/ceramics.js#L824)

A pierced planter drains differently. A chosen mug or dripper can be used for coffee.

Check that players can find the shelf’s Use action. Six well-used forms are plenty.

*Playtest*  Fire a lopsided blue mug. Can you recognize your glaze over coffee after a reload?

### Pour-over coffee

**Keep** · Pursuit · Mastery · [pourover.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/pourover.js#L1) · [coffeeart.js L576](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/coffeeart.js#L576)

Bean, grind and flow affect contact time. A tasting card lets you diagnose the cup afterward.

Keep the paper fold and the pour. Give people room to develop a recipe by taste.

*Playtest*  Brew the same lot twice, changing only the grind. Can you predict which bed drains first?

### Making pancakes

**Keep** · Pursuit · Mastery · [pancakes.js L47](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/pancakes.js#L47)

Batter spreads, bubbles open, and a premature flip can fold the cake. The pan fits three.

Let beginners make one and experienced cooks juggle three. Preserve the paused batch.

*Playtest*  Pour two different sizes. Can you get both golden by flipping at different times?

### Pizza making

**Keep** · Pursuit · Creation · [pizza.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/pizza.js#L1) · [dough.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/dough.js#L1) · [pie.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/pie.js#L1)

Stretch, layer order, fire and stone heat leave visible differences. The journal keeps the actual pie.

Keep the freedom to make a white pie or a marinara. Leave criticism until the meal.

*Playtest*  Make a favorite twice. Can you fix the underside while keeping the topping pattern you like?

[Back to index](#all-65-activities)

## Little moments

A tiny interaction earns its place when the world answers in a way that belongs there.

### Wind chimes

**Keep** · Moment · Pleasure · [perch.js L24](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/perch.js#L24)

Five tubes give five notes. Each can be struck directly.

Stop at touch, sound and settling motion. A required melody would make the deck less restful.

*Playtest*  Tap one tube, then walk on. Can you hear it decay naturally as you leave?

### Feeding birds

**Keep** · Moment · Discovery · [perch.js L12](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/perch.js#L12) · [perch.js L51](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/perch.js#L51)

The visitor on the rail, at the window and in the glasses is the same bird.

Preserve that continuity. Let seed invite a visit without guaranteeing a missing species.

*Playtest*  Feed a bird, raise the binoculars and lower them. Is it still the same visitor?

### Duck toss

**Keep** · Moment · Pleasure · [game.js L992](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/game.js#L992) · [home.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/home.js#L1)

A squeak starts a chase. A landing has to make sense in each furnished room.

Spend polish on where the toy lands and how the dog gets to it. Avoid a distance contest.

*Playtest*  Toss near the mirror and furniture. Can you follow the toy through every overlap?

### Meadow swing

**Keep** · Moment · Pleasure · [bike.js L1645](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L1645)

The meadow offers a place to sit and push off after a ride.

Let a push carry through to a quiet stop. Leave the player alone at the top of the arc.

*Playtest*  Give one push and take your hands off. Is it pleasant to just watch?

### Dancing

**Keep** · Moment · Pleasure · [game.js L1557](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/game.js#L1557)

Play music and step into the room with empty hands. The dog joins in.

Protect spontaneous starts and a walk-away exit. No score or compulsory finale.

*Playtest*  Dance to a homemade record for one verse. Can you leave while the music keeps playing?

[Back to index](#all-65-activities)

## The table and the desk

A quick morning puzzle, a whole match and a personal project deserve different amounts of attention.

### Breakfast puzzles

**Keep** · Pastime · Mastery · [dispatch.js L12](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/dispatch.js#L12)

The paper offers three increasingly large routes. Backtracking erases pencil marks.

Keep the breakfast-sized puzzles. Save more elaborate constraints for the Sunday book.

*Playtest*  Leave a route half finished. Can you come back, undo a wrong turn and carry on?

### Puzzle books

**Keep** · Pursuit · Mastery · [library.js L9](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/library.js#L9)

Five volumes cover tracks, planting, clocks, light and paths. Marks survive closing the book.

Preserve distinct rules and bookmarks. A solved volume can simply stay on the shelf.

*Playtest*  Close two books on different unfinished pages. Both should open where you left off.

### Crokinole

**Keep** · Pursuit · Mastery · [crokinole.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/crokinole.js#L1) · [board.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/board.js#L1)

A disc can hang on the lip, hit a chain or bounce out. Rounds contribute the difference to 100.

Keep the two counters and optional biscuit. Leave a clean way to play without using the bribe.

*Playtest*  Play a full match without the treat. Can both opening fouls and near misses be explained from the table?

### Paper airplanes

**Keep** · Pursuit · Mastery · [paperfold.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/paperfold.js#L1) · [flightnotes.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/flightnotes.js#L1) · [valley-flight.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/valley-flight.js#L1)

The same crease affects repeated flights. The deck tests release angle and the valley rewards steering.

Protect refolding, trim and the two-flight log. Let each venue demand a different skill.

*Playtest*  Correct one crooked wing. Compare the next two throws before unlocking another plan.

### Bannerfolk

**Keep** · Pursuit · Mastery · [game-shelf.js L132](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/game-shelf.js#L132) · [boardgames.js L223](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/boardgames.js#L223)

The shelf remembers the box. The table can resume play and campaign wins can leave a trophy.

Judge the integration by entering, playing and returning on a phone. Leave room for another box someday.

*Playtest*  Move the box, fight, step away and return. Check pinch zoom and the saved deployment separately.

[Back to index](#all-65-activities)

## Looking closely

Waiting for the right moment is a skill. Let the player see what changed and choose when to act.

### Birdwatching

**Keep** · Pursuit · Discovery · [visits.js L39](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/visits.js#L39) · [fishing.js L73](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/fishing.js#L73)

Time, place and rain shape visits. A photographed feeding dive can point to a real fishing opportunity.

Protect the quiet intervals and that shared event. Let a call draw the eye to the right branch.

*Playtest*  Follow a photographed dive with a catch. Can you find both sides of the story in the journal?

### Photography

**Deepen** · Pursuit · Creation · [film.js L87](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/film.js#L87) · [film.js L124](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/film.js#L124)

When the scene changes behind a still camera, the shutter can save the old view before refreshing it.

Show the scene while the camera stays still and save the visible instant. Keep the timer and four lenses.

*Playtest*  Hold one composition as the dog crosses it. Take two shots without panning and compare the poses.

### Darkroom printing

**Keep** · Pastime · Creation · [film.js L154](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/film.js#L154) · [film.js L286](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/film.js#L286)

Quick development coexists with paper choice, exposure and local lightening or darkening. The negative survives.

Preserve both paths. A person making a first sleeve can get there quickly, then learn to print later.

*Playtest*  Make two interpretations from one negative. Can you still return to the original?

### Peak spotting

**Keep** · Pastime · Discovery · [peakview.js L367](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/peakview.js#L367)

The brass viewer rewards finding home in the valley with a postcard.

Let recognition carry the moment. Preserve the time and lighting of the original view on the card.

*Playtest*  Make a card at dusk. Can you recognize the same light when you read it next morning?

### Stargazing

**Deepen** · Pastime · Discovery · [summit.js L746](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/summit.js#L746) · [summit.js L930](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/summit.js#L930)

The finder circles the next star. Repeated Space presses can trace the entire tune.

Offer a chart to orient against the skyline. Let players find the first pair, with guided tracing always available.

*Playtest*  Find the same pair on a second evening without help. Check that guided play earns the same tune.

[Back to index](#all-65-activities)

## Playing together

Instrument depth lives in the sound of a gesture. The same gesture should survive recording.

### Modular synth

**Keep** · Pursuit · Creation · [instruments.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/instruments.js#L1) · [patches.js L37](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/patches.js#L37) · [expansion.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/expansion.js#L1)

A cable changes the signal path. Bird calls, tapes and radio material can enter a saved patch.

Keep an audible starting patch and undo. Preserve room for a strange patch that nobody planned.

*Playtest*  Change a single cable and listen. Can you restore the old sound and explain the difference?

### Drum machine

**Keep** · Pursuit · Creation · [drummachine.js L8](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/drummachine.js#L8) · [beat.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/beat.js#L1) · [loops.js L114](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/loops.js#L114)

Eight voices, tuning, decay and swing sit on the same clock as the desk and loops.

Protect timing when switching instruments. A short beat should be enough to start playing.

*Playtest*  Loop a chord over hats and kick. Change tempo and listen for drift across several bars.

### Parlor guitar

**Keep** · Pursuit · Creation · [loops.js L124](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/loops.js#L124) · [reelsources.js L405](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/reelsources.js#L405)

A strum snapped to the beat still remembers the order and spacing of the strings.

Preserve a playable first chord and the difference between brushing and picking.

*Playtest*  Record a slow upstroke and a quick downstroke. Can you tell them apart with your eyes closed?

### Panpipes

**Keep** · Pursuit · Creation · [performance.js L15](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/performance.js#L15) · [loops.js L169](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/loops.js#L169) · [session.js L6](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/session.js#L6)

The refuge pipes travel home. Breath and pitch gestures can follow the player into a loop.

Keep the instrument expressive with a single finger. The study is a way in for a first-time player.

*Playtest*  Play a soft phrase and a strong one. Does the difference survive the loop and the mix?

### Tenor saxophone

**Keep** · Pursuit · Creation · [performance.js L36](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/performance.js#L36) · [session.js L18](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/session.js#L18) · [loops.js L169](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/loops.js#L169)

The tenor can move from camp to the guitar stand. Pressure, attack and bends shape the line.

Protect the connection between a moving finger and the note. Check whether the tenor has its own character.

*Playtest*  Play one phrase on pipes and tenor. Can you identify each, then hear the bend in the recording?

[Back to index](#all-65-activities)

## From a sound to a record

The shortest path from a sound to a sleeve deserves as much care as the full studio.

### Tape recording

**Keep** · Pastime · Creation · [tape.js L721](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/tape.js#L721) · [reelsources.js L394](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/reelsources.js#L394)

Three reusable cassettes hold field sounds or a mix. One can wake you in the morning.

Preserve direct recording and replay. Keep the original place and time visible for field takes.

*Playtest*  Tape the lake. Without opening the mixer, can you hear the same water at home next morning?

### Four-track recording

**Keep** · Pursuit · Creation · [deck.js L185](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/deck.js#L185) · [deck.js L255](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/deck.js#L255)

Starter parts, live overdubs, faders and tape speed allow small edits or a complete mix.

Protect the optional route through four tracks. Let someone learn one fader at a time.

*Playtest*  Bring up just the guitar, print a master, then change the mix. Can you still hear the first version?

### Cutting records

**Simplify** · Pastime · Creation · [pressing.js L132](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/pressing.js#L132) · [lathe.js L549](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/lathe.js#L549) · [loops.js L340](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/loops.js#L340)

Keeping take B changes an unfinished sleeve from A to B. Take A survives, but the player never chose to switch.

Keep the selected take until the player switches it. For live mixes, offer to save the version they heard.

*Playtest*  Start a sleeve with A, leave, keep B, reload. The draft should still play A with the same title and cover.

### Spinning records

**Keep** · Pastime · Pleasure · [records.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/records.js#L1) · [stereo.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/stereo.js#L1) · [sleeves.js L387](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/sleeves.js#L387)

Found records join the home library. A handmade sleeve sits alongside the other albums.

Protect the ritual of putting on a record and the convenience of automatic filing.

*Playtest*  Find an album away from home. Can you play it, walk onto the deck and hear it continue?

### Radio broadcasting

**Keep** · Pastime · Creation · [summit.js L194](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/summit.js#L194) · [receivers.js L80](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/receivers.js#L80)

A personal side can air on 94.7 and earn a first broadcast stamp. Receivers elsewhere pick it up.

Let hearing your song somewhere unexpected close the story. Keep control in the player’s hands.

*Playtest*  Air a side, leave the summit and use a different receiver. Check the sleeve back home.

[Back to index](#all-65-activities)

## Water’s edge

The surface of the water can tell you where to cast, when to release and where the dog is going.

### Fishing

**Simplify** · Pursuit · Mastery · [fishing.js L56](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/fishing.js#L56) · [fishing.js L676](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/fishing.js#L676)

Rises, bait and tension matter. A pike, sturgeon or fish at least 75 cm long also unlocks maple miso.

Remove that recipe condition. Put the recipe by the grill and honor every old unlock. Leave fishing difficulty intact.

*Playtest*  Release a sturgeon. Can someone who never landed one still learn the recipe from cooking?

### Shore grilling

**Deepen** · Pastime · Mastery · [grill.js L235](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/grill.js#L235) · [grill.js L279](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/grill.js#L279) · [grill.js L376](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/grill.js#L376)

Two sides, a cooler rim and smoke already matter. Trying to plate early can trigger exact instructions.

Show an opaque edge advancing toward the center. Let the cook read smoke and skin, with advice after serving.

*Playtest*  Try a thick and a thin cut. Can you save the thick one from scorching and pack it for the deck?

### Skipping stones

**Keep** · Pursuit · Mastery · [skipping.js L44](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/skipping.js#L44) · [stonehand.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/stonehand.js#L1) · [skimthrow.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/skimthrow.js#L1)

A stone can be picked up, turned over and put back. Spin, release and waves affect the throw.

Protect judgement by eye. Keep a quick throw available for someone strolling the shore.

*Playtest*  Pick two similar stones, tip them edge-on and predict which will skip. Try it over several throws.

### Lake fetch

**Keep** · Moment · Pleasure · [shore.js L184](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/shore.js#L184) · [shore.js L219](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/shore.js#L219)

A swipe sends the ball into the lake. The dog can keep playing until you whistle.

Keep the dog’s small refusal and the wake leading to the ball. A score would add little.

*Playtest*  Make a short throw and a long one. Does the dog follow the splash and come back when called?

### Swimming

**Keep** · Pastime · Pleasure · [spring.js L306](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/spring.js#L306) · [spring.js L472](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/spring.js#L472)

Rope release changes the entry and the player can linger in the pool with the dog.

Keep the unhurried exit and immediate retry. Leave out breath meters and timed laps.

*Playtest*  Let go early and late, then float for a while. Is the pool inviting in all three cases?

[Back to index](#all-65-activities)

## Across the lake

Give the trip itself a little character. Let people get straight to camp when they want to.

### Boating

**Deepen** · Pastime · Pleasure · [voyage.js L1005](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/voyage.js#L1005) · [voyage.js L1178](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/voyage.js#L1178)

Manual velocity eases toward the input. Tapping a landing handles the approach. Fishing and binoculars work offshore.

In manual steering, let the stern carry through a turn and the wake show braking distance. Keep automatic docking.

*Playtest*  Cut power short of a jetty. Can you coast in by eye, then return with a single tap?

### Pond yacht racing

**Keep** · Pursuit · Mastery · [voyage.js L1636](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/voyage.js#L1636) · [voyage.js L1744](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/voyage.js#L1744)

Three courses ask the sailor to tack into the wind and judge the run between buoys.

Keep this as the place for demanding seamanship. The motorboat can remain forgiving.

*Playtest*  Try pointing straight at an upwind buoy, then tack. Can you see why the longer path wins?

### Camp piano

**Keep** · Pursuit · Creation · [farshore.js L84](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/farshore.js#L84) · [farshore.js L221](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/farshore.js#L221) · [reelsources.js L22](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/reelsources.js#L22)

The camp upright can keep consecutive takes for the projector. They also reach the home studio.

Leave the piano at camp. Hearing it again at home should bring that visit back.

*Playtest*  Record two short endings. Choose the older one for the screening and look for it on the reels.

### Film projection

**Connect** · Pastime · Pleasure · [farshore.js L113](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/farshore.js#L113) · [farshore.js L294](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/farshore.js#L294)

The projector can pair a film or your photos with a piano take. Music selection lives at the piano.

Put a small handwritten soundtrack label on the projector reel. Let it lead back to the existing piano controls.

*Playtest*  Arrive at the projector first. Can you find and change the accompaniment without a tutorial?

### Photo puzzle

**Remove** · Pastime · Discovery · [line.js L40](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/line.js#L40) · [model.js L75](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/model.js#L75)

Trading six strips restores a camp photo and reveals a timetable. The real railway deduction comes later.

Cut the strip swap. Keep the photograph, let a worn corner invite a flip and retain the timetable and journal history.

*Playtest*  Try an old half-mended save and a new one. Both should reach the same clue, with no lost credit.

[Back to index](#all-65-activities)

## The spring and the intake

One good consequence can outlast a one-time puzzle. Save the music the player actually wrote.

### Brewing tea

**Keep** · Pursuit · Mastery · [blends.js L34](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/blends.js#L34) · [spring.js L966](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/spring.js#L966)

Heat, steeping color and gathered leaves affect the brew. A favorite can travel to the kitchen.

Let taste and preference matter alongside technique. Keep the house preparation short.

*Playtest*  Steep one blend twice for different lengths. Can you taste the difference in the notes and find your favorite at home?

### Singing bowls

**Keep** · Pastime · Discovery · [spring.js L1216](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/spring.js#L1216) · [model.js L76](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/model.js#L76)

Moving a bowl changes reflections nearby. The puzzle leads into the search for a model bridge.

Let the reflections and gradual hints carry the logic. A single satisfying solve is enough.

*Playtest*  Try a wrong rotation and predict which neighboring image will move on the next turn.

### Sluice gates

**Keep** · Pastime · Discovery · [passage.js L281](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/passage.js#L281) · [lowwater.js L724](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/lowwater.js#L724)

Four wheels transfer water in different amounts. Matching levels opens the steps and brings a weather glass home.

Keep free undo and the sustained change in the house. Keep the solved state when water returns.

*Playtest*  Make a wrong transfer, hear or see the effect, then undo it. Return after the lake rises.

### Water organ

**Connect** · Pursuit · Creation · [passage.js L395](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/passage.js#L395) · [reelsources.js L379](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/reelsources.js#L379)

Eight pipes follow a saved twelve-step pin drum. The studio lacks a direct source for this pattern.

Let the field recorder keep a clean pass of the drum at its chosen speed, with the room’s decay intact.

*Playtest*  Use rests and a distinctive last note. Can you recognize both in the studio without visiting the intake again?

### Fireflies

**Keep** · Moment · Pleasure · [keepsakes.js L332](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/keepsakes.js#L332) · [keepsakes.js L454](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/keepsakes.js#L454)

Guiding the jar through the meadow brings a temporary glow to the bedroom. You can let the lights go.

Keep the glow temporary. Release is a beautiful ending in itself.

*Playtest*  Open the jar by the bed. Can you follow the last light out without receiving a task?

[Back to index](#all-65-activities)

## The forest road

Travel should reward attention while still letting someone get to the meadow for a quiet afternoon.

### Cycling

**Deepen** · Pastime · Mastery · [bike.js L861](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L861) · [bike.js L989](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L989)

Drive, coast and braking already reflect repairs. Rain reduces grip on boards. Signs can handle travel.

Use a gentle descent into an existing stop so a rider can learn when to coast and brake. Retain sign travel.

*Playtest*  Ride the same approach before and after a tune-up. Can you feel a different stopping point with no speed display?

### Bicycle repair

**Keep** · Pursuit · Mastery · [bikestand.js L133](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bikestand.js#L133) · [bike.js L989](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L989)

Tyre pressure, cleaning the chain and balancing neighboring spokes change how the bike handles.

Protect the option to ride immediately and to revisit a job. Skip wear timers and forced servicing.

*Playtest*  True one wheel. Can you see the pad gap even out on the next spin and feel it outside?

### Stunt kite flying

**Keep** · Pursuit · Mastery · [sportkite.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/sportkite.js#L1) · [kite-sky.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/kite-sky.js#L1)

Two hands control line tension. A solo drag, a soft landing and a daily hoop run support different kinds of play.

Preserve free flight and one-handed steering. A figure eight should be satisfying without a course clock.

*Playtest*  Try a low pass and recover, then repeat with one finger. Can you land deliberately in both cases?

### Flower arranging

**Keep** · Pastime · Creation · [bike.js L2793](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L2793) · [bike.js L2859](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L2859)

The position of each stem survives the bike ride. The arrangement can sit in your own ceramic vase.

Keep the asymmetry a player chose. Avoid a best bouquet or a required recipe.

*Playtest*  Place one tall stem off-center. Find it at breakfast, then move only that stem.

### Handcar ride

**Keep** · Pursuit · Mastery · [bike.js L1230](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L1230) · [bike.js L1303](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L1303)

Three accurate stops stamp readings and earn track. Repeat runs measure stopping error.

Keep the forgiving rollback for a miss. Precision gives experienced players a reason to ride again.

*Playtest*  Overshoot a block. Can you recover that stop without losing earlier stamps?

[Back to index](#all-65-activities)

## Clocks, signals and rail

A good puzzle teaches its own language. A player should be able to explain why a solution worked.

### Clock repair

**Simplify** · Pastime · Discovery · [keepsakes.js L170](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/keepsakes.js#L170)

A scrap of text explains that the two pulls advance the clock by 75 and 10 minutes.

Keep the arithmetic. Show each increment on its weight and preview the next position on focus or touch.

*Playtest*  After one pull on each weight, can you predict a useful next move without rereading the note?

### Signal box

**Keep** · Pastime · Discovery · [bike.js L1381](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L1381) · [bike.js L1463](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L1463)

Five levers adjust three readings from the handcar card. Brass numbers explain how they interact.

Preserve the visible relationship between the card, levers and needles. Keep the miniature signal as the reward.

*Playtest*  Move one lever a notch. Can you explain both what improved and what still needs adjustment?

### Line bells

**Keep** · Pastime · Creation · [bike.js L2390](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L2390) · [bike.js L2501](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/bike.js#L2501)

Coupled pins first make a puzzle. Freed drums can play a personal arrival tune and an answer from the other stop.

Keep the audible exchange. It gives these bells a purpose distinct from Morse initials and trail bells.

*Playtest*  Write a short call, travel to the other end and listen for the reply. Can you recognize both?

### Model railway

**Keep** · Pastime · Discovery · [model.js L75](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/model.js#L75) · [model.js L1327](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/model.js#L1327)

Five recovered parts change the miniature layout. The timetable and switches eventually call a real train.

Keep one coherent route puzzle. Make each repaired span visibly usable before asking for the next part.

*Playtest*  Fit a piece after a long absence. Can you see where it went and recall which route it changes?

### Survey table

**Deepen** · Pastime · Discovery · [line.js L88](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/line.js#L88)

The bearings intersect on a grid. The surveying clue uses place names and compass directions.

Pair each sight with a sketch of the actual view. Use the valley’s shapes to check a bearing before turning a dial.

*Playtest*  Can a visitor identify one bearing from the landscape, then verify it using the written clue alone?

[Back to index](#all-65-activities)

## Above the treeline

A shortcut and an adventure can lead toward the same mountain. They have different jobs.

### Mountain tram

**Keep** · Pastime · Utility · [lift.js L553](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/lift.js#L553) · [lift.js L1015](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/lift.js#L1015)

Four switches restore the starter’s 18 volts. Later rides can carry your stamped call.

Preserve one-time restoration and easy repeat trips. Save the demanding traversal for the trail.

*Playtest*  Return to broadcast a second album. Can you travel without doing the electrical puzzle again?

### Telegraph

**Simplify** · Pastime · Creation · [lift.js L186](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/lift.js#L186) · [lift.js L260](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/lift.js#L260) · [lift.js L1021](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/lift.js#L1021)

The key requires UP and DOWN before it accepts personal initials. The tram carries and sounds the result.

Offer the practice words on the card. Let someone who already knows Morse stamp a call immediately.

*Playtest*  Try a single initial first, then the practice route. Both should produce an audible signature.

### Mountain hiking

**Keep** · Pursuit · Discovery · [fork.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/fork.js#L1) · [highwire.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/highwire.js#L1) · [icefall.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/icefall.js#L1) · [crag.js L1](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/crag.js#L1)

Forks, broken boards, drifting ice and climbing holds require different ways of reading the terrain.

Protect reversible moves, pauses and safe returns. More distance alone would dilute the climb.

*Playtest*  Leave midway, resume and find the next foothold. Reverse a bad choice without a full restart.

### Trail bells

**Keep** · Moment · Discovery · [alpine.js L646](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/alpine.js#L646)

Three elevations make a small tune the journal can play again.

Let pitch and memory carry the collection. Skip a checklist on the trail.

*Playtest*  Ring them out of order and return home. Can you hear the mountain again from the journal?

### Mountain cocoa

**Simplify** · Moment · Pleasure · [refuge.js L566](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/refuge.js#L566) · [refuge.js L638](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/refuge.js#L638)

The refuge offers blends, pouring, stirring and sipping. It already saves the last flavor.

Use the stored last blend for an easy repeat beside the full ritual. Keep it ungraded.

*Playtest*  Arrive tired on a second visit. Can you hold a warm cup quickly and still make a different blend by hand?

[Back to index](#all-65-activities)

## After dark

A good arcade game can stand alone. A sound you make in a hidden garden can follow you back onto the train.

### Meteor Lake pinball

**Keep** · Pursuit · Mastery · [pinball.js L105](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/pinball.js#L105) · [pinball.js L803](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/pinball.js#L803)

Plunge strength, moving lit stars, multiball and a nudge that risks tilt reward repeated attempts.

Keep the table’s own lamps and rules as teachers. A high score is enough incentive.

*Playtest*  Aim the opening plunge at a different lane. Can you repeat the shot and nudge once without tilting?

### Dusk Line

**Simplify** · Pastime · Mastery · [basement.js L1610](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/basement.js#L1610) · [basement.js L1675](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/basement.js#L1675)

Star catching opens mail delivery and powers the basement star projector. Mail adds stops and a bag limit.

Offer both runs immediately. Keep the projector tied to catching stars, and preserve the two scores.

*Playtest*  Can a new player choose deliveries, recognize a full bag and stop at the lit end without grinding for access?

### Glasshouse irrigation

**Keep** · Pastime · Discovery · [glasshouse.js L622](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/glasshouse.js#L622) · [glasshouse.js L849](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/glasshouse.js#L849)

Turning pipe joints restores water to the nursery and pond. The dry feed gives a reason to investigate.

Keep water flowing visibly beyond the cabinet. Let players follow it to the nursery.

*Playtest*  Start at a dry bench. Can you follow the feed, restore it and spot what changed in the room?

### Night nursery

**Deepen** · Pastime · Discovery · [glasshouse.js L839](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/glasshouse.js#L839)

Mist, heat and ventilation trade off two exact target values under the cloche.

Show condensation clearing and leaves responding before a target is reached. Keep the gauges readable as a second cue.

*Playtest*  After misting, can you predict which control will warm the plant and which will vent it?

### Glass chimes

**Keep** · Pursuit · Creation · [glasshouse.js L1236](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/glasshouse.js#L1236) · [line.js L590](https://github.com/rino21111/cedar_fm/blob/5f54fe44891e8b8a4df9631d734e697e10e5b8f1/js/line.js#L590)

Chime order comes from distance to a ripple. Its timing becomes part of the carriage radio waltz.

Protect the rhythm as well as the pitches. Let the same notes sound different when a drop moves.

*Playtest*  Find two drops with the same order and different spacing. Listen for the second rhythm on the train.

[Back to index](#all-65-activities)

## Beyond the journal

These are supporting interactions. Keep them outside the activity count and judge them in context.

**Home and the dog**

Keep opening drapes, switching lamps, the fan, dressing, petting and filling the bowl small. Check the rain behind closed fabric, light on the dog and a clear path to the bowl. Keep sitting by a window worthwhile.

**Eating and drinking**

Keep fruit, freezer snacks, toast, table leftovers, the flask and a favorite tea easy. A meal can end in a few quiet bites. Check that leaving and returning preserves the food and the position of a set-down mug.

**The game shelf and collections**

Keep moving and rotating the one box voluntary. Test packing when the collection actually grows. Keep miniatures, postcards, the album and the keepsake box as choices about the house. Avoid decorating every free surface automatically.

**Small devices and secret doors**

Keep the hatch pin and wheel, weather glass, keys and basement lever as physical clues. After a reveal, test the mechanism in daylight and at night. A clever solution deserves an unmistakable response.

**Camp and the railway**

Keep the canoe search, the piano phrase, flag and answering lights as a one-time story. Keep the train seat, Gazette, coffee and radio as the payoff. Let a returning traveler walk through to the next stop.

**Rest along the way**

Protect the stove, refuge register, bunk, summit outlook, koi, butterflies and waiting for dusk. Let the player leave at any point. The changing light and their dated signature already give the visit meaning.

## When updating this audit

Check the [journal registry](../js/activities.js) against the CSV by stable ID. Keep one primary decision per entry. If an activity retires, preserve its old save data and show a meaningful memory to returning players. Record observed playtest results separately from these hypotheses.
