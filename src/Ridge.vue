<template>
<svg class="ridge" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true">
 <path opacity=".23" d="M0 25L64 43 123 26 162 38 255 7 301 20 332 17 387 37 440 34 610 76 692 63 800 92 927 67 977 70 1097 33 1152 48 1250 23 1310 42 1380 10 1440 24V155H0Z"/>
 <path opacity=".52" d="M0 31L60 18 149 53 201 48 327 84 431 61 476 66 543 45 577 51 632 42 765 86 831 69 903 85 1030 74 1170 38 1203 48 1300 28 1440 60V155H0Z"/>
 <path d="M0 54L80 75 116 69 200 93 296 74 389 104 426 96 564 115 672 97 722 102 814 77 848 81 965 54 1030 71 1070 67 1162 86 1230 67 1288 70 1398 41 1440 34V155H0Z"/>
</svg>
</template>
<style scoped>
.ridge{display:block;position:absolute;bottom:-1px;width:100%;height:clamp(54px,9vw,155px);fill:currentColor;pointer-events:none}
@supports (animation-timeline:view()){
 @media(prefers-reduced-motion:no-preference){
 .ridge{view-timeline:--ridge}
 path:not(:last-child){animation:rise linear both;animation-timeline:--ridge;animation-range:entry 0% exit 90%}
 path:nth-child(2){--lift:15%}
 @keyframes rise{from{transform:translateY(var(--lift,35%))}to{transform:translateY(-4%)}}
 }}
</style>
