/* The stone turns between a finger and thumb. Work on the same pixel grid
   as the hand, with two units per mm. The long and short axes come from
   the volume used by the throwing simulation. */
window.StoneView=(()=>{
 'use strict'
 const {max,min,abs,floor,sin,cos,sqrt,pow,imul}=Math
 const clamp=x=>min(1,max(0,x))
 const size=164,half=size/2
 const steps=28
 // Grain is sampled in the mineral, so turning a stone turns its veins
 // and pits with it. Smooth surfaces have a narrow, moving reflection.
 function noise(x,y,z){
  let n=imul(x|0,298349)+imul(y|0,851521)+imul(z|0,110017)
  n=imul(n^(n>>>15),0x45d9f3b)
  return (n^(n>>>13))/2147483648
 }
 function form(stone){
  const {seed,mm,thickness,kind,rough}=stone
  const vertices=[],faces=[]
  // Map six shared grids to the surface. A latitude/longitude mesh
  // concentrates all its triangles into a visible star at each pole.
  const shared=new Map()
  function vertex(point){
   const key=point.join(',')
   if(shared.has(key))return shared.get(key)
   const X=point[0]/steps*2-1,Y=point[1]/steps*2-1,Z=point[2]/steps*2-1
   const lat=Z*sqrt(1-(X*X+Y*Y)/2+X*X*Y*Y/3)
   const theta=Math.atan2(Y*sqrt(1-(Z*Z+X*X)/2+Z*Z*X*X/3),X*sqrt(1-(Y*Y+Z*Z)/2+Y*Y*Z*Z/3))
   const radius=pow(max(0,1-lat*lat),.41)
   const edge=1+(Shingle.rimAt(theta,seed,rough)-1)*radius
   const u=radius*cos(theta)*edge,v=radius*sin(theta)*edge
   const x=u/(1-.074*v),y=v/(1-.058*x*x)-.08*sin(3*x+seed)-.055*x*cos(seed)
   const grain=noise(floor(63*u),floor(63*v),floor(lat*36)+seed)
   const chip=noise(floor(u*9+3),floor(v*8+13),floor(lat*5)+seed)
   const ridge=sin(9*x+seed)*.037+.031*cos(7*x-2*v)
   const layer=.58*v+.37*lat+.11*u-ridge
   const uneven=.038*sin(u*6+seed)*cos(v*5+3*lat)+rough*(chip*.035+grain*.032)
   const z=Math.sign(lat)*pow(abs(lat),.82)*(1+uneven)+.024*u+.061*v+.03*sin(3*u+seed)
   const face=1+rough*rough*(.018*grain+.022*chip)
   let tone=.08*sin(seed*1.7)-.045*kind+grain*(.036+.13*rough)+chip*(.035+.044*rough)
   if(sin(x*7+seed)+cos(2*v+seed)>.97)tone+=.068
   if(seed%2&&abs(v+.36+u*.42+ridge)<.08)tone+=.158
   if(kind===0&&abs(.24*cos(u*3+seed)+v-.18)<.066)tone+=.14
   if(kind===2)tone+=.074*sin(layer*35+1.6*u)*(.25+.75*radius)
   if(kind===1)tone+=.02*cos(11*u+layer*17)
   const vertex={x:mm*x*face,y:mm*.86*y*face,z:thickness*z,tone,nx:0,ny:0,nz:0}
   vertices.push(vertex);shared.set(key,vertex)
   return vertex
  }
  function face(a,b,c){
   const ax=b.x-a.x,ay=b.y-a.y,az=b.z-a.z
   const bx=c.x-a.x,by=c.y-a.y,bz=c.z-a.z
   const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx
   for(const v of [a,b,c]){v.nx+=x;v.ny+=y;v.nz+=z}
   faces.push([a,b,c])
  }
  for(let axis=0;axis<3;axis++)for(const side of [0,steps]){
   const grid=[]
   for(let i=0;i<=steps;i++)for(let j=0;j<=steps;j++){
    const p=[]
    p[axis]=side;p[(axis+1)%3]=side?i:steps-i;p[(axis+2)%3]=j
    const a=vertex(p),k=grid.length
    if(i&&j){
     const b=grid[k-steps-1],c=grid[k-steps-2],d=grid[k-1]
     face(c,d,a);face(a,b,c)
    }
    grid.push(a)
   }
  }
  for(const v of vertices){
   const length=sqrt(v.nx*v.nx+v.ny*v.ny+v.nz*v.nz)||1
   v.nx/=length;v.ny/=length;v.nz/=length
  }
  return {vertices,faces}
 }
 // Orthographic, z-buffered raster. Render only when rotated or relit.
 // A thin rim stays opaque even at a grazing angle.
 function model(stone,palette){
  const {vertices,faces}=form(stone)
  const z=new Float32Array(size*size),value=new Float32Array(size*size)
  const pixels=new Uint8ClampedArray(size*size*4)
  function triangle(a,b,c){
   const ax=a.u,ay=a.v,dx=b.u-ax,dy=b.v-ay,ex=c.u-ax,ey=c.v-ay
   const area=dx*ey-dy*ex
   if(area<=.0001)return
   const left=max(1,Math.ceil(min(ax,b.u,c.u))),right=min(size-2,floor(max(ax,b.u,c.u)))
   const top=max(1,Math.ceil(min(ay,b.v,c.v))),bottom=min(size-2,floor(max(ay,b.v,c.v)))
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
    const r=((x-ax)*ey-(y-ay)*ex)/area,t=((y-ay)*dx-(x-ax)*dy)/area
    if(r<-.00001||t<-.00001||r+t>1.00001)continue
    const k=x+y*size,depth=a.d+r*(b.d-a.d)+t*(c.d-a.d)
    if(depth<=z[k])continue
    z[k]=depth
    value[k]=a.l+r*(b.l-a.l)+t*(c.l-a.l)
   }
  }
  function view(tilt,roll,light){
   const cp=cos(tilt),sp=sin(tilt),cr=cos(roll),sr=sin(roll)
   const rough=stone.rough
   for(const p of vertices){
    const v=sr*p.x+cr*p.y
    p.u=half+cr*p.x-sr*p.y
    p.v=half+cp*v-sp*p.z
    p.d=sp*v+cp*p.z
    const nx=cr*p.nx-sr*p.ny,w=sr*p.nx+cr*p.ny
    const ny=cp*w-sp*p.nz,nz=sp*w+cp*p.nz
    const sun=clamp(-.43*nx-.77*ny+.47*nz)
    const gloss=pow(clamp(-.25*nx-.45*ny+.857*nz),35)*(1-rough)*.39
    p.l=.26+.055*nz-.12*ny+.45*sun+gloss+p.tone
   }
   z.fill(-Infinity);pixels.fill(0)
   for(const face of faces)triangle(face[0],face[1],face[2])
   const night=light==='Night',dawn=light==='Dawn',dusk=light==='Dusk'
   let left=0,right=0,top=0,bottom=0
   for(let k=size;k<z.length-size;k++){
    if(z[k]===-Infinity){
     // Use the same single-pixel ink edge as the fingers. Keep it
     // outside the measured profile so the grip follows the rock.
     if(z[k+1]!==-Infinity||z[k-1]!==-Infinity||z[k+size]!==-Infinity||z[k-size]!==-Infinity){
      pixels[k*4]=night?18:58
      pixels[k*4+1]=night?21:37
      pixels[k*4+2]=night?42:39
      pixels[k*4+3]=230
     }
     continue
    }
    const x=k%size-half,y=floor(k/size)-half
    if(y===0){left=min(left,x);right=max(right,x)}
    if(x===0){top=min(top,y);bottom=max(bottom,y)}
    let l=value[k]
    if(z[k+size]===-Infinity||z[k+1]===-Infinity)l*=.39
    else if(z[k-size]===-Infinity||z[k-1]===-Infinity)l+=.23
    // Limit the ramp to small painted steps, preserving the darkest
    // contour and tiny glints on the edge facing the sky.
    const tone=floor(clamp(l)*25)/5,i=floor(tone),f=tone-i
    const a=palette[i],b=palette[min(5,i+1)]
    const r=(a>>16)*(1-f)+(b>>16)*f
    const g=(a>>8&255)*(1-f)+(b>>8&255)*f
    const blue=(a&255)*(1-f)+(b&255)*f
    pixels[k*4]=night?11+r*.37:r
    pixels[k*4+1]=night?15+g*.47:g*(dusk?.73:dawn?.9:1)
    pixels[k*4+2]=night?35+blue*.71:blue*(dusk?.68:dawn?.8:1)
    pixels[k*4+3]=255
   }
   return {pixels,left,right,top,bottom,tilt,roll,light}
  }
  return {view}
 }
 function hold(stone){
  const mesh=model(stone,Mementos.rockColors[stone.kind])
  const tile=document.createElement('canvas')
  tile.width=tile.height=size
  const c=tile.getContext('2d')
  let frame
  return function draw(g,tilt,roll,light,jacket){
   if(!frame||tilt!==frame.tilt||roll!==frame.roll||light!==frame.light){
    frame=mesh.view(tilt,roll,light)
    c.putImageData(new ImageData(frame.pixels,size,size),0,0)
   }
   StoneHand.draw(g,{...frame,jacket},()=>g.drawImage(tile,-half,-half))
  }
 }
 return {model,hold,size}
})()
