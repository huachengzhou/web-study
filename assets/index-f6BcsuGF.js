import{r as b,s as a,w as N,k as J,D as O}from"./index-X8pU9WCm.js";const R=`{
  "name": "Tony Stark",
  "age": 53,
  "isStudent": false,
  "grades": [85, 92, 78, 90],
  "work": "锤子在线工具网",
  "address": {
    "street": "123 Main St",
    "zip": "230071"
  }
}`,E=`{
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
}`;function L(e,r=2){return JSON.stringify(JSON.parse(e),null,r)}function w(e){try{return JSON.parse(e),{ok:!0,message:"JSON 格式正确，可以正常解析"}}catch(r){return{ok:!1,message:`JSON 格式错误：${r.message}`}}}function P(e){const r=e.trim().replace(/^\s*\/\/.*$/gm,"").replace(/,\s*([}\]])/g,"$1").replace(/'([^']*)'/g,(s,n)=>`"${n.replace(/"/g,'\\"')}"`).replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g,'$1"$2":');return JSON.stringify(JSON.parse(r),null,2)}function U(e){return JSON.stringify(JSON.parse(e))}function d(e,r){if(Array.isArray(e))return e.map(s=>d(s,r));if(e&&typeof e=="object"){const s=e,n={};return Object.keys(s).sort((t,o)=>r?o.localeCompare(t):t.localeCompare(o)).forEach(t=>{n[t]=d(s[t],r)}),n}return e}function _(e,r=!1){return JSON.stringify(d(JSON.parse(e),r),null,2)}function k(e){return JSON.stringify(e)}function I(e){const r=e.trim();if(r.startsWith('"')&&r.endsWith('"'))try{const s=JSON.parse(r);if(typeof s=="string")return s}catch{}return r.replace(/^"|"$/g,"").replace(/\\n/g,`
`).replace(/\\t/g,"	").replace(/\\"/g,'"').replace(/\\\\/g,"\\")}function M(e){return e.replace(/\\u([0-9a-fA-F]{4})/g,(r,s)=>String.fromCharCode(parseInt(s,16)))}function q(e){return e.replace(/[\u4e00-\u9fa5]/g,r=>`\\u${r.charCodeAt(0).toString(16).padStart(4,"0")}`)}const x={"，":",","。":".","：":":","；":";","（":"(","）":")","【":"[","】":"]","“":'"',"”":'"',"‘":"'","’":"'","？":"?","！":"!","、":","};function V(e){return e.replace(/[，。：；（）【】“”‘’？！、]/g,r=>x[r]??r)}function z(e,r=!0){const s=JSON.parse(e),n=new URLSearchParams;return Object.entries(s).forEach(([t,o])=>{const c=o&&typeof o=="object"?JSON.stringify(o):String(o);n.append(t,c)}),r?n.toString():decodeURIComponent(n.toString()).replace(/\+/g," ")}function D(e){const r=e.includes("?")?e.split("?").slice(1).join("?"):e,s=new URLSearchParams(r),n={};return s.forEach((t,o)=>{let c=t;if(/^[\[{]/.test(t.trim()))try{c=JSON.parse(t)}catch{c=t}n[o]=c}),JSON.stringify(n,null,2)}function C(e,r=24){const s=e.split(`
`);return s.length<=r?e:`${s.slice(0,r).join(`
`)}
// ... 已折叠，共 ${s.length} 行`}async function $(e){var s;if((s=navigator.clipboard)!=null&&s.writeText){await navigator.clipboard.writeText(e);return}const r=document.createElement("textarea");r.value=e,r.style.position="fixed",r.style.opacity="0",document.body.appendChild(r),r.select(),document.execCommand("copy"),document.body.removeChild(r)}function W(e,r){const s=new Blob([r],{type:"text/plain;charset=utf-8"}),n=URL.createObjectURL(s),t=document.createElement("a");t.href=n,t.download=e,document.body.appendChild(t),t.click(),document.body.removeChild(t),URL.revokeObjectURL(n)}function u(e){const r=e.replace(/[\s_-]+(.)/g,(s,n)=>n.toUpperCase());return r.charAt(0).toUpperCase()+r.slice(1)}function m(e,r,s,n){if(e===null)return"object";if(Array.isArray(e)){if(e.length===0)return"List<object>";const t=e[0];if(t&&typeof t=="object"&&!Array.isArray(t)){const o=u(r.replace(/s$/,""));return h(t,o,s,n),`List<${o}>`}return`List<${m(t,r,s,n)}>`}if(typeof e=="object"){const t=u(r);return h(e,t,s,n),t}return typeof e=="number"?Number.isInteger(e)?"int":"double":typeof e=="boolean"?"bool":"string"}function h(e,r,s,n){const t=[`public class ${r}`,"{"];Object.entries(e).forEach(([o,c])=>{const i=n.pascalCase?u(o):o,l=m(c,i,s,n);n.jsonProperty&&t.push(`    [JsonProperty("${o}")]`),t.push(`    public ${l} ${i} { get; set; }`)}),t.push("}"),s.push(t.join(`
`))}function B(e,r){const s=JSON.parse(e),n=[],t=["public class Root","{"];return Object.entries(s).forEach(([o,c])=>{const i=r.pascalCase?u(o):o,l=m(c,i,n,r);r.jsonProperty&&t.push(`    [JsonProperty("${o}")]`),t.push(`    public ${l} ${i} { get; set; }`)}),t.push("}"),[t.join(`
`),...n].join(`

`)}const{TextArea:T}=O;function F({value:e,onChange:r,readOnly:s=!1,fullscreen:n=!1,folded:t=!1,label:o,showCopy:c=!1,minHeight:i=420,placeHolder:l}){const f=b.useRef(null),g=t?C(e):e,y=g.split(`
`).length,j=Array.from({length:y},(p,S)=>S+1).join(`
`);return a.jsxs("div",{className:`json-editor ${n?"is-fullscreen":""}`,children:[(o||c)&&a.jsxs("div",{className:"json-editor-head",children:[a.jsx("span",{children:o}),c&&a.jsx(N,{className:"json-copy",color:"success",icon:a.jsx(J,{}),onClick:()=>void $(e),children:"复制"})]}),a.jsxs("div",{className:"json-editor-body",children:[a.jsx("div",{className:"json-gutter",ref:f,children:j}),a.jsx(T,{value:g,onChange:p=>r==null?void 0:r(p.target.value),onScroll:p=>{f.current&&(f.current.scrollTop=p.currentTarget.scrollTop)},readOnly:s,spellCheck:!1,rows:5,placeholder:l,style:{minHeight:i}})]}),a.jsxs("div",{className:"json-editor-foot",children:[e.length," 字符 · ",y," 行",t?" · 已折叠":""]})]})}export{F as J,E as L,R as S,U as a,M as b,$ as c,W as d,k as e,L as f,q as g,V as h,B as i,z as j,D as q,P as r,_ as s,I as u,w as v};
