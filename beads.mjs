import {readFile,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp')

const [image,width='32',file] = process.argv.slice(2)
const w=Number(width)
if(!image || !Number.isInteger(w) || w<1 || w>128)
  throw Error('Usage: node beads.mjs image.png [width 1-128] [palette.json]')
const {data,info:{height:h}}=await sharp(image).autoOrient().resize({width:w,height:128,fit:'inside',kernel:'nearest'})
  .toColourspace('srgb').ensureAlpha().raw().toBuffer({resolveWithObject:true})
const cols=data.length/(4*h)
const pixels=Array.from({length:h*cols},(_,i)=>data[i*4+3]<128?null:data.subarray(i*4,i*4+3))
if(!pixels.some(Boolean)) throw Error('Image is fully transparent')
let palette
if(file){
  const entries=Object.entries(JSON.parse(await readFile(file,'utf8')))
  if(!entries.length || entries.some(([id,c])=>!/^[A-Za-z0-9_]{1,6}$/.test(id)||typeof c!=='string'||!/^#[a-f0-9]{6}$/i.test(c)))
    throw Error('Expected a JSON object like {"A1":"#ff8899"}')
  palette=entries.map(([id,c])=>({id,rgb:Buffer.from(c.slice(1),'hex')}))
}else{
  const {data:table}=await sharp(data,{raw:{width:cols,height:h,channels:4}})
    .png({palette:true,colours:16,dither:0}).toBuffer({resolveWithObject:true})
  const rgb=await sharp(table).ensureAlpha().raw().toBuffer()
  const colors=new Set()
  for(let i=0;i<rgb.length;i+=4) if(rgb[i+3]>=128) colors.add(rgb.toString('hex',i,i+3))
  palette=Array.from(colors,(hex,i)=>({id:'P'+(i+1),rgb:Buffer.from(hex,'hex')}))
}
const size=44,W=(cols+1)*size,H=(h+1)*size
const parts=['<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><rect width="100%" height="100%" fill="white"/>']
function label(x,y,s,color='#364152',font=13){
  parts.push(`<text x="${x+22}" y="${y+26}" text-anchor="middle" font-family="sans-serif" font-size="${font}" fill="${color}">${s}</text>`)
}
for(let i=1;i<=cols;i++) label(i*size,0,i)
for(let i=1;i<=h;i++) label(0,i*size,i)
pixels.forEach((p,i)=>{
  const x=(i%cols+1)*size,y=(1+Math.floor(i/cols))*size
  let fill='white'
  if(p){
    let best=Infinity,bead
    for(const b of palette){
      const d=p.reduce((sum,v,k)=>sum+(v-b.rgb[k])**2,0)
      if(d<best){best=d;bead=b}
    }
    bead.count=(bead.count||0)+1
    fill='#'+bead.rgb.toString('hex')
    const [r,g,b]=bead.rgb
    label(x,y,bead.id,299*r+587*g+114*b>145000?'#141414':'white',bead.id.length>4?9:13)
  }
  parts.splice(p?-1:parts.length,0,`<rect x="${x}" y="${y}" width="44" height="44" fill="${fill}" stroke="#c4c9cd"/>`)
})
await sharp(Buffer.from(parts.join('')+'</svg>')).png().toFile('pattern.png')
const rows=palette.filter(b=>b.count).map(b=>[b.id,'#'+b.rgb.toString('hex'),b.count].join(','))
await writeFile('pattern.csv',['code,hex,count',...rows,''].join('\n'))
console.log(cols+' x '+h+', '+rows.length+' colors')

