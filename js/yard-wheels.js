/* Keep the touring bike and wagon on their original anchors. Coordinates
   here face the player, before the driveway plate is mirrored for storage. */
window.YardWheels=(()=>{
 'use strict'
 const ink='#211927'
 // Cut the tires and rack to the actual silhouette. The openings show the
 // new gravel, cedar courses and firs behind the car.
 const car=new Path2D(`
  M561 344 L561 317 L568 298 L610 248 Q613 245 618 245
  L697 242 Q757 240 856 245 Q866 245 876 252
  L939 297 Q988 303 1040 321 L1047 324 L1057 347
  L1068 350 L1068 364 L1057 381 L1040 388 L1016 393
  Q1006 414 982 412 Q966 412 953 398 L926 399
  Q917 426 889 424 Q861 425 851 398 L760 394
  Q740 414 709 397 L704 389 L671 387 Q661 414 632 411
  Q609 411 601 378 L568 370 L562 361 L555 360 L554 347 Z
  M638 232 L646 230 L652 231 L828 230 L835 232 L835 236
  H829 L836 245 H827 L824 236 H788 L786 243 L774 242 L780 236
  H737 L735 243 H723 L728 236 H692 L690 243 L680 244 L686 236
  H650 L648 245 H637 L644 236 H638 Z
 `)
 const post=new Path2D(`M513 398 V388 L525 387 V291 L533 281 H547 L551 284 V387
  H562 V399 L545 402 Z`)
 const bicycle=new Path2D(`
  M293 280 Q294 273 298 273 L312 271 H325 L329 275 L341 276
  Q350 277 348 286 L345 293 H338 L335 307 L327 312 H322 L324 303
  L294 302 Z
  M325 303 L331 304 L321 336 L314 355 L309 354 L319 329 Z
  M332 290 L401 290 V295 H332 Z
  M388 274 Q391 268 411 271 Q425 266 425 274
  L422 278 L409 282 L405 294 L399 293 L403 281 Z
  M400 291 L405 293 L384 356 L377 355 Z
  M400 294 L404 292 L435 352 L430 355 Z
  M332 302 L378 349 L374 352 L328 306 Z
  M351 314 L354 311 L378 333 L371 342 L351 324 Z
  M392 355 L434 351 L434 356 L391 361 Z
  M359 376 L376 358 L380 361 L372 378 L371 381 H358 Z
  M402 311 L415 301 H460 L459 306 H418 L409 314 Z
 `)
 function shape(g,path,color){
  g.fillStyle=color
  g.fill(new Path2D(path))
 }
 function line(g,path,color,width=1){
  g.strokeStyle=color;g.lineWidth=width
  g.stroke(new Path2D(path))
 }
 function cut(g,source,path,rule='nonzero'){
  g.save();g.clip(path,rule)
  g.drawImage(source,0,0)
  g.restore()
 }
 function tire(g,source,x,y,profile){
  // Rebuild fine spokes over the open wheel, then lay the original
  // sidewalls and polished mudguards over the ends.
  const rim=new Path2D(profile)
  rim.moveTo(x+34.5,y+1)
  rim.ellipse(x+2,y+1,32.5,35,0,0,Math.PI*2)
  for(let n=0;n<24;n++){
   const t=n*Math.PI/12
   g.beginPath()
   g.moveTo(x+(n%2?2:-2),y)
   g.lineTo(x+2+34*Math.sin(t),y+1+37*Math.cos(t))
   g.strokeStyle=n%3?'#2b192a97':'#fff5d099'
   g.lineWidth=.75
   g.stroke()
  }
  cut(g,source,rim,'evenodd')
  g.fillStyle=ink;g.fillRect(x-3,y-2,7,6)
  g.fillStyle='#f7dc94';g.fillRect(x-1,y-1,3,2)
 }
 function bike(g,source){
  tire(g,source,311,353,`M274 351 Q275 325 292 315 L306 309
   Q347 304 354 347 Q355 378 334 391 Q314 403 293 391 Q275 377 274 351 Z`)
  tire(g,source,432,353,`M389 355 Q390 330 409 315 Q428 303 450 312
   Q473 322 476 348 Q473 378 453 392 Q429 405 407 390 Q390 377 389 355 Z`)
  const stays='M311 353 L349 354 M444 304 L433 351 L471 335 M378 350 L434 349 L428 375 L379 374'
  line(g,stays,'#432c2b',1.8)
  line(g,stays,'#efdebc',.7)
  cut(g,source,bicycle)
  const crank=new Path2D()
  crank.arc(379,359,12,0,Math.PI*2)
  crank.moveTo(439,353);crank.ellipse(433,353,6,9,0,0,Math.PI*2)
  cut(g,source,crank)
  line(g,'M337 293 H399 M331 311 L368 348 M385 342 L399 298','#ffb13c',1.5)
  line(g,'M342 292 H377 M390 292 H396 M328 313 L324 326 M363 324 L369 331','#fff6b8')
  line(g,'M315 278 Q308 291 322 292 L334 293 M345 280 Q331 290 325 318',ink,1.3)
  line(g,'M299 276 L304 275 M311 275 L316 274 M393 272 L403 273','#fff1bd')
  line(g,'M307 310 L325 312 M415 303 H454 M394 354 L427 351','#ece5c1')
  line(g,'M343 275 Q354 280 347 292 L337 297','#20172b',1.2)
  line(g,'M424 360 L431 359 L427 366 L430 372 L427 375','#45312d',2)
  line(g,'M424 360 L430 359 M426 368 L429 372 L427 374','#f4dfbd')
 }
 function glazing(g){
  // Keep the upholstery and the wipers visible below the reflected trees.
  const glass=new Path2D(`M582 297 L616 253 L670 252 L647 298 Z
   M658 298 L682 253 L733 252 L727 300 Z
   M740 301 L743 253 L787 254 L814 287 L792 289 L788 301 Z
   M806 252 L855 250 Q866 250 873 257 L930 297 L890 295 L872 299 L850 304 Z`)
  g.save()
  g.clip(glass)
  shape(g,'M580 250 H941 V282 L906 285 L878 278 L859 285 L835 282 L814 278 L776 272 L750 279 L720 277 L706 284 L689 276 L669 282 L640 276 L622 284 L598 283 L580 290 Z','#305274bb')
  shape(g,'M579 289 L617 274 L610 274 L619 268 L614 268 L631 254 L642 269 L638 269 L649 281 L645 280 L656 287 L669 277 L680 260 L694 250 L706 265 L700 266 L712 273 L707 274 L728 283 L708 281 L692 285 L682 280 L674 286 L668 285 L665 291 L641 283 L626 286 L623 281 Z','#12342fbd')
  shape(g,'M734 264 L753 254 L759 259 L768 272 L763 271 L771 277 L767 277 L789 285 L786 272 L791 269 L792 263 L801 267 L810 283 L788 295 L776 290 L750 274 L738 276 Z','#2333299e')
  shape(g,'M805 252 L833 251 L878 298 L858 301 Z M838 251 L846 251 L891 294 L882 295 Z M854 250 L866 252 L928 295 L917 296 Z','#67cfee62')
  line(g,'M600 280 L612 277 L607 277 L618 271 M696 269 L703 269 L699 267 M782 276 L793 278 M844 269 L851 270','#d6dd7871',2)
  shape(g,'M597 300 L644 249 L651 249 L606 300 Z M610 300 L655 249 H658 L615 300 Z M679 301 L721 250 H728 L692 301 Z M687 301 L727 250 H735 L696 301 Z','#b2e3ec30')
  line(g,'M609 260 H629 M635 260 H641 M683 257 H711 M715 257 H745 M819 255 H846 M893 276 L917 293','#cae7eea6')
  g.restore()
 }
 function wagon(g,source){
  cut(g,source,car)
  glazing(g)
  // Enamel panels, leaf-shaped sunlight and bright trim.
  shape(g,'M664 328 L726 330 L726 349 L669 346 Z M731 328 L831 332 L831 352 L731 349 Z','#6e886dad')
  shape(g,'M690 331 H728 L706 336 H690 L685 334 H671 Z M764 333 L821 334 L806 338 L811 340 L789 343 L790 341 L769 341 L758 338 L766 338 Z','#aabb8f9c')
  shape(g,'M763 330 H773 V333 H780 L788 337 L778 336 L783 340 H774 L769 335 H765 Z M799 339 H814 L817 342 H800 Z M696 332 H708 L711 335 H704 Z','#ebd18c98')
  line(g,'M608 302 L646 303 M660 304 L721 305 M739 306 L780 307 M846 309 L876 310 M921 312 L988 323','#f7ffe8cd',1.5)
  line(g,'M660 321 L720 323 M739 324 L815 327 M851 328 L907 331 M926 332 L946 334','#fff1bf')
  line(g,'M644 233 H680 M710 233 H763 M781 233 H819 M801 246 L846 247 M985 359 L1044 353','#b9d8db89')
  line(g,'M696 373 L728 374 M747 375 L828 377 M965 363 L1017 361','#9e96a065')
  for(const [x,y] of [[631,375],[880,385]]){
   g.fillStyle='#1c192b';g.fillRect(x-5,y-3,10,6)
   g.fillStyle='#544950';g.fillRect(x-4,y-2,8,4)
   g.fillStyle='#dbcca8';g.fillRect(x-3,y-2,5,1)
   g.fillStyle='#14101e';g.fillRect(x-3,y+1,6,1)
  }
 }
 function paint(g,source){
  g.save()
  g.imageSmoothingEnabled=false;g.lineJoin='round'
  shape(g,'M276 394 L317 389 H440 L493 396 L478 402 L424 403 L356 400 L290 399 Z','#361e3457')
  shape(g,'M293 394 L305 392 H343 L349 396 L301 397 Z M407 396 L447 394 L463 396 L453 400 L426 399 Z','#2217299e')
  bike(g,source)
  shape(g,'M513 392 L571 389 L622 381 L1006 380 L1071 396 L1032 407 L1054 411 L1007 416 L1028 421 L948 429 L837 425 L766 421 L686 415 L612 415 L590 408 L533 405 L513 401 Z','#341f3a77')
  shape(g,'M565 387 L661 375 H978 L1019 407 L997 414 L940 416 L913 425 H860 L840 417 L733 411 L612 412 L608 408 L576 405 Z','#26182f91')
  shape(g,'M610 407 L669 395 H990 L1010 408 L926 411 L920 422 L855 422 L852 413 L724 407 L671 407 L662 412 L625 412 Z','#110d1c97')
  cut(g,source,post)
  line(g,'M528 329 V379 M529 301 V309 M536 284 H545','#ffefc1c9')
  wagon(g,source)
  // The live plug, its cable, the bicycle lights and bell are drawn in
  // Woods.wagon so they can move independently of this cached artwork.
  g.restore()
 }
 return {paint}
})()
