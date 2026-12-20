# Cedar FM art bible

**Living guide** · [Play the art trials](../art-trials.html) · [Illustrated guide, 28 pages](art-bible.pdf) · [Room audit, CSV](room-audit.csv) · [Room index](#room-index) · [Review sheet](#review-sheet)

![In the Refined lake view the dog follows the player across warm sand between the pier and the green boathouse door.](lake-refined.png)

> Spend detail on the things you can touch. Let the eye rest between them.

Cedar FM should feel like a place someone knows by heart. Keep the warm cabin, the generous sky and the small scale of the walkers. Give a door a working hinge, a pier a load to carry and a breeze a direction.

The **Refined lake** is the visual standard. The original bedroom is the warmth reference. The covered deck is the reference for a long view with a moving camera. The player and dog keep their current size, proportions and equipment.

This is the editable guide. All 32 locations have an Original and Refined comparison in the game. The [playable index](../art-trials.html) includes 18 activities and close-ups. The Edition 01 PDF and CSV remain snapshots of the first six comparisons at `743c942`. Where the PDF shows the old artwork, use it as a record of the starting point.

**Review order.** Begin with the pier at the lake, follow the launch out to Camp Sundown and compare its gable from the boat and on foot. Try a minigame from the index and walk out of its room. Check the view behind the player again after returning.

## The look of Cedar FM

**Read the scene in three passes.** First find the room’s landmark. Then follow the walking path and the dog. Let the reward for slowing down be a tiny, useful detail, like the brass catch on the door.

**Spend texture where it belongs.** Draw a large shape, a shadow and a lit edge. Join single specks into clusters. Put grain along the wood, chips on exposed corners and scuffs under feet. Leave some surfaces quiet.

**Keep pixels sharp.** Draw on the native grid. Step a curve by hand where it turns. Keep the darkest outline for overlapping edges. Skip whole-frame blur, sharpening and random grain.

**Build the whole place.** Follow boards, sills and beams to a support. Check scale against the player. Follow one light source through glass, across a rug and up a leg. Finish the corners and the view through the next doorway.

**Protect what feels lived in.** Keep the worn quilt, mismatched books, orange sofa and small dog. Keep the existing silhouettes and proportions. A new prop earns a highlight where someone would handle it.

**Give motion a cause.** Anchor a moving part to something still. Let wind change a few leaf tips, water disturb its reflection and music drive its meter. Leave time between events for a player to listen.

## What to borrow from the lake

**Distance.** The far hills stack into cooler, quieter planes. The treetops at the sides carry the sharper shapes. Keep a strip of light between the headlands so the valley stays deep.

**Movement.** The trail sign, pier and steps describe the route. Larger patches of warm sand let the player, paws and tracks read together. Keep the small stones near the action.

**Craft.** At the right edge the door sits square in its wall. The steps have depth and the handle has room to turn. Check the same construction at every corner, even behind the grill.

| Look at | What to carry forward | Working example |
| --- | --- | --- |
| Build a tree in masses | Set a dark fork against the sky. Stack uneven fans of needles, then light the tips. Let a few branches cross their neighbors. Keep the bank tied to its reflection. | [`lake-pines.js`](../js/lake-pines.js), [`beach-hills.js`](../js/beach-hills.js) |
| Make the pier bear weight | The 18 courses deepen from about 10 to 16 pixels. Grain runs with a board. Sun cuts across several. A dark nail head needs only a small metal glint. | [`beach-wood.js`](../js/beach-wood.js) |
| Give the door a wall | Separate the end wall from the side plane. Align the jamb, sill and top step. Align a hinge with its pin and center the porthole in its panel. | [`boathouse-exterior.js`](../js/boathouse-exterior.js) |
| Tie the foam to the sand | A thin broken edge follows the little bays. Let the color of wet sand show between white runs. Pull the underwater light back from the flat dry bank. | [`beach-shore.js`](../js/beach-shore.js), [`lowwater.js`](../js/lowwater.js) |
| Leave room for paws | Read both silhouettes at walking size. Place the darkest ground accents under a boot or paw. Let a print fade into a quiet area before the next cluster of stones. | [`shore.js`](../js/shore.js), [`lighting.js`](../js/lighting.js) |
| Finish the nearest corner | Group fern leaves into dark fans. Keep bright tips sparse. Fade the sand texture underneath. Anchor the stems so only the free ends catch the wind. | [`lake-ferns.js`](../js/lake-ferns.js) |

### Material colors

These are source colors in the lake renderer. They describe relationships between materials. The screen colors change with weather, reflections and light. Choose local colors for flowers, snow, metal and cloth under those conditions.

| Material | Source swatches in order | Use |
| --- | --- | --- |
| Pine bank | `#102A43` `#0D3D4E` `#0C585C` `#177563` `#60913D` `#B3C843` `#FFE06D` | Deep fork to sunlit tip. Keep the yellow on a few outer shoots. |
| Lake depth | `#206DBE` `#378FCE` `#107EBC` `#066C95` `#078D9C` `#25AB9E` `#6BC0A5` `#B8C092` `#EDBE88` | Distance to shore. Use the green transition to show the change in depth. |
| Pier stain | `#965539` `#894A32` `#995838` `#A05C39` `#904D34` | Five related boards. Let seams and light explain the direction of the wood. |
| Sand and shade | `#F2AA66` `#FFC777` `#FFB862` `#CC8365` `#B26E58` `#8A544C` | Three sunlit notes, then three shadow notes. Preserve the warm reflected light. |

**Dawn.** Warm the faces that catch light. Keep cool water between the boards and the bank.

**Rain.** Soften the sunlight, keep hard edges on the posts and lighten the water only at impacts.

**Night.** Let the moon path, lantern and foam carry the view. Keep the door and dog readable.

### Checks when revisiting the cabin

**Keep the warmth.** The original quilt turns from apricot into cool shadow. The blue throw, green rug and lit bedside corner make the room feel occupied. Keep that color contrast and the soft weight of the linen.

**Take the new floor further.** Project the boards into the room. Vary a few butt joints and let wear collect beside the bed. Trace the curtain shadow across the rug. Equal bands of light make the opening look mechanically striped.

**Finish a slow pan.** Trace the book spines into the left edge and the coat hangers into the right. Remove little highlights that compete with the clock. Inspect the screen, shelf and missing prop shapes once the player has moved.

**Covered deck.** Keep the distant ridge and the gap around the train. The similar tree crowns and regular beams of light still give away the repeat. Group two crowns, let one lean and break a shaft where it meets a post.

**Driveway.** The gravel now gives the dog a readable silhouette. The station wagon still has sharper streaks than the siding behind it. Reduce the reflections to the sky and one dark tree. Keep the tires, spokes and charge port precise.

### Movement and response

**Ground contact.** Walk the existing player and dog across the scene before adding detail. Use foot position for light and contact. A lifted paw leaves its print behind. Preserve boots, carried items, listening, dance and seated poses.

**Steps.** Drive each stride from the distance the actor actually travels. On level ground use two steps per second. Land on the heel, let the sole settle and roll over the toe before lifting. Keep each contact point anchored as the boot turns and the body advances. Point the cuff up the shin and let the laces flex. On the dog, keep each supporting pair of paws fixed until lift. Place the sound and sand mark at touchdown. Bring the moving leg home first when stopping.

**Beach study.** The Hand-keyed trial uses [sixteen poses per stride](../js/beach-walk.js), with the time between them set by distance. Give contact, weight transfer, passing and rise a pose each, then work through the transitions on both sides. Check boots and bare feet. Keep the original carrying and activity poses during the trial.

**Player.** Turn the near shoulder back as the near hip comes forward. The collar sinks just after contact. Let the elbow follow the shoulder and the wrist follow the elbow. In profile the upper arm and forearm measure 24 and 23 scene pixels. Keep those lengths consistent. In [the drawing](../js/beach-figure.js), carry one curve around the elbow, give the wrist room to bend and let the shirt pull between the raised shoulder and opposite hip. Watch the breast stitching, hem, pockets and hood across a full turn.

**Poodle.** In [the trot](../js/beach-trot.js), the near forepaw lands with the far hind paw. Let the chest and haunch rise at different times. Tuck the free wrist under the chest and fold the hock under the thigh. Keep a little daylight between the paws wherever the view allows. Anchor the ears at their roots and let the ends follow the head. From behind, the curl of the tail should read against the rump. Check the bandana knot as the shoulders turn.

**Three-quarter views.** Draw the approaching and departing strides separately. Watch the edge of the trailing sleeve, the angle of the hem and the space between the two boots. At rest the feet can stand a little wider. When turning, hold the supporting foot in its original place until it lifts. Change from up-right to up-left mid-stride. Look up the path first, turn the shoulders, then bring the hips around. The sand marks and shadows should stay with the planted boot and paws.

**Head turns.** Use the five views in [the turn sheet](../assets/turns.png) for Hand-keyed. Stroll uses the original faces wherever the sprite sheets already cover the angle. Mirror the drawings for the other flank. From the front three-quarter angle, the far eye narrows as the cheek turns, and the bridge of the nose shifts toward the silhouette. From behind, the ear and jaw show the turn. Let the dog's muzzle project past the ear. Check the gaze and silhouette at native size as well as enlarged.

**Water contact.** BeachShore.shoreHeight includes the low-water offset. Fetch, splash and return must meet the edge the player sees. Dry tracks expire after 2.8 seconds. Wet paw marks can last 11 seconds. Keep those timings local to sand.

**Wind and rest.** A fern moves most at the tip. A towel turns about its top fold. Offset neighboring clusters in whole pixels and vary their response to weather. Keep a fixed root and a still reference beside each moving shape.

**Light and sound.** Connect a beam to a real opening and a reflection to its source. Let a record, synth or switch drive the meter. Test paused and muted states. In Less motion hold decorative sway and glints while preserving essential feedback.

For a distant tree, break the outline with a few unequal fans. For a near tree, separate the trunk, canopy shadow and lit shoots. Watch the same branch at rest, in rain and with Less motion enabled. If the trunk drifts, fix the pivot. If the whole wall shimmers, reduce how much of it moves.

### Beach walk study

Start with [Stroll](../index.html?beach=refined&gait=5) at normal game size. Walk past the end of the pier. Press **G** for [Original](../index.html?beach=refined&gait=1), then **Shift + G** to return. Press **Shift + G** again for [Hand-keyed](../index.html?beach=refined&gait=4). On touch screens use **Settings → Walk cycle**. Keep the room art fixed while comparing. The two eight-direction trials are local to the beach.

**What carries the motion?** Start with the player's standing silhouette. Keep the round slope of the shoulders and let the sleeve pass the pocket. On a diagonal, hide the far hand behind the shorts. The dog's original side drawing already looks toward us. Use that expression on approach and put the turned head behind the shoulders on departure.

| Study | Detail worth watching | Use at the lake |
| --- | --- | --- |
| [Eastward – Octopia](https://store.steampowered.com/app/2305370/) | In the opening seconds of the [street clip](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2305370/extras/9d86e7c4d2b49fcee5e7724300139035.mp4), two very different strides share a pace. Watch the headband above the changing leg shapes. | Hold each viewing angle steady. Give the dog a livelier rhythm than the player. |
| [A Space for the Unbound](https://store.steampowered.com/app/1201270/A_Space_for_the_Unbound/) | In the [side run](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1201270/extras/e483eedbebfe2638b285248c6c60e447.mp4), dark hair and a single light shirt shape remain easy to follow against dense foliage. | Keep the navy shirt broad and quiet. Save the darkest edges for the overlap of arm and torso. |
| [Sea of Stars](https://seaofstarsgame.co/) | The [published running loop](https://seaofstarsgame.co/wp-content/uploads/2020/03/sunboy-running-1x.gif) reads in six drawings. Follow the scarf and the gap between the boots. | Let one accent follow through. On our dog that is the short curl of the tail. |
| [Thimbleweed Park developer notes](https://blog.thimbleweedpark.com/walktalk.html) | Ron Gilbert describes separating head, body and mouth layers and dialing back head bob during dialogue. | Borrow the independence of the layers. A blink can happen at any point in the walk. |

The clips show choices about shape and timing. Their playback rates give no measure of the games’ internal frame rates. Pedro Medeiros’s [top-down walk](https://saint11.art/img/pixel-tutorials/TopDownWalkCycle.gif) and [four-legged walk](https://saint11.art/img/pixel-tutorials/4LegsWalk.gif) are useful guides for breaking down weight transfer and checking which foot is planted.

**Stroll timing.** Reuse the 2× walk and trot with twelve upper-body poses per stride and eight per trot. Keep the boots and paws tied to distance between poses. Both eight-way walks take two steps a second. Stroll covers 76 scene units across the sand or 40 along the pier in one stride, compared with 96 and 56 for Hand-keyed. Keep a little space between the paths of the boots when walking toward the camera or at an angle.

**Review in motion.** Check the face at the pier post, a boot against a pebble and the supporting paw against its shadow. Turn from up-right to up-left, stop, then walk toward the camera. Make a second pass with a jacket, bare feet, Slow walk and Less motion. Watch the dog catch up, turn and sit. Use the older 3× walk to check the palette against the other rooms.

## What to reuse

A room entry may borrow a visual idea or call existing code. Use this inventory to distinguish the two. A new slope needs its own silhouette even when the ridge tool is shared.

| System | Available now | Reuse | Keep local |
| --- | --- | --- | --- |
| Drawing grid | `SceneRaster.pens, prepare, stamp`<br>[`raster.js`](../js/raster.js) | Draw small props at display size. Sample a larger asset once, cache it and snap its support point. | Contact, perspective and front edges. |
| Distant views | `RidgeArt, Inlet.draw`<br>[`beach-hills.js`](../js/beach-hills.js), [`deck-view.js`](../js/deck-view.js), [`inlet.js`](../js/inlet.js) | Lake and deck share ridge tools. The yard and trail share inlet layers. Move distant layers with the camera. | Horizon, gaps, scale and sightlines. |
| Open water | `BeachShore.offshore, shimmer`<br>[`beach-shore.js`](../js/beach-shore.js) | Share the beach’s painted light, stepped ripples and sun path. Sample moving strips from the water before drawing foreground objects. | Reflect the visible banks. Fit the shallows, shadows and wake to each viewpoint. |
| Ground and leaves | `SceneRaster.dapple, LakeFerns.draw`<br>[`raster.js`](../js/raster.js), [`lake-ferns.js`](../js/lake-ferns.js), [`yard-gravel.js`](../js/yard-gravel.js) | Deck and yard use dapple. The lake and yard reuse fern corners. Use a fixed seed for stable marks. | Crown silhouette, root and direction of light. |
| Weather and light | `ValleyDay.at, Daylight.actor`<br>[`valleyday.js`](../js/valleyday.js), [`lighting.js`](../js/lighting.js), [`weatherart.js`](../js/weatherart.js) | Read conditions once. Fit light to the opening and the foot position. Check the existing shadow before adding one. | Window shape, roof shelter and lamp reach. |
| Room layers | `stageRaster, InteriorArt, BedroomFinish`<br>[`raster.js`](../js/raster.js), [`interior-art.js`](../js/interior-art.js), [`bedroom-finish.js`](../js/bedroom-finish.js), [`scenes.js`](../js/scenes.js) | Keep a cached copy of the furnished source. Change it when the prop state changes. Paint movement over it. | Day and night sources, masks and layer order. |
| Actors and type | `Sprites, Boots, PanelType`<br>[`sprites.js`](../js/sprites.js), [`boots.js`](../js/boots.js), [`lettering.js`](../js/lettering.js) | Keep the original silhouettes. Check [foot placement](../js/footwork.js), [player](../js/walking.js) and [dog](../js/poodle.js) together. Use the dial lettering for tiny clues. Check the same numbers at pickup scale. | Hand grip, seating, type size and label space. |

### Drawing and compositing

**Measure the room.** The usual 960 x 540 view maps to 1280 x 720 drawing pixels. Use the 4/3 scale once. Keep nearest-neighbor display and integer edges. Check room width, height and source transforms before using these numbers.

**Preserve the source.** Keep original art available. Start from the furnished room, with pickups removed where needed. Cache stable changes by source and state. Keep moving parts out of this copy.

**Fit the renderer.** House interiors can blend complete day and night layers. Respect existing window cutouts. Other rooms may draw behind, mask, then draw in front of the actors. Retain each room’s order.

**Inspect the joins.** Move the camera independently of the walkers. Watch both pan limits, foreground occlusion and doorway crops. A repeated post, drifting stem or doubled shadow needs a local fix.

**Choose the room path.** The kitchen and music room share `InteriorArt.plate` and `InteriorArt.animate`. The bedroom uses `BedroomFinish`. `BedroomFloor` and `InteriorFloor` illustrate different perspective setups. The original room art and furniture state must remain available for comparisons. The earlier `BedroomActors` experiment belongs to Hybrid only.

**Room variants.** [RoomArt](../js/room-art.js) keeps a furnished image and its Refined copy separate. Use a room's own plate for pickups and day or night. Apply the finish after cutting out a moving background. Match the alpha of the opening. Draw meters, wind, control positions and light changes in live passes. In particular, changing the time, opening a door or collecting a record must never bring back a prop that has left the room.

**Dry boards and water.** Trace the limits of each window and the feet of the objects in the way. Project warm light and shadows onto boards. In the tea house the light moves with the rails. In the observatory the three legs meet at the shadow of a single tripod collar. Reserve recognizable reflected scenery for water and glass. In the boathouse and intake, break up light on the damp boards or stone.

**Watch the coordinate system.** The deck spans 2560 drawing pixels and the trail spans 1920. The switchbacks use a 1620 x 1080 logical map. The Prow scrolls vertically. The driveway stores its base mirrored and the hobby room retains its original overlay coordinates. Resolve those transforms before reusing marks from a screenshot.

**Where to look.** [`home.js`](../js/home.js), [`discover.js`](../js/discover.js), [`scenes.js`](../js/scenes.js), [`woods.js`](../js/woods.js), [`terrace.js`](../js/terrace.js), [`bedroom-floor.js`](../js/bedroom-floor.js), [`interior-floor.js`](../js/interior-floor.js), [`bedroom-actors.js`](../js/bedroom-actors.js).

### Shared drawing tools and remaining candidates

Share an operation once a second location needs it. Keep any changes to silhouettes or transparency opt-in.

**Stepped polygons.** The driveway, trail and moored launch now share the pixel grid in `SceneRaster.shape`. Feed it a drawing context, then a position and scale, then a color and the corners in order. Keep the deck tree buffer and each crown design local.

**Ferns.** The lake, driveway and trail use the same frond construction in [`lake-ferns.js`](../js/lake-ferns.js). The foreground moves with the wind. The trail fork gets a separate planted shape that reacts when the dog noses through it.

The following two changes remain proposals.

**Anchored strips.** Compare kitchen-herbs.js, kitchen-nook.js and deck-furnishings.js. Share integer row shifts. Leave pivot, wind and stillness with each object.

**Small prop images.** Compare keepsakes.js, receivers.js and line.js. Share native sizing and alpha handling. Keep cache keys and any edge correction with the caller.

## Room index

The game registers 32 locations through [`home.js`](../js/home.js), [`discover.js`](../js/discover.js). Each has one primary task. A redraw means selected surfaces within the existing layout. A motion pass starts with working poses, controls and masks. The counts describe scope, with no time estimate implied.

| Main task | Rooms | Meaning |
| --- | --- | --- |
| Anchor | 1 | Protect the reference. Change it only for a named defect. |
| Tune | 10 | Keep the scene. Repair a small number of distracting joins. |
| Redraw | 11 | Rebuild selected surfaces or silhouettes on the existing layout. |
| Motion | 10 | Map moving parts, poses and gameplay masks before painting. |

| Pass | Aim | Locations |
| --- | --- | --- |
| 00 · Hold the lake | Keep a fixed clear-day control and the weather checks. | [The lake](#room-lake) |
| 01 · Test two adjoining rooms | Try one trail opening and the inside of the green door. | [Cedar trail](#room-trail), [Boathouse](#room-boathouse) |
| 02 · Finish the examples | Close the remaining gaps in the five other Refined scenes. | [Bedroom](#room-bed), [Kitchen](#room-kitchen), [Music room](#room-music), [Covered deck](#room-deck), [Driveway](#room-yard) |
| 03 · Follow the water and the house | Work along linked views, pickups and thresholds. | [Fern Falls](#room-spring), [Fern Falls hideaway](#room-sauna), [Intake No. 4](#room-passage), [One Pine Island](#room-island), [Camp Sundown](#room-camp), [The rec hall](#room-lodge), [Hobby room](#room-basement), [Game room](#room-gameroom) |
| 04 · Follow the vehicles | Test the stops, rides and glass against each other. | [Signal works](#room-shed), [Bluebell meadow](#room-meadow), [Hollow Halt](#room-halt), [The Night Line](#room-carriage), [The Glasshouse](#room-glasshouse), [Lower tram station](#room-station), [Summit observatory](#room-summit) |
| 05 · Climb the mountain | Start with the moving supports and the paths between them. | [Cedar Falls](#room-ravine), [Lupine Switchbacks](#room-fork), [Blue Tarn](#room-timberline), [Rattleback Bridge](#room-highwire), [High saddle](#room-saddle), [Glasswater Grotto](#room-icefall), [The Prow](#room-crag), [Bellweather Peak](#room-crest), [Mountain refuge](#room-refuge) |

The room notes follow the illustrated spreads. The pass number above and in the CSV gives the recommended production order. The comparison queries are under [Review sheet](#review-sheet).

### The morning rooms

<a id="room-bed"></a>

#### Bedroom `bed`

**Tune** · Pass 02 · Refined art · PDF p. 11

- **Reuse.** Keep the curtain mask, rug border, projected boards and pickup-aware bedroom layer. Use the original as the warmth reference.
- **By hand.** Recover the amber bounce under the quilt. Vary the ruler-straight sun bands at the curtain folds. Thin out the tiny marks on the hi-fi shelf and the open wardrobe, right to the corners.
- **Play check.** Drag the curtain and stop the fan. Sit at the window, take the binoculars and reload. Check the books behind the missing strap and the dog's outline on the rug.
- **Source.** [`bedroom-finish.js`](../js/bedroom-finish.js), [`bedroom-floor.js`](../js/bedroom-floor.js), [`bed-linen.js`](../js/bed-linen.js), [`scenes.js`](../js/scenes.js)

<a id="room-kitchen"></a>

#### Kitchen `kitchen`

**Tune** · Pass 02 · Refined art · PDF p. 11

- **Reuse.** Keep the tile grid, herb cutouts and booth lighting. Let the counter and nook provide separate layers for changing objects.
- **By hand.** Line up the kettle base, burner and spout. Give the tap a clear landing in the sink. Keep highlights on the toaster lip and warm wear on the booth seat. Let the towel hang from one fixed fold.
- **Play check.** Open the deck door and watch the herbs and towel. Brew, pour, toast bread and run the tap. Fill the dog bowl and check the muzzle when the dog drinks.
- **Source.** [`kitchen-counter.js`](../js/kitchen-counter.js), [`kitchen-nook.js`](../js/kitchen-nook.js), [`kitchen-herbs.js`](../js/kitchen-herbs.js), [`brewstation.js`](../js/brewstation.js)

### Music and the view

<a id="room-music"></a>

#### Music room `music`

**Tune** · Pass 02 · Refined art · PDF p. 12

- **Reuse.** Use the interior floor and window masks. Keep the existing rack states and audio response. The yard also sees this room through the studio opening.
- **By hand.** Follow the needle to the groove and the cables to the sockets. Quiet the grain behind the decks. Keep the blue of the rug and orange of the couch distinct when the lamp is on.
- **Play check.** Change a patch and carry a sleeve. Start a record, mute, then restore sound. Check the deck slider reflection, then use the side door to view the studio from the yard.
- **Source.** [`music-studio.js`](../js/music-studio.js), [`music-lounge.js`](../js/music-lounge.js), [`windows.js`](../js/windows.js), [`woods.js`](../js/woods.js)

<a id="room-deck"></a>

#### Covered deck `deck`

**Tune** · Pass 02 · Refined art · PDF p. 12

- **Reuse.** Keep the layered valley, ridge drawing, moving train and board lighting. Use this room as the distance reference for the rest of the cabin.
- **By hand.** Break up the similar triangular treetops and repeated pools of sun. Cut one clear opening toward the water. Anchor each branch at a fork and carry post shadows onto the boards.
- **Play check.** Pan to both ends as the train passes. Sit with coffee, set it down and water the flowers. Look back through the kitchen door. Check the rain at the roofline.
- **Source.** [`terrace.js`](../js/terrace.js), [`deck-view.js`](../js/deck-view.js), [`deck-trees.js`](../js/deck-trees.js), [`deck-boards.js`](../js/deck-boards.js)

### From gravel to forest

<a id="room-yard"></a>

#### Driveway `yard`

**Tune** · Pass 02 · Refined art · PDF p. 13

- **Reuse.** Keep the gravel, fern corners and cabin dapple. Work in screen coordinates over the mirrored yard source. Retain the live cable and bicycle light.
- **By hand.** The wagon has more tiny highlights than its surroundings. Group the body into two large reflections and put the tires into shade. Preserve the roofline, charge socket and gaps between the spokes.
- **Play check.** Unplug, reconnect and light the bicycle. Cross the studio threshold both ways. Harvest a plant and return in rain. Look for doubled leaves or cable ends.
- **Source.** [`woods.js`](../js/woods.js), [`yard-wheels.js`](../js/yard-wheels.js), [`yard-cabin.js`](../js/yard-cabin.js), [`yard-gravel.js`](../js/yard-gravel.js)

<a id="room-trail"></a>

#### Cedar trail `trail`

**Redraw** · Pass 01 · Refined trial available · Original in PDF p. 13

- **Reuse.** Use the existing inlet parallax, sign and branch movement. Borrow the lake's stepped crown shapes and the yard's grouped patches of dirt.
- **By hand.** Start with one near trunk, the bench and the strip of path under both walkers. Move the island and its reflection with the open lake. Let the pines on the slope pass in front of them. Group roots into the shadow of the trunk. Keep rusty soil, a bright gap toward the inlet and a distinct fern at the fork.
- **Play check.** Walk both ways with the dog. Pan across the opening and check that the island holds its position against the far ridge. Watch the near trunks fade, then sit. Check bench feet, the deer clearing, foraging spots and the hidden turn as the camera pans.
- **Source.** [`trail-view.js`](../js/trail-view.js), [`trail-path.js`](../js/trail-path.js), [`trail-cedars.js`](../js/trail-cedars.js), [`woods.js`](../js/woods.js), [`inlet.js`](../js/inlet.js), [`deer.js`](../js/deer.js), [`spring.js`](../js/spring.js)

### Both sides of the green door

<a id="room-lake"></a>

#### The lake `lake`

**Anchor** · Pass 00 · Refined art · PDF p. 14

- **Reuse.** Keep the ridge layers, pine banks, moving waterline, board courses, ferns and exterior. Use one clear daytime capture as the control for future changes.
- **By hand.** Protect the still horizon, egret silhouette and broad space around both walkers. Preserve the green door, front step, tackle box and end posts. Limit further work to a specific defect.
- **Play check.** Follow dry prints into fetch and watch the wet return. Check low water, the intake entrance, the pier seat, chair, grill and door overlap by day and night.
- **Source.** [`beach-shore.js`](../js/beach-shore.js), [`beach-wood.js`](../js/beach-wood.js), [`lake-pines.js`](../js/lake-pines.js), [`shore.js`](../js/shore.js)

<a id="room-boathouse"></a>

#### Boathouse `boathouse`

**Redraw** · Pass 01 · Refined trial available · Original in PDF p. 14

- **Reuse.** Borrow the pier's board edges and nail treatment. Keep the opening, launch and foreground chest in their current drawing order. Use the exterior as a scale check.
- **By hand.** Make the green door and porthole agree from both sides. Seat the truss on its posts and hang the chain vertically. Still the bright floor behind the dog. Keep the open lake visible between the pines. Break the hull reflection at each piling and let it move with the launch.
- **Play check.** Enter from the beach. Walk behind the chest, tune the red radio to 94.7 FM and use the launch. Return at dusk and check the mooring line and water inside the bay.
- **Source.** [`boathouse.js`](../js/boathouse.js), [`boathouse-frame.js`](../js/boathouse-frame.js), [`boathouse-floor.js`](../js/boathouse-floor.js), [`boathouse-bay.js`](../js/boathouse-bay.js), [`boathouse-exterior.js`](../js/boathouse-exterior.js), [`voyage.js`](../js/voyage.js), [`receivers.js`](../js/receivers.js)

### Water and shelter

<a id="room-spring"></a>

#### Fern Falls `spring`

**Redraw** · Pass 03 · Refined trial available · Original in PDF p. 15

- **Reuse.** Use the lake’s progression from deep water to sunlit shallows. Keep the pool bottom visible through the broken reflections of the cliffs. Keep the pool's own swim path and rope physics.
- **By hand.** Separate the three falls with dark moss shelves and still jade water. Leave a clear gap under the rope bough. Group the gravel at the cabin step so the entrance reads in shade.
- **Play check.** Swing, release and swim away as the dog follows. Tap the bank and walk to the step. Compare the water and canopy in binoculars and the journal with the play view.
- **Source.** [`fern-falls.js`](../js/fern-falls.js), [`fern-pool.js`](../js/fern-pool.js), [`fern-grove.js`](../js/fern-grove.js), [`fern-path.js`](../js/fern-path.js), [`fern-house.js`](../js/fern-house.js), [`spring.js`](../js/spring.js), [`swimmer.js`](../js/swimmer.js), [`habitats.js`](../js/habitats.js)

<a id="room-sauna"></a>

#### Fern Falls hideaway · Tea house `sauna`

**Redraw** · Pass 03 · Refined trial available · Original in PDF p. 15

- **Reuse.** Frame the same three streams in the sliding window. Keep the pool reflections outside the window. Keep the long room's window cutout, kiln, pottery and changing shelf contents.
- **By hand.** Give the kiln a sooty lip, the bench a worn seat and the sink a stone edge. Cast warm sunlight through the four panes onto the dry cedar floor. Let the moving rails interrupt the light, keep the grain visible and fade the shafts in rain. Let steam cross the dark wood at one end.
- **Play check.** Pan from kiln to sink. Fire a piece, sit with the dog and take Paper Gardens. Return to check the bare cushion, shelf, lamplight and waterfall opening.
- **Source.** [`tea-finish.js`](../js/tea-finish.js), [`tea-bench.js`](../js/tea-bench.js), [`tea-craft.js`](../js/tea-craft.js), [`fern-falls.js`](../js/fern-falls.js), [`spring.js`](../js/spring.js), [`tealife.js`](../js/tealife.js), [`ceramics.js`](../js/ceramics.js), [`library.js`](../js/library.js)

### At the waterline

<a id="room-passage"></a>

#### Intake No. 4 `passage`

**Motion** · Pass 03 · Refined trial available · Original in PDF p. 16

- **Reuse.** Keep the water level, valves, pressure gauges and pipe lights tied to the existing machine. Use one horizon behind the arch and the window. Reflect the working machinery on the damp stone, leaving dry joints and open drains.
- **By hand.** Lay out damp stone in courses. Save clean copper glints for elbows, rivets and four working red wheels. Let the flywheel turn in a darker pocket so each spoke reads.
- **Play check.** Operate the four wheels and play the pipes. Watch the gauge and flywheel, then check the shoreline and bedroom weather glass while the water is low.
- **Source.** [`intake-stone.js`](../js/intake-stone.js), [`intake-finish.js`](../js/intake-finish.js), [`intake-room.js`](../js/intake-room.js), [`passage.js`](../js/passage.js), [`waterorgan.js`](../js/waterorgan.js), [`lowwater.js`](../js/lowwater.js)

<a id="room-island"></a>

#### One Pine Island `island`

**Redraw** · Pass 03 · Refined trial available · Original in PDF p. 16

- **Reuse.** Use the lake’s water and reflect the banks of this channel. Clip the moving wash to the hull and stone silhouettes. Use the same tree shadow for the sand and both walkers. Use the voyage silhouette to check the approach. Keep the key and stones as separate game objects.
- **By hand.** Draw the bent pine as one unmistakable arc over pale, jointed granite. Show chips along the overturned canoe rim. Leave quiet sand beneath the five cairn stones and the tiny key.
- **Play check.** Approach by launch, moor and step ashore. Dig, sit and inspect the canoe. Leave and return after a pickup. Check the empty spot and the view from the boat.
- **Source.** [`island-water.js`](../js/island-water.js), [`island-pine.js`](../js/island-pine.js), [`island-sand.js`](../js/island-sand.js), [`boathouse.js`](../js/boathouse.js), [`farshore.js`](../js/farshore.js), [`voyage.js`](../js/voyage.js)

### The far shore

<a id="room-camp"></a>

#### Camp Sundown `camp`

**Redraw** · Pass 03 · Refined trial available · Original in PDF p. 17

- **Reuse.** Borrow roof planes from the boathouse, foliage masses from the lake and existing dock lights from the crossing. Keep the bell and gulls live.
- **By hand.** Protect the sunburst gable. Vary moss coverage at the eaves and run the shutter slats into a firm jamb. Let pennants lift from the line. Put thin strips of light through the closed shutters.
- **Play check.** With the island key, play the five notes on the hall piano, raise the pennant and ring the bell. Approach at night. Check the five lights and the dog’s mallard find.
- **Source.** [`camp-sundown.js`](../js/camp-sundown.js), [`lake-sports.js`](../js/lake-sports.js), [`farshore.js`](../js/farshore.js), [`voyage.js`](../js/voyage.js), [`mementos.js`](../js/mementos.js)

<a id="room-lodge"></a>

#### The rec hall `lodge`

**Tune** · Pass 03 · Refined trial available · Original in PDF p. 17

- **Reuse.** Use the music room as a guide to wood, sleeves and powered equipment. Retain the screen, reel playback and personal photographs.
- **By hand.** Keep a quiet wall around the projected image. Align the twin reel hubs, show a striped edge on the paddles and give the piano a deep key bed. Reserve brass accents for controls.
- **Play check.** Project a film and use the piano. Take the spring reverb and revisit the empty spot. Mend the six-piece photograph above the piano and reopen it to read the timetable.
- **Source.** [`lodge-cinema.js`](../js/lodge-cinema.js), [`farshore.js`](../js/farshore.js), [`expansion.js`](../js/expansion.js), [`line.js`](../js/line.js)

### Below the cabin

<a id="room-basement"></a>

#### Hobby room `basement`

**Redraw** · Pass 03 · Refined trial available · Original in PDF p. 18

- **Reuse.** Use the existing workbench and model cutouts. Reuse the bedroom's warm shadow relationships. Keep the original 1671 x 941 overlay coordinates at the source boundary.
- **By hand.** Make the model railway a miniature pool of light. Group tools by hook and function. Thin the couch grain, set the camera on a solid ledge and line up the runner through the west hall.
- **Play check.** Remove the camera, switch on the lamp and run the train. Try the projector and album, then cross the west hall to the game room. Check the cleared spot by the brass lamp after reloading.
- **Source.** [`hobby-finish.js`](../js/hobby-finish.js), [`pinball.js`](../js/pinball.js), [`basement.js`](../js/basement.js), [`model.js`](../js/model.js), [`film.js`](../js/film.js)

<a id="room-gameroom"></a>

#### Game room `gameroom`

**Motion** · Pass 03 · Refined trial available · Original in PDF p. 18

- **Reuse.** Keep the house window lighting and the table's cached states, day and night. Match the jamb to the hobby room. Preserve the separate seated wrist and dog masks.
- **By hand.** Square the runner to the table feet. Let four panes read as a single view. Keep card faces, board pieces and the edge of a reaching hand clearer than the floor reflections.
- **Play check.** Take both seats and play a turn. Save with pieces in place. Resume in portrait orientation and check the front rail, the player's wrist and the dog's head.
- **Source.** [`gameroom-finish.js`](../js/gameroom-finish.js), [`gameroom.js`](../js/gameroom.js), [`warroom.js`](../js/warroom.js), [`tableview.js`](../js/tableview.js)

### Along the road

<a id="room-shed"></a>

#### Signal works `shed`

**Motion** · Pass 04 · Refined trial available · Original in PDF p. 19

- **Reuse.** Keep the bike stop, workshop cutout, cabinet and signal logic. Borrow pier joinery for the sill and a dark outline for working controls.
- **By hand.** Hold the five lever slots vertical. Separate the red and green signal from the tree behind it. Follow each sliding door into a real track. Quiet the ballast at foot level.
- **Play check.** Brake the handcar at A, B and C. Match the readings with the five levers, check the green signal, then open the doors and try the line bells.
- **Source.** [`rail-art.js`](../js/rail-art.js), [`bike.js`](../js/bike.js), [`road.js`](../js/road.js)

<a id="room-meadow"></a>

#### Bluebell meadow `meadow`

**Redraw** · Pass 04 · Refined trial available · Original in PDF p. 19

- **Reuse.** Use the ridge layers for distance and the lake's groups of foliage for shade. Preserve the existing swing attachment, ropes and seat pose.
- **By hand.** Make the oak a broad, lopsided canopy with two rope loops over a bough. Gather blooms into banks with strips of open grass. Carry the seat shadow down to the meadow and leave room for the dog.
- **Play check.** Arrive by bicycle and sit. Push the swing with Space, then watch both ropes and the dog beside it. Check the bouquet tied to the bike on the way home.
- **Source.** [`rail-meadow.js`](../js/rail-meadow.js), [`bike.js`](../js/bike.js), [`road.js`](../js/road.js)

### The night train

<a id="room-halt"></a>

#### Hollow Halt `halt`

**Motion** · Pass 04 · Refined trial available · Original in PDF p. 20

- **Reuse.** Keep both platform backgrounds registered to the same track, clock and boarding position. Use existing train timing and lettering.
- **By hand.** Make the clock legible against the gable. Quiet the foliage behind the name board. Align the illuminated step, platform edge and shelter posts in both arrival states.
- **Play check.** Compare the stopped and ticking clock, board the waiting train and return. Check bench and step alignment across both backgrounds.
- **Source.** [`rail-art.js`](../js/rail-art.js), [`bike.js`](../js/bike.js), [`road.js`](../js/road.js), [`line.js`](../js/line.js)

<a id="room-carriage"></a>

#### The Night Line `carriage`

**Motion** · Pass 04 · Refined trial available · Original in PDF p. 20

- **Reuse.** Keep the ride's moving layers, window masks and return direction. Take the music room's blue glass and amber lamp contrast as a starting point.
- **By hand.** Fit the view to five side windows and two door panes. Pin the brass shades to the ceiling. Catch tunnel light along the seat trim and keep the door plate and cup legible.
- **Play check.** Ride out and back. Watch reflections through the tunnel, check travel direction and sit with the dog. Take coffee and inspect the doorway at both stops.
- **Source.** [`rail-glass.js`](../js/rail-glass.js), [`line.js`](../js/line.js)

### Glass and steel

<a id="room-glasshouse"></a>

#### The Glasshouse `glasshouse`

**Motion** · Pass 04 · Refined trial available · Original in PDF p. 21

- **Reuse.** Keep the pump, mist, floats, koi and growth states. Borrow grouped leaves, wet highlights and the kitchen's hanging plant anchors.
- **By hand.** Let cool iron ribs frame the moon. Leave a dark patch behind the wheel and three floats. Draw the flower heads distinctly, then let the smaller foliage merge into quiet banks.
- **Play check.** Restore flow and grow three blooms. Sit by the pool for six seconds for the Moon kite. Match a chime sequence with a pebble and feed the koi. Check the kitchen cutting.
- **Source.** [`rail-glass.js`](../js/rail-glass.js), [`glasshouse.js`](../js/glasshouse.js), [`kitchen-herbs.js`](../js/kitchen-herbs.js)

<a id="room-station"></a>

#### Lower tram station `station`

**Motion** · Pass 04 · Refined trial available · Original in PDF p. 21

- **Reuse.** Keep the tram machinery, existing door masks, route sign and powered state. Share that state with the cabin seen across the valley.
- **By hand.** Give orange car 04 a clear silhouette. Align the cable over its grip and support the truss on posts. Frame the four starter lights against a dark panel. Protect the PEAK sign.
- **Play check.** Use the starter and board. Check moving door edges and the parked car on return. Try the walking route past the sign and check the distant tram from the deck.
- **Source.** [`ascent-termini.js`](../js/ascent-termini.js), [`lift.js`](../js/lift.js), [`alpine.js`](../js/alpine.js), [`deck-view.js`](../js/deck-view.js)

### Two ways up

<a id="room-summit"></a>

#### Summit observatory `summit`

**Tune** · Pass 04 · Refined trial available · Original in PDF p. 22

- **Reuse.** Keep the separate day and night sources, telescope cutout and broadcast state. Use the music room's treatment of glowing controls and glass.
- **By hand.** Ground all three tripod feet on the polished floor. Aim the tube through the opening. Keep the amber loft, green display and ON AIR lamp distinct from reflected snow light.
- **Play check.** Use the scope, align the three survey sights and broadcast. Check the stars through each pane and the controls at night. Ride down and return to the same instrument state.
- **Source.** [`ascent-termini.js`](../js/ascent-termini.js), [`summit.js`](../js/summit.js), [`line.js`](../js/line.js)

<a id="room-ravine"></a>

#### Cedar Falls `ravine`

**Redraw** · Pass 05 · Refined trial available · Original in PDF p. 22

- **Reuse.** Borrow layered distance, groups of dark evergreen branches and the existing gorge air. Use the current bridge path and camera.
- **By hand.** Give the narrow bridge a solid readable lip across the spray. Show its load resting on two banks. Darken the gap under the span, gather spray at impact and clear the trail behind the bell.
- **Play check.** Cross both ways with the dog. Watch feet at each bank, look through the opening as the camera pans and test the bell from the approach.
- **Source.** [`ascent-trail.js`](../js/ascent-trail.js), [`alpine.js`](../js/alpine.js), [`alpineair.js`](../js/alpineair.js)

### On the upper trail

<a id="room-fork"></a>

#### Lupine Switchbacks `fork`

**Redraw** · Pass 05 · Refined trial available · Original in PDF p. 23

- **Reuse.** Keep the tall switchback camera, path and pickup logic. Use the meadow's planned flower grouping and the lake's quiet walking strip as paint references.
- **By hand.** Separate each bend with its own bank of lupines. Reserve crisp stones for the real steps and put a solid face across the false granite exit. Respect the full 1620 x 1080 logical route.
- **Play check.** Tap each bend going up, then backtrack. Watch for sliding blossoms and dog overlap on both axes. Try the closed spur. Kneel at the spring twice and check for one pressed lupine.
- **Source.** [`ascent-trail.js`](../js/ascent-trail.js), [`fork.js`](../js/fork.js), [`alpine.js`](../js/alpine.js)

<a id="room-timberline"></a>

#### Blue Tarn `timberline`

**Redraw** · Pass 05 · Refined trial available · Original in PDF p. 23

- **Reuse.** Borrow the lake's color intervals and distant planes. Keep the tarn's own surface, the seat and the alpine bell.
- **By hand.** Give the shore an icy turquoise edge against pale granite. Use loose larch groups to show the wind. Keep the resting rock broad enough for a seated figure and the dog.
- **Play check.** Pan across the tarn. Sit, call the dog, then stand and walk both ways. Check the seat edge, the reflection beneath it and access to the bell.
- **Source.** [`ascent-trail.js`](../js/ascent-trail.js), [`upper-valley.js`](../js/upper-valley.js), [`alpine.js`](../js/alpine.js), [`alpineseat.js`](../js/alpineseat.js)

### Exposed crossings

<a id="room-highwire"></a>

#### Rattleback Bridge `highwire`

**Motion** · Pass 05 · Refined trial available · Original in PDF p. 24

- **Reuse.** Keep the gorge in the background and all 72 working planks in the bridge renderer. Borrow the pier's seam and nail colors for the moving boards.
- **By hand.** Draw each board end with the current flex. Preserve the three stretches of broken planks and their alternating safe sides. Split cables around the actors and carry moving shadows below the ropes.
- **Play check.** Cross each break in both directions with the dog. Check foot placement, rail overlap and flex under load. Repeat in Less motion and verify the route stays clear.
- **Source.** [`highwire.js`](../js/highwire.js)

<a id="room-saddle"></a>

#### High saddle `saddle`

**Tune** · Pass 05 · Refined trial available · Original in PDF p. 24

- **Reuse.** Keep cloud inversion, wind tracks and the shared eagle flight. Use the lake's receding bands as a contrast guide for the cold valley.
- **By hand.** Let wind scour the ridge into long pale streaks. Separate boot grit from snow and save deep blue for the leeward face. Leave open sky around the eagle and a clear final bell.
- **Play check.** Wait through a thermal, cross the crest of the path and ring the bell. Inspect tracks in the wind. Check the eagle in the climbing view for a duplicate silhouette.
- **Source.** [`peak-art.js`](../js/peak-art.js), [`upper-valley.js`](../js/upper-valley.js), [`alpine.js`](../js/alpine.js), [`alpineair.js`](../js/alpineair.js), [`crag.js`](../js/crag.js)

### Ice and rock

<a id="room-icefall"></a>

#### Glasswater Grotto `icefall`

**Motion** · Pass 05 · Refined trial available · Original in PDF p. 25

- **Reuse.** Keep the moving ice platforms, landing tests, crystal responses and dog timing. Reuse the principle of a single moving water boundary where surfaces meet.
- **By hand.** Separate lamp-lit left tunnel from the blue ice. Hold one bright edge on each usable floe. Pull stray highlights out of the gaps and confine shafts of light to the rock openings.
- **Play check.** Cross both sets of floes with the dog and test the echo crystals. Repeat in Less motion. The landings and sound cues must stay readable when decorative glints stop.
- **Source.** [`icefall.js`](../js/icefall.js)

<a id="room-crag"></a>

#### The Prow `crag`

**Motion** · Pass 05 · Refined trial available · Original in PDF p. 25

- **Reuse.** Keep the vertical camera, hold coordinates, handline and existing climb poses. Use the shared eagle once. Group stone into planes behind the route.
- **By hand.** Light the usable flakes from one side. Preserve extra holds 5, 13 and 17. Keep cracks behind hands a value darker than their fingers. Let the packed dog clear the rock face.
- **Play check.** Climb, backtrack and rappel. Reload on the route. Inspect hand and boot contact at every added hold and check the dog and rope at the top and bottom.
- **Source.** [`upper-valley.js`](../js/upper-valley.js), [`crag.js`](../js/crag.js), [`scrambler.js`](../js/scrambler.js), [`alpineair.js`](../js/alpineair.js)

### At the top

<a id="room-crest"></a>

#### Bellweather Peak `crest`

**Tune** · Pass 05 · Refined trial available · Original in PDF p. 26

- **Reuse.** Keep the summit panorama, sight and refuge lighting state. Carry the ridge color sequence into snow shadow and use the existing warm window lights.
- **By hand.** Reserve red for the door and a small warm flash for the brass sight. Group snow into broad wind shelves. Separate the cairn from the cloud line and keep the chimney rooted to the roof.
- **Play check.** Focus the sight on Home until the postcard saves. Light the stove inside and check the windows and chimney on returning. Pan back to the cairn in fading light.
- **Source.** [`peak-art.js`](../js/peak-art.js), [`upper-valley.js`](../js/upper-valley.js), [`peakview.js`](../js/peakview.js), [`alpine.js`](../js/alpine.js), [`refuge.js`](../js/refuge.js)

<a id="room-refuge"></a>

#### Mountain refuge `refuge`

**Tune** · Pass 05 · Refined trial available · Original in PDF p. 26

- **Reuse.** Use the cabin's amber wood and cool window contrast. Keep the stove, register, sleeping clock, bunks and seat mappings in the refuge renderer.
- **By hand.** Let wool absorb light and varnish catch it. Break the hard floor reflection at the stove feet. Make the rungs reach their supports and pull the window blue back from the writing desk.
- **Play check.** Sign the register, light the stove, wait for the kettle, make cocoa and tune the radio. Sleep and wake in the bunk. Check the bedding and the rest menu clock.
- **Source.** [`peak-art.js`](../js/peak-art.js), [`refuge.js`](../js/refuge.js), [`alpineseat.js`](../js/alpineseat.js), [`receivers.js`](../js/receivers.js)

## Beyond the room list

| View | What crosses the cut | Starting points |
| --- | --- | --- |
| The road and handcar | Share the road camera, signposts and stop art. Keep wheel contact, braking positions and near branches local. Approach every stop in both directions and check the sign at riding speed. | [`road.js`](../js/road.js), [`bike.js`](../js/bike.js) |
| Train and tram | The valley train uses an 82-second clock across home views. Preserve the separate Night Line ride. Check tram power from the deck, then follow the car past the station truss and back. | [`rail.js`](../js/rail.js), [`line.js`](../js/line.js), [`lift.js`](../js/lift.js) |
| Launch and crossings | Compare the island pine, the camp gable and lit windows at two scales. Keep the hull, dog, wake and jetty masks in the boat view. Turn, land and depart after dark. | [`voyage.js`](../js/voyage.js), [`farshore.js`](../js/farshore.js) |
| Fishing and skipping | Check the fishing view and offshore water independently. Skipping uses separate lake strips. Match horizon, depth and light by eye at entry and return. Test ripples against the lure or stone. | [`fishing.js`](../js/fishing.js), [`skipping.js`](../js/skipping.js), [`stoneview.js`](../js/stoneview.js) |
| Binoculars, camera and album | A viewpoint may use another crop or painting. Check the trail canopy, hideaway pool and boathouse offshore view. Compare a new photo with the room and preserve old exposures. | [`habitats.js`](../js/habitats.js), [`lowperches.js`](../js/lowperches.js), [`film.js`](../js/film.js) |
| Hands, shelves and controls | Use separate close-up art for a held object. Check it on the shelf, in the hand and in the journal. Trace food, coffee and music controls to their actual state. Read the smallest marked dial on a phone. | [`coffeeart.js`](../js/coffeeart.js), [`hearth.js`](../js/hearth.js), [`lettering.js`](../js/lettering.js), [`journal.js`](../js/journal.js) |

### Where the original art earns its keep

Keep detail that tells the player how a material behaves. Wet sand changes color under a thin wash of foam. Reflected pines give the fishing water depth. A chipped sign holds a bird more convincingly than a perfect rectangle. Let a few patches of light break up the kitchen tiles and the shade on the deck. In the carriage the lamps cast amber pools on matte timber.

Test the picture during play. Keep the original Meteor Lake print quiet behind the ball. Leave the soundhole dark so each vibrating string stays visible. On the silver receiver, light the selected source. Try these changes with the dog moving, with the room at night and with Less motion on.

### Close-ups that carry the room style

Use the [activity pictures](../art-trials.html#Activities) for a quick comparison. Pick the title to try the object. The trial uses the same room save as the location above it. Close the activity before pressing **H** in the game. Change style and use the object again. Keep different print runs and the player's recorded audio intact.

| Activity | What to check | Where to look |
| --- | --- | --- |
| Fishing, skipping and sailing | The mast lamp stays attached in a portrait crop. The seven lit bays match the cabin offshore. Look for the same canoe on the yacht course and on foot. | [Lake sports](../js/lake-sports.js), [launch](../js/voyage.js) |
| Field glasses, Cedar 35 and prints | The bird stays on the perch. The lens markings stay outside the exposure. Reopen a saved photo after a style switch. Develop a frame, then check it at home. | [Eyecups](../js/optics-glass.js), [terrain](../js/optics-land.js), [camera](../js/film.js) |
| Arcade and tabletop | Follow the same railway into the model. Watch the Dusk Line hangers and Meteor Lake ball. Keep the original honey-colored Crokinole board, dark rim and loose discs in both the kitchen and the close-up. Check the local loading screen for Bannerfolk. Its hosted game uses its own art. | [Model railway](../js/model.js), [cabinet](../js/basement.js), [pinball](../js/pinball.js), [board](../js/board.js), [table](../js/boardgames.js) |
| Drinks, clay and meals | Use the cup that came off the wheel. Check the hand mill, kettle lid and tea bowls in sequence. Match the oven and grill at room size and while cooking. Use heat and doneness for changes of color. | [Coffee](../js/coffeeart.js), [pottery](../js/ceramics.js), [tea](../js/spring.js), [oven](../js/hearth.js), [grate](../js/coals.js) |
| Playing and recording | Trace the guitar strings to their pins and synth cables to sockets. Change pads, pause the record and watch the tape run at half speed. Test a quiet input as well as a loud one. | [Guitar](../js/parlor.js), [synth](../js/rack.js), [drums](../js/drummachine.js), [turntable](../js/records.js), [tape](../js/tape.js), [reels](../js/openreel.js) |

## Review sheet

From the project root, run `python3 -m http.server 8000` and use the trial links below. Each trial has a separate save. Press **H** to cycle forward or **Shift + H** to go back. On a phone use Settings. Press **T** for time and weather. At the lake cycle past 80/20 and Clean to reach Refined. The earlier Hybrid bedroom remains a separate option.

| Room | Compare on the branch |
| --- | --- |
| The lake | [`?beach=refined`](http://localhost:8000/?beach=refined) |
| Bedroom | [`?bedroom=refined`](http://localhost:8000/?bedroom=refined) |
| Kitchen | [`?kitchen=refined`](http://localhost:8000/?kitchen=refined) |
| Music room | [`?music=refined`](http://localhost:8000/?music=refined) |
| Covered deck | [`?deck=refined`](http://localhost:8000/?deck=refined) |
| Driveway | [`?yard=refined`](http://localhost:8000/?yard=refined) |
| Cedar Trail | [`?trail=refined`](http://localhost:8000/?trail=refined) |
| Boathouse | [`?boathouse=refined`](http://localhost:8000/?boathouse=refined) |
| Fern Falls | [`?spring=refined`](http://localhost:8000/?spring=refined) |
| Tea house | [`?teahouse=refined`](http://localhost:8000/?teahouse=refined) |
| Intake No. 4 | [`?passage=refined`](http://localhost:8000/?passage=refined) |
| One Pine Island | [`?island=refined`](http://localhost:8000/?island=refined) |
| Camp Sundown | [`?camp=refined`](http://localhost:8000/?camp=refined) |
| The rec hall | [`?lodge=refined`](http://localhost:8000/?lodge=refined) |
| Hobby room | [`?basement=refined`](http://localhost:8000/?basement=refined) |
| Game room | [`?gameroom=refined`](http://localhost:8000/?gameroom=refined) |
| Signal works | [`?shed=refined`](http://localhost:8000/?shed=refined) |
| Bluebell meadow | [`?meadow=refined`](http://localhost:8000/?meadow=refined) |
| Hollow Halt | [`?halt=refined`](http://localhost:8000/?halt=refined) |
| The Night Line | [`?carriage=refined`](http://localhost:8000/?carriage=refined) |
| The Glasshouse | [`?glasshouse=refined`](http://localhost:8000/?glasshouse=refined) |
| Lower tram station | [`?station=refined`](http://localhost:8000/?station=refined) |
| Summit observatory | [`?summit=refined`](http://localhost:8000/?summit=refined) |
| Cedar Falls | [`?ravine=refined`](http://localhost:8000/?ravine=refined) |
| Lupine Switchbacks | [`?fork=refined`](http://localhost:8000/?fork=refined) |
| Blue Tarn | [`?timberline=refined`](http://localhost:8000/?timberline=refined) |
| Rattleback Bridge | [`?highwire=refined`](http://localhost:8000/?highwire=refined) |
| High saddle | [`?saddle=refined`](http://localhost:8000/?saddle=refined) |
| Glasswater Grotto | [`?icefall=refined`](http://localhost:8000/?icefall=refined) |
| The Prow | [`?crag=refined`](http://localhost:8000/?crag=refined) |
| Bellweather Peak | [`?crest=refined`](http://localhost:8000/?crest=refined) |
| Mountain refuge | [`?refuge=refined`](http://localhost:8000/?refuge=refined) |

Capture a matched pair at the same moment. Record the room, branch revision, time, weather, camera, input device, inventory, intended change and one thing to preserve. Include a short walk in both directions for moving layers.

- [ ] **Frame.** Freeze camera, time, weather, actor positions and inventory. Compare full scenes at play size, then inspect the four corners. Can you point to the next action and find the dog immediately?
- [ ] **Movement.** Walk both directions, stop, sit, carry and call the dog where possible. Check feet, cast shadows, wind anchors and near objects. Repeat in Less motion. Keep movement required for play.
- [ ] **Light.** Compare sunrise, day, heavy rain and night. For home lighting step across 05:24 to 05:25, 08:29 to 08:30 and 18:29 to 18:30. Check rain just below and at 0.32 for the dawn switch.
- [ ] **State.** Open a door, take a prop and leave. Revisit, save and reload. Check the empty spot, the held version and its destination. Confirm the view back through a window or from a vehicle.
- [ ] **Devices.** Check desktop, landscape and portrait phone views at both camera limits. Try actual touch targets. Look for jitter on the slowest pan and repeated work when a cached room is idle.

For a code change, run `node --test tests/*.cjs` from the project root. See [walking](../tests/footwork.cjs), [beach](../tests/beach.cjs), [bedroom](../tests/bedroom.cjs), [interior](../tests/interior.cjs), [outdoors](../tests/outdoors.cjs) [overlook](../tests/overlook.cjs) and [trail and boathouse](../tests/trail-boathouse.cjs) for examples. Review the frames and the controls in play as well.

**When to stop.** Stop when the improvement is visible while walking and the room still feels familiar. If it only shows up under magnification, put that time into a broken join, a missing reaction or the next location.
