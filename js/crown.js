// Summit Ridge. Come in from the east with the sun just clearing the
// ridge. Two ways up the open face, then a pair of pendulums across
// the notch. The top of the mountain is just granite, rope and sky.
window.Crown=Climb.pitch({
 id:'crown',title:'Summit Ridge',W:1584,H:4260,exit:-1,
 description:'Across the notch, then follow the ridge to the summit.',
 arrival:'Bellweather Peak, just over the ridge.',
 memory:'For a moment our shadow reached all the way across the valley. He wriggled out of the pack as soon as we were over the top.',
 hints:{pass:'Wait for a gust at your back. Then run and jump.',saddle:'Let the wind drop before you cross into it.',cap:'The flag shows which way it blows, and when.',belay:'Leap from the first rope and hold {jump} to catch the second.',shoulder:'Follow the crack out over the drop.'},
 ledges:[
  // Only just in reach in still air. A gust from behind makes it easy.
  ['pass',[[1364,4064],[1452,4070],[1595,4085]],'right'],
  ['block',[[1032,3960],[1094,3951],[1156,3962]],'boulder'],
  ['prow',[[866,3843],[928,3847],[996,3855]]],
  ['cirque',[[-12,3685],[124,3676],[246,3664],[421,3680]],'left'],
  ['step',[[227,3456],[322,3450],[438,3462]]],
  // The inside line is a scramble up the broken flake. Stay right
  // instead for a big swing off the far tower, high above the flake.
  ['flake',[[182,3327],[256,3334],[339,3324]]],
  ['knuckle',[[382,3214],[482,3220],[561,3216]]],
  ['saddle',[[671,3232],[741,3228],[868,3214]]],
  // Into the wind from here. Cross in the lull, and don't stand on the block.
  ['gendarme',[[1006,3122],[1044,3116],[1084,3121]],'loose',{wait:.85}],
  ['nose',[[1150,3010],[1246,3003],[1338,2996]]],
  ['tower',[[1172,2756],[1306,2746],[1419,2736],[1603,2742]],'right'],
  ['split',[[657,3001],[772,2980],[862,2978]]],
  ['bridge',[[722,2780],[809,2772],[872,2787]]],
  ['loft',[[428,2670],[498,2657],[636,2668]]],
  ['stair',[[126,2551],[234,2548],[343,2559]]],
  ['belay',[[102,2296],[246,2289],[344,2272],[427,2278]]],
  // A shallow leap off the first rope lands on this rock. From the
  // point of it the second rope is within a running jump.
  ['needle',[[732,2141],[808,2128],[946,2126]],'boulder'],
  ['shelf',[[1288,1836],[1409,1824],[1589,1827]],'right'],
  ['box',[[1378,1598],[1460,1593],[1546,1579]]],
  ['shoulder',[[1134,1476],[1205,1461],[1317,1475]]],
  // The underside of a granite fin. Hand traverse left, top out on
  // the narrow end, then climb back over its sunlit crest.
  ['toe',[[673,1265],[742,1248],[873,1237]]],
  // Out against the wind, back with it, over a slab that will not keep still.
  ['cap',[[392,1146],[452,1137],[516,1145]]],
  ['ridge',[[768,1040],[836,1031],[900,1035]]],
  ['balance',[[1020,940],[1104,936],[1188,940]],'rock'],
  ['summitBlock',[[1286,818],[1350,811],[1442,819]]],
  ['launch',[[951,688],[1032,683],[1106,678]]],
  // A short jump from the last swing gives a hand catch below the
  // notch. A clean one lands boots first on the point of the ridge.
  ['point',[[344,446],[410,439],[486,445]],'loose',{wait:1.2}],
  ['rim',[[-16,327],[81,309],[129,315],[177,323]],'left']
 ],
 cracks:[
  ['ledge',420,3744,574,-5],['rake',74,3572,260,11],
  ['traverse',377,3361,652,-32],
  ['quartz',467,3123,678,-26],['undercling',742,2884,905,-11],
  ['west',576,2722,662,13],['spur',1198,2875,1435,-16],
  ['slot',91,2432,263,-18],
  ['heel',1131,1967,1314,-26],['beak',1251,1713,1438,-18],
  ['highTraverse',853,1370,1165,-34],
  ['last',329,526,617,18]
 ],
 ropes:[[748,3429,310,-1],[1005,2341,303,-1,'wind'],
  [565,1861,297,1],[1032,1663,299,1],[779,258,314,-1,'wind']],
 // West over the pass, east through the notch, and both around the top.
 winds:[
  {l:880,r:1584,t:3690,b:4140,v:-172,beat:[1.7,1.7]},
  {l:640,r:1190,t:2960,b:3300,v:-168,beat:[1.6,1.7],at:.6},
  {l:360,r:935,t:930,b:1330,v:172,beat:[1.7,1.75]},
  {l:900,r:1480,t:560,b:840,v:-150,beat:[1.7,1.5],at:.8}
 ],
 slides:[{kind:'stone',x:1344,w:40,t:1500,b:1832,beat:[.4,1.9],count:1}],
 camps:[
  [1462,4070,-1],[320,3451,1],[742,3228,1],[1293,2747,-1],[500,2658,-1],
  [366,2276,1],[1415,1824,-1],[1219,1467,-1],[996,686,-1],[136,317,-1]
 ],
 lamps:[5,7]
})
