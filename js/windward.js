// Windward Ice. The first step off the moraine is solid. The next
// two snow bridges sound hollow. Backtrack below them on the blue ice
// or keep the same stride until the first belay swings into reach.
window.Windward=Climb.pitch({
 id:'windward',title:'Windward Ice',W:1584,H:4200,exit:-1,
 description:'Across the glacier, before sunrise.',
 memory:'The snow cracked beneath my boots. We swung out over the blue ice and saw the first light on the ridge.',
 hints:{moraine:'The thin snow gives way underfoot. Keep moving.',saddle:'Watch the knot. Jump as it swings back to you.'},
 ledges:[
  ['moraine',[[-20,4044],[139,4027],[290,4026],[342,4014]],'left'],
  ['tooth',[[266,3933],[336,3924],[424,3922]]],
  ['hollow',[[480,3836],[552,3841],[611,3831]],'snow'],
  ['bridge',[[670,3746],[734,3739],[822,3734]],'snow'],
  ['runout',[[406,4056],[535,4044],[760,4047],[897,4017]]],
  ['floe',[[729,3934],[811,3938],[892,3934]],'boulder'],
  ['heel',[[874,3837],[926,3830],[1001,3812]]],
  ['lowerHorn',[[1173,3576],[1306,3563],[1428,3573],[1596,3558]],'right'],
  ['serac',[[972,3247],[1074,3242],[1184,3248]]],
  // The snow line skirts the top of the crevasse. The solid ledges
  // below offer a way up if the bridge breaks or the takeoff is late.
  ['cornice',[[758,3157],[810,3156],[893,3144]],'snow'],
  ['knife',[[512,3065],[573,3062],[668,3072]],'snow'],
  ['blue',[[685,3315],[747,3306],[889,3309]]],
  ['cleft',[[445,3206],[512,3201],[594,3215]]],
  ['elbow',[[234,2972],[324,2958],[441,2976]]],
  ['lip',[[-12,2851],[126,2842],[210,2853]],'left'],
  ['saddle',[[248,2733],[349,2726],[431,2716]]],
  // A low shelf catches a missed rope. A late release can sail over
  // the lower horn altogether and put the boots on the upper one.
  ['apron',[[534,2820],[611,2812],[732,2829]]],
  ['blade',[[879,2522],[974,2513],[1069,2502]]],
  ['upperHorn',[[1048,2399],[1170,2380],[1325,2384]]],
  ['spur',[[1176,2151],[1250,2145],[1363,2144],[1504,2129]],'right'],
  ['crest',[[975,2058],[1044,2054],[1112,2062]],'snow'],
  ['shard',[[759,1973],[822,1962],[906,1967]],'snow'],
  ['ledge',[[515,1878],[596,1870],[686,1871]]],
  ['buttress',[[167,1653],[248,1643],[376,1658]]],
  ['col',[[-14,1437],[105,1434],[222,1422]],'left'],
  // Step into the moving rope from the lip above the buttress. There
  // is one short crossing on foot before the long swing to the ridge.
  ['strata',[[273,1339],[358,1329],[421,1336]]],
  ['drift',[[468,1243],[543,1249],[613,1234]],'snow'],
  ['takeoff',[[658,1157],[743,1143],[804,1151]]],
  ['icefall',[[1151,966],[1256,959],[1374,974]]],
  ['fin',[[1306,838],[1435,820],[1599,822]],'right'],
  ['headwall',[[922,589],[1030,585],[1167,595]]],
  ['rim',[[-13,321],[123,313],[248,320],[361,332]],'left']
 ],
 cracks:[
  ['catch',1040,3704,1183,-12],
  ['blueVein',1246,3458,1414,-21],['tongue',1069,3325,1250,16],
  ['cold',327,3102,435,-11],
  ['seam',788,2632,933,-21],
  ['axe',1282,2252,1485,-19],
  ['fold',323,1754,512,21],['shelf',94,1545,223,-17],
  ['scar',1033,1042,1187,21],
  ['flake',1130,691,1323,24],['last',358,448,512,-18]
 ],
 ropes:[[953,3325,270,1],[569,2321,300,1,'wind'],[947,741,290,1,'wind'],[768,143,332,-1]],
 camps:[
  [148,4027,1],[1310,3563,-1],[1056,3244,-1],[334,2960,-1],[146,2845,1],[378,2722,1],
  [1158,2382,1],[1286,2144,-1],[275,1646,-1],[136,1433,1],[976,588,-1],[163,315,-1]
 ],
 lamps:[5,9]
})
window.Windward.pad=window.MountainPad
