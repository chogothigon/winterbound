// Read generated 1.20.1 Anvil/NBT evidence. Outputs terrain/biomes/structures, no player data.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
const world=path.resolve(process.argv[2]||'');
const workspace=process.cwd();
if(!process.argv[2]||!world.startsWith(workspace+path.sep))throw Error('Choose a disposable world inside this workspace.');
const dimensionPath=process.argv[3]||'';
const region=path.resolve(world,dimensionPath,'region');
if(!region.startsWith(world+path.sep))throw Error('Dimension path escapes world.');
const minY=Number(process.argv[4]??-64),height=Number(process.argv[5]??384);
if(!Number.isInteger(minY)||!Number.isInteger(height)||height<16||height>4096)throw Error('Invalid dimension height profile.');
const heightBits=Math.ceil(Math.log2(height+1));
function nbt(bytes){
  let offset=0;
  const u8=()=>bytes.readUInt8(offset++);
  const i32=()=>{const n=bytes.readInt32BE(offset);offset+=4;return n;};
  const count=()=>{const n=i32();if(n<0||n>2097152)throw Error('Invalid NBT array length');return n;};
  const string=()=>{const n=bytes.readUInt16BE(offset);offset+=2;const s=bytes.toString('utf8',offset,offset+n);offset+=n;return s;};
  function value(type){
    switch(type){
      case 1:{const n=bytes.readInt8(offset);offset++;return n;}
      case 2:{const n=bytes.readInt16BE(offset);offset+=2;return n;}
      case 3:return i32();
      case 4:{const n=bytes.readBigInt64BE(offset);offset+=8;return n;}
      case 5:{const n=bytes.readFloatBE(offset);offset+=4;return n;}
      case 6:{const n=bytes.readDoubleBE(offset);offset+=8;return n;}
      case 7:{const n=count();offset+=n;return null;}
      case 8:return string();
      case 9:{const sub=u8(),n=count();return Array.from({length:n},()=>value(sub));}
      case 10:{const out=Object.create(null);for(let sub=u8();sub!==0;sub=u8()){const key=string();out[key]=value(sub);}return out;}
      case 11:{const n=count();return Array.from({length:n},i32);}
      case 12:{const n=count();return Array.from({length:n},()=>value(4));}
      default:throw Error('Unsupported NBT tag '+type);
    }
  }
  const type=u8();string();return value(type);
}
function packed(data,index,bits){
  const perLong=Math.floor(64/bits);
  return Number((BigInt.asUintN(64,data[Math.floor(index/perLong)]||0n)>>BigInt((index%perLong)*bits))&((1n<<BigInt(bits))-1n));
}
const level=nbt(zlib.gunzipSync(fs.readFileSync(path.join(world,'level.dat')))).Data;
const report={seed:String(level.WorldGenSettings.seed),dimensionPath:dimensionPath||'overworld',dimensionHeight:{minY:minY,height:height},overworldSpawn:{x:level.SpawnX,y:level.SpawnY,z:level.SpawnZ},fullChunks:0,surfaceSamples:0,surfaceBiomes:{},structureStarts:{},resourcePalettePresence:{},height:{},method:'Stopped-world Anvil scan. Surface biome samples at 4-block intervals use WORLD_SURFACE heightmaps and section palettes. Dimension height profile is supplied from its registry definition. Resource presence is palette evidence, not survival reachability. No player data is read.'};
const heights=[];
for(const name of fs.readdirSync(region).filter(x=>x.endsWith('.mca')).sort()){
  const bytes=fs.readFileSync(path.join(region,name));
  // Structure searches can create empty region placeholders without generating chunks.
  if(bytes.length===0)continue;
  if(bytes.length<8192)throw Error('Truncated Anvil header: '+name);
  for(let slot=0;slot<1024;slot++){
    const position=bytes.readUInt32BE(slot*4)>>>8;if(!position)continue;
    const start=position*4096,length=bytes.readUInt32BE(start),compression=bytes[start+4];
    const compressed=bytes.subarray(start+5,start+4+length);
    if(![1,2,3].includes(compression))throw Error('Unsupported/external chunk compression');
    const chunk=nbt(compression===2?zlib.inflateSync(compressed):compression===1?zlib.gunzipSync(compressed):compressed);
    if(!['full','minecraft:full'].includes(chunk.Status))continue;
    report.fullChunks++;
    const sections=new Map((chunk.sections||[]).map(s=>[s.Y,s]));
    for(const section of sections.values())for(const entry of section.block_states?.palette||[]){
      if(/(?:_log|coal_ore|iron_ore|copper_ore)$/.test(entry.Name))report.resourcePalettePresence[entry.Name]=(report.resourcePalettePresence[entry.Name]||0)+1;
    }
    for(const [id,start] of Object.entries(chunk.structures?.starts||{}))if(start.id&&start.id!=='INVALID')report.structureStarts[id]=(report.structureStarts[id]||0)+1;
    const map=chunk.Heightmaps?.WORLD_SURFACE||chunk.Heightmaps?.WORLD_SURFACE_WG;
    if(!map)continue;
    for(let z=0;z<16;z+=4)for(let x=0;x<16;x+=4){
      const y=packed(map,z*16+x,heightBits)+minY-1;heights.push(y);
      const biome=sections.get(Math.floor(y/16))?.biomes;if(!biome?.palette?.length)continue;
      const bits=Math.max(1,Math.ceil(Math.log2(biome.palette.length)));
      const index=(((y&15)>>2)*16)+((z>>2)*4)+(x>>2);
      const id=biome.palette[biome.palette.length===1?0:packed(biome.data,index,bits)];
      if(!id)continue;report.surfaceSamples++;report.surfaceBiomes[id]=(report.surfaceBiomes[id]||0)+1;
      const blocks=sections.get(Math.floor(y/16))?.block_states;
      if(blocks?.palette?.length){
        const blockBits=Math.max(4,Math.ceil(Math.log2(blocks.palette.length)));
        const block=blocks.palette[blocks.palette.length===1?0:packed(blocks.data,((y&15)*256)+(z*16)+x,blockBits)]?.Name;
        if(block){report.surfaceBlocks??={};report.surfaceBlocks[block]=(report.surfaceBlocks[block]||0)+1;}
      }
    }
  }
}
heights.sort((a,b)=>a-b);
if(heights.length)report.height={min:heights[0],median:heights[Math.floor(heights.length/2)],p95:heights[Math.floor(heights.length*0.95)],max:heights.at(-1)};
report.surfaceBiomes=Object.fromEntries(Object.entries(report.surfaceBiomes).sort((a,b)=>b[1]-a[1]));
console.log(JSON.stringify(report,null,2));
