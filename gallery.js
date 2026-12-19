function impact7(c,r,time){
 if(!r.impact7)return
 const high=r.impact7===3
 oval(c,0,3,high?24:12,high?8:4,'#3d282898')
 if(!time||sleepMode||!fx||scale<1.2)return
 const u=(time/(high?10:5)+r.a*.16)%1
 if(u>.74)return
 c.save()
 if(r.impact7>1&&u<.19){
  for(let i=0;i<9;i++)rect(c,(u-.19)*400-i*3,(u-.19)*365-i*3,4,3,i?'#f3c89694':'#ffe8be')
 }else{
  const f=(u-(r.impact7>1?.19:0))*1.8
  c.globalAlpha=clamp(1-f)
  const w=high?65:29
  for(let i=0;i<32;i++)rect(c,cos(i*pi/16)*w*f,sin(i*pi/16)*w*f*.38,4,2,'#ffdca7')
  for(let j=0;j<12;j++){
   const h=(j+1)/12
   oval(c,(high?3:15)*sin(j*7)*f,-w*h*f,4+6*f,4+7*f,j<4?'#f99b45':'#8d7467')
  }
  if(high)for(let j=0;j<9;j++)oval(c,(j-4)*7*f,-w*f+Math.abs(j-4)*2,6+9*f,6+10*f,j%2?'#b69478':'#c8ae98')
  for(let i=0;i<14;i++)rect(c,sin(i*13)*w*f,-w*(.2+i%4/6)*sin(f*pi),3,3,'#ffb061')
 }
 c.restore()
}
