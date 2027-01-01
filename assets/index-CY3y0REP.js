import{r as J,s as a,w as N,k as b,E as O}from"./index-DEuOPpC4.js";const E=`{
  "name": "Tony Stark",
  "age": 53,
  "isStudent": false,
  "grades": [85, 92, 78, 90],
  "work": "锤子在线工具网",
  "address": {
    "street": "123 Main St",
    "zip": "230071"
  }
}`,L=`{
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
}`;function C(e,r=2){return JSON.stringify(JSON.parse(e),null,r)}function w(e){try{return JSON.parse(e),{ok:!0,message:"JSON 格式正确，可以正常解析"}}catch(r){return{ok:!1,message:`JSON 格式错误：${r.message}`}}}function P(e){const r=e.trim().replace(/^\s*\/\/.*$/gm,"").replace(/,\s*([}\]])/g,"$1").replace(/'([^']*)'/g,(t,s)=>`"${s.replace(/"/g,'\\"')}"`).replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g,'$1"$2":');return JSON.stringify(JSON.parse(r),null,2)}function U(e){return JSON.stringify(JSON.parse(e))}function d(e,r){if(Array.isArray(e))return e.map(t=>d(t,r));if(e&&typeof e=="object"){const t=e,s={};return Object.keys(t).sort((n,o)=>r?o.localeCompare(n):n.localeCompare(o)).forEach(n=>{s[n]=d(t[n],r)}),s}return e}function _(e,r=!1){return JSON.stringify(d(JSON.parse(e),r),null,2)}function k(e){return JSON.stringify(e)}function I(e){const r=e.trim();if(r.startsWith('"')&&r.endsWith('"'))try{const t=JSON.parse(r);if(typeof t=="string")return t}catch{}return r.replace(/^"|"$/g,"").replace(/\\n/g,`
`).replace(/\\t/g,"	").replace(/\\"/g,'"').replace(/\\\\/g,"\\")}function M(e){return e.replace(/\\u([0-9a-fA-F]{4})/g,(r,t)=>String.fromCharCode(parseInt(t,16)))}function q(e){return e.replace(/[\u4e00-\u9fa5]/g,r=>`\\u${r.charCodeAt(0).toString(16).padStart(4,"0")}`)}const x={"，":",","。":".","：":":","；":";","（":"(","）":")","【":"[","】":"]","“":'"',"”":'"',"‘":"'","’":"'","？":"?","！":"!","、":","};function V(e){return e.replace(/[，。：；（）【】“”‘’？！、]/g,r=>x[r]??r)}function z(e,r=!0){const t=JSON.parse(e),s=new URLSearchParams;return Object.entries(t).forEach(([n,o])=>{const c=o&&typeof o=="object"?JSON.stringify(o):String(o);s.append(n,c)}),r?s.toString():decodeURIComponent(s.toString()).replace(/\+/g," ")}function W(e){const r=e.includes("?")?e.split("?").slice(1).join("?"):e,t=new URLSearchParams(r),s={};return t.forEach((n,o)=>{let c=n;if(/^[\[{]/.test(n.trim()))try{c=JSON.parse(n)}catch{c=n}s[o]=c}),JSON.stringify(s,null,2)}function T(e,r=24){const t=e.split(`
`);return t.length<=r?e:`${t.slice(0,r).join(`
`)}
// ... 已折叠，共 ${t.length} 行`}async function $(e){var t;if((t=navigator.clipboard)!=null&&t.writeText){await navigator.clipboard.writeText(e);return}const r=document.createElement("textarea");r.value=e,r.style.position="fixed",r.style.opacity="0",document.body.appendChild(r),r.select(),document.execCommand("copy"),document.body.removeChild(r)}function B(e,r){const t=new Blob([r],{type:"text/plain;charset=utf-8"}),s=URL.createObjectURL(t),n=document.createElement("a");n.href=s,n.download=e,document.body.appendChild(n),n.click(),document.body.removeChild(n),URL.revokeObjectURL(s)}function u(e){const r=e.replace(/[\s_-]+(.)/g,(t,s)=>s.toUpperCase());return r.charAt(0).toUpperCase()+r.slice(1)}function m(e,r,t,s){if(e===null)return"object";if(Array.isArray(e)){if(e.length===0)return"List<object>";const n=e[0];if(n&&typeof n=="object"&&!Array.isArray(n)){const o=u(r.replace(/s$/,""));return h(n,o,t,s),`List<${o}>`}return`List<${m(n,r,t,s)}>`}if(typeof e=="object"){const n=u(r);return h(e,n,t,s),n}return typeof e=="number"?Number.isInteger(e)?"int":"double":typeof e=="boolean"?"bool":"string"}function h(e,r,t,s){const n=[`public class ${r}`,"{"];Object.entries(e).forEach(([o,c])=>{const i=s.pascalCase?u(o):o,l=m(c,i,t,s);s.jsonProperty&&n.push(`    [JsonProperty("${o}")]`),n.push(`    public ${l} ${i} { get; set; }`)}),n.push("}"),t.push(n.join(`
`))}function D(e,r){const t=JSON.parse(e),s=[],n=["public class Root","{"];return Object.entries(t).forEach(([o,c])=>{const i=r.pascalCase?u(o):o,l=m(c,i,s,r);r.jsonProperty&&n.push(`    [JsonProperty("${o}")]`),n.push(`    public ${l} ${i} { get; set; }`)}),n.push("}"),[n.join(`
`),...s].join(`

`)}function F(e,r=!1){const t=JSON.stringify(JSON.parse(e));return r?encodeURIComponent(t):t}function K(e,r=2){let t=e.trim();try{t=decodeURIComponent(t)}catch{}const s=JSON.parse(t);return C(JSON.stringify(s),r)}const{TextArea:A}=O;function Q({value:e,onChange:r,readOnly:t=!1,fullscreen:s=!1,folded:n=!1,label:o,showCopy:c=!1,minHeight:i=420,placeHolder:l}){const f=J.useRef(null),g=n?T(e):e,y=g.split(`
`).length,S=Array.from({length:y},(p,j)=>j+1).join(`
`);return a.jsxs("div",{className:`json-editor ${s?"is-fullscreen":""}`,children:[(o||c)&&a.jsxs("div",{className:"json-editor-head",children:[a.jsx("span",{children:o}),c&&a.jsx(N,{className:"json-copy",color:"success",icon:a.jsx(b,{}),onClick:()=>void $(e),children:"复制"})]}),a.jsxs("div",{className:"json-editor-body",children:[a.jsx("div",{className:"json-gutter",ref:f,children:S}),a.jsx(A,{value:g,onChange:p=>r==null?void 0:r(p.target.value),onScroll:p=>{f.current&&(f.current.scrollTop=p.currentTarget.scrollTop)},readOnly:t,spellCheck:!1,rows:5,placeholder:l,style:{minHeight:i}})]}),a.jsxs("div",{className:"json-editor-foot",children:[e.length," 字符 · ",y," 行",n?" · 已折叠":""]})]})}export{Q as J,L,E as S,U as a,F as b,$ as c,B as d,k as e,C as f,M as g,q as h,V as i,z as j,D as k,K as p,W as q,P as r,_ as s,I as u,w as v};
