// The first mile above the car. Wet crossings at the foot of the ravine,
// an old belay under the cedars, then the bare rock above the treetops.
window.Lanternwood=Climb.pitch({
 id:'lanternwood',title:'Cedar Run',W:1584,H:3340,exit:1,
 description:'The stream comes down from Cedar Falls.',
 memory:'A dipper flew up the creek. He nearly climbed out of the pack trying to follow it.',
 hints:{
  bank:'Run right. Hold {jump} to jump and catch a ledge.',
  shore:'Keep holding {jump} to pull yourself over the edge.',
  bluff:'Hold {jump} on the way up to catch the pale crack.',
  belay:'Hold {jump} to catch the rope. Jump again on the upswing.',
  brink:'Hold {jump} among the leaves. Steer right as the mist curls back.',
  ledge:'Watch the knot. Jump out as it swings toward you.'
 },
 ledges:[
  // The deadfall across the stream is faster than hopping the stones.
  ['bank',[[-16,3178],[131,3168],[254,3154],[387,3159],[460,3165]],'left'],
  ['stump',[[282,3067],[358,3059],[392,3061]],'boulder'],
  ['log',[[546,2988],[664,2975],[779,2963],[866,2941]],'log'],
  ['toe',[[600,3163],[650,3159],[690,3166]],'boulder'],
  ['flat',[[867,3136],[903,3131],[956,3142]],'boulder'],
  ['shore',[[1110,3092],[1210,3074],[1334,3076],[1487,3100],[1590,3095]],'right'],
  ['stone',[[1055,2946],[1119,2942],[1165,2938]],'boulder'],
  ['fork',[[1304,2823],[1366,2817],[1588,2799]],'right'],
  ['bluff',[[1013,2693],[1112,2701],[1166,2707]]],
  ['fir',[[1427,2455],[1498,2443],[1594,2450]],'right'],
  ['bench',[[1169,2355],[1221,2347],[1263,2353]]],
  ['belay',[[860,2278],[927,2268],[999,2269]]],
  // The far side of the swing. A low catch has its own way up.
  ['catch',[[382,2178],[425,2171],[474,2176]]],
  ['buttress',[[-12,2042],[196,2036],[259,2043]],'left'],
  ['fern',[[416,1944],[464,1937],[531,1947]]],
  ['flint',[[110,1704],[194,1708],[259,1700]],'left'],
  ['path',[[419,1594],[498,1589],[565,1598]]],
  ['brink',[[748,1520],[796,1511],[846,1519]]],
  // A cascade, or three pulls up the dry bank on the right.
  ['lower',[[990,1455],[1055,1451],[1127,1442]]],
  ['alder',[[1433,1204],[1510,1215],[1595,1200]],'right'],
  ['spur',[[1157,1094],[1216,1099],[1266,1112]]],
  ['head',[[820,1015],[962,1007],[1083,1016]]],
  ['spruce',[[535,917],[598,909],[666,919]]],
  ['crow',[[268,826],[327,818],[380,823]]],
  ['ledge',[[533,589],[598,580],[675,578]]],
  // Over the last notch a low catch needs a traverse back. A clean swing
  // can land directly on the rim.
  ['turn',[[1011,441],[1081,436],[1138,433]]],
  ['rim',[[1293,320],[1464,310],[1602,314]],'right']
 ],
 cracks:[
  ['first',1196,2582,1339,-13],
  ['shelter',307,1821,420,-15],
  ['rib',1209,1333,1334,-23],
  ['break',277,700,464,-20],['lip',1118,550,1279,-14]
 ],
 ropes:[[685,1860,295,-1],[854,135,326,1,'wind']],
 spray:[{x:957,base:1504,top:1200,r:57,jet:835,bend:-90}],
 camps:[[130,3168,1],[1116,2921,1],[1435,2810,-1],[1086,2698,1],[1510,2448,-1],
  [929,2274,-1],[184,2036,1],[255,1704,1],[794,1514,1],[956,1008,-1],[334,816,1],[1450,311,1]],
 lamps:[5,9]
})
