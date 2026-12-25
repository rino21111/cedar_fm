// Windward Ice. The fast line along the cornices asks for running
// takeoffs. A boot through the crust puts you on the blue ice below.
window.Windward=Climb.pitch({
 id:'windward',title:'Windward Ice',W:1584,H:4200,exit:-1,
 description:'Across the glacier, before sunrise.',
 memory:'The snow cracked beneath my boots. We swung out over the blue ice and saw the first light on the ridge.',
 hints:{
  moraine:'Thin snow breaks underfoot. Run to the far edge before you jump.',
  saddle:'Jump as the knot swings back toward you.',
  ledge:'Reach right along the crack. Then spring back left.',
  crest:'Snow pours down the gully in bursts. Cross behind one.',
  col:'The cornice is letting go. Run, and don’t stop.',
  headwall:'Stay on the rope until you swing high above the ice.'
 },
 ledges:[
  ['moraine',[[-20,4044],[139,4027],[290,4026],[342,4014]],'left'],
  ['tooth',[[266,3933],[336,3924],[395,3925]]],
  ['hollow',[[515,3836],[552,3841],[586,3831]],'snow'],
  ['bridge',[[731,3746],[778,3738],[826,3733]],'snow'],
  ['runout',[[406,4056],[535,4044],[760,4047],[897,4017]]],
  ['floe',[[704,3934],[755,3938],[784,3934]],'boulder'],
  ['heel',[[919,3837],[955,3830],[987,3825]],'ice'],
  ['lowerHorn',[[1333,3576],[1406,3563],[1468,3573],[1596,3558]],'right'],
  ['serac',[[957,3247],[1018,3242],[1085,3248]],'ice'],
  // The snow line skirts the top of the crevasse. The solid ledges
  // below offer a way up if the bridge breaks or the takeoff is late.
  ['cornice',[[727,3157],[755,3156],[817,3144]],'snow'],
  ['knife',[[490,3065],[535,3062],[578,3072]],'snow'],
  ['blue',[[694,3315],[770,3306],[838,3309]]],
  ['cleft',[[478,3206],[516,3201],[555,3215]]],
  ['elbow',[[231,2968],[303,2962],[354,2966]],'ice'],
  ['lip',[[-12,2851],[81,2842],[141,2853]],'left'],
  ['saddle',[[266,2733],[339,2726],[409,2716]]],
  // Steer into the long swing. A shallow release catches a seam,
  // a late one can clear the broken shelf altogether.
  ['apron',[[534,2820],[611,2812],[732,2829]]],
  ['blade',[[948,2520],[990,2512],[1041,2510]],'ice'],
  ['upperHorn',[[1134,2399],[1250,2386],[1394,2384]],'ice'],
  ['spur',[[1176,2151],[1250,2145],[1363,2144],[1504,2129]],'right'],
  ['crest',[[950,2058],[998,2054],[1031,2062]],'snow'],
  ['shard',[[702,1973],[752,1962],[802,1967]],'snow'],
  // Back and forth under the lip. Traverse the fold and push back
  // toward the buttress before reaching for the far side of the shelf.
  ['ledge',[[431,1874],[498,1870],[552,1871]],'ice'],
  ['buttress',[[223,1653],[288,1643],[347,1658]]],
  ['col',[[-14,1437],[105,1434],[222,1422]],'left'],
  // The cornice beyond the last lantern lets go behind him, one bridge
  // after another, from the moment he steps on it. There is no going back.
  ['strata',[[318,1352],[362,1345],[404,1349]],'snow'],
  ['drift',[[506,1289],[548,1284],[588,1287]],'snow'],
  ['wave',[[704,1221],[746,1215],[788,1219]],'snow'],
  ['curl',[[914,1147],[956,1141],[998,1145]],'snow'],
  ['brow',[[1132,1066],[1174,1059],[1214,1063]],'snow'],
  ['icefall',[[1336,962],[1376,955],[1416,960]],'snow'],
  ['fin',[[1434,838],[1492,820],[1599,822]],'right'],
  ['headwall',[[926,589],[972,585],[1030,590]],'ice'],
  ['rim',[[-13,321],[123,313],[167,320],[216,332]],'left']
 ],
 cracks:[
  ['catch',1112,3704,1259,-12],
  ['blueVein',1153,3449,1384,5],['tongue',944,3333,1056,-7],
  ['cold',300,3102,384,-11],
  ['seam',825,2632,943,-21],
  ['axe',1309,2251,1485,-16],
  ['fold',506,1754,668,21],['shelf',63,1545,157,-17],
  ['flake',1069,691,1290,24],['last',217,448,408,-18]
 ],
 ropes:[[988,3325,270,1],[620,2321,300,1,'wind'],[740,143,332,-1]],
 run:{names:['strata','drift','wave','curl','brow','icefall'],first:.7,pace:.94},
 // The gully between the horns empties every few seconds.
 slides:[{kind:'snow',x:1103,w:70,t:1822,b:2560,beat:[1.5,2.1]}],
 // Hung under the lip above, and under the bridges on the low road.
 icicles:[[1186,2238,42],[1254,2236,54],[1304,2234,38],[478,3896,44],[596,3872,52],[664,3868,40],[842,3874,46]],
 camps:[
  [148,4027,1],[1427,3566,-1],[1029,3244,-1],[301,2960,-1],[87,2845,1],[365,2722,1],
  [1240,2382,1],[1286,2144,-1],[329,1646,-1],[136,1433,1],[976,588,-1],[163,315,-1]
 ],
 lamps:[5,9]
})
window.Windward.pad=window.MountainPad
