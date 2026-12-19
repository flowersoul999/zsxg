<script setup lang="ts">
import {onMounted,onBeforeUnmount,ref} from 'vue'
import * as T from 'three'
const el=ref<HTMLCanvasElement>(),fallback=ref(false)
let release=()=>{}
onBeforeUnmount(()=>release())
onMounted(()=>{
 const canvas=el.value!
 let renderer:T.WebGLRenderer
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{fallback.value=true;return}
 renderer.setSize(960,960,false)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,20)
 camera.position.z=4.35
 const geo=new T.IcosahedronGeometry(1,42),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
 const d=1+.092*Math.sin(4*x+2*y)*Math.cos(5*z)+.045*Math.cos(11*y+7*z)+.018*Math.sin(36*x+17*z)
 p.setXYZ(i,(x+.13*y)*d,y*d*.94,z*d*.8)
 }
 geo.computeVertexNormals()
 let live=true
 const render=()=>{if(live)renderer.render(scene,camera)}
 const tex=new T.TextureLoader().load(import.meta.env.BASE_URL+'ore.png',render)
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping
 tex.repeat.set(1.6,.38);tex.offset.set(.3,.24)
 // Mirror the central mineral texture within each hemisphere.
 const uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,.24+.49*Math.abs(2*uv.getX(i)-1))
 tex.repeat.x=1;tex.offset.x=0
 const mat=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.022,roughness:.85})
 const mesh=new T.Mesh(geo,mat),sun=new T.DirectionalLight(0xfff4df,2.7)
 sun.position.set(-3,5,3);scene.add(mesh,sun,new T.HemisphereLight(0xffffff,0x96c9d4,1.5))
 let x=0,y=0
 canvas.onpointerdown=e=>{x=e.clientX;y=e.clientY;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId))return;mesh.rotation.y+=(e.clientX-x)*.012;mesh.rotation.x+=(e.clientY-y)*.012;x=e.clientX;y=e.clientY;render()}
 canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();mesh.rotation.y+=e.key==='ArrowLeft'?-.25:.25;render()}}
 render()
 release=()=>{live=false;renderer.dispose();tex.dispose();mat.dispose();geo.dispose()}
})
</script>
<template><div class="model"><canvas v-show="!fallback" tabindex="0" ref="el" aria-label="拖动或按方向键旋转绿松石模拟模型"/><div v-if="fallback"><img src="/ore.png">当前设备不支持 WebGL，显示静态图版</div></div></template>
