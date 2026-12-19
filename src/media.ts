import {reactive} from 'vue'
export const poster=import.meta.env.BASE_URL+'poster.jpg'
export const channels=['小红书','QQ','抖音','公众号']
export const positions=[20.15,31.15,42.12,53.1]
export const view=reactive({mode:'',index:0,url:'',title:''})
export function show(mode:string,index=0,url='',title=''){
 Object.assign(view,{mode,index,url,title})
}
