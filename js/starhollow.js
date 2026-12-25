// The trail ducks into a deep split in the granite. Two close faces can
// be climbed in opposition. The long traverses are breaks in the same
// wall, with just enough room for fingers, not boots.
window.Starhollow=Climb.pitch({
 id:'starhollow',title:'The Chimney',W:1584,H:4200,exit:1,
 ledges:[
  ['floor',[[-12,4043],[175,4024],[301,4030]],'left'],
  ['heel',[[454,3944],[490,3933],[524,3936]],'boulder'],
  ['flake',[[610,3853],[644,3844],[684,3847]]],
  ['boots',[[688,3757],[821,3746],[910,3751]]],
  // Leap out to the right. Swing from the col across the cleft.
  // Short swings have a finger crack and a second landing below.
  ['lip',[[908,3320],[1030,3314],[1130,3309]]],
  ['step',[[1284,3229],[1318,3224],[1351,3219]],'loose',{wait:.85}],
  ['corner',[[1441,3113],[1465,3098],[1590,3108]],'right'],
  ['col',[[957,2861],[1046,2874],[1154,2866]]],
  ['cradle',[[321,2772],[424,2781],[495,2777]]],
  ['ledge',[[445,2644],[503,2646],[554,2634]]],
  ['wedged',[[324,2546],[372,2543],[421,2549]],'loose',{wait:.95}],
  // A walk beneath the chockstone. Kick between the close
  // faces below, then hold for longer to cross the wider gap above.
  ['rest',[[70,2434],[185,2427],[353,2431],[523,2418]],'left'],
  ['recess',[[520,1911],[614,1904],[730,1910]]],
  ['catwalk',[[892,1816],[924,1810],[958,1815]],'loose',{wait:.8}],
  ['hat',[[1104,1699],[1140,1693],[1176,1698]],'loose',{wait:.7}],
  ['slot',[[1292,1574],[1340,1554],[1497,1558]]],
  // Climb out the other side this time. The longest hand traverse has
  // two starts, a high crack and a shorter recovery crack below it.
  ['nub',[[1259,1264],[1300,1264]]],
  ['notch',[[1054,1127],[1142,1120],[1211,1140],[1260,1169]]],
  ['wing',[[462,782],[512,776],[566,781]],'loose',{wait:.85}],
  ['beak',[[213,703],[272,688],[328,694]],'boulder'],
  ['release',[[462,611],[502,605],[608,600]]],
  // Daylight again. A rope, the last pocket below the ridge, open air.
  ['pocket',[[1172,434],[1219,429],[1276,434]],'loose',{wait:.95}],
  ['rim',[[1415,331],[1457,320],[1596,327]],'right']
 ],
 walls:[
  {l:425,r:709,t:3110,b:3620},{l:908,r:1130,t:3320,b:3780},
  {l:181,r:320,t:1692,b:2082},{l:181,r:349,t:2082,b:2295},{l:520,r:730,t:1911,b:2460},
  {l:1054,r:1260,t:1169,b:1264},{l:1054,r:1300,t:1264,b:1470},{l:1500,r:1590,t:903,b:1590}
 ],
 cracks:[
  ['thread',1194,2983,1382,-6],['across',562,2747,673,-16],
  ['sill',836,1099,950,12],['split',921,974,1058,17],['rail',685,868,778,-6],
  ['last',1039,540,1164,-12]
 ],
 // Frost works the stones loose all day. They come down the middle of the
 // first cleft, and down either face of the second by turns.
 slides:[
  {kind:'stone',x:806,w:84,t:3060,b:3738,beat:[.9,2.1],count:2},
  {kind:'stone',x:371,w:38,t:1640,b:2424,beat:[.4,2.6],count:1},
  {kind:'stone',x:490,w:38,t:1640,b:2424,beat:[.4,2.6],count:1,at:1.5}
 ],
 // Cold air breathes out of the last cleft. It lifts anyone who waits for it.
 spray:[{x:1402,base:1546,top:1262,r:46,jet:560,beat:[2.1,1.7],dry:true}],
 ropes:[[842,152,327,1,'wind'],[764,2427,319,-1]],
 camps:[[123,4028,1],[621,3844,1],[821,3746,1],[1018,3315,1],[1444,3098,-1],
  [1033,2872,-1],[534,2644,-1],[205,2427,1],[590,1905,1],[1387,1554,1],
  [1143,1123,-1],[514,604,1],[1468,321,1]],
 lamps:[7,9,11],
 hints:{boots:'Jump against the wall. Press {jump} again to kick across.',
  col:'Jump from the tip to catch the rope.',
  step:'Wedged stones slip. Keep moving.',rest:'Let the stones pass. Then kick across and wait on the other side.',slot:'Hold {jump} when the cold air rises.',release:'Wait for the rope to drift this way.'},
 memory:'One boot on each side and my back against the cold rock. When we climbed out, the wind was so loud.',
 description:'Cool air in the cleft. The walls are close enough to push off.',
 arrival:'The wind comes straight over High Saddle.'
})
