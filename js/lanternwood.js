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
  // Two ways over the creek. Low on the drifting logs, or off the first
  // bough to the deadfall, which is the faster and the higher.
  ['bank',[[-16,3178],[131,3168],[254,3154],[387,3159],[460,3165]],'left'],
  ['sapling',[[196,3066],[262,3063],[332,3061]],'bough',{root:-1}],
  ['log',[[520,2999],[600,2981],[664,2975],[779,2963],[866,2941]],'log'],
  ['raft',[[546,3168],[610,3165],[672,3168]],'drift',{sway:54,every:5.6}],
  ['float',[[812,3169],[880,3166],[936,3169]],'drift',{sway:-62,every:4.7,at:.1}],
  ['shore',[[1110,3092],[1210,3074],[1334,3076],[1487,3100],[1590,3095]],'right'],
  ['stone',[[1055,2946],[1119,2942],[1165,2938]],'boulder'],
  ['fork',[[1304,2823],[1366,2817],[1588,2799]],'right'],
  ['bluff',[[1013,2693],[1112,2701],[1166,2707]]],
  // Up the big cedar. From here the boughs are the only way.
  ['limb',[[1330,2611],[1412,2614],[1500,2616]],'bough',{root:1}],
  ['fir',[[1461,2455],[1518,2443],[1594,2450]],'right'],
  ['bench',[[1131,2384],[1186,2376],[1240,2380]]],
  ['belay',[[860,2278],[927,2268],[999,2269]]],
  // The far side of the swing. A low catch has its own way up.
  ['catch',[[382,2178],[425,2171],[474,2176]]],
  ['buttress',[[-12,2042],[196,2036],[259,2043]],'left'],
  ['fern',[[416,1944],[464,1937],[531,1947]]],
  // Three in a row, each off the bounce of the last.
  ['low',[[88,1851],[166,1848],[240,1846]],'bough',{root:-1}],
  ['flint',[[-12,1716],[58,1704],[112,1708]],'left'],
  ['mid',[[368,1634],[446,1637],[526,1640]],'bough',{root:1}],
  ['brink',[[706,1524],[778,1513],[846,1519]]],
  // A cascade, or three pulls up the dry bank on the right.
  ['lower',[[990,1455],[1055,1451],[1127,1442]]],
  ['alder',[[1433,1204],[1510,1215],[1595,1200]],'right'],
  ['spur',[[1157,1094],[1216,1099],[1266,1112]]],
  ['head',[[820,1015],[962,1007],[1083,1016]]],
  ['spruce',[[535,917],[598,909],[666,919]]],
  ['crow',[[268,826],[327,818],[380,823]]],
  ['high',[[96,744],[176,741],[262,739]],'bough',{root:-1}],
  ['ledge',[[412,567],[518,555],[624,552]]],
  // One last bough under the notch. Only its spring reaches the rim.
  ['last',[[1078,510],[1150,513],[1234,516]],'bough',{root:1}],
  ['rim',[[1293,320],[1464,310],[1602,314]],'right']
 ],
 cracks:[
  ['rib',1209,1333,1334,-23],
  ['break',277,700,464,-20]
 ],
 ropes:[[685,1860,295,-1],[854,135,326,1,'wind']],
 spray:[{x:957,base:1504,top:1200,r:57,jet:835,bend:-90}],
 camps:[[130,3168,1],[1116,2921,1],[1435,2810,-1],[1086,2698,1],[1530,2446,-1],
  [929,2274,-1],[184,2036,1],[58,1704,1],[794,1514,1],[956,1008,-1],[334,816,1],[1450,311,1]],
 lamps:[5,9]
})
