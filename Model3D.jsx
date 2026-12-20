import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';

const COLORS={table:0xb8997f,counter:0x9caa94,kitchen:0x758c76,desk:0xb59982,teacher:0x9dab97,cabinet:0x809984,bed:0xc6ac9b,sofa:0xb99b8e,machine:0x89998a,rack:0x9ca889,station:0xb6a188};
export default function Model3D({width,length,items,onItemMove,view,selected,onSelect}){
 const mount=useRef(null), move=useRef(onItemMove), select=useRef(onSelect), selectedRef=useRef(selected);
 const [supported,setSupported]=useState(true);
 useEffect(()=>{move.current=onItemMove;select.current=onSelect;selectedRef.current=selected},[onItemMove,onSelect,selected]);
 useEffect(()=>{
  const host=mount.current;if(!host)return;
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){setSupported(false);return}
  setSupported(true);renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#e9e9dd');
  const camera=new THREE.PerspectiveCamera(38,1,.1,500);
  const size=Math.max(width,length);if(view==='top'){camera.position.set(0,size*1.8,.001)}else{camera.position.set(width*.95,size*.95,length*1.2)}camera.lookAt(0,0,0);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.target.set(0,.25,0);controls.minDistance=Math.max(3,size*.4);controls.maxDistance=size*4;controls.maxPolarAngle=Math.PI*.48;controls.update();
  scene.add(new THREE.HemisphereLight(0xffffff,0x82927e,2.4));const sun=new THREE.DirectionalLight(0xfff2dc,2.8);sun.position.set(-size,size*1.7,size*.8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-size;sun.shadow.camera.right=size;sun.shadow.camera.top=size;sun.shadow.camera.bottom=-size;scene.add(sun);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(size*4,size*4),new THREE.MeshStandardMaterial({color:0xe6e5d9,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.11;ground.receiveShadow=true;scene.add(ground);
  const slab=new THREE.Mesh(new THREE.BoxGeometry(width,.18,length),new THREE.MeshStandardMaterial({color:0xfaf7ed,roughness:.92}));slab.position.y=-.025;slab.receiveShadow=true;scene.add(slab);
  const borderMat=new THREE.MeshStandardMaterial({color:0x465940,roughness:.85});
  for(const [w,d,x,z] of [[width,.08,0,-length/2],[width,.08,0,length/2],[.08,length,-width/2,0],[.08,length,width/2,0]]){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,.16,d),borderMat);mesh.position.set(x,.12,z);scene.add(mesh)}
  const grid=new THREE.GridHelper(Math.max(width,length)*1.0,Math.ceil(Math.max(width,length)),0xa0b09b,0xd4d9cb);grid.position.y=.074;grid.scale.set(width/Math.max(width,length),1,length/Math.max(width,length));scene.add(grid);
  // Open-front architectural perimeter, intentionally illustrative rather than a verified building envelope.
  const wallMat=new THREE.MeshStandardMaterial({color:0x9aad98,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false});
  for(const [w,d,x,z] of [[width,.035,0,-length/2],[.035,length,-width/2,0]]){const wall=new THREE.Mesh(new THREE.BoxGeometry(w,2.5,d),wallMat);wall.position.set(x,1.25,z);scene.add(wall)}
  const furniture=[];const geoBy=[];
  items.forEach((item,index)=>{
   const group=new THREE.Group();group.position.set(item.x-width/2,0,item.z-length/2);group.userData.index=index;
   const active=selectedRef.current===item.id;
   const base=new THREE.Mesh(new THREE.BoxGeometry(item.w,.12,item.d),new THREE.MeshStandardMaterial({color:active?0x4d0e13:0x465940}));base.position.y=.16;group.add(base);
   const top=new THREE.Mesh(new THREE.BoxGeometry(item.w*.91,.48,item.d*.91),new THREE.MeshStandardMaterial({color:COLORS[item.type]||0xb6a188,roughness:.75}));top.position.y=.46;top.castShadow=true;top.receiveShadow=true;group.add(top);
   const outline=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(item.w,.6,item.d)),new THREE.LineBasicMaterial({color:active?0x4d0e13:0x637b61,transparent:true,opacity:.7}));outline.position.y=.41;group.add(outline);
   group.traverse(child=>{if(child.isMesh){child.userData.index=index;furniture.push(child)}});scene.add(group);geoBy.push(group)
  });
  const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.18);const hit=new THREE.Vector3();let drag=null,moved=false;
  function coords(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera)}
  function down(e){coords(e);const hits=raycaster.intersectObjects(furniture,false);if(hits.length){const i=hits[0].object.userData.index;drag=i;moved=false;controls.enabled=false;renderer.domElement.setPointerCapture(e.pointerId);select.current(items[i].id)}}
  function pointerMove(e){if(drag===null)return;coords(e);if(raycaster.ray.intersectPlane(plane,hit)){moved=true;const o=items[drag],x=Math.max(o.w/2,Math.min(width-o.w/2,hit.x+width/2)),z=Math.max(o.d/2,Math.min(length-o.d/2,hit.z+length/2));geoBy[drag].position.set(x-width/2,0,z-length/2);geoBy[drag].userData.next={x,z}}}
  function up(){if(drag!==null){if(moved&&geoBy[drag].userData.next)move.current(items[drag].id,geoBy[drag].userData.next);drag=null;controls.enabled=true}}
  renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',pointerMove);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);
  function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}const observer=new ResizeObserver(resize);observer.observe(host);resize();let raf;function animate(){raf=requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}animate();
  return()=>{cancelAnimationFrame(raf);observer.disconnect();controls.dispose();renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',pointerMove);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);renderer.dispose();scene.traverse(obj=>{obj.geometry?.dispose();if(obj.material){(Array.isArray(obj.material)?obj.material:[obj.material]).forEach(m=>m.dispose())}});host.removeChild(renderer.domElement)};
 },[width,length,items,view]);
 if(!supported)return <div className="model-fallback"><strong>3D is unavailable on this device.</strong><span>Use the 2D plan below to inspect placements and geometry warnings.</span><Plan2D width={width} length={length} items={items} /></div>;
 return <div ref={mount} className="model-canvas" aria-label="Interactive 3D floor model. Drag objects to reposition; drag empty space to orbit, scroll to zoom."/>;
}
export function Plan2D({width,length,items}){return <div className="plan-frame"><div className="plan" style={{aspectRatio:`${width} / ${length}`}}>{items.map(o=><div key={o.id} title={o.label} className="plan-object" style={{left:`${o.x/width*100}%`,top:`${o.z/length*100}%`,width:`${o.w/width*100}%`,height:`${o.d/length*100}%`}}>{o.label}</div>)}</div><small>{width} m × {length} m · schematic plan</small></div>}
