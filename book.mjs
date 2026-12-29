import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Front faces +Z. Supply separate sRGB artwork textures for each printed face.
export function createBook({front, back, spine, cloth = 0xbd3420} = {}) {
  const book = new T.Group()
  const surface = color => new T.MeshStandardMaterial({color, roughness: .78})
  const binding = surface(cloth)
  const paper = surface(0xffefd2)
  function part(name, geometry, material, x=0,y=0,z=0) {
    const mesh = new T.Mesh(geometry,material)
    mesh.name = name
    mesh.position.set(x,y,z)
    mesh.castShadow = mesh.receiveShadow = true
    book.add(mesh)
    return mesh
  }
  for (const sign of [1,-1]) {
    const name = sign === 1 ? 'front' : 'back'
    const board = new RoundedBoxGeometry(2,3,.056,4,.019)
    const materials = Array(6).fill(binding)
    const art = sign === 1 ? front : back
    if(art) materials[sign===1?4:5]=new T.MeshStandardMaterial({map:art,roughness:.62})
    part(name,board,materials,0,0,sign*.198)
  }
  const shell = new T.CylinderGeometry(1,1,2.998,64,1,false,Math.PI,Math.PI)
  shell.scale(.092,1,.226)
  const ink = spine ? new T.MeshStandardMaterial({map:spine}) : binding
  part('rounded spine',shell,[ink,binding,binding],-.98)
  part('page block',new RoundedBoxGeometry(1.916,2.91,.34,2,.004),paper,-.008)
  const edges=[]
  for(let i=1;i<160;i++){
    const z=-.17+i*.34/160
    edges.push(.951,-1.451,z,.951,1.451,z)
    for(const y of [-1.456,1.456]) edges.push(-.964,y,z,.946,y,z)
  }
  const lines=new T.BufferGeometry()
  lines.setAttribute('position',new T.Float32BufferAttribute(edges,3))
  book.add(new T.LineSegments(lines,new T.LineBasicMaterial({color:0x82623c,transparent:true,opacity:.13})))
  return book
}

