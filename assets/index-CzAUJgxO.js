import{r as h,I as N,e as J,s as a,w as O,k as x,E as $}from"./index-Cgx0kxNe.js";var C={icon:{tag:"svg",attrs:{viewBox:"64 64 896 896",focusable:"false"},children:[{tag:"path",attrs:{d:"M360 184h-8c4.4 0 8-3.6 8-8v8h304v-8c0 4.4 3.6 8 8 8h-8v72h72v-80c0-35.3-28.7-64-64-64H352c-35.3 0-64 28.7-64 64v80h72v-72zm504 72H160c-17.7 0-32 14.3-32 32v32c0 4.4 3.6 8 8 8h60.4l24.7 523c1.6 34.1 29.8 61 63.9 61h454c34.2 0 62.3-26.8 63.9-61l24.7-523H888c4.4 0 8-3.6 8-8v-32c0-17.7-14.3-32-32-32zM731.3 840H292.7l-24.2-512h487l-24.2 512z"}}]},name:"delete",theme:"outlined"},T=function(t,n){return h.createElement(N,J({},t,{ref:n,icon:C}))},P=h.forwardRef(T);const U=`{
  "name": "Tony Stark",
  "age": 53,
  "isStudent": false,
  "grades": [85, 92, 78, 90],
  "work": "锤子在线工具网",
  "address": {
    "street": "123 Main St",
    "zip": "230071"
  }
}`,_=`{
  "ret": true,
  "code": 200,
  "message": "ok",
  "realErrorMessage": "",
  "data": [
    {
      "id": 0,
      "uuid": "",
      "puuid": "",
      "classify": "",
      "category": "",
      "type": "",
      "landLevelUuid": "",
      "name": "",
      "price": 0,
      "maxPrice": 0,
      "floorPrice": 0,
      "landAcquisitionProportion": "",
      "legalAge": 0,
      "volumeRate": 0,
      "startVolumeRate": 0,
      "endVolumeRate": 0
    }
  ]
}`;function v(e,t=2){return JSON.stringify(JSON.parse(e),null,t)}function I(e){try{return JSON.parse(e),{ok:!0,message:"JSON 格式正确，可以正常解析"}}catch(t){return{ok:!1,message:`JSON 格式错误：${t.message}`}}}function M(e){const t=e.trim().replace(/^\s*\/\/.*$/gm,"").replace(/,\s*([}\]])/g,"$1").replace(/'([^']*)'/g,(n,s)=>`"${s.replace(/"/g,'\\"')}"`).replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g,'$1"$2":');return JSON.stringify(JSON.parse(t),null,2)}function k(e){return JSON.stringify(JSON.parse(e))}function d(e,t){if(Array.isArray(e))return e.map(n=>d(n,t));if(e&&typeof e=="object"){const n=e,s={};return Object.keys(n).sort((r,o)=>t?o.localeCompare(r):r.localeCompare(o)).forEach(r=>{s[r]=d(n[r],t)}),s}return e}function z(e,t=!1){return JSON.stringify(d(JSON.parse(e),t),null,2)}function q(e){return JSON.stringify(e)}function D(e){const t=e.trim();if(t.startsWith('"')&&t.endsWith('"'))try{const n=JSON.parse(t);if(typeof n=="string")return n}catch{}return t.replace(/^"|"$/g,"").replace(/\\n/g,`
`).replace(/\\t/g,"	").replace(/\\"/g,'"').replace(/\\\\/g,"\\")}function H(e){return e.replace(/\\u([0-9a-fA-F]{4})/g,(t,n)=>String.fromCharCode(parseInt(n,16)))}function V(e){return e.replace(/[\u4e00-\u9fa5]/g,t=>`\\u${t.charCodeAt(0).toString(16).padStart(4,"0")}`)}const R={"，":",","。":".","：":":","；":";","（":"(","）":")","【":"[","】":"]","“":'"',"”":'"',"‘":"'","’":"'","？":"?","！":"!","、":","};function B(e){return e.replace(/[，。：；（）【】“”‘’？！、]/g,t=>R[t]??t)}function W(e,t=!0){const n=JSON.parse(e),s=new URLSearchParams;return Object.entries(n).forEach(([r,o])=>{const c=o&&typeof o=="object"?JSON.stringify(o):String(o);s.append(r,c)}),t?s.toString():decodeURIComponent(s.toString()).replace(/\+/g," ")}function F(e){const t=e.includes("?")?e.split("?").slice(1).join("?"):e,n=new URLSearchParams(t),s={};return n.forEach((r,o)=>{let c=r;if(/^[\[{]/.test(r.trim()))try{c=JSON.parse(r)}catch{c=r}s[o]=c}),JSON.stringify(s,null,2)}function A(e,t=24){const n=e.split(`
`);return n.length<=t?e:`${n.slice(0,t).join(`
`)}
// ... 已折叠，共 ${n.length} 行`}async function E(e){var n;if((n=navigator.clipboard)!=null&&n.writeText){await navigator.clipboard.writeText(e);return}const t=document.createElement("textarea");t.value=e,t.style.position="fixed",t.style.opacity="0",document.body.appendChild(t),t.select(),document.execCommand("copy"),document.body.removeChild(t)}function K(e,t){const n=new Blob([t],{type:"text/plain;charset=utf-8"}),s=URL.createObjectURL(n),r=document.createElement("a");r.href=s,r.download=e,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(s)}function p(e){const t=e.replace(/[\s_-]+(.)/g,(n,s)=>s.toUpperCase());return t.charAt(0).toUpperCase()+t.slice(1)}function m(e,t,n,s){if(e===null)return"object";if(Array.isArray(e)){if(e.length===0)return"List<object>";const r=e[0];if(r&&typeof r=="object"&&!Array.isArray(r)){const o=p(t.replace(/s$/,""));return j(r,o,n,s),`List<${o}>`}return`List<${m(r,t,n,s)}>`}if(typeof e=="object"){const r=p(t);return j(e,r,n,s),r}return typeof e=="number"?Number.isInteger(e)?"int":"double":typeof e=="boolean"?"bool":"string"}function j(e,t,n,s){const r=[`public class ${t}`,"{"];Object.entries(e).forEach(([o,c])=>{const i=s.pascalCase?p(o):o,l=m(c,i,n,s);s.jsonProperty&&r.push(`    [JsonProperty("${o}")]`),r.push(`    public ${l} ${i} { get; set; }`)}),r.push("}"),n.push(r.join(`
`))}function Q(e,t){const n=JSON.parse(e),s=[],r=["public class Root","{"];return Object.entries(n).forEach(([o,c])=>{const i=t.pascalCase?p(o):o,l=m(c,i,s,t);t.jsonProperty&&r.push(`    [JsonProperty("${o}")]`),r.push(`    public ${l} ${i} { get; set; }`)}),r.push("}"),[r.join(`
`),...s].join(`

