// The first mile above the car. Wet crossings at the foot of the ravine,
// an old belay under the cedars, then the bare rock above the treetops.
window.Lanternwood=Climb.pitch({
 id:'lanternwood',title:'Cedar Run',W:1584,H:3340,exit:1,
 description:'The stream comes down from Cedar Falls.',
 memory:'We took the fallen cedar across the creek. He leaned so far out of the pack to watch the trout.',
 hints:{
  bank:'Run right. Hold {jump} to jump and catch a ledge.',
  shore:'Keep holding {jump} to pull yourself over the edge.',
  bluff:'Hold {jump} on the way up to catch the pale crack.',
  belay:'Jump out and hold {jump} to catch the rope.',
  brink:'Follow the rising leaves. Hold {jump} to ride the spray.'
 },
 ledges:[
  // The deadfall across the stream is faster than hopping the stones.
  ['bank',[[-16,3178],[131,3168],[254,3154],[387,3159],[460,3165]],'left'],
  ['stump',[[282,3067],[358,3059],[426,3061]],'boulder'],
  ['log',[[546,2988],[664,2975],[779,2963],[866,2941]],'log'],
  ['toe',[[563,3163],[624,3159],[714,3166]],'boulder'],
  ['flat',[[827,3136],[938,3131],[1002,3142]],'boulder'],
  ['shore',[[1094,3092],[1210,3074],[1334,3076],[1487,3100],[1590,3095]],'right'],
  ['stone',[[1002,2946],[1091,2942],[1190,2938]],'boulder'],
  ['fork',[[1265,2823],[1366,2817],[1588,2799]],'right'],
  ['bluff',[[1013,2693],[1112,2701],[1212,2707]]],
  ['fir',[[1262,2455],[1412,2443],[1594,2450]],'right'],
  ['bench',[[1104,2355],[1190,2347],[1251,2353]]],
  ['belay',[[825,2278],[902,2268],[992,2269]]],
  // The far side of the swing. A low catch has its own way up.
  ['catch',[[350,2178],[475,2171],[541,2176]]],
  ['buttress',[[-12,2042],[196,2036],[318,2043]],'left'],
  ['fern',[[374,1944],[453,1937],[580,1947]]],
  ['flint',[[164,1704],[277,1708],[370,1700]],'left'],
  ['path',[[428,1594],[545,1589],[643,1598]]],
  ['brink',[[728,1520],[803,1511],[887,1519]]],
  // A cascade, or three pulls up the dry bank on the right.
  ['lower',[[1015,1455],[1064,1451],[1163,1442]]],
  ['alder',[[1378,1222],[1510,1215],[1595,1200]],'right'],
  ['spur',[[1140,1094],[1231,1099],[1329,1112]]],
  ['head',[[820,1015],[962,1007],[1083,1016]]],
  ['spruce',[[562,917],[639,909],[768,919]]],
  ['crow',[[305,826],[396,818],[470,823]]],
  ['ledge',[[477,589],[578,580],[706,578]]],
  ['ridge',[[793,501],[862,497],[956,484]]],
  ['turn',[[1060,402],[1126,391],[1258,398]]],
  ['rim',[[1360,317],[1464,310],[1602,314]],'right']
 ],
 cracks:[
  ['first',1138,2584,1304,-16],
  ['shelter',351,1833,501,-12],
  ['rib',1189,1345,1390,-29],
  ['break',375,717,559,-21]
 ],
 ropes:[[685,1860,260,-1,'easy']],
 spray:[{x:923,base:1504,top:1200,r:83,jet:806}],
 camps:[[130,3168,1],[1116,2921,1],[1435,2810,-1],[1086,2698,1],[1372,2448,-1],
  [929,2274,-1],[184,2036,1],[255,1704,1],[794,1514,1],[956,1008,-1],[382,816,1],[1450,311,1]],
 lamps:[5,9]
})
