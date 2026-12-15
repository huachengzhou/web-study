import{r as i,x as c,s as e,S as d,N as k,B as r,t as v,v as m,D as w}from"./index-X8pU9WCm.js";import{M as f}from"./index-BejuBwC7.js";import{g as C}from"./posts-D7kTJXdF.js";import{T as M,C as a}from"./index-Dmu15oDu.js";import{R as N}from"./ReloadOutlined-uWbOGugq.js";const{Title:y,Text:x}=M,{TextArea:z}=w,R={标题:`
## 二级标题

### 三级标题
`,列表:`
- 项目一
- 项目二
  - 子项目
`,代码:"\n```ts\nconst answer: number = 42\n```\n",表格:`
| 列 A | 列 B |
| --- | --- |
| 1 | 2 |
`};function D(){const o=C(),[l,t]=i.useState(()=>c(o).content),[n,p]=i.useState("分栏"),h=e.jsx(a,{title:"Markdown 源码",size:"small",children:e.jsx(z,{className:"md-editor",value:l,onChange:s=>t(s.target.value),spellCheck:!1})}),j=e.jsx(a,{title:"渲染结果",size:"small",children:e.jsx("div",{className:"md-preview",children:e.jsx(f,{content:l})})});return e.jsxs("div",{children:[e.jsxs("div",{className:"page-header",children:[e.jsxs("div",{children:[e.jsx(y,{level:3,className:"page-title",children:"Markdown 演示"}),e.jsx(x,{className:"page-desc",children:"使用 marked 解析、github-markdown-css 还原 GitHub 风格排版，支持暗色主题。"})]}),e.jsxs(d,{wrap:!0,children:[e.jsx(k,{options:["分栏","编辑","预览"],value:n,onChange:s=>p(s)}),e.jsx(r,{icon:e.jsx(N,{}),onClick:()=>t(c(o).content),children:"随机换一篇"})]})]}),e.jsx(a,{size:"small",style:{marginBottom:16},children:e.jsxs(d,{wrap:!0,children:[e.jsx(x,{type:"secondary",children:"插入片段："}),Object.entries(R).map(([s,u])=>e.jsx(r,{size:"small",onClick:()=>t(g=>g+u),children:s},s)),e.jsx(r,{size:"small",onClick:()=>t(""),danger:!0,children:"清空"})]})}),e.jsxs(v,{gutter:[16,16],children:[n!=="预览"&&e.jsx(m,{xs:24,lg:n==="分栏"?12:24,children:h}),n!=="编辑"&&e.jsx(m,{xs:24,lg:n==="分栏"?12:24,children:j})]})]})}export{D as default};
