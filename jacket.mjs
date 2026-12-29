import * as T from 'three'
import {createBook} from './book.mjs'
export async function coveredBook(){
 const wrap=await new T.TextureLoader().loadAsync(new URL('./cover.png',import.meta.url).href)
 function panel(start,end){
  const map=wrap.clone()
  map.colorSpace=T.SRGBColorSpace
  map.offset.x=start/1536
  map.repeat.x=(end-start)/1536
  map.anisotropy=8
  map.needsUpdate=true
  return map
 }
 return createBook({front:panel(831,1535),back:panel(1,704),spine:panel(708,826),cloth:0x141311})
}