`)}const{TextArea:w}=$;function Z({value:e,onChange:t,readOnly:n=!1,fullscreen:s=!1,folded:r=!1,label:o,showCopy:c=!1,minHeight:i=420,placeHolder:l}){const f=h.useRef(null),g=r?A(e):e,y=g.split(`
`).length,S=Array.from({length:y},(u,b)=>b+1).join(`
`);return a.jsxs("div",{className:`json-editor ${s?"is-fullscreen":""}`,children:[(o||c)&&a.jsxs("div",{className:"json-editor-head",children:[a.jsx("span",{children:o}),c&&a.jsx(O,{className:"json-copy",color:"success",icon:a.jsx(x,{}),onClick:()=>void E(e),children:"复制"})]}),a.jsxs("div",{className:"json-editor-body",children:[a.jsx("div",{className:"json-gutter",ref:f,children:S}),a.jsx(w,{value:g,onChange:u=>t==null?void 0:t(u.target.value),onScroll:u=>{f.current&&(f.current.scrollTop=u.currentTarget.scrollTop)},readOnly:n,spellCheck:!1,rows:5,placeholder:l,style:{minHeight:i}})]}),a.jsxs("div",{className:"json-editor-foot",children:[e.length," 字符 · ",y," 行",r?" · 已折叠":""]})]})}export{Z as J,_ as L,P as R,U as S,k as a,H as b,E as c,K as d,q as e,v as f,V as g,B as h,Q as i,W as j,F as q,M as r,z as s,D as u,I as v};
