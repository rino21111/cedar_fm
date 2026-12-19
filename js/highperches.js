/* Bearings in the actual mountain paintings. Each rock or branch coordinate
   meets the feet. Flight paths stay clear of the nearer cliffs and trees. */
window.HighPerches={
 ravine:{image:'ravine',width:3258,height:1086,visits:[
  // A dipper works the rock in the chute. The duck stays in the eddy below.
  {i:9,kind:'dive',x:1457,y:879,u:1518,v:971,size:1.02,face:1},
  {i:0,kind:'perch',x:1826,y:743,size:1.12,face:-1},
  {i:22,kind:'trunk',x:1132,y:427,size:1.18,face:-1},
  {i:18,kind:'swim',x:1512,y:999,rx:101,ry:4,size:1.07,face:1,rare:true},
  {i:5,kind:'perch',x:1321,y:746,size:1.21,face:1}
 ]},
 fork:{image:'fork',width:2304,height:1536,visits:[
  // A bluebird surveys the grass from the cairn above the stone steps.
  {i:21,kind:'perch',x:1695,y:427,size:1.28,face:-1},
  {i:15,kind:'perch',x:1217,y:719,size:1.13,face:-1},
  {i:9,kind:'dive',x:706,y:668,u:565,v:739,size:1.02,face:-1},
  {i:12,kind:'hover',x:1112,y:890,size:.92,face:1,rare:true}
 ]},
 timberline:{image:'timberline',width:3258,height:1086,visits:[
  {i:15,kind:'perch',x:318,y:293,size:1.07,face:1},
  {i:21,kind:'perch',x:2545,y:843,size:1.27,face:-1},
  // Only the open blue water between the two banks of granite.
  {i:19,kind:'swim',x:1605,y:670,rx:174,ry:11,size:1.06,face:1},
  {i:17,kind:'soar',x:1488,y:331,rx:601,ry:92,size:1.01,face:1,rare:true}
 ]},
 highwire:{image:'highwire',width:3258,height:1086,visits:[
  {i:17,kind:'soar',x:1578,y:469,rx:634,ry:135,size:1.08,face:1},
  {i:15,kind:'perch',x:2924,y:548,size:1.12,face:-1},
  {i:13,kind:'soar',x:1714,y:345,rx:667,ry:113,size:1.15,face:1,rare:true}
 ]},
 crest:{image:'crest',width:3258,height:1086,visits:[
  // The cairn above the brass survey mark, shelter roof, and snow line.
  {i:16,kind:'perch',x:2605,y:592,size:1.32,face:-1},
  {i:17,kind:'perch',x:998,y:334,size:1.2,face:1},
  {i:14,kind:'perch',x:1427,y:848,size:1.37,face:-1},
  {i:13,kind:'soar',x:1886,y:318,rx:524,ry:103,size:1.15,face:1,rare:true}
 ]}
}
