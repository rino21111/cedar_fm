// From Blue Tarn the moraine looks like a single ridge. Come up close
// and the gaps between the blocks are big enough to disappear into.
window.Sleepingstones=Climb.pitch({
 id:'sleepingstones',title:'Tarn Boulders',W:1584,H:4200,exit:1,
 ledges:[
  // Some of the slabs lie across one point and tip under him. Low ones
  // over the water to learn on, or the exposed line along the erratics.
  ['shore',[[-12,4045],[119,4030],[208,4026],[328,4017]],'left'],
  ['wade',[[421,4021],[513,4016],[551,4023]],'boulder'],
  ['raft',[[668,4001],[758,3998],[848,4002]],'rock'],
  ['turtle',[[942,3980],[997,3970],[1052,3976]],'boulder'],
  ['skiff',[[1138,3958],[1216,3954],[1296,3957]],'rock'],
  ['buttress',[[1290,3843],[1395,3838],[1518,3819],[1588,3823]],'right'],
  ['scoop',[[1174,3612],[1288,3620],[1386,3608]],'boulder'],
  ['erratic',[[219,3884],[254,3878],[314,3882]],'boulder'],
  ['brow',[[480,3799],[505,3786],[542,3788]],'boulder'],
  ['spur',[[694,3699],[762,3696],[830,3700]],'rock'],
  ['anvil',[[939,3592],[977,3577],[1021,3580]],'boulder'],
  ['poolview',[[1148,3468],[1228,3461],[1331,3469],[1471,3470]],'right'],
  // Take three long bounds off the tips of the blocks, then a
  // hanging traverse around the nose of the rock at the far bank.
  ['blade',[[868,3341],[944,3338],[1020,3342]],'rock'],
  ['cat',[[651,3226],[688,3230],[716,3236]],'boulder'],
  ['wedge',[[398,3152],[458,3149],[522,3153]],'rock'],
  ['shield',[[265,3046],[311,3052],[341,3066]],'boulder'],
  ['spruce',[[-6,2813],[119,2823],[240,2837],[293,2826]],'left'],
  // The first one that has to be used. Weigh down the near end, then run
  // up it before it settles. Nothing else reaches the belay.
  ['beam',[[340,2790],[442,2786],[544,2790]],'rock',{long:true}],
  ['tread',[[566,2914],[620,2906],[684,2909]]],
  ['belay',[[585,2627],[614,2616],[703,2622]]],
  // The first pendulum has three useful releases. A shallow one catches
  // the rescue crack. A high one can clear the lower landing entirely.
  ['apron',[[1231,2447],[1264,2437],[1369,2440]]],
  ['pine',[[1371,2317],[1467,2309],[1590,2313]],'right'],
  ['perch',[[1084,2203],[1176,2200],[1268,2204]],'rock'],
  // A second quartz seam runs above a tilted slab. Climb out of
  // the first break, catch the higher one and leap down from it.
  ['lever',[[678,1997],[780,1993],[882,1997]],'rock',{long:true}],
  ['incline',[[492,1829],[546,1823],[616,1830]]],
  ['heel',[[451,1994],[493,1989],[552,1996]],'boulder'],
  ['cap',[[338,1854],[408,1858],[449,1854]],'boulder'],
  ['toe',[[186,1744],[240,1739],[296,1746]],'boulder'],
  ['rest',[[265,1643],[324,1633],[449,1639]]],
  // A last broken rib. Follow the pale break out to the right, then
  // cut back across open air and climb the narrow blocks on the skyline.
  ['paper',[[556,1549],[622,1546],[690,1550]],'rock'],
  ['block',[[822,1447],[884,1444],[948,1448]],'rock'],
  ['knife',[[1094,1358],[1118,1350],[1158,1346]],'boulder'],
  ['fir',[[1325,1129],[1443,1119],[1590,1110]],'right'],
  ['shoulder',[[1153,1013],[1257,1019],[1347,1027]]],
  ['cairn',[[487,800],[543,790],[679,801]]],
  ['snag',[[956,565],[1056,562],[1158,566]],'rock',{long:true}],
  ['fang',[[1212,404],[1250,398],[1290,402]],'loose',{wait:1.3}],
  ['rim',[[1461,340],[1515,327],[1594,320]],'right']
 ],
 cracks:[
  ['stripe',1289,3718,1448,-5],['jamb',137,2917,304,5],
  ['rescue',1189,2533,1271,-11],['bridge',1002,2070,1130,-14],
  ['shelf',1162,1232,1393,-10],['seam',553,884,700,15],
  ['rib',702,663,895,-13]
 ],
 ropes:[[890,2180,330,1],[972,577,325,-1,'wind']],
 camps:[[113,4030,1],[1275,3943,1],[1406,3838,-1],[1272,3465,-1],
  [686,3230,-1],[183,2830,1],[607,2617,1],[1470,2311,-1],[349,1634,1],[1511,327,1]],
 lamps:[6,8],
 hints:{erratic:'Keep your stride. Jump off the far tip.',turtle:'The slab tips where you stand. Keep your stride.',spruce:'Stand on the near end to raise the far one. Then run up it and jump.',belay:'Swing high to reach the pine.',shoulder:'Watch for the knot to come towards you.'},
 memory:'We hopped from rock to rock above Blue Tarn. Halfway up I turned around and could still see the stones under the water.',
 description:'The boulders run all the way down into Blue Tarn.'
})
