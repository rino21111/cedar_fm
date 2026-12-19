/* Perches at the lower trailheads and on the water. All feet, beaks and
   waterlines are measured on the same crop as the photograph. */
window.LowPerches=(()=>{
 // Both states of Hollow Halt have the same lamp, wires and eaves.
 const platform={
  crop:[570,0,1100,520],width:1650,height:780,
  visits:[
   {i:1,kind:'perch',x:1478,y:203,face:-1,size:1.04},
   {i:2,kind:'perch',x:337,y:417,face:1,size:1.07},
   {i:6,kind:'perch',x:293,y:208,face:1,size:.94},
   {i:5,kind:'perch',x:1478,y:203,face:-1,size:1.18,rare:true}
  ]
 }
 return {
  // The driveway painting is mirrored in the room. Keep the perch on
  // the lake side of the crossarm and the woodpecker against the cedar.
  yard:{image:'yard',crop:[0,0,600,340],width:1200,height:680,flip:true,visits:[
   {i:0,kind:'perch',x:696,y:156,face:1,size:1.02},
   {i:1,kind:'perch',x:653,y:124,face:-1,size:1.08},
   {i:22,kind:'trunk',x:571,y:459,face:-1,size:1.18,rare:true}
  ]},
  // The arrow post, upper bough and red poppies each offer a different
  // height. The trunk faces east over the open meadow.
  meadow:{image:'meadow',crop:[0,0,1672,760],width:2090,height:950,visits:[
   {i:21,kind:'perch',x:139,y:578,face:1,size:1.12},
   {i:12,kind:'hover',x:1758,y:724,face:1,size:1.05,rx:10,ry:4},
   {i:20,kind:'perch',x:994,y:152,face:1,size:1.09,rare:true},
   {i:22,kind:'trunk',x:724,y:480,face:-1,size:1.13,rare:true}
  ]},
  // A crossbuck and the tin roof beside it. The levers and workshop
  // doors stay out of frame regardless of how the siding is set.
  shed:{image:'shed',crop:[87,0,600,398],width:1200,height:796,visits:[
   {i:6,kind:'perch',x:388,y:617,face:1,size:1.07},
   {i:3,kind:'perch',x:591,y:250,face:-1,size:1.12},
   {i:17,kind:'perch',x:990,y:251,face:-1,size:1.16,rare:true}
  ]},
  halt:{image:'halt',...platform},
  haltline:{image:'haltline',...platform},
  station:{image:'station',crop:[344,0,1328,344],width:2656,height:688,visits:[
   {i:15,kind:'perch',x:163,y:342,face:1,size:1.08},
   {i:0,kind:'perch',x:1256,y:143,face:1,size:1.14},
   {i:17,kind:'perch',x:1611,y:577,face:-1,size:1.09,rare:true}
  ]},
  // The kingfisher watches the little gap between the lily pads and
  // the point. Even the ends of each swim stay in open water.
  camp:{image:'camp',crop:[0,230,720,430],width:1440,height:860,visits:[
   {i:4,kind:'dive',x:1198,y:356,u:438,v:526,face:-1,size:1.05},
   {i:19,kind:'swim',x:358,y:452,rx:177,ry:15,face:-1,size:1.01},
   {i:8,kind:'swim',x:362,y:520,rx:135,ry:20,face:1,size:.91},
   {i:7,kind:'wade',x:381,y:728,rx:72,ry:10,face:-1,size:1.05,rare:true}
  ]},
  // Use the observatory's own valley and cloud layer. The nearer crags
  // are visible at the bottom of the left pine stand.
  summit:{image:'summit-stars',near:'inlet-sky',width:1920,height:1080,visits:[
   {i:17,kind:'soar',x:652,y:331,rx:301,ry:70,face:1,size:1.12},
   {i:15,kind:'perch',x:100,y:876,face:1,size:.9},
   {i:11,kind:'soar',x:1361,y:524,rx:257,ry:110,face:-1,size:.98},
   {i:13,kind:'soar',x:1190,y:267,rx:466,ry:96,face:1,size:1.02,rare:true}
  ]}
 }
})()
