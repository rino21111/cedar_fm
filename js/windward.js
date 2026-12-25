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
  headwall:'Stay on the rope until you swing high above the ice.'
 },
 ledges:[
  ['moraine',[[-20,4044],[139,4027],[290,4026],[342,4014]],'left'],
  ['tooth',[[266,3933],[336,3924],[395,3925]]],
  ['hollow',[[515,3836],[552,3841],[586,3831]],'snow'],
  ['bridge',[[731,3746],[769,3739],[808,3734]],'snow'],
  ['runout',[[406,4056],[535,4044],[760,4047],[897,4017]]],
  ['floe',[[704,3934],[755,3938],[784,3934]],'boulder'],
  ['heel',[[919,3837],[955,3830],[987,3825]]],
  ['lowerHorn',[[1333,3576],[1406,3563],[1468,3573],[1596,3558]],'right'],
  ['serac',[[957,3247],[1018,3242],[1085,3248]]],
  // The snow line skirts the top of the crevasse. The solid ledges
  // below offer a way up if the bridge breaks or the takeoff is late.
  ['cornice',[[727,3157],[755,3156],[817,3144]],'snow'],
  ['knife',[[490,3065],[535,3062],[578,3072]],'snow'],
  ['blue',[[694,3315],[770,3306],[838,3309]]],
  ['cleft',[[478,3206],[516,3201],[555,3215]]],
  ['elbow',[[231,2972],[303,2958],[354,2976]]],
  ['lip',[[-12,2851],[81,2842],[141,2853]],'left'],
  ['saddle',[[266,2733],[339,2726],[409,2716]]],
  // Steer into the long swing. A shallow release catches a seam,
  // a late one can clear the broken shelf altogether.
  ['apron',[[534,2820],[611,2812],[732,2829]]],
  ['blade',[[955,2522],[990,2513],[1041,2509]],'snow'],
  ['upperHorn',[[1134,2409],[1250,2380],[1365,2384]]],
  ['spur',[[1176,2151],[1250,2145],[1363,2144],[1504,2129]],'right'],
  ['crest',[[950,2058],[998,2054],[1031,2062]],'snow'],
  ['shard',[[702,1973],[752,1962],[802,1967]],'snow'],
  // Back and forth under the lip. Traverse the fold and push back
  // toward the buttress before reaching for the far side of the shelf.
  ['ledge',[[431,1878],[498,1870],[552,1871]]],
  ['buttress',[[223,1653],[288,1643],[347,1658]]],
  ['col',[[-14,1437],[105,1434],[222,1422]],'left'],
  // Beyond the last lantern, the swing ends on a thin white fin.
  // Run straight off it, or catch the crack below it for a second try.
  ['strata',[[319,1339],[355,1329],[382,1336]]],
  ['drift',[[523,1243],[550,1249],[590,1234]],'snow'],
  ['takeoff',[[715,1157],[757,1143],[804,1151]]],
  ['icefall',[[1237,966],[1276,959],[1318,968]],'snow'],
  ['fin',[[1434,838],[1492,820],[1599,822]],'right'],
  ['headwall',[[926,589],[972,585],[1022,595]]],
  ['rim',[[-13,321],[123,313],[167,320],[216,332]],'left']
 ],
 cracks:[
  ['catch',1112,3704,1259,-12],
  ['blueVein',1153,3449,1384,5],['tongue',944,3333,1056,-7],
  ['cold',300,3102,384,-11],
  ['seam',825,2632,943,-21],
  ['axe',1309,2251,1485,-16],
  ['fold',506,1754,668,21],['shelf',63,1545,157,-17],
  ['scar',1101,1042,1223,21],
  ['flake',1069,691,1290,24],['last',217,448,408,-18]
 ],
 ropes:[[988,3325,270,1],[620,2321,300,1,'wind'],[1003,741,290,1,'wind'],[740,143,332,-1]],
 camps:[
  [148,4027,1],[1427,3566,-1],[1029,3244,-1],[301,2960,-1],[87,2845,1],[365,2722,1],
  [1240,2382,1],[1286,2144,-1],[329,1646,-1],[136,1433,1],[976,588,-1],[163,315,-1]
 ],
 lamps:[5,9]
})
window.Windward.pad=window.MountainPad
