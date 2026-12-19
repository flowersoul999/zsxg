<script setup lang="ts">
import {onMounted,onBeforeUnmount,ref} from 'vue'
import * as THREE from 'three'

const emit=defineEmits<{ready:[];fail:[]}>()
const el=ref<HTMLCanvasElement>(),dragging=ref(false)
let stop=()=>{}

onMounted(()=>{
 const canvas=el.value!
 let renderer:THREE.WebGLRenderer
 try{
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})
 }catch{emit('fail');return}

 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,20)
 camera.position.z=4.35

 const geo=new THREE.IcosahedronGeometry(1,42),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const d=1+.092*Math.sin(4*x+2*y)*Math.cos(5*z)+.045*Math.cos(11*y+7*z)+.018*Math.sin(36*x+17*z)
  p.setXYZ(i,(x+.13*y)*d,y*d*.94,z*d*.8)
 }
 geo.computeVertexNormals()
 renderer.setSize(960,960,false)

 const uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,.24+.49*Math.abs(2*uv.getX(i)-1))
 const mat=new THREE.MeshStandardMaterial({roughness:.85,bumpScale:.022})
 const mesh=new THREE.Mesh(geo,mat),sun=new THREE.DirectionalLight(0xfff4df,2.7)
 sun.position.set(-3,5,3)
 scene.add(mesh,sun,new THREE.HemisphereLight(0xffffff,0x96c9d4,1.5))
 let baseX=-.06,baseY=-.14
 function turn(){mesh.rotation.set(baseX,baseY,0)}
 turn()

 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 let alive=true,frame=0
 function render(){if(alive)renderer.render(scene,camera)}

 let tex:THREE.Texture|undefined
 function paint(){
  render()
  emit('ready')
  if(!still&&alive)frame=requestAnimationFrame(tick)
 }
 function tick(t:number){
  if(!alive)return
  frame=requestAnimationFrame(tick)
  // idle sway stays close to the turquoise face; drag rotates freely
  if(!dragging.value)mesh.rotation.y=baseY+Math.sin(t*.00042)*.11
  render()
 }
 // wait for the stone texture before revealing the canvas
 tex=new THREE.TextureLoader().load(import.meta.env.BASE_URL+'ore-tex.webp',()=>{
  if(!alive)return
  mat.map=tex!;mat.bumpMap=tex!;mat.needsUpdate=true
  paint()
 },undefined,()=>{if(alive){alive=false;emit('fail')}})
 tex.wrapS=tex.wrapT=THREE.MirroredRepeatWrapping
 tex.repeat.set(1,.38);tex.offset.set(0,.24)
 tex.colorSpace=THREE.SRGBColorSpace

 let x=0,y=0
 function down(e:PointerEvent){
  x=e.clientX;y=e.clientY
  dragging.value=true
  canvas.setPointerCapture(e.pointerId)
 }
 function move(e:PointerEvent){
  if(!canvas.hasPointerCapture(e.pointerId))return
  const dx=e.clientX-x,dy=e.clientY-y
  baseY+=dx*.011
  baseX=Math.max(-1.1,Math.min(1.1,baseX+dy*.011))
  turn()
  x=e.clientX;y=e.clientY
  if(still)render()
 }
 function up(e:PointerEvent){
  dragging.value=false
  if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
 }
 function key(e:KeyboardEvent){
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  if(e.key==='ArrowLeft')baseY-=.26
  else if(e.key==='ArrowRight')baseY+=.26
  else if(e.key==='ArrowUp')baseX=Math.max(-1.1,baseX-.16)
  else baseX=Math.min(1.1,baseX+.16)
  turn()
  if(still)render()
 }
 function lost(e:Event){
  e.preventDefault()
  alive=false
  cancelAnimationFrame(frame)
  emit('fail')
 }

 canvas.addEventListener('pointerdown',down)
 canvas.addEventListener('pointermove',move)
 canvas.addEventListener('pointerup',up)
 canvas.addEventListener('pointercancel',up)
 canvas.addEventListener('keydown',key)
 canvas.addEventListener('webglcontextlost',lost)

 stop=()=>{
  alive=false
  cancelAnimationFrame(frame)
  canvas.removeEventListener('pointerdown',down)
  canvas.removeEventListener('pointermove',move)
  canvas.removeEventListener('pointerup',up)
  canvas.removeEventListener('pointercancel',up)
  canvas.removeEventListener('keydown',key)
  canvas.removeEventListener('webglcontextlost',lost)
  tex?.dispose();mat.dispose();geo.dispose();renderer.dispose()
 }
})
onBeforeUnmount(()=>stop())
</script>
<template>
<canvas ref="el" tabindex="0" role="img" :class="{dragging}" aria-label="可拖动旋转的绿松石原石三维模型，也可用方向键旋转"/>
</template>
<style scoped>
canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab;outline:none}
canvas.dragging{cursor:grabbing}
canvas:focus-visible{outline:2px solid #e0b25b;outline-offset:6px;border-radius:16px}
</style>
