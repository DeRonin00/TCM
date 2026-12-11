// ==UserScript==
// @name         Solenya's Company Manager
// @namespace    TCM
// @version      11.5.7
// @charset      utf-8
// @description  Decision-support dashboard for Torn City company directors. Financial tracking, employee effectiveness, smart training rotation, promotion projections, and recommendations.
// @author       Solenya [4053619]
// @match        https://www.torn.com/*
// @match        https://torn.com/*
// @match        https://tornstats.com/*
// @match        https://www.tornstats.com/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_listValues
// @grant        GM_deleteValue
// @grant        GM_xmlhttpRequest
// @grant        GM_addStyle
// @grant        GM_setClipboard
// @connect      tcm.solenya-tools.workers.dev
// @connect      api.torn.com
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @connect      raw.githubusercontent.com
// @run-at       document-idle
// @license      Copyright © 2026 [Solenya]. All rights reserved.
// @downloadURL https://github.com/DeRonin00/TCM/raw/main/TCM.user.js
// @updateURL   https://github.com/DeRonin00/TCM/raw/main/TCM.meta.js
// ==/UserScript==
(function(){"use strict";function e(e,t){return t>0?Math.min(e,t):e}function t(e,t,n){let r=[...t||[]].sort((e,t)=>String(t.date).localeCompare(String(e.date)));for(let t of r){let n=Number(t?.employees?.[e]?.wage);if(n>0)return{amount:n,date:t.date,from:`day`}}let i=[...n||[]].sort((e,t)=>(t.ts||0)-(e.ts||0));for(let t of i){let n=Number(t?.pay?.[e]);if(n>0)return{amount:n,date:new Date(t.ts).toISOString().slice(0,
10),from:`backup`}}return null}function n(e,t,n,r){let i=0,a=0,o=0,s=n?0:null;for(let[r,c]of Object.entries(e.products||{})){i+=(t(c)-(c.cost||0))*(c.sold_amount||0),a+=c.sold_worth||0,o+=c.sold_amount||0;let e=n?.products?.[r];s!==null&&(s=e?s+(c.in_stock||0)-(e.in_stock||0)+(c.sold_amount||0):null)}let c=o?Math.round(Object.values(e.products||{}).reduce((e,n)=>e+t(n)*(n.sold_amount||0),0)/o):null;
return{date:e.date,profit:i,revenue:a,sold:o,made:s,price:c,ads:r?.[e.date]??null,employeeCount:e.employeeCount||0,positions:e.positions||{}}}function r(e){return e?.made==null?null:e.sold<=e.made*1.1?{ok:!0,made:e.made,extra:0}:{ok:!1,made:e.made,extra:e.sold-e.made}}function i(e,t,n=5,r=e=>e){let i=new Map((t||[]).map(e=>[e.date,e.employees||{}])),a=new Set;return(e||[]).filter(e=>!a.has(e.date)&&a.add(e.date)).sort((e,
t)=>t.profit-e.profit).slice(0,n).map(e=>{let t=Object.keys(i.get(e.date)||{}).length?i.get(e.date):null,n=t?Object.values(t):[];if(!t)return{...e,employees:t,avgEE:null};let a={};for(let e of n){let t=r(e.position||``);a[t]=(a[t]||0)+1}return{...e,employees:t,positions:a,employeeCount:n.length,avgEE:Math.round(n.reduce((e,t)=>e+(t.totalIncl||0),0)/n.length)}})}function a(e,t,n=Date.now()){let r=new Set((t||[]).map(String)),
i={},a={},o=[];for(let[t,n]of Object.entries(e.employees||{}))r.has(t)?(i[t]=n.position,a[t]=n.name):o.push(n.name);return{id:`bd`+n,ts:n,label:`Best day `+e.date,positions:i,pay:{},names:a,gone:o}}function o(e,t=5,n=2){let i=e=>r(e)?.ok,a=e.slice(0,t),o=a.filter(i).length;if(o>=n)return a;let s=e.slice(t).filter(i).slice(0,n-o);if(!s.length)return a;let c=[...a];for(let e=c.length-1,t=s.length;e>=0&&t>0;
e--)i(c[e])||(c.splice(e,1),t--);return[...c,...s]}function s(e,t,r){let i=new Set,a=[],o=0;for(let s of e||[]){if(i.has(s.date))continue;i.add(s.date);let e=t[s.date];e==null?o++:a.push({ad:e,sales:n(s,r).profit})}a.sort((e,t)=>e.ad-t.ad);let s=[];for(let e of a){let t=s[s.length-1];t&&(t[0].ad===0?e.ad===0:e.ad<=t[0].ad*1.1)?t.push(e):s.push([e])}let c=(e,t)=>e.reduce((e,n)=>e+t(n),0)/e.length;return{
levels:s.map(e=>({ad:c(e,e=>e.ad),days:e.length,sales:c(e,e=>e.sales),net:c(e,e=>e.sales-e.ad)})),noAd:o}}function c(e){return e.length<2?null:e.filter(e=>e.days>=3).reduce((e,t)=>!e||t.net>e.net?t:e,null)}function l(e,t){return t&&e.filter(e=>e.days<3&&e.net>t.net).sort((e,t)=>t.net-e.net)[0]||null}var u=e=>Math.max(0,3-e.days);function d(e){let t=Math.abs(e),n=e<0?`-`:``;return t>=1e9?`${n}$${(t/1e9).toFixed(2)}b`:t>=1e6?`${n}$${(t/1e6).toFixed(1)}m`:t>=1e3?`${n}$${Math.round(t/1e3)}k`:`${n}$${Math.round(t)}`}
var f=e=>new Date(e).toLocaleDateString(`en-GB`,{day:`numeric`,month:`short`,timeZone:`UTC`}),p=7;function m(e,t=Date.now()){if(!e.paid_at)return{group:`wait`,big:`–`,unit:`waiting`,note:`for payment`};if(e.lifetime)return{group:`life`,big:`∞`,unit:`lifetime`,note:``};if(!e.expires_at||e.expires_at<=t)return{group:`ended`,big:`0`,unit:`days left`,note:e.expires_at?`ended `+f(e.expires_at):`ended`};
let n=Math.ceil((e.expires_at-t)/864e5);return{group:n<=p?`soon`:`active`,big:String(n),unit:n===1?`day left`:`days left`,note:`until `+f(e.expires_at)}}var h=[[`soon`,`Ending within 7 days`],[`active`,`Active`],[`wait`,`Waiting for payment`],[`ended`,`Ended`],[`life`,`Lifetime`]];function g(e,t=Date.now()){let n=(e||[]).map(e=>({g:e,v:m(e,t)})),r=(e,t)=>String(e.g.name||``).localeCompare(String(t.g.name||``),`en`,
{sensitivity:`base`});return h.map(([e,t])=>{let i=n.filter(t=>t.v.group===e);return i.sort(e===`soon`||e===`active`?(e,t)=>e.g.expires_at-t.g.expires_at||r(e,t):e===`ended`?(e,t)=>(t.g.expires_at||0)-(e.g.expires_at||0)||r(e,t):r),{id:e,label:t,list:i}}).filter(e=>e.list.length)}function _(e,t,n){if(t===`life`)return n.lifetime;let r=(e||0)+n.month;return r>=n.lifetime?n.lifetime:r}var v=(e,t)=>e>=t.lifetime?`Lifetime`:`+${Math.floor(e/t.month)*30} days`;
function y(e,t){let n=new Set(t||[]);return(e||[]).filter(e=>e.log_id&&!n.has(e.log_id))}function b(e){let t=new URLSearchParams(e||``),n=Number(t.get(`scm_gift`));if(!Number.isInteger(n)||n<=0||n>99999999)return null;let r=Number(t.get(`scm_amount`));return{to:n,name:(t.get(`scm_name`)||``).replace(/[^\w .-]/g,``).slice(0,40),amount:Number.isInteger(r)&&r>0&&r<=1e3?r:null,anon:t.get(`scm_anon`)===`1`}
}var x=(e,t,n,r)=>`https://www.torn.com/item.php?scm_gift=${Number(e)}&scm_name=${encodeURIComponent(t||``)}${n?`&scm_amount=`+Number(n):``}${r?`&scm_anon=1`:``}`,S=(e,t)=>`SCM_`+Number(e)+(t?`_anon`:``);function C(e,t){return e>=t.lifetime?`${e} Xanax = lifetime`:`${e} Xanax = ${Math.floor(e/t.month)*30} days`}function w(e,t){let n=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),`value`)?.set;
n?n.call(e,String(t)):e.value=String(t);for(let t of[`input`,`change`,`keyup`])e.dispatchEvent(new Event(t,{bubbles:!0}))}var T=(e,t)=>{for(let n=e;n&&n!==t.parentNode;n=n.parentElement)if(n.ownerDocument.defaultView.getComputedStyle(n).display===`none`)return!0;return!1},E=(e,t,n)=>e.querySelector(n)||t.querySelector(n);function D(e,t,n,r,i){let a=E(e,t,`input[name="userID"], input.user-id`),o=E(e,
t,`input.amount[data-input-money-visible], input.amount, input[name="amount"]:not([type="hidden"])`);if(!a||!o)return!1;w(a,r),w(o,i);let s=o.parentElement?.querySelector(`input[type="hidden"][name="amount"]`);s&&w(s,i);let c=E(e,t,`input[name="tag"], input.message`),l=E(e,t,`a.action-message`);return l&&(!c||T(c,e))&&(l.click(),c=E(e,t,`input[name="tag"], input.message`)),c&&w(c,S(n.to,n.anon)),!0}
function O(e,t,n){let r=b(t);if(!r)return null;let i=r.name||`#`+r.to,a=0,o=t=>{if(t.querySelector(`.scm-gift-row`))return;let o=e.createElement(`div`);o.className=`scm-gift-row`,o.style.cssText=`clear:both;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;margin:4px 0;border:1px solid #f472b6;border-radius:6px;background:rgba(244,114,182,0.08);font-size:12px;`;let s=(t,n)=>{let r=e.createElement(`button`);
return r.type=`button`,r.textContent=t,r.className=`torn-btn`,r.addEventListener(`click`,n),o.append(r),r},c=e.createElement(`span`),l=()=>{let e=n()||{};return{to:Number(e.to_id)||4053619,month:Number(e.month)||10,lifetime:Number(e.lifetime)||100}},u=()=>{let n=l();c.textContent=C(a,n)+` for ${i}${r.anon?`, anonymously`:``}. Now press Torn's own Send button in the form and confirm: SCM can't press it for you.`;
let o=0,s=()=>{!D(t,e,r,n.to,a)&&++o<40?setTimeout(s,150):o>=40&&(c.textContent=`Could not find the Send form. Press Send on Xanax yourself and type the message `+S(r.to,r.anon)+`.`)};s()},d=s(`♥ Gift SCM to ${i}`,()=>{a||=Math.min(r.amount||l().month,l().lifetime),E(t,e,`input[name="userID"], input.user-id`)||t.querySelector(`li.send button, .option-send`)?.click(),u(),d.textContent=`Fill in again`,
f.style.display=p.style.display=m.style.display=``}),f=s(`−30 days`,()=>{a=Math.max(l().month,a>=l().lifetime?l().lifetime-l().month:a-l().month),u()}),p=s(`+30 days`,()=>{a=Math.min(a+l().month,l().lifetime),u()}),m=s(`Lifetime`,()=>{a=l().lifetime,u()});f.style.display=p.style.display=m.style.display=`none`,o.append(c),c.textContent=(r.amount?C(r.amount,l())+`. `:``)+`Opens Torn's Send form for Xanax with the message ${S(r.to,
r.anon)}.`,t.append(o)},s=()=>{if(e.querySelector(`.scm-gift-row`))return;let t=[...e.querySelectorAll(`li[data-item="206"]`)].find(e=>e.querySelector(`li.send, .option-send`));t&&o(t)},c=e.createElement(`div`);c.id=`scm-gift-note`,c.style.cssText=`margin:6px 0;padding:8px 10px;border:1px solid #f472b6;border-radius:6px;background:rgba(244,114,182,0.08);font-size:12px;`,c.textContent=`SCM: to gift SCM to ${i}, open Drugs and press "♥ Gift SCM" under Xanax.`,
(e.querySelector(`.content-wrapper`)||e.body).prepend(c),s();let l=new e.defaultView.MutationObserver(s);return l.observe(e.body,{childList:!0,subtree:!0}),l}function k(e,t,n=20){return Math.max(0,(Number(e)||0)+(Number(t)||0)-n)}function A(e,t,n,r,i=216e5){return!e||n>=r||r-n>i||r-e.at>864e5?0:k(Math.max(0,e.left-t),e.gain)}function j(e){return(Number(e?.effectiveness?.inactivity)||0)<0}function M(e,
t,n,r){let i=e.paused||={};if(r&&!(t in i))i[t]=n;else if(!r&&t in i){let r=e.credit||={};r[t]=(r[t]||0)+Math.max(0,n-i[t]),delete i[t]}return e}function N(e,t,n,r){if(!t||r&&r.start===t&&n-r.at<6048e5)return 0;let i=Object.values(e||{}).flat().map(e=>e?.date).filter(e=>e&&e>=t).sort()[0];return i&&Date.parse(i)-Date.parse(t)<=1728e5?0:Math.ceil((n-Date.parse(t+`T00:00:00Z`))/864e5)+1}function P(e,
t,n){let r=new Date(e),i=r.getUTCHours()*60+r.getUTCMinutes();return i>=1077&&i<1080?t.pre!==r.toISOString().slice(0,10):i>=1080&&i<1095&&!n&&e-(t.at||0)>=55e3}function F(e){let t=new Date(e),n=t.getUTCHours()*60+t.getUTCMinutes();return n>=1080&&n<1095?null:new Date(n<1080?e-864e5:e).toISOString().slice(0,10)}var I=(e,t)=>new Date(Date.parse(e+`T12:00:00Z`)+t*864e5).toISOString().slice(0,10);function L(e){
let t=e.dailyReservation||0;return t>0?I(e.startDate,Math.ceil((e.totalTrains||0)/t)-1):null}function R(e,t){return(e.startDate||``)<=t}function z(e,t,n){let r=L(t);return(e||[]).filter(e=>e.active!==!1&&!e.deleted&&e.id!==n&&(e.dailyReservation||0)>0).filter(e=>{let n=L(e);return(!n||t.startDate<=n)&&(!r||e.startDate<=r)}).reduce((e,t)=>e+t.dailyReservation,0)}function B(e,t,n){if(!e)return``;let r=e=>Number.isFinite(Number(e))?Math.round(Number(e)):0,
i=Number(n)>0?Number(n):null,a=e=>`$`+r(i*e/100).toLocaleString(`en-US`),o=`<div class="tcm-pl-mk"><b>What other companies charge (`+r(e.companies)+` companies)</b><p>Most charge about <strong>`+(e=>i?a(e)+` (`+r(e)+`% of RRP)`:r(e)+`% of RRP`)(e.typical)+`</strong>.`,s=e.best!=null&&(e.bands||[]).find(t=>t.lo===e.best);if(s&&s.vsUsual>=1.02){o+=` Best range: <strong class="up">`+(i?a(s.lo)+` to `+a(s.hi)+` (`+r(s.lo)+`-`+r(s.hi)+`% of RRP)`:r(s.lo)+`-`+r(s.hi)+`% of RRP`)+`</strong>, `+r((s.vsUsual-1)*100)+`% more profit than each company's usual (`+r(s.companies)+` companies).`;
let e=Number(t)>0&&i?Number(t):null;if(e){let t=e/i*100,n=`$`+r(e).toLocaleString(`en-US`)+` (`+r(t)+`%)`;o+=t>=s.lo&&t<s.hi?` <span class="up">Your price `+n+` is in it.</span>`:` Your price is `+n+`.`}}return o+`</p></div>`}function ee(e,t){return e.filter(e=>e.want!=null&&t(e.empId)!=null&&String(t(e.empId))!==String(e.want)).map(e=>e.empId)}function V(e,t,n){let r=Array.from(e?.options||[]);if(t&&r.some(e=>e.value===String(t)))return String(t);
let i=String(n||``).trim().toLowerCase(),a=i?r.find(e=>e.textContent.trim().toLowerCase()===i):null;return a?a.value:null}function te(e,t){return e.filter(e=>e.origPosVal!=null&&e.origPosVal!==``&&t(e.empId)!=null&&String(t(e.empId))!==String(e.origPosVal)).map(e=>e.empId)}function ne(e){let t=e.querySelector(`a.ui-tabs-anchor[href="#employees"]`);if(!t)return null;let n=t.closest(`li`),r=e.getElementById(`employees`);
return n?.classList.contains(`ui-tabs-active`)||t.getAttribute(`aria-selected`)===`true`?null:n?.parentElement?.querySelector(`:scope > li.ui-tabs-active`)||r?.getAttribute(`aria-hidden`)===`true`?t:null}function H(e,t,n=Date.now()){let r=e=>(Number(e?.last_action?.timestamp)||0)*1e3>n-864e5;return e.filter(e=>e.cur>0&&t[e.id]?.position!==`Director`&&j(t[e.id])&&!r(t[e.id]))}function U(e,t){return e.filter(e=>t[e.id]!=null&&e.cur!==t[e.id]).map(e=>({
...e,target:t[e.id]}))}function re(e,t){if(!e.length)return t;let n=new Map(e.map(e=>[String(e.id),e.cur]));return Object.fromEntries(Object.entries(t).filter(([e,t])=>n.has(e)&&n.get(e)!==t))}var W=(e,t,n)=>t?`set`:n===e?`submit`:`none`,G=[{id:`income`,group:`Money`,label:`Daily income`,unit:`$`,snap:`daily`,color:`#4ade80`},{id:`net`,group:`Money`,label:`Net profit`,unit:`$`,snap:`netProfit`,color:`#22d3ee`,
zero:!0},{id:`weekly`,group:`Money`,label:`Weekly income`,unit:`$`,snap:`weekly`,color:`#60a5fa`},{id:`value`,group:`Money`,label:`Company value`,unit:`$`,snap:`companyValue`,color:`#a78bfa`,skip0:!0},{id:`wages`,group:`Costs`,label:`Wages`,unit:`$`,snap:`salaries`,color:`#f59e0b`,lowGood:!0},{id:`ads`,group:`Costs`,label:`Ad budget`,unit:`$`,snap:`adBudget`,color:`#fb923c`,lowGood:!0},{id:`stockcost`,
group:`Costs`,label:`Stock cost`,unit:`$`,snap:`dailyStockCost`,color:`#f87171`,lowGood:!0},{id:`sold`,group:`Products`,label:`Units sold`,unit:`n`,prod:`sold`},{id:`price`,group:`Products`,label:`Sale price`,unit:`$`,prod:`price`},{id:`pprofit`,group:`Products`,label:`Profit from sales`,unit:`$`,prod:`profit`},{id:`added`,group:`Products`,label:`Stock ordered`,serviceLabel:`Stock created`,unit:`n`,
prod:`added`},{id:`popularity`,group:`Company`,label:`Popularity`,unit:`n`,snap:`popularity`,color:`#f472b6`,skip0:!0},{id:`efficiency`,group:`Company`,label:`Efficiency`,unit:`n`,snap:`efficiency`,color:`#34d399`,skip0:!0},{id:`environment`,group:`Company`,label:`Environment`,unit:`n`,snap:`environment`,color:`#38bdf8`,skip0:!0},{id:`trains`,group:`Trains`,label:`Trains used`,unit:`n`,days:`trains`,
color:`#4ade80`},{id:`missed`,group:`Trains`,label:`Missed trains`,unit:`n`,days:`missed`,color:`#ef4444`,lowGood:!0}],ie=e=>G.map(t=>t.serviceLabel&&e?.service?{...t,label:t.serviceLabel}:t),ae=[`income`,`net`,`wages`,`ads`],K=[`#60a5fa`,`#f59e0b`,`#a78bfa`,`#4ade80`,`#f472b6`,`#22d3ee`,`#fb923c`,`#e5e7eb`],q=864e5,oe=e=>new Date(e).toISOString().slice(0,10),J=(e,t)=>t?oe(Date.parse(e+`T00:00:00Z`)-(t-1)*q):``,
se=e=>Math.round(e).toLocaleString(`en-US`),Y=(e,t)=>e===`$`?d(t):se(t);function ce(e,t,n=``,r=``){let i=(e,t,i)=>({name:e,color:t,pts:[...i].filter(([e])=>e>=n&&(!r||e<=r)).sort((e,t)=>e[0].localeCompare(t[0])).map(([e,t])=>({d:e,v:t}))});if(e.snap){let n=new Map;for(let r of t.snaps||[]){let t=r?.[e.snap];!r?.date||typeof t!=`number`||!Number.isFinite(t)||e.skip0&&t===0||n.set(r.date,t)}return[i(e.label,
e.color,n)]}if(e.prod){let n=new Map;for(let e of t.perfRows||[])e?.date&&n.set(e.date,e);return[...new Set([...n.values()].flatMap(e=>Object.keys(e.products||{})))].sort().map((r,a)=>{let o=new Map;for(let[i,a]of n){let s=a.products?.[r];if(!s)continue;if(e.prod===`added`){let e=n.get(oe(Date.parse(i+`T00:00:00Z`)-q))?.products?.[r];e&&o.set(i,(s.in_stock||0)-(e.in_stock||0)+(s.sold_amount||0));continue}
let c=s.sold_amount||0,l=t.soldPrice(s);e.prod===`sold`?o.set(i,c):e.prod===`price`?l>0&&o.set(i,l):o.set(i,c?(l-(s.cost||0))*c:0)}return i(r,K[a%K.length],o)}).filter(e=>e.pts.length)}let a=t[e.days]||{},o=new Map(Object.entries(a).filter(([,e])=>Number.isFinite(Number(e))).map(([e,t])=>[e,Number(t)]));if(e.days===`trains`&&o.size){let e=[...o.keys()].sort();for(let t=Date.parse(e[0]+`T00:00:00Z`);
oe(t)<=e[e.length-1];t+=q)o.has(oe(t))||o.set(oe(t),0)}return[i(e.label,e.color,o)]}function le(e){if(!e.length)return null;let t=e[e.length-1],n=Date.parse(t.d+`T00:00:00Z`)-7*q,r=[...e].reverse().find(e=>Date.parse(e.d+`T00:00:00Z`)<=n)||(e.length>1?e[0]:null),i=e.map(e=>e.v);return{last:t.v,lastDate:t.d,prev:r?r.v:null,prevDate:r?r.d:null,pct:r&&r.v!==0?(t.v-r.v)/Math.abs(r.v)*100:null,min:Math.min(...i),
max:Math.max(...i),avg:i.reduce((e,t)=>e+t,0)/i.length}}function ue(e,t=7){return e.map((n,r)=>{let i=Date.parse(n.d+`T00:00:00Z`)-(t-1)*q,a=0,o=0;for(let t=r;t>=0&&Date.parse(e[t].d+`T00:00:00Z`)>=i;t--)a+=e[t].v,o++;return{d:n.d,v:a/o}})}var de=e=>new Date(e+`T00:00:00Z`).toLocaleDateString(`en-GB`,{weekday:`short`,day:`numeric`,month:`short`,timeZone:`UTC`}),X=e=>String(e).replace(/[&<>"]/g,e=>({
"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),fe=e=>`${Number(e.slice(5,7))}/${Number(e.slice(8,10))}`;function pe(e,t,n={}){let r=[...new Set(e.map(e=>e.unit||t))],i=r.length>1,a=n.W||360,o=n.H||150,s=i?46:10,c=a-46-s,l=o-10-22,u=[...new Set(e.flatMap(e=>e.pts.map(e=>e.d)))].sort();if(!u.length)return``;let d=e.length===1,f=d&&e[0].pts.length>1?e[0].pts.reduce((e,t)=>e+t.v,0)/e[0].pts.length:null,
p=d&&e[0].pts.length>2?ue(e[0].pts):null,m=r=>{let i=e.filter(e=>(e.unit||t)===r).flatMap(e=>e.pts.map(e=>e.v)),a=Math.min(...i),o=Math.max(...i);n.zero&&(a=Math.min(a,0),o=Math.max(o,0));let s=(o-a)*.08||Math.abs(o)*.1||1;return a-=s,o+=s,Math.min(...i)>=0&&a<0&&(a=0),{lo:a,hi:o,Y:e=>10+l-(e-a)/(o-a)*l}},h=i?`$`:r[0],g=Object.fromEntries(r.map(e=>[e,m(e)])),_=new Map(u.map((e,t)=>[e,t])),v=e=>46+(u.length>1?_.get(e)/(u.length-1):.5)*c,
{lo:y,hi:b,Y:x}=g[h],S=`<svg viewBox="0 0 ${a} ${o}" class="tcm-gr-svg" role="img" data-t="10" data-b="${10+l}">`;for(let e=0;e<=3;e++){let t=(10+l-l*e/3).toFixed(1);S+=`<line x1="46" x2="${a-s}" y1="${t}" y2="${t}" class="tcm-gr-gl"/>`;for(let n of r){let r=g[n].lo+(g[n].hi-g[n].lo)*e/3,i=n!==h;S+=`<text x="${i?a-s+6:40}" y="${t}" class="tcm-gr-ax" text-anchor="${i?`start`:`end`}" dominant-baseline="middle">${X(Y(n,
r))}</text>`}}n.zero&&y<0&&b>0&&(S+=`<line x1="46" x2="${a-s}" y1="${x(0).toFixed(1)}" y2="${x(0).toFixed(1)}" class="tcm-gr-zero"/>`),f!=null&&(S+=`<line x1="46" x2="${a-s}" y1="${x(f).toFixed(1)}" y2="${x(f).toFixed(1)}" class="tcm-gr-avg"/>`);let C=u.length>2?[0,Math.floor((u.length-1)/2),u.length-1]:u.map((e,t)=>t);for(let e of C)S+=`<text x="${v(u[e]).toFixed(1)}" y="${o-6}" class="tcm-gr-ax" text-anchor="${e===0&&u.length>1?`start`:e===u.length-1&&u.length>1?`end`:`middle`}">${fe(u[e])}</text>`;
return e.forEach(e=>{let r=e.unit||t,i=g[r].Y,a=e.pts.map(e=>`${v(e.d).toFixed(1)},${i(e.v).toFixed(1)}`);if(d&&a.length>1){let t=x(Math.max(y,Math.min(0,b))).toFixed(1);S+=`<defs><linearGradient id="tcm-gr-g-${n.id||`x`}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${e.color}" stop-opacity="0.28"/><stop offset="1" stop-color="${e.color}" stop-opacity="0"/></linearGradient></defs><path d="M${a[0].split(`,`)[0]},${t}L${a.join(`L`)}L${a[a.length-1].split(`,`)[0]},${t}Z" fill="url(#tcm-gr-g-${n.id||`x`})"/>`}
a.length>1&&(S+=`<polyline points="${a.join(` `)}" fill="none" stroke="${e.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`),p&&(S+=`<polyline points="${p.map(e=>`${v(e.d).toFixed(1)},${x(e.v).toFixed(1)}`).join(` `)}" class="tcm-gr-roll"/>`);let o=e.pts.length<=40;e.pts.forEach((t,n)=>{let a=v(t.d).toFixed(1),s=i(t.v).toFixed(1),c=n===e.pts.length-1,l=`${de(t.d)}|${d?``:e.name}|${Y(r,
t.v)}`;S+=`<g data-tip="${X(l)}" data-d="${t.d}" data-x="${a}" data-c="${e.color}"><circle cx="${a}" cy="${s}" r="9" fill="transparent"/>`+(o||c?`<circle cx="${a}" cy="${s}" r="${c?3.5:2.2}" fill="${e.color}"${c?` class="tcm-gr-end"`:``}/>`:``)+`</g>`})}),S+`</svg>`}var me=`<div class="tcm-gr-empty">No days saved for this yet. SCM adds one point each day it loads your company.</div>`,Z=e=>e.map(e=>`<span><i style="background:${e.color}"></i>${X(e.name)} <b>${Y(e.unit,
e.pts[e.pts.length-1].v)}</b></span>`).join(``);function Q(e,t){let n=t.flatMap(e=>e.pts),r=`<div class="tcm-gr-name">${X(e.label)}</div>`,i=``,a=``;if(!n.length)return`<div class="tcm-gr-card" data-metric="${e.id}">${r}${me}</div>`;if(t.length===1){let n=le(t[0].pts);if(r+=`<div class="tcm-gr-big">${Y(e.unit,n.last)}</div><div class="tcm-gr-sub">on ${fe(n.lastDate)}</div>`,n.pct!=null&&Math.abs(n.pct)>=.5){
let t=n.pct>0;i=`<div class="tcm-gr-chg ${t===!!e.lowGood?`down`:`up`}">${t?`▲`:`▼`} ${Math.abs(n.pct)>=100?Math.round(Math.abs(n.pct)):Math.abs(n.pct).toFixed(1)}%<span>since ${fe(n.prevDate)}</span></div>`}else n.prev!=null&&(i=`<div class="tcm-gr-chg">no change<span>since ${fe(n.prevDate)}</span></div>`);t[0].pts.length>2&&(a=`<span class="tcm-gr-key"><i class="ln" style="background:${t[0].color}"></i>Each day<i class="ln roll"></i>7-day average<i class="ln avg"></i>Average</span>`),
a+=`<span>Low <b>${Y(e.unit,n.min)}</b></span><span>Average <b>${Y(e.unit,n.avg)}</b></span><span>High <b>${Y(e.unit,n.max)}</b></span>`}else r+=`<div class="tcm-gr-sub">${t.length} products, latest day each</div>`,a=Z(t.map(t=>({...t,unit:e.unit})));return`<div class="tcm-gr-card" data-metric="${e.id}"><div class="tcm-gr-top"><div>${r}</div>${i}</div>`+pe(t,e.unit,{zero:e.zero,id:e.id})+`<div class="tcm-gr-foot">${a}</div></div>`}
var he=[`#4ade80`,`#60a5fa`,`#f59e0b`,`#f472b6`,`#a78bfa`,`#22d3ee`,`#ef4444`,`#facc15`,`#fb923c`,`#e5e7eb`,`#34d399`,`#c084fc`];function $(e,t,n=``,r=``){let i=[],a=ie(t);for(let o of e){let e=a.find(e=>e.id===o);if(e)for(let a of ce(e,t,n,r))a.pts.length&&i.push({...a,name:e.prod?`${a.name} ${e.label.toLowerCase()}`:e.label,unit:e.unit})}return i.map((e,t)=>({...e,color:he[t%he.length]}))}function ge(e,
t){let n=`<button type="button" class="tcm-gr-x" data-gr-edit="${X(e.id)}" title="Change this chart">\u270e</button><button type="button" class="tcm-gr-x" data-gr-del="${X(e.id)}" title="Delete this chart">\u2715</button>`,r=`<div class="tcm-gr-name">${X(e.name)}</div>`;if(!t.length)return`<div class="tcm-gr-card wide" data-combo="${X(e.id)}"><div class="tcm-gr-top"><div>${r}</div><div class="tcm-gr-tools">${n}</div></div>${me}</div>`;
let i=new Set(t.map(e=>e.unit)).size>1;return`<div class="tcm-gr-card wide" data-combo="${X(e.id)}"><div class="tcm-gr-top"><div>${r}<div class="tcm-gr-sub">${t.length} lines${i?` · money on the left axis, numbers on the right`:``}</div></div><div class="tcm-gr-tools">${n}</div></div>`+pe(t,t[0].unit,{id:`c`+e.id,W:600,H:210})+`<div class="tcm-gr-foot">${Z(t)}</div></div>`}var _e=[[7,`7 days`],[30,`30 days`],
[90,`90 days`],[0,`All`]],ve=(e,t,n)=>[...new Set(e.map(e=>e.group))].map(r=>`<div class="tcm-gr-grp"><span class="tcm-gr-gname">${r}</span>${e.filter(e=>e.group===r).map(e=>`<button type="button" class="tcm-gr-chip${t.has(e.id)?` on`:``}" ${n}="${e.id}">${t.has(e.id)?`✓ `:``}${X(e.label)}</button>`).join(``)}</div>`).join(``);function ye(e,t){let n=e.ids.length;return`<div class="tcm-gr-build"><div class="tcm-gr-head"><b>${e.edit?`Change combined chart`:`New combined chart`}</b></div><input type="text" class="tcm-gr-bname" maxlength="40" placeholder="Name (for example Income vs ads)" value="${X(e.name||``)}">`+ve(t,
new Set(e.ids),`data-gr-bpick`)+`<div class="tcm-gr-bact"><button type="button" class="tcm-gr-save" data-gr-bsave="1"${n<2?` disabled`:``}>Save chart</button><button type="button" class="tcm-gr-cancel" data-gr-bcancel="1">Cancel</button><span>${n<2?`Pick 2 or more things to draw together (${n} picked).`:`${n} picked.`}</span></div></div>`}var be=(e,t)=>e&&t&&e!==t?{from:e<t?e:t,to:e<t?t:e}:null;function xe(e,
t,n,r,i=[],a=null,o=null){let s=new Set(e),c=ie(r),l=_e.map(([e,n])=>`<button type="button" class="tcm-gr-rng${!o&&e===t?` on`:``}" data-gr-range="${e}">${n}</button>`).join(``),u=o?o.from:J(n,t),d=o?o.to:``,f=i.map(e=>ge(e,$(e.ids,r,u,d))).join(``)+c.filter(e=>s.has(e.id)).map(e=>Q(e,ce(e,r,u,d))).join(``);return o&&(f=f.replaceAll(`<div class="tcm-gr-foot">`,`<div class="tcm-gr-foot"><button type="button" class="tcm-gr-unz" data-gr-unzoom="1" title="Or double-click the chart">⤢ Reset zoom</button>`)),`<div class="tcm-gr"><div class="tcm-gr-bar"><div class="tcm-gr-head"><b>Pick what to graph</b><div class="tcm-gr-rngs">${l}</div></div>${o?`<div class="tcm-gr-zoom">Zoomed to <b>${de(o.from)}</b> – <b>${de(o.to)}</b><button type="button" class="tcm-gr-rng" data-gr-unzoom="1">Reset zoom</button></div>`:``}${ve(c,
s,`data-gr-pick`)}`+(a?``:`<div class="tcm-gr-bact"><button type="button" class="tcm-gr-new" data-gr-new="1">+ Combined chart</button><span>Draw 2 or more things on one chart.</span></div>`)+`</div>`+(a?ye(a,c):``)+(f?`<div class="tcm-gr-grid">${f}</div>`:`<div class="tcm-gr-empty big">Pick one or more metrics above to see their graphs.</div>`)+`<div class="tcm-gr-note">Hover or tap a point to see its date and exact value. Drag across a chart to zoom into those days. One point a day, from what SCM saves when it loads your company. Days SCM was not opened are missing.</div></div>`}
var Se=/^(c\d+_)?(snapshots|ee_snapshots|stock_perf|price_history|trained_log|processed_log_ids|ranking_cache|benchmark_cache_v2|bench_rosters_\w+|tax_collection|train_sales|state_cache|roster_backups)$/,Ce=(e,t)=>t!=null&&(e==null||String(t).length>String(e).length)?t:e,we=e=>new Promise((t,n)=>{e.oncomplete=t,e.onabort=e.onerror=()=>n(e.error)});function Te(e,t,n,r,{keepGm:i=!1}={}){let a=t=>t.startsWith(e)&&Se.test(t.slice(e.length));
return{SECRET:new Set(t.map(t=>e+t)),_db:null,_ch:null,big:null,failed:null,isBig:a,get(e,t){return this.big&&a(e)?this.big.has(e)?this.big.get(e):t:n.get(e,t)},keys(){let e=new Set(n.list()||[]);if(this.big)for(let t of this.big.keys())e.add(t);return[...e]},set(e,t){if(this.big&&a(e)){if(this.big.set(e,t),this._ch?.postMessage({k:e,v:t}),i)try{n.set(e,t)}catch(t){console.warn(`[SCM] Tampermonkey copy of `+e+` failed`,
t)}}else try{n.set(e,t)}catch(t){throw this.fail(e,t),t}this._mirror(e,t)},del(e){this.big&&a(e)&&(this.big.delete(e),this._ch?.postMessage({k:e})),n.del(e),this._mirror(e)},fail(e,t){if(console.error(`[SCM] Could not save `+e,t),!this.failed){this.failed={k:e,at:Date.now(),msg:String(t?.name||t?.message||t)};try{r?.(e,t)}catch{}}},_mirror(e,t){if(!this._db||this.SECRET.has(e))return;let n=this.big&&a(e);
if(this.big||!a(e))try{let r=this._db.transaction(`kv`,`readwrite`),i=r.objectStore(`kv`);t===void 0?i.delete(e):i.put(t,e),n&&(r.onabort=()=>this.fail(e,r.error))}catch(t){n?this.fail(e,t):console.warn(`[SCM] IndexedDB write failed`,t)}},async load(t,r){let o=await new Promise((e,n)=>{let r=t.open(`scm-store`,1);r.onupgradeneeded=()=>r.result.createObjectStore(`kv`),r.onsuccess=()=>{r.result.onversionchange=()=>{
r.result.close(),this._db=null},e(r.result)},r.onerror=()=>n(r.error)}),s=await new Promise((e,t)=>{let n=new Map,r=o.transaction(`kv`).objectStore(`kv`).openCursor();r.onsuccess=()=>{let t=r.result;if(!t)return e(n);n.set(t.key,t.value),t.continue()},r.onerror=()=>t(r.error)}),c=new Set(n.list()||[]),l=e+`settings`;if(!c.has(l)&&s.has(l)){for(let[e,t]of s)!c.has(e)&&!a(e)&&n.set(e,t);return!0}let u=new Map,
d=[],f=o.transaction(`kv`,`readwrite`),p=f.objectStore(`kv`);for(let e of c){if(this.SECRET.has(e))continue;let t=n.get(e);if(a(e)){let n=Ce(t,s.get(e));u.set(e,n),d.push(e),s.get(e)!==n&&p.put(n,e)}else s.get(e)!==t&&p.put(t,e)}for(let[e,t]of s)if(a(e)){if(!c.has(e)&&(u.set(e,t),i))try{n.set(e,t)}catch{}}else(!c.has(e)||this.SECRET.has(e))&&p.delete(e);if(await we(f),this._db=o,r?.())return!1;if(this.big=u,
i){for(let e of d)if(n.get(e)!==u.get(e))try{n.set(e,u.get(e))}catch{}}else for(let e of d)n.del(e);try{this._ch=new BroadcastChannel(`scm-store`),this._ch.onmessage=e=>{let{k:t,v:n}=e.data||{};a(t)&&(n===void 0?u.delete(t):u.set(t,n))}}catch{}return!1}}}function Ee(e,t,n){if(!e?.body||e.getElementById(`scm-save-fail`))return;let r=String(t).replace(n,``).replace(/^c\d+_/,``),i=e.createElement(`div`);
i.id=`scm-save-fail`,i.setAttribute(`role`,`alert`),i.style.cssText=`position:fixed;left:8px;right:8px;top:8px;z-index:2147483647;background:#3b0d0d;color:#fecaca;border:1px solid #ef4444;border-radius:8px;padding:10px 34px 10px 12px;font:13px/1.4 sans-serif;`,i.textContent=`SCM could not save its `+r+` data. Your browser storage may be full, so new days may be missing. Open SCM > Settings > Data > Storage to see what uses the space.`;
let a=e.createElement(`button`);a.textContent=`✕`,a.setAttribute(`aria-label`,`Close`),a.style.cssText=`position:absolute;right:6px;top:6px;background:none;border:0;color:inherit;font-size:16px;cursor:pointer;`,a.onclick=()=>i.remove(),i.appendChild(a),e.body.appendChild(i)}function De(e,t,n){let r=[],i=0,a=0;for(let n of e.keys()){if(!n.startsWith(`TCM_`)&&!n.startsWith(t))continue;let o=e.get(n,null),
s=o==null?0:(typeof o==`string`?o:JSON.stringify(o)).length,c=!!e.big&&e.isBig(n);c?a+=s:i+=s,r.push({name:n.replace(t,``).replace(/^c\d+_/,``),n:s,where:c?`IndexedDB`:`Tampermonkey`})}let o=null;try{o=0;for(let e=0;e<n.length;e++){let t=n.key(e);o+=t.length+(n.getItem(t)||``).length}}catch{o=null}return{tm:i,big:a,page:o,top:r.sort((e,t)=>t.n-e.n).slice(0,8).filter(e=>e.n>2e3)}}var Oe=[[`7`,`7d`],
[`30`,`30d`],[`90`,`3mo`],[`all`,`All`],[`custom`,`Custom`]],ke=e=>String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),Ae=e=>Number.isFinite(Number(e))?Number(e):0;function je(e,t,n=``,r=``){if(e===`all`)return{from:``,to:``};if(e===`custom`){let[e,t]=n&&r&&n>r?[r,n]:[n||``,r||``];return{from:e,to:t}}return{from:J(t,{7:7,30:30,90:90}[e]||30),to:t}}
function Me(e,t,n,r){let i=(e||[]).filter(e=>(!t||e.date>=t)&&(!n||e.date<=n)),a=i.reduce((e,t)=>e+Ae(t.netProfit),0),o=i.reduce((e,t)=>!e||Ae(t.netProfit)>e.net?{date:t.date,net:Ae(t.netProfit)}:e,null),s=i.map(e=>e.date).sort();return{days:i.length,net:a,cut:a*r/100,avg:i.length?a/i.length:0,best:o,first:s[0]||``,last:s[s.length-1]||``}}var Ne=(e,t)=>e?.proxyCutPcts?.[t]??e?.proxyCutPct??50;function Pe(e,
t,n,r=null){let i=parseFloat(n);if(isNaN(i))return e;let a=Math.max(0,Math.min(100,i)),o={...e.proxyCutPcts||{}};return r?(r.forEach(e=>{o[e]=a}),{...e,proxyCutPct:a,proxyCutPcts:o}):(o[t]=a,{...e,proxyCutPcts:o})}var Fe=e=>e>=0?`up`:`down`,Ie=e=>` style="grid-template-columns:${e}"`;function Le(e){let{e:t}=e,n=Oe.map(([t,n])=>`<button type="button" class="tcm-mc-pill${e.range===t?` on`:``}" data-mc-range="${t}">${n}</button>`).join(``),
r=e.range===`custom`?`<div class="tcm-pl-ctl"><input type="date" id="tcm-mc-start" class="tcm-mc-date" value="${ke(e.start)}"><span class="st">to</span><input type="date" id="tcm-mc-end" class="tcm-mc-date" value="${ke(e.end)}"></div>`:``,i=`<select id="tcm-mc-co" class="tcm-mc-sel">${e.cos.map(t=>`<option value="${ke(t.id)}"${t.id===e.id?` selected`:``}>${ke(t.name)}</option>`).join(``)}</select>`,
a=(e,t)=>`<div class="tcm-pl-row"${Ie(`minmax(0,1fr) auto`)}><span class="dim">${e}</span><span>${t}</span></div>`;return`<div class="tcm-pl-top tcm-mc-earn"><div class="tcm-pl-sub">You made from ${i}</div>`+(t.days?`<div class="tcm-pl-ans"><b class="tcm-mc-cut ${t.cut<0?`down`:``}">${d(t.cut)}</b></div><p>${ke(e.pct)}% of <strong class="${Fe(t.net)}">${d(t.net)}</strong> · ${t.days} day${t.days===1?``:`s`} saved · ${ke(t.first)} to ${ke(t.last)}</p>`:`<p>No saved days in this range yet. SCM saves a day each time it refreshes this company.</p>`)+`<div class="tcm-pl-ctl">${n}</div>${r}</div><div class="tcm-pl-pos">${(t.days?a(`Company net`,`<b class="${Fe(t.net)}">${d(t.net)}</b>`)+a(`Average a day`,`<span class="${Fe(t.avg)}">${d(t.avg)}</span>`)+a(`Best day`,`<span class="up">${d(t.best.net)}</span> <span class="st">${ke(t.best.date)}</span>`):``)+a(`Your cut`,`<input type="number" id="tcm-mc-pct" class="tcm-mc-num" min="0" max="100" step="1" value="${ke(e.pct)}"> %`)}${`<div class="tcm-pl-head tcm-mc-all"><span class="tcm-pl-note">Set every company to</span><input type="number" id="tcm-mc-all" class="tcm-mc-num" min="0" max="100" step="1" value="${ke(e.pct)}"><span class="tcm-pl-note">%</span><button type="button" id="tcm-mc-all-btn" class="tcm-mc-btn">Apply to all</button></div>`}</div>`}
var Re=e=>e>=100?`up`:e>=50?`warn`:`down`,ze=e=>e>=70?`up`:e>=40?`warn`:`down`;function Be(e,t,n){let r=Ae(e.netProfit),i=Ae(e.adPctRevenue),a=(e,t,n=``,r=null)=>`<div class="tcm-mc-stat"><span>${e}</span><b class="${n}">${t}</b>`+(r==null?``:`<i class="tcm-mc-bar"><i class="${n}" style="width:${Math.max(0,Math.min(100,Ae(r)))}%"></i></i>`)+`</div>`,o=Object.entries(e.roleEE||{}).filter(([,e])=>e&&e.count).sort(([,
e],[,t])=>e.avgEE-t.avgEE),s=o.length?`<details class="tcm-mc-roles"><summary>EE by role <span class="st">(lowest first)</span></summary>`+o.map(([e,t])=>`<div class="tcm-pl-row"${Ie(`minmax(0,1fr) auto`)}><span>${ke(e)} <span class="st">×${Ae(t.count)}</span></span><span class="${Re(t.avgEE)}">${Ae(t.avgEE)}</span></div>`).join(``)+`</details>`:``;return`<div class="tcm-pl-pos tcm-mc-co"><div class="tcm-pl-head"><div class="tcm-mc-name"><b>${n?`🥇 `:``}${ke(e.companyName||e.companyId)}</b><span class="st">${ke(e.typeName)} · <span class="mv">${Ae(e.stars)}★</span> · ${Ae(e.employeeCount)} staff · ${ke(e.date)}</span></div><div class="tcm-mc-yours"><span>Your cut a day</span><b class="${Fe(r)}">${d(r*t/100)}</b></div><button type="button" class="tcm-px-co-del" data-id="${ke(e.companyId)}" data-name="${ke(e.companyName||e.companyId)}" title="Remove this company and all its saved data">✕</button></div><div class="tcm-mc-stats">`+a(`Net a day`,
d(r),Fe(r))+a(`Income a day`,d(Ae(e.daily)))+a(`Ads`,`${d(Ae(e.adBudget))} <small class="${i>50?`down`:i>25?`warn`:`up`}">${i}%</small>`)+a(`Avg EE`,Ae(e.avgEE),Re(Ae(e.avgEE)))+a(`Trains`,Ae(e.trainsAvailable))+a(`Popularity`,Ae(e.popularity)+`%`,ze(Ae(e.popularity)),e.popularity)+a(`Efficiency`,Ae(e.efficiency)+`%`,ze(Ae(e.efficiency)),e.efficiency)+a(`Environment`,Ae(e.environment)+`%`,ze(Ae(e.environment)),
e.environment)+`</div>`+s+`</div>`}function Ve(e=!0){return`<a class="tcm-ctrl-btn tcm-discord-btn`+(e?``:` tcm-discord-new`)+`" id="tcm-btn-discord" href="https://discord.gg/m2aDWxANrm" target="_blank" rel="noopener noreferrer" title="Join the SCM Discord" aria-label="Join the SCM Discord"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg>`+(e?``:`<span class="tcm-discord-dot">NEW</span>`)+`</a>`}
(async function(){{let e=document.documentElement;if(e.dataset.tcmRunning){console.warn(`[TCM] Another copy (v`+e.dataset.tcmRunning+`) is already running on this page; this copy (v11.5.7) stays off. If you see this often, remove the duplicate script from your userscript manager.`);try{let e=JSON.parse(GM_getValue(`TCM_dup_blocked`,`null`))||{n:0};GM_setValue(`TCM_dup_blocked`,JSON.stringify({n:e.n+1,
ts:Date.now()}))}catch{}return}e.dataset.tcmRunning=`11.5.7`}let p={VERSION:`11.5.7`,TERMS_V:`1`,SERVER:`https://tcm.solenya-tools.workers.dev`,SCRIPT_URL:`https://raw.githubusercontent.com/DeRonin00/TCM/main/TCM.user.js`,INSTALL_URL:`https://github.com/DeRonin00/TCM/raw/main/TCM.user.js`,REPO_URL:`https://github.com/DeRonin00/TCM`,LIC_PUBKEY:{kty:`EC`,crv:`P-256`,x:`DELp1SOK5o12oSE4WRIoP3XUnv8Z3kF85b5tEYO2ERk`,
y:`GuwNbrhy7hPcRty-y0pblzdz9nQIBlu5A8_JIP8vE3o`},NS:`TCM_v2_`,API_BASE:`https://api.torn.com`,API_RATE_LIMIT_MS:1e3,ICON_REGISTRY_KEY:`tcm_icon_registry`,ICON_SIZE:38,ICON_GAP:6,POSITION_ALIASES:{"HR Officer":`Human Resources`,"H.R. Officer":`Human Resources`,"Marketing Mgr":`Marketing Manager`,"Store Mgr":`Store Manager`,"Line Mgr":`Line Manager`,"Quality Ctrl":`Quality Control`,"P.I.":`Private Investigator`,
"Chief Inv.":`Chief Investigator`,"Disk Jockey":`Disk-jockey`,DJ:`Disk-jockey`,"Personal Asst":`Personal Assistant`,"Supply Chain Mgr":`Supply Chain Manager`,"Warehouse Mgr":`Warehouse Manager`,"Procurement Mgr":`Procurement Manager`,"Mktg. Manager":`Marketing Manager`,"Advertising Mgr":`Advertising Manager`,"Farm Mgr":`Farm Manager`,"Site Mgr":`Site Manager`,"Team Mgr":`Team Manager`},EE_TIER_1:50,
EE_TIER_2:100,EE_TIER_3:150,EE_TIER_4:200,TRAIN_PRIMARY:50,TRAIN_SECONDARY:25,TRAINER_TRAINS:{50:1,100:1,150:2,200:3},INACTIVE_WARN_DAYS:3,INACTIVE_REPLACE_DAYS:7,ROI_SHORT:10,ROI_LONG:30,SALARY_RATIO_WARN:.6,EFF_WARN:80,LEARNING_MAX:100,OPT_MIN_FIT:.35,SALARY_POOL_PCT:.7,DATA_VERSION:`4.0.0`,DATA_VERIFIED:`2025-03-24`,STOCK_PRICES:{"Hair Salon":{},"Flower Shop":{Card:9,Vase:25,Bouquet:26,"Box of Chocolates":28,
"Luxury Bouquet":47,Hamper:50},"Candle Shop":{Tealight:2,"Dinner Candle":4,Holder:10,"Pillar Candle":12,"Scented Candle":19},"Clothing Store":{Sandals:15,"Sweat Pants":15,Underwear:15,"T-Shirt":20,Shorts:25,"Body Warmer":33,Jeans:46,Boots:72,"Polo Shirt":86,Chinos:99,Jacket:140,"Leather Shoes":200,Tuxedo:697},"Furniture Store":{"Dining Chair":50,"Bedside Table":100,"Coffee Table":200,"Entertainment Unit":250,
"Dining Table":400,"Display Cabinet":450,Bed:450,Sofa:600},"Gas Station":{"Gasoline (Gallon)":2,"Diesel (Gallon)":3},"Music Store":{Ukulele:121,Synthesizer:280,Violin:389,Flute:499,Guitar:691,"Drum Kit":923,Saxophone:1e3,Trumpet:1311,Clarinet:1692,Piano:5400},Nightclub:{},Pub:{},Restaurant:{Beverage:1,"Bottle of Wine":40},"Sweet Shop":{"Marshmallow Selection":3,"Boiled Sweet Selection":4,"Jelly Selection":5,
"Caramel Selection":5,"Chocolate Selection":8,"Liquorice Selection":11,"Fudge Selection":14},"Toy Shop":{Jigsaw:6,"Plushie Toy":12,"Craft Set":16,"Action Figure":17,"Board Game":18,"Water Pistol":22,"Model Kit":23,Doll:31,"RC Car":40,"RC Helicopter":50,Scooter:90,Bicycle:112,Trampoline:462,"Game Console":545,Playhouse:625},"Adult Novelties":{"Blow Up Doll":4,Magazine:4,Lubricant:6,Condoms:6,Whip:7,
Handcuffs:10,"Kama Sutra Book":12,Vibrator:19},"Cyber Cafe":{},"Grocery Store":{Fruit:1,Bread:1,Dairy:1,Vegetables:2,Fish:3,Meat:4},"Game Shop":{"Handheld Game":28,"PC Game":46,Controller:55,"Console Game":58,Handheld:350,Console:545},"Amusement Park":{},"Fitness Center":{},Zoo:{"Animal Feed":1,Souvenir:2},"Cruise Line":{},Theater:{},"Logistics Management":{},"Law Firm":{},"Mechanic Shop":{Tyre:30}
,"Car Dealership":{Compact:5e3,Hatchback:6500,Sedan:9750,Coupe:10500,SUV:12500,"Sports Car":29e3,"Luxury Car":82500},"Firework Stand":{},"Gun Shop":{Pistol:250,"Hunting Rifle":330,Shotgun:375,"Submachine Gun":510,"Assault Rifle":745},"Meat Warehouse":{},"Detective Agency":{},Farm:{},"Lingerie Store":{Knickers:4,Stockings:8,Thong:10,Bra:21,Suspenders:30,Corset:40},"Gents Strip Club":{},"Ladies Strip Club":{
},"Property Broker":{},"Software Corporation":{},"Private Security Firm":{},"Mining Corporation":{},"Television Network":{},"Oil Rig":{}},TYPE_MAP:{1:`Hair Salon`,2:`Law Firm`,3:`Flower Shop`,4:`Car Dealership`,5:`Clothing Store`,6:`Gun Shop`,7:`Game Shop`,8:`Candle Shop`,9:`Toy Shop`,10:`Adult Novelties`,11:`Cyber Cafe`,12:`Grocery Store`,13:`Theater`,14:`Sweet Shop`,15:`Cruise Line`,16:`Television Network`,
18:`Zoo`,19:`Firework Stand`,20:`Property Broker`,21:`Furniture Store`,22:`Gas Station`,23:`Music Store`,24:`Nightclub`,25:`Pub`,26:`Gents Strip Club`,27:`Restaurant`,28:`Oil Rig`,29:`Fitness Center`,30:`Mechanic Shop`,31:`Amusement Park`,32:`Lingerie Store`,33:`Meat Warehouse`,34:`Farm`,35:`Software Corporation`,36:`Ladies Strip Club`,37:`Private Security Firm`,38:`Mining Corporation`,39:`Detective Agency`,
40:`Logistics Management`}},h={"Amusement Park":{Inspector:`IN`,Manager:`MG`,Marketer:`MK`,"Security Guard":`SG`,Mechanic:`MC`,Accountant:`AC`,"Ride Attendant":`RA`,Entertainer:`EN`,"Ticket Agent":`TA`,Janitor:`JN`},"Cruise Line":{Captain:`CA`,"First Officer":`FO`,Doctor:`DR`,Specialist:`SP`,Bosun:`BO`,Marketer:`MK`,Chef:`CH`,Engineer:`EN`,Receptionist:`RC`,Steward:`ST`,Bartender:`BT`,Deckhand:`DK`,
"Ticket Agent":`TA`},"Firework Stand":{Trainer:`TR`,Pyrotechnician:`PT`,Manager:`MG`,"Advertising Manager":`AM`,Bookkeeper:`BK`,Salesperson:`SP`,"Picker Packer":`PP`},"Fitness Center":{Manager:`MG`,Marketer:`MK`,Nutritionist:`NU`,"Swimming Instructor":`SW`,"Human Resources":`HR`,"Fitness Instructor":`FI`,Lifeguard:`LG`,"Personal Trainer":`PT`,Cleaner:`CL`,Receptionist:`RC`},"Gas Station":{Trainer:`TR`,
Manager:`MG`,Marketer:`MK`,Attendant:`AT`,Cleaner:`CL`},"Law Firm":{Consultant:`CO`,Marketer:`MK`,Secretary:`SE`,Attorney:`AT`,Cleaner:`CL`,Assistant:`AS`},"Meat Warehouse":{Supervisor:`SU`,"Quality Controller":`QC`,Manager:`MG`,Assistant:`AS`,Retailer:`RT`,Butcher:`BU`,Packer:`PK`,Cleaner:`CL`,"Apprentice Butcher":`AB`},"Mining Corporation":{Secretary:`SE`,"Site Manager":`SM`,"Safety Inspector":`SI`,
"Mine Engineer":`ME`,"Sales Executive":`SX`,Electrician:`EL`,"Production Foreman":`PF`,"Mill Operator":`MO`},"Oil Rig":{Inspector:`IN`,Driller:`DR`,"Sales Executive":`SX`,"Motor Hand":`MH`,Secretary:`SE`,"Derrick Hand":`DH`,Roughneck:`RN`},"Television Network":{Anchor:`AN`,Attorney:`AT`,Marketer:`MK`,Writer:`WR`,Secretary:`SE`,Producer:`PR`,Reporter:`RP`,"Camera Operator":`CO`,"Sales Executive":`SX`,
Stagehand:`ST`,Cleaner:`CL`,Programmer:`PG`}},b=Te(p.NS,[`apiKey`,`companyKey`,`lic_v3`,`sync_e2e_key`,`proxy_keys`,`google_sync_cfg`,`companies`],{get:GM_getValue,set:GM_setValue,del:GM_deleteValue,list:GM_listValues},e=>{let t=()=>document.body?Ee(document,e,p.NS):setTimeout(t,500);setTimeout(t,0)},{keepGm:!/TornPDA/i.test(navigator.userAgent)});if(typeof indexedDB<`u`){if(!/(^|\.)torn\.com$/.test(location.hostname))indexedDB.deleteDatabase(`scm-store`);
else{let e=!1;if(await Promise.race([b.load(indexedDB,()=>e).catch(e=>(console.warn(`[SCM] IndexedDB unavailable, saving to Tampermonkey storage only`,e),!1)),new Promise(t=>setTimeout(()=>{e=!0,t(!1)},4e3))])){location.reload();return}}}let C={_CK:`lic_v3`,_active:!1,_onActive:[],_ready:null,_inflight:null,_pubKey:null,_lastForceAt:0,status:null,info:null,_read(){try{return JSON.parse(b.get(p.NS+this._CK,`null`))}
catch{return null}},_write(e){try{b.set(p.NS+this._CK,JSON.stringify(e))}catch{}},_kt(e){let t=5381;for(let n=0;n<e.length;n++)t=(t<<5)+t+e.charCodeAt(n)>>>0;return t.toString(36)},_b64d(e){let t=String(e).replace(/-/g,`+`).replace(/_/g,`/`),n=atob(t+`=`.repeat((4-t.length%4)%4)),r=new Uint8Array(n.length);for(let e=0;e<n.length;e++)r[e]=n.charCodeAt(e);return r},async _tokenPayload(e){let t=String(e||``).split(`.`);
if(t.length!==2)return null;try{if(this._pubKey||=await crypto.subtle.importKey(`jwk`,{...p.LIC_PUBKEY,ext:!0},{name:`ECDSA`,namedCurve:`P-256`},!1,[`verify`]),!await crypto.subtle.verify({name:`ECDSA`,hash:`SHA-256`},this._pubKey,this._b64d(t[1]),new TextEncoder().encode(t[0])))return null;let e=JSON.parse(new TextDecoder().decode(this._b64d(t[0])));return e&&typeof e.exp==`number`&&e.exp>Date.now()?e:null}
catch{return null}},async _cachedActive(e){let t=this._read();if(!t||!t.token||t.kt!==this._kt(e))return null;let n=await this._tokenPayload(t.token);return n&&String(n.uid)===String(t.uid)?t:null},check(e){return this._inflight||=this._check(e).finally(()=>{this._inflight=null}),this._inflight},async _check(e){let t=I.getApiKey();if(!t)return this._set(`nokey`);if(b.get(p.NS+`terms_v`,``)!==p.TERMS_V)return this._set(`terms`);
if(!e){let e=await this._cachedActive(t);if(e)return this.info=e,this._set(`active`)}let n;try{n=await w.post(`/v1/license`,{v:p.VERSION},{auth:!1,timeout:15e3})}catch(e){if(e.code===`key_invalid`||e.code===`key_missing`)return this.lastError=e,this._set(`badkey`);let n=await this._cachedActive(t);return n?(this.info=n,this._set(`active`)):(this.lastError=e,this._set(`unknown`))}let r={status:n.status,
uid:n.uid,name:n.name||null,lifetime:!!n.lifetime,expires_at:n.expires_at||null,token:n.token||null,token_exp:n.token_exp||null,pay:n.pay||null,gift_from:n.gift_from||null,kt:this._kt(t),checkedAt:Date.now()},i=this._read();this._write(r),this.info=r,n.uid&&b.set(p.NS+`my_torn_id`,String(n.uid));let a=n.status===`active`&&r.token&&await this._tokenPayload(r.token);return a&&i?.status!==`active`&&!I.get(`welcome_seen`,
!1)&&I.set(`welcome_pending`,!0),this._set(a?`active`:n.status===`active`?`unknown`:n.status)},_set(e){if(this.status=e,e===`active`&&!this._active&&!this._starting){this._starting=!0;let e=()=>{this._starting=!1,this.status===`active`&&(this._active=!0,this._onActive.splice(0).forEach(e=>{try{e()}catch(e){console.error(`[TCM]`,e)}}))};Y.load().then(e,e)}else e!==`active`&&(this._active=!1);return e}
,ready(){return this._ready||=this.check(!1),this._ready},whenActive(e){this._active?e():(this._onActive.push(e),this.ready())},isActive(){return this._active},async ownerStatus(e){try{return(await w.post(`/v1/license`,{v:p.VERSION},{auth:!1,key:e,timeout:15e3})).status||`none`}catch(e){return e.code===`key_invalid`?`badkey`:null}},token(){return this.info?.token||null},verify(){return this._ready=this.check(!1),
this._ready},forceVerify(e,t){let n=Date.now();n-this._lastForceAt<3e4?t(`__cooldown__`):(this._lastForceAt=n,this._ready=this.check(!0),this._ready.then(t,()=>t(`unknown`)))},resetLicenseCache(){try{b.del(p.NS+this._CK),[`lic_cache`,`lic_lock`,`lic_auto_ts`].forEach(e=>b.del(p.NS+e))}catch(e){console.warn(`[TCM] License cache reset failed:`,e)}location.reload()}},w={_msgs:{key_invalid:`Torn says this API key is not valid.`,
key_missing:`No API key set.`,key_access_too_low:`Your API key does not have the access this needs.`,torn_rate_limited:`Torn rate limit reached. Waiting a minute.`,torn_error:`Torn API error. Try again shortly.`,rate_limited:`Too many requests to the SCM server. Try again in a few minutes.`,license_inactive:`Your SCM licence is not active.`,token_invalid:`Your SCM licence check expired. Re-checking…`,
token_key_mismatch:`Your API key changed. Re-checking your licence…`,type_mismatch:`That company is a different type than yours.`,company_not_found:`Torn has no company with that ID.`,server_not_configured:`The SCM server is being set up. Try again later.`,sync_off:`Sync is off for your account.`,sync_too_large:`Your SCM data is too large to sync (3 MB limit). Clear old finance history or the training log.`,
bad_items:`The sync request was not accepted. Update SCM and try again.`,player_not_found:`Torn has no player with that ID.`,gift_to_self:`That is your own ID. Send Xanax with the message SCM to pay for yourself.`,too_many_gifts:`You are tracking 50 friends. Remove one to add another.`,bad_id:`Enter a Torn ID (numbers only).`},_tornMsg(e){try{return G._errorMsg(e)}catch{return`Torn API error (code ${e}).`}
},post(e,t,n={}){return new Promise((r,i)=>{let a={"Content-Type":`application/json`,"X-Torn-Key":n.key||I.getApiKey()||``};n.auth!==!1&&(a.Authorization=`Bearer `+(C.token()||``)),GM_xmlhttpRequest({method:`POST`,url:p.SERVER+e,headers:a,data:JSON.stringify(t||{}),timeout:n.timeout||3e4,onload:e=>{let t=null;try{t=JSON.parse(e.responseText)}catch{}if(e.status>=200&&e.status<300&&t){r(t);return}let n=t?.error||`http_`+e.status;
i({status:e.status,code:n,torn_code:t?.torn_code??null,msg:this._msgs[n]||(t?.torn_code==null?`SCM server error (${e.status}).`:this._tornMsg(t.torn_code))})},onerror:e=>i({status:0,code:`network`,msg:`Could not reach the SCM server. Check your connection.`+(e?.error?` (${String(e.error).slice(0,160)})`:``)}),ontimeout:()=>i({status:0,code:`timeout`,msg:`The SCM server took too long to answer. Try again.`}
)})})},async call(e,t,n){try{return await this.post(e,t,n)}catch(r){if(r.status===403&&r.code===`license_inactive`)throw C.check(!0).then(e=>{e!==`active`&&e!==`unknown`&&X._licenseBlocked(e)}).catch(()=>{}),r;if(r.status!==401||r.code!==`token_invalid`&&r.code!==`token_key_mismatch`)throw r;if(await C.check(!0)!==`active`)throw{...r,code:`license_inactive`,msg:this._msgs.license_inactive};return this.post(e,
t,n)}}},T={KEYS:`settings.snapshots.ee_snapshots.trained_log.processed_log_ids.rotation.train_sales.paid_contracts.tax_collection.weekly_targets.weekly_template.schedule_config.schedule_overrides.manual_schedule_queue.manual_schedule_log.rec_dismissed.rec_snooze.overrides.wageMultipliers.wageExcluded.salary_custom.merit_rate_overrides.merit_salary_rate.global_wage_mult.max_salary.train_profiles.train_pos_snapshots.role_planner_cfg.roster_sources.roster_backups.price_history.price_experiment_history.active_price_experiment.stock_perf.known_employee_names.google_sync_cfg.train_sheet_sort.last_company_id.company_day.co_settings`.split(`.`),
MERGED:[`trained_log`,`snapshots`,`ee_snapshots`,`processed_log_ids`,`stock_perf`,`company_day`],DEVICE_SETTINGS:[`uiX`,`uiY`,`uiW`,`uiH`,`uiSized`,`pinned`,`minimized`,`iconYLocked`,`iconY`,`iconX`,`persistOpen`],MAX_VALUE:15e5,_busy:!1,_timer:null,_started:!1,state(){try{let e=JSON.parse(b.get(p.NS+`sync_state`,`null`));if(e&&typeof e==`object`)return{keys:{},...e}}catch{}return{on:!1,keys:{}}},_save(e){
b.set(p.NS+`sync_state`,JSON.stringify(e))},_company(){return String(X.state?.profile?.ID||I.getLastCompanyId()||``).replace(/[^0-9]/g,``)||null},touch(e,t){if(!this.KEYS.includes(e))return;let n=this.state();if(!n.on)return;let r=n.keys[e]||(n.keys[e]={s:0});r.d=(r.d||0)+1,this.MERGED.includes(e)&&(t==null||typeof t==`object`&&!Object.keys(t).length)&&(r.g=Date.now()),this._save(n),clearTimeout(this._timer),
this._timer=setTimeout(()=>this.cycle(),3e4)},E2E_ITER:31e4,_key:null,_b64(e){let t=``;for(let n=0;n<e.length;n+=32768)t+=String.fromCharCode.apply(null,e.subarray(n,n+32768));return btoa(t)},_unb64(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n},_uid(){return String(C.info?.uid||b.get(p.NS+`my_torn_id`,``)||``).replace(/[^0-9]/g,``)},hasKey(){return!!b.get(p.NS+`sync_e2e_key`,``)}
,async _cryptoKey(){if(this._key)return this._key;let e=b.get(p.NS+`sync_e2e_key`,``);if(!e)throw Error(`Set your sync passphrase to keep syncing.`);return this._key=await crypto.subtle.importKey(`raw`,this._unb64(e),`AES-GCM`,!1,[`encrypt`,`decrypt`]),this._key},async setPassphrase(e){if(e=String(e||``),e.length<8)throw Error(`Use at least 8 characters for the sync passphrase.`);let t=this._uid();
if(!t)throw Error(`Your Torn ID is not known yet. Open SCM once with your licence active, then try again.`);let n=new TextEncoder,r=await crypto.subtle.importKey(`raw`,n.encode(e),`PBKDF2`,!1,[`deriveBits`]),i=await crypto.subtle.deriveBits({name:`PBKDF2`,hash:`SHA-256`,salt:n.encode(`scm-sync-e2e-v1|`+t),iterations:this.E2E_ITER},r,256);b.set(p.NS+`sync_e2e_key`,this._b64(new Uint8Array(i))),b.set(p.NS+`sync_uid`,
t),this._key=null;let a=this.state();a.needPass=!1,a.lastError=null,this._save(a)},async changePassphrase(e){await this.cycle();let t=this.state();if(t.needPass||t.lastError)throw Error(t.lastError||`Sync first with your current passphrase.`);await this.setPassphrase(e);let n=this.state();for(let e of this.KEYS)if(b.get(I.nk(e),null)!=null){let t=n.keys[e]||(n.keys[e]={s:0});t.d=(t.d||0)+1}return this._save(n),
this.cycle()},async _seal(e,t){let n=crypto.getRandomValues(new Uint8Array(12)),r=new Uint8Array(await crypto.subtle.encrypt({name:`AES-GCM`,iv:n,additionalData:new TextEncoder().encode(this._uid()+`:`+e)},await this._cryptoKey(),new TextEncoder().encode(t))),i=new Uint8Array(12+r.length);return i.set(n),i.set(r,12),`e1:`+this._b64(i)},async _open(e,t){let n=this._unb64(t);try{let t=await crypto.subtle.decrypt({
name:`AES-GCM`,iv:n.subarray(0,12),additionalData:new TextEncoder().encode(this._uid()+`:`+e)},await this._cryptoKey(),n.subarray(12));return new TextDecoder().decode(t)}catch(e){throw this.hasKey()?{badKey:!0,message:`Your sync passphrase does not match the synced data.`}:e}},async _pack(e,t,n){let r=t?`r`+t+`:`:``,i;return i=typeof CompressionStream>`u`?`j1:`+e:`g1:`+this._b64(new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(new CompressionStream(`gzip`))).arrayBuffer())),
r+await this._seal(n,i)},_gen(e){let t=/^r(\d+):/.exec(e);return t?Number(t[1]):0},_isE2e(e){return/^(r\d+:)?e1:/.test(e||``)},async _unpack(e,t){if(e=e.replace(/^r\d+:/,``),e.startsWith(`e1:`)&&(e=await this._open(t,e.slice(3))),e.startsWith(`j1:`))return e.slice(3);if(!e.startsWith(`g1:`)||typeof DecompressionStream>`u`)throw Error(`This browser cannot read the synced format.`);let n=atob(e.slice(3)),
r=new Uint8Array(n.length);for(let e=0;e<n.length;e++)r[e]=n.charCodeAt(e);return new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream(`gzip`))).text()},_merge(e,t,n){if(e===`trained_log`){if(!t||typeof t!=`object`||Array.isArray(t))return n;let e={};for(let r of new Set([...Object.keys(t),...Object.keys(n||{})])){let i=new Set,a=[];for(let e of[...t[r]||[],...(n||{})[r]||[]]){if(!e)continue;
let t=e._logId||e.ts+`|`+e.date;i.has(t)||(i.add(t),a.push(e))}e[r]=a.sort((e,t)=>(e.ts||0)-(t.ts||0))}return e}if(e===`company_day`){if(!t||typeof t!=`object`)return n;let e={news:2,seen:1},r=e=>typeof e==`number`?{ms:e,src:`seen`}:e,i={...t.resets||{}};for(let[t,a]of Object.entries(n?.resets||{})){let n=r(i[t]),o=r(a);o&&(!n||e[o.src]>e[n.src]||o.src===n.src&&o.ms<n.ms)&&(i[t]=o)}return{...t,resets:i}
}if(e===`processed_log_ids`){if(!Array.isArray(t))return n;let e=new Set(t);return[...t,...(n||[]).filter(t=>!e.has(t))].slice(-1e3)}if(!Array.isArray(t))return n;let r=new Map;for(let e of t)e?.date&&r.set(e.date,e);for(let e of n||[])if(e?.date){let t=r.get(e.date);(!t||(e.ts||0)>(t.ts||0))&&r.set(e.date,e)}return[...r.values()].sort((e,t)=>e.date.localeCompare(t.date)).slice(e===`snapshots`?-365:-400)}
,async _apply(e,t,n){let r=n.keys[e]||(n.keys[e]={s:0}),i=this.MERGED.includes(e),a=this._gen(t.v),o=i&&a>(r.g||0);if(r.d&&!o&&(!i||(r.g||0)>a))return r.s=t.mtime,!1;let s=await this._unpack(t.v,e);o&&(r.g=a);let c=s,l=b.get(I.nk(e),null);if(i&&!o&&l!=null)c=JSON.stringify(this._merge(e,JSON.parse(l),JSON.parse(s))),c!==s&&(r.d=(r.d||0)+1);else if(e===`settings`&&l!=null){let e=JSON.parse(s),t=JSON.parse(l)||{
};for(let n of this.DEVICE_SETTINGS)n in t?e[n]=t[n]:delete e[n];c=JSON.stringify(e)}if(b.set(I.nk(e),c),e===`snapshots`)try{localStorage.setItem(I.lsk(`TCM_snapshots_mirror`),c)}catch{}if(e===`stock_perf`)for(let e of JSON.parse(c)||[])e?.date&&e.typeId!=null&&await Q.putStockPerf(e).catch(()=>{});return(e===`company_day`||e===`trained_log`)&&l!==c&&I.relabelTrains(null),r.s=t.mtime,this._isE2e(t.v)||(r.d=(r.d||0)+1),
l!==c},async cycle(){let e=this.state();if(!e.on||this._busy||!I.isHome())return e;if(!this.hasKey()||e.needPass)return e.needPass=!0,e.lastError=this.hasKey()?`Your sync passphrase does not match the synced data. Enter the passphrase you used on your other device.`:`Sync is now end-to-end encrypted. Set a sync passphrase below to keep syncing.`,this._save(e),e;let t=this._uid(),n=b.get(p.NS+`sync_uid`,``);
if(t&&!n)b.set(p.NS+`sync_uid`,t);else if(t&&n!==t)return e.lastError=`Sync is paused: this API key belongs to another player. It starts again when your own key is back.`,this._save(e),e;this._busy=!0;let r=!1;try{e.lastError=null;let t=Object.fromEntries(this.KEYS.map(t=>[t,e.keys[t]?.s||0])),n=await w.call(`/v1/sync`,{op:`pull`,have:t}),i=this._company();if(n.company&&i&&n.company!==i)return e.lastError=`The synced copy belongs to company #${n.company}, not this one.`,
e.conflict=n.company,this._save(e),e;e.conflict=null;for(let[t,i]of Object.entries(n.items||{}))if(this.KEYS.includes(t))try{await this._apply(t,i,e)&&(r=!0)}catch(t){if(t?.badKey)return e.needPass=!0,e.lastError=`Your sync passphrase does not match the synced data. Enter the passphrase you used on your other device.`,this._save(e),e;e.lastError=t.message||String(t)}this._save(e);let a=this.KEYS.filter(t=>e.keys[t]?.d&&b.get(I.nk(t),
null)!=null);if(a.length){let t=[{}],n={},r=0;for(let i of a){let a=await this._pack(b.get(I.nk(i),``),this.MERGED.includes(i)?e.keys[i].g:0,i);a.length>this.MAX_VALUE?e.lastError=`"${i}" is too large to sync.`:(r&&r+a.length>4e5&&(t.push({}),r=0),t[t.length-1][i]=a,r+=a.length,n[i]=e.keys[i].d)}for(let r of t){if(!Object.keys(r).length)continue;let t=await w.call(`/v1/sync`,{op:`push`,company:i,items:r}
),a=e.lastError;e=this.state(),e.lastError=a;for(let[r,i]of Object.entries(t.mtimes||{})){let t=e.keys[r]||(e.keys[r]={});t.s=i,t.d===n[r]&&(t.d=0)}e.bytes=t.bytes,this._save(e)}}else e.bytes=n.bytes;e.lastSync=Date.now()}catch(t){t?.code===`sync_off`?(e.on=!1,e.lastError=`Your synced copy was deleted from the server. The data on this device is kept. Turn sync on again to upload it.`):t?.code===`sync_needs_update`?e.lastError=`Another device is on an old SCM version. Update SCM there too.`:e.lastError=t?.msg||t?.message||`Sync failed.`}
finally{this._busy=!1,this._save(e)}r&&this._refreshUi();let i=document.getElementById(`tcm-sync-card`);return i&&(i.outerHTML=this.cardHtml(),this.attach()),e},_refreshUi(){try{if(X._currentTab===`settings`)return;X.state&&document.getElementById(`tcm-body`)&&X._renderTab(X._currentTab)}catch(e){console.error(`[TCM sync]`,e)}},async enable(e){await this.setPassphrase(e);let t=this._company(),n=await w.call(`/v1/sync`,
{op:`enable`,company:t}),r=this.state();if(r.on=!0,r.lastError=null,r.conflict=null,r.keys={},!n.keys)for(let e of this.KEYS)b.get(I.nk(e),null)!=null&&(r.keys[e]={s:0,d:1});return this._save(r),this.cycle()},async restoreFromServer(){let e=this.state();e.keys={},e.lastError=null,e.conflict=null,this._save(e),await this.cycle()},async replaceWithThisDevice(){await w.call(`/v1/sync`,{op:`delete`});let e=this.state();
e.on=!1,e.needPass=!1,this._save(e);let t=this._company();await w.call(`/v1/sync`,{op:`enable`,company:t});let n=this.state();n.on=!0,n.lastError=null,n.conflict=null,n.keys={};for(let e of this.KEYS)b.get(I.nk(e),null)!=null&&(n.keys[e]={s:0,d:1});return this._save(n),this.cycle()},async disable(e){e&&await w.call(`/v1/sync`,{op:`delete`});let t=this.state();t.on=!1,t.keys={},t.lastError=null,t.conflict=null,
t.bytes=0,t.needPass=!1,this._save(t),e&&(b.del(p.NS+`sync_e2e_key`),this._key=null)},start(){if(this._started)return;this._started=!0;let e=this.state();e.on&&!e.stockIdb&&(delete e.keys.stock_perf,e.stockIdb=1,this._save(e));let t=e=>{let t=this.state();return t.on&&document.visibilityState===`visible`&&Date.now()-(t.lastSync||0)>e};setTimeout(()=>{t(0)&&this.cycle()},2500),setInterval(()=>{t(24e4)&&this.cycle()}
,6e4),document.addEventListener(`visibilitychange`,()=>{t(6e4)&&this.cycle()})},cardHtml(){let e=this.state(),t=e=>String(e).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]);if(!e.on)return`
<div class="tcm-set-card" id="tcm-sync-card">
<h4>Sync between devices</h4>
<p class="sub">Open SCM on your phone and see the same training log, finance history, contracts and settings as on your PC.</p>
<ul class="tcm-set-list">
<li><strong>What is sent:</strong> the SCM data saved in this browser: training log, rotation, finance history, contracts, tax, schedules, targets and settings. <strong>Never your API key</strong>, and never director or Multi-Co keys.</li>
<li><strong>End-to-end encrypted:</strong> your data is locked on this device with your sync passphrase (AES-256) before it leaves. The SCM server only stores scrambled data. Nobody without your passphrase can read it, Solenya included.</li>
<li><strong>Your passphrase:</strong> use the same one on every device. It never leaves your device. If you forget it, the synced copy cannot be recovered, but the data on your devices is kept.</li>
<li><strong>How long:</strong> until you delete it here, or 90 days after your last sync.</li>
<li><strong>On each device:</strong> turn sync on once. Training logs and finance history are combined; other settings follow the device you changed last. Window position stays per device.</li>
</ul>
<div class="tcm-set-row u-mt-6"><input type="password" class="tcm-input" id="tcm-sync-pass" placeholder="Sync passphrase (8+ characters)" autocomplete="new-password" /><input type="password" class="tcm-input" id="tcm-sync-pass2" placeholder="Type it again" autocomplete="new-password" /></div>
<label class="tcm-set-check"><input type="checkbox" id="tcm-sync-ok"> I agree to store my encrypted SCM data on the SCM server, and I know a forgotten passphrase cannot be recovered</label>
<div class="tcm-set-row u-mt-6"><button class="tcm-btn green u-op-0_5" id="tcm-sync-on" disabled>Turn on sync</button></div>
<div class="tcm-set-msg${e.lastError?` bad`:``}" id="tcm-sync-msg">${e.lastError?`⚠ `+t(e.lastError):``}</div>
</div>`;let n=e.lastSync?Math.max(0,Math.round((Date.now()-e.lastSync)/6e4)):null,r=n===null?`Not yet`:n<1?`Just now`:n<60?`${n} min ago`:new Date(e.lastSync).toLocaleString(),i=Object.values(e.keys||{}).filter(e=>e.d).length;return`
<div class="tcm-set-card" id="tcm-sync-card">
<h4>Sync between devices</h4>
<p class="sub">On for this device. SCM checks for newer data when you open it and uploads your changes about 30 seconds after you make them.</p>
<div class="tcm-set-kv"><span>Status</span><b class="${e.lastError?`bad`:`ok`}">${e.lastError?`Needs attention`:`● On`}</b></div>
<div class="tcm-set-kv"><span>Last synced</span><b>${r}</b></div>
<div class="tcm-set-kv"><span>Waiting to upload</span><b class="${i?`amber`:``}">${i?i+` item`+(i===1?``:`s`):`Nothing`}</b></div>
<div class="tcm-set-kv"><span>Stored on server</span><b>${e.bytes?Math.max(1,Math.round(e.bytes/1024))+` KB`:`—`}</b></div>
<div class="tcm-set-kv"><span>Encryption</span><b class="${this.hasKey()&&!e.needPass?`ok`:`amber`}">${this.hasKey()&&!e.needPass?`End-to-end (only your devices have the key)`:`Waiting for your passphrase`}</b></div>
${e.lastError?`<div class="tcm-set-msg bad">⚠ ${t(e.lastError)}</div>`:``}
${!this.hasKey()||e.needPass?`<div class="tcm-set-row u-mt-8"><input type="password" class="tcm-input" id="tcm-sync-setpass" placeholder="Sync passphrase" autocomplete="current-password" /><button class="tcm-btn green" id="tcm-sync-setpass-btn">Save passphrase</button></div>
<div class="tcm-set-msg">Use the passphrase from your other device. First device with sync? Pick a new one (8+ characters) and use it everywhere. Forgot it? Delete synced data below and start again.</div>`:`<details class="u-mt-8"><summary class="u-cur-pointer u-fs12">Change sync passphrase</summary><div class="tcm-set-row u-mt-6"><input type="password" class="tcm-input" id="tcm-sync-newpass" placeholder="New passphrase" autocomplete="new-password" /><input type="password" class="tcm-input" id="tcm-sync-newpass2" placeholder="Type it again" autocomplete="new-password" /><button class="tcm-btn" id="tcm-sync-newpass-btn">Change</button></div><div class="tcm-set-msg">Your other devices will ask for the new passphrase.</div></details>`}
${e.conflict?`<div class="tcm-set-row u-mt-8"><button class="tcm-btn" id="tcm-sync-replace">Replace the synced copy with this device</button></div>`:``}
<div class="tcm-set-row u-mt-10">
<button class="tcm-btn green" id="tcm-sync-now">↻ Sync now</button>
<button class="tcm-btn" id="tcm-sync-off">Turn off here</button>
<button class="tcm-btn red" id="tcm-sync-delete">Delete synced data</button>
</div>
<div class="tcm-set-row u-mt-6"><button class="tcm-btn" id="tcm-sync-restore" title="Replace the data on this device with your synced copy">⬇ Restore everything from the server</button></div>
<div class="tcm-set-msg" id="tcm-sync-msg"></div>
</div>`},attach(){let e=(e,t)=>{let n=document.getElementById(`tcm-sync-msg`);n&&(n.className=`tcm-set-msg`+(t?` `+t:``),n.textContent=e)},t=(e,t)=>{e&&(e.disabled=!0,e.textContent=t)},n=t=>{e(`⚠ `+(t?.msg||t?.message||`Sync failed.`),`bad`),setTimeout(()=>X._renderSettings(),2500)},r=document.getElementById(`tcm-sync-ok`),i=document.getElementById(`tcm-sync-on`),a=e=>document.getElementById(e)?.value||``;
r?.addEventListener(`change`,()=>{i.disabled=!r.checked,i.style.opacity=r.checked?``:`0.5`}),i?.addEventListener(`click`,()=>{r.checked&&(a(`tcm-sync-pass`).length<8?e(`⚠ Use at least 8 characters for the sync passphrase.`,`bad`):a(`tcm-sync-pass`)===a(`tcm-sync-pass2`)?(t(i,`Turning on…`),this.enable(a(`tcm-sync-pass`)).then(()=>X._renderSettings(),n)):e(`⚠ The two passphrases do not match.`,`bad`))}
);let o=document.getElementById(`tcm-sync-setpass-btn`);o?.addEventListener(`click`,()=>{t(o,`Checking…`),this.setPassphrase(a(`tcm-sync-setpass`)).then(()=>this.cycle()).then(()=>X._renderSettings(),n)});let s=document.getElementById(`tcm-sync-newpass-btn`);s?.addEventListener(`click`,()=>{a(`tcm-sync-newpass`)===a(`tcm-sync-newpass2`)?(t(s,`Changing…`),this.changePassphrase(a(`tcm-sync-newpass`)).then(()=>X._renderSettings(),
n)):e(`⚠ The two passphrases do not match.`,`bad`)});let c=document.getElementById(`tcm-sync-now`);c?.addEventListener(`click`,()=>{t(c,`Syncing…`),this.cycle().then(()=>X._renderSettings(),n)}),document.getElementById(`tcm-sync-off`)?.addEventListener(`click`,()=>this.disable(!1).then(()=>X._renderSettings(),n));let l=document.getElementById(`tcm-sync-delete`);l?.addEventListener(`click`,()=>{confirm(`Delete your synced SCM data from the server and turn sync off? The data on this device is kept.`)&&(t(l,`Deleting…`),
this.disable(!0).then(()=>X._renderSettings(),n))});let u=document.getElementById(`tcm-sync-restore`);u?.addEventListener(`click`,()=>{confirm(`Download your whole synced copy from the server and use it on this device? Training logs and finance history are combined; everything else is replaced by the synced copy.`)&&(t(u,`Restoring…`),this.restoreFromServer().then(()=>X._renderSettings(),n))});let d=document.getElementById(`tcm-sync-replace`);
d?.addEventListener(`click`,()=>{confirm(`Replace the synced copy on the server with the data on this device?`)&&(t(d,`Replacing…`),this.replaceWithThisDevice().then(()=>X._renderSettings(),n))})}},E={esc:e=>String(e??``).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),row:(e,t,n=``,r=``)=>`<div class="tcm-row"><span class="lbl">${e}</span><span class="val${n?` `+n:``}"${r?` title="${r}"`:``}>${t}</span></div>`,
card:e=>`<div class="tcm-card"><div class="tcm-card-body">${e}</div></div>`,label:e=>`<div class="tcm-section-label">${e}</div>`,chip:(e,t)=>`<span class="k-chip ${t}">${e}</span>`,line:(e,t=`k-t4`)=>`<div class="k-line ${t}">${e}</div>`,span:(e,t)=>`<span class="${t}">${e}</span>`,commas:(e,t)=>{let n=e.value.replace(/[^0-9]/g,``),r=e.selectionStart,i=e.value.length;e.value=n?Number(n).toLocaleString(t):``;
let a=r+e.value.length-i;e.setSelectionRange(a,a)},tone:(e,t,n)=>e>=t?`k-ok`:e>=n?`k-warn`:`k-bad`},D={choice(){return b.get(p.NS+`insights_choice`,``)},_setChoice(e){b.set(p.NS+`insights_choice`,e)},snapshot(e){let t=e.profile||{},n=e.detailed||{},r=e=>e??null;return{company:{type:e.typeInt||null,type_name:e.typeName||null,stars:r(t.rating),days_old:r(n.days_old??t.days_old),daily_income:r(t.daily_income),
weekly_income:r(t.weekly_income),employees_hired:r(t.employees_hired),employees_capacity:r(t.employees_capacity),popularity:r(n.popularity),efficiency:r(n.efficiency),environment:r(n.environment),advertising_budget:r(n.advertising_budget),trains_available:r(n.trains_available),value:r(n.value),upgrades:n.upgrades&&typeof n.upgrades==`object`?n.upgrades:null},stock:Object.entries(e.stock||{}).map(([e,
t])=>({item:e,price:r(t?.price),cost:r(t?.cost),rrp:r(t?.rrp),in_stock:r(t?.in_stock),on_order:r(t?.on_order),sold_amount:r(t?.sold_amount),sold_worth:r(t?.sold_worth)})),roster:Object.values(e.employees||{}).map(e=>({position:e?.position||null,wage:r(e?.wage),days_in_company:r(e?.days_in_company),man:r(e?.manual_labor),int:r(e?.intelligence),end:r(e?.endurance),ee:e?.effectiveness||null})),stocks:I.getSettings().stocks||{
}}},maybeSend(e){if(this.choice()!==`yes`||!e?.profile||!I.isHome())return;let t=I.closedDay();b.get(p.NS+`insights_sent`,``)!==t&&[`news`,`seen`].includes(I.resetAt(t).src)&&(b.set(p.NS+`insights_sent`,t),w.call(`/v1/insights`,{op:`send`,day:t,snapshot:this.snapshot(e)}).catch(e=>{b.set(p.NS+`insights_sent`,``),console.warn(`[TCM] Help improve TCM: send failed`,e?.msg||e)}))},market(e){if(this.choice()!==`yes`||!e)return null;
let t=(b.get(p.NS+`market_cache`,{})||{})[e];return(!t||Date.now()-t.at>216e5)&&!this._mkBusy&&(this._mkBusy=1,w.call(`/v1/insights`,{op:`market`,type:e}).then(t=>{let n=b.get(p.NS+`market_cache`,{})||{};n[e]={at:Date.now(),data:t},b.set(p.NS+`market_cache`,n),X._currentTab===`stock`&&X._stockSubTab===`experiments`&&X._renderTab(`stock`)}).catch(()=>{}).finally(()=>{this._mkBusy=0})),t?t.data:null}
,set(e){return this._setChoice(e?`yes`:`no`),b.set(p.NS+`insights_sent`,``),e?(X.state&&this.maybeSend(X.state),Promise.resolve()):w.call(`/v1/insights`,{op:`delete`}).catch(()=>{})},WHAT:`<ul class="tcm-set-list u-m-6-0-8"><li><strong>Sent once a day:</strong> company type, stars, income, ad budget, popularity, efficiency, environment, stock prices and sales, and your roster&rsquo;s positions, wages, working stats and EE.</li><li><strong>Never sent:</strong> names, player or company IDs, messages or any API key.</li><li><strong>Used for:</strong> making SCM&rsquo;s advice and benchmarks better for everyone. Kept 90 days, and deleted when you turn this off.</li></ul>`,
promptHtml(){return this.choice()||!C.isActive()?``:`<div id="tcm-insights-ask" class="tcm-set-card u-bdc-rgba-96-165-250-0_45 u-mb-10">
<h4>Help improve SCM?</h4>
<p class="sub u-mb-4">Share an anonymous daily snapshot of your company so SCM&rsquo;s advice gets better for everyone. It&rsquo;s optional: saying no changes nothing.</p>
<details class="tcm-set-more u-mt-4 u-pt-4"><summary>What exactly is sent</summary>${this.WHAT}</details>
<div class="tcm-set-row u-mt-8"><button class="tcm-btn green" id="tcm-insights-yes">Yes, share anonymously</button><button class="tcm-btn" id="tcm-insights-no">No thanks</button></div>
</div>`},attachPrompt(){let e=e=>{this.set(e),document.getElementById(`tcm-insights-ask`)?.remove()};document.getElementById(`tcm-insights-yes`)?.addEventListener(`click`,()=>e(!0)),document.getElementById(`tcm-insights-no`)?.addEventListener(`click`,()=>e(!1))}},I={CO_KEYS:`trained_log.processed_log_ids.last_log_sync_ts.train_log_sync_error.train_refill.snapshots.ee_snapshots.ranking_cache.ranking_fetch_error.benchmark_cache_v2.benchmark_partial.bench_partial_rosters.train_sales.paid_contracts.rotation.day_costs.costs_locked.company_day.stock_perf.price_history.price_experiment_history.active_price_experiment.tax_collection.weekly_targets.schedule_config.schedule_overrides.manual_schedule_queue.manual_schedule_log.weekly_template.overrides.rec_dismissed.rec_snooze.wageMultipliers.wageExcluded.salary_custom.merit_rate_overrides.merit_salary_rate.global_wage_mult.max_salary.train_profiles.train_pos_snapshots.role_planner_cfg.last_known_stars.star_promo_pending.is_director.eerank_selected_pos.opt_bench_cat.reset_backfill_v1.train_days_v1.state_cache.recalc_rot_start.co_settings.weekly_schedule_monday.stock_sold_reset_flag.train_bank.missed_trains.ad_days.inactive_pay`.split(`.`),
CO_PREFIXES:[`bench_rosters_`,`star_promo_dismissed_`,`addiction_notif_`],CO_SETTINGS:[`rotationMode`,`templateModeEnabled`,`trainProfilesOn`,`settlingInDays`,`inactiveThreshold`,`inactiveReplaceThreshold`,`addictionThreshold`,`lowStockThresholdDays`,`contractsInNet`,`benchSelectedCat`,`benchSameSize`,`excludeInactive`,`contractPick`],_co:null,_isCo(e){return this.CO_KEYS.includes(e)||e!==`addiction_notif_enabled`&&this.CO_PREFIXES.some(t=>e.startsWith(t))}
,nk(e){return p.NS+(this._isCo(e)?`c`+this.coId()+`_`:``)+e},lsk(e){return e+`_`+this.coId()},coId(){if(this._co==null){let e=this.homeCo(),t=String(this.get(`active_co`,``)||``),n=/companies\.php|joblist\.php/.test(location.pathname);this._co=!n&&t&&this.getCompanies().some(e=>e.co===t)?t:e,this._migrateNs(this._co)}return this._co},setCo(e){this._co=String(e||``),this._migrateNs(this._co)},getCompanies(){
return this.get(`companies`,[])},homeCo(){return String(this.get(`home_company`,``)||this.get(`last_company_id`,``)||``)},isHome(){return this.coId()===this.homeCo()},extraCo(){let e=this.coId(),t=e&&e!==this.homeCo()?this.getCompanies().find(t=>t.co===e):null;return t?{...t,key:atob(t.key)}:null},updateCompany(e,t){this.set(`companies`,this.getCompanies().map(n=>n.co===e?{...n,...t}:n))},removeCompany(e){
if(e=String(e),e&&e!==this.homeCo()){for(let t of b.keys())t.startsWith(p.NS+`c`+e+`_`)&&b.del(t);try{localStorage.removeItem(`TCM_snapshots_mirror_`+e)}catch{}b.del(`TCM_low_stock_cache_`+e),b.del(p.NS+`bg_fetch_`+e),Q.deleteCompanyStock(e).catch(()=>{}),this.set(`companies`,this.getCompanies().filter(t=>t.co!==e)),String(this.get(`active_co`,``))===e&&this.set(`active_co`,this.homeCo())}},inCompany(e,
t){let n=this._co,r=this._inCo;this._co=String(e),this._inCo=!0;try{let e=t();if(e&&typeof e.then==`function`)throw Error(`inCompany needs a synchronous function`);return e}finally{this._co=n,this._inCo=r}},_coWriteOk(){let e=this.coId();if(!e)return!1;if(this._inCo)return!0;let t=``;try{t=String(X.state?.profile?.ID||``)}catch{}return!t||t===e},_migrateNs(e){if(!e||this.get(`co_ns_v1`,!1))return;let t=p.NS,
n=b.keys(),r=(e,n,r)=>{let i=t+`c`+e+`_`+n;r!=null&&b.get(i,null)==null&&b.set(i,r)};for(let i of n)i.startsWith(t)&&this._isCo(i.slice(t.length))&&r(e,i.slice(t.length),b.get(i,null));for(let e of n)if(e.startsWith(t+`co_stash_`)){let n=null;try{n=JSON.parse(b.get(e,`null`))}catch{}for(let[i,a]of Object.entries(n||{}))a!=null&&this._isCo(i)&&r(e.slice((t+`co_stash_`).length),i,JSON.stringify(a))}let i=null;
try{i=JSON.parse(b.get(t+`settings`,`null`))}catch{}let a={};for(let e of this.CO_SETTINGS)i&&e in i&&(a[e]=i[e]);r(e,`co_settings`,JSON.stringify(a));try{let t=localStorage.getItem(`TCM_snapshots_mirror`);t&&localStorage.getItem(`TCM_snapshots_mirror_`+e)==null&&localStorage.setItem(`TCM_snapshots_mirror_`+e,t)}catch{}b.set(t+`co_ns_v1`,`true`)},get(e,t=null){try{let n=b.get(this.nk(e),null);if(n===null)return t;
let r=JSON.parse(n);return r===null?t:r}catch{return t}},set(e,t){if(this._isCo(e)&&!this._coWriteOk())console.error(`[TCM Storage.set] refused "${e}": company ${this.coId()||`unknown`} is not the company on screen`);else try{let n=JSON.stringify(t);b.set(this.nk(e),n),T.touch(e,t)}catch(n){console.error(`[TCM Storage.set] FAILED key="${e}" size≈${Math.round(JSON.stringify(t||``).length/1024)}KB — ${n.message||n}`)}
},getApiKey(){let e=b.get(p.NS+`apiKey`,``);if(!e)return``;try{return atob(e)}catch{return b.set(p.NS+`apiKey`,btoa(e)),e}},setApiKey(e){b.set(p.NS+`apiKey`,btoa(e)),b.set(p.NS+`my_torn_id`,``),b.set(p.NS+`companyKey`,``),b.set(I.nk(`state_cache`),``),this.set(`is_director`,null)},getCompanyKey(){let e=b.get(p.NS+`companyKey`,``);if(!e)return``;try{return atob(e)}catch{return``}},setCompanyKey(e){b.set(p.NS+`companyKey`,
e?btoa(e):``)},fullReset(){try{b.keys().forEach(e=>{(e.startsWith(p.NS)||e===`TCM_last_api_ts`)&&b.del(e)})}catch(e){console.warn(`[TCM] Full reset failed:`,e)}if(b._db?.close(),b._db=null,typeof indexedDB>`u`){location.reload();return}let e=indexedDB.deleteDatabase(`scm-store`);e.onsuccess=e.onerror=e.onblocked=()=>location.reload()},getSettings(){let e=/Android|iPhone|iPad|iPod|TornPDA/i.test(navigator.userAgent)||window.innerWidth<=520,
t=this.get(`settings`,{benchSameSize:!1,panels:{health:!0,financial:!0,recommendations:!0,optimizer:!0,special:!0,rotation:!0,training:!0,projections:!0,monthly:!0,accuracy:!1},rotationMode:`priority`,syncSheets:{finance:!0,trains:!0,contracts:!0,tax:!0,stock:!0},pageRestriction:`everywhere`,weights:{Wg:.25,Wv:.25,Wa:.25,Wp:.25},uiX:20,uiY:80,uiW:600,uiH:null,pinned:!1,minimized:e,theme:`dark`}),n=this.get(`co_settings`,
{}),r={rotationMode:`priority`,benchSameSize:!1};for(let e of this.CO_SETTINGS)e in n?t[e]=n[e]:e in r?t[e]=r[e]:delete t[e];return t},saveSettings(e){let t={},n={},r=this.getSettings(),i=e=>JSON.stringify(Object.entries(e||{}).filter(([e])=>!T.DEVICE_SETTINGS.includes(e)&&!this.CO_SETTINGS.includes(e)));for(let i of this.CO_SETTINGS)i in e&&(t[i]=e[i]),i in r&&(n[i]=r[i]);this.coId()&&JSON.stringify(t)!==JSON.stringify(n)&&this.set(`co_settings`,
t),i(e)===i(this.get(`settings`,null))?b.set(this.nk(`settings`),JSON.stringify(e)):this.set(`settings`,e)},getPageRestriction(){let e=``;try{e=localStorage.getItem(`TCM_page_restriction`)||``}catch{}let t=b.get(p.NS+`page_restriction`,``);return e||t||this.getSettings().pageRestriction||`everywhere`},pageAllowed(){return this.getPageRestriction()!==`company_only`||/companies\.php|jobs\.php/.test(location.href)}
,setPageRestriction(e){try{localStorage.setItem(`TCM_page_restriction`,e)}catch{}b.set(p.NS+`page_restriction`,e);let t=this.getSettings();t.pageRestriction=e,this.saveSettings(t)},getRankingCache(){return this.get(`ranking_cache`,null)},saveRankingCache(e){this.set(`ranking_cache`,e)},getWageMultipliers(){return this.get(`wageMultipliers`,{})},saveWageMultipliers(e){this.set(`wageMultipliers`,e)},
getMeritRates(){return this.get(`merit_rate_overrides`,{})},saveMeritRates(e){this.set(`merit_rate_overrides`,e)},empMeritRate(e){let t=this.getMeritRates()[e];return t==null?Number(this.get(`merit_salary_rate`,0))||0:Number(t)},getMaxSalary(){return Number(this.get(`max_salary`,0))||0},getWageExcluded(){return this.get(`wageExcluded`,[])},saveWageExcluded(e){this.set(`wageExcluded`,e)},getSalaryCustom(){
return this.get(`salary_custom`,{})},saveSalaryCustom(e){this.set(`salary_custom`,e)},getTrainProfiles(){return this.get(`train_profiles`,{})},activeTrainProfiles(){return this.getSettings().trainProfilesOn===!0?this.getTrainProfiles():{}},getTrainSnapshots(){return this.get(`train_pos_snapshots`,{})},saveTrainSnapshot(e,t,n){let r=this.getTrainSnapshots();!r[e]&&t&&(r[e]={val:String(t),name:n||``,
ts:Date.now()},this.set(`train_pos_snapshots`,r))},clearTrainSnapshot(e){let t=this.getTrainSnapshots();t[e]&&(delete t[e],this.set(`train_pos_snapshots`,t))},saveTrainProfiles(e){this.set(`train_profiles`,e)},reservedLeft(e){let t=this.tornDayStart(),n=this.getTrainedLog();return e.reduce((e,r)=>{let i=new Set((n[r.buyerEmpId]||[]).filter(e=>e.ts&&e.ts>=t).map(e=>e._logId||e.ts)).size;return e+Math.max(0,
(r.dailyReservation||0)-i)},0)},profilePosition(e,t,n){if(!t?.pri)return null;let r=Y.positions(e);if(!r)return null;let i=Object.entries(r).filter(([,e])=>e.primary===t.pri);if(!i.length)return null;let a=t.sec?i.filter(([,e])=>e.secondary===t.sec):[],o=(e,t)=>t[1].priGain-e[1].priGain||t[1].secGain-e[1].secGain,s=[...a.sort(o),...i.filter(e=>!a.includes(e)).sort(o)],c=n?s.find(([e])=>n(e)):s[0];return c?c[0]:null}
,empPageOn(e){return(this.getSettings().empPage||{})[e]!==!1},getRotation(){return this.get(`rotation`,{queue:[],pointer:0,excluded:[],startDate:``,joinDates:{},resetDates:{}})},saveRotation(e){this.set(`rotation`,e)},trainExclSet(e){let t=new Set(this.getRotation().excluded||[]);if(this.getSettings().excludeInactive)for(let[n,r]of Object.entries(e||X.state?.employees||{}))j(r)&&t.add(String(n));return t}
,syncInactivePause(e,t){let n=this.getRotation(),r=!!this.getSettings().excludeInactive,i=new Set(n.excluded||[]),a=Object.keys(e||{}).filter(n=>e[n].position!==`Director`&&String(n)!==String(t||``)&&!i.has(n)),o=t=>r&&j(e[t]);if(!a.some(o)&&!Object.keys(n.paused||{}).length)return;let s=JSON.stringify([n.paused||{},n.credit||{}]),c=a.filter(e=>!o(e)),l=this.rotationScores(c),u=c.length?c.reduce((e,
t)=>e+(l[t]||0),0)/c.length:0;a.forEach(e=>M(n,e,u,o(e)));for(let t of Object.keys(n.paused||{}))e[t]||delete n.paused[t];JSON.stringify([n.paused||{},n.credit||{}])!==s&&this.saveRotation(n)},noteAdBudget(e){let t=this.get(`ad_days`,{}),n=this.trainToday();t[n]!==e&&(t[n]=e,this.set(`ad_days`,Object.fromEntries(Object.keys(t).sort().slice(-400).map(e=>[e,t[e]]))))},noteTrainBank(e,t,n,r=Date.now()){
let i=this.get(`company_day`,null),a=this.get(`train_bank`,null);if(a&&i?.day&&i.day!==e&&r-a.at<936e5){let e=this.resetFloor(r),t=a.at<e?this.getTrainedInWindow(a.at,e).length:0,n=this.get(`missed_trains`,{});n[new Date(e).toISOString().slice(0,10)]=k(Math.max(0,a.left-t),a.gain),this.set(`missed_trains`,Object.fromEntries(Object.keys(n).sort().slice(-400).map(e=>[e,n[e]])))}t!=null&&this.set(`train_bank`,
{left:t,gain:n,at:r})},resetRotation(e){let t=this.getRotation();t.queue=[...e||[]],t.pointer=0,t.startDate=this.trainToday(),t.resetDates={},this.saveRotation(t)},daysSinceStart(e){return e?Math.max(1,Math.round((Date.parse(this.trainToday())-Date.parse(e))/864e5)+1):1},getTrainQueue(e,t,n,r,i,a){let o=this.getRotation(),s=this.trainToday(),c=this.tornDayStart(),l=this.getTrainedLog(),u=e=>{let t=new Set;
return(l[e]||[]).filter(e=>{if(!e.ts||e.ts<c)return!1;let n=e._logId||e.ts;return!t.has(n)&&(t.add(n),!0)}).length},d=new Set(I.runningSales().filter(e=>e.active!==!1&&!e.includeInRotation).map(e=>e.buyerEmpId)),f=Object.entries(e||{}).filter(([t,n])=>n.position!==`Director`&&String(t)!==String(r||``)&&!this.trainExclSet(e).has(t)&&!d.has(t)&&(n.days_in_company==null||n.days_in_company>=(I.getSettings().settlingInDays??3))).map(([e,
t])=>({id:e,name:t.name,wsEff:t.effectiveness?.working_stats||0,totalEff:t.effectiveness?.total||t.effectiveness?.working_stats||0,emp:t}));if(!f.length||!t)return{today:[],queue:o,active:f,stats:{fairnessScore:100,maxDebt:0,minDebt:0,cycleDays:0}};let p=JSON.stringify(o),m=new Set(f.map(e=>e.id));o.queue=o.queue.filter(e=>m.has(e)),o.joinDates||={},o.resetDates||={},o.settlingHandled||={};let h=t=>!!(e||{
})[t];for(let e of[`joinDates`,`resetDates`,`settlingHandled`])for(let t of Object.keys(o[e]))h(t)||delete o[e][t];for(let{id:e,emp:t}of f)if(!o.queue.includes(e)&&(o.queue.push(e),!o.joinDates[e])){let n=t?.days_in_company,r=n!=null&&n>=0&&n<3650?this.shiftDate(s,-n):s;o.joinDates[e]=r>(o.startDate||s)?r:o.startDate||s}if(!o.startDate){let e=this.getTrainedLog(),t=s;for(let n of Object.values(e))for(let e of n)e.date<t&&(t=e.date);
o.startDate=t}let g=I.getSettings().settlingInDays??3;for(let{id:e,emp:t}of f){if(o.resetDates[e]||o.settlingHandled[e])continue;o.settlingHandled[e]=!0;let n=t?.days_in_company;if(n==null||n>=this.daysSinceStart(o.startDate||s))continue;let r=this.shiftDate(s,-Math.max(0,n-g));r>(o.startDate||``)&&(o.resetDates[e]=r)}JSON.stringify(o)!==p&&this.saveRotation(o);let _=f.length,v=[],y={fairnessScore:100,
maxDebt:0,minDebt:0,cycleDays:0};if(n===`priority`){let e=[...f].sort((e,t)=>{let n=e=>{let t=e.emp,n=e.wsEff,r=e.totalEff,i=a?Y.positions(a):null;if(i){let e=q.resolve(t.position,i);if(e){let i=e.data,a={man:`manual_labor`,int:`intelligence`,end:`endurance`},o=K.trainsToNextTier(n,t[a[i.primary]]||0,i.priReq,t[a[i.secondary]]||0,i.secReq,r,i.priGain,i.secGain);return o===null?999:o.trains}}let o=[50,
100,150,200].find(e=>e>r);return o?Math.ceil((o-r)/37):999},r=n(e),i=n(t);return r===i?e.wsEff-t.wsEff:r-i}),n=Math.max(0,t),r=Math.min(n>0?n<5?1:2:0,e.length),i=r>0?Math.floor(n/r):0,o=r>0?n%r:0;v=e.map((e,t)=>{let n=u(e.id),a=(t<r?i+ +(t<o):0)+n,s=a>0,c=s&&n>=a;return{empId:e.id,name:e.name,planned:a,logged:n,done:c,scheduled:s,wsEff:e.wsEff,totalEff:e.totalEff,debt:0,expected:a,actualTotal:n,isNext:!1}
})}else{let e=this.rotationScores(f.map(e=>e.id)),n=f.map(t=>({...t,actual:e[t.id]||0,inSettling:!1})),r=n.length?n.reduce((e,t)=>e+t.actual,0)/n.length:0,i={};for(let e of n)i[e.id]=0;let a=(e,t)=>e.actual+i[e.id]-(t.actual+i[t.id])||e.totalEff-t.totalEff;if(I.getSettings().concentratedRotation&&t>0&&n.length>0)i[[...n].sort(a)[0].id]=t;else{let e=[...n];for(let n=0;n<t&&e.length;n++)e.sort(a),i[e[0].id]+=1}
v=n.map(e=>{let t=u(e.id),n=(i[e.id]||0)+t,a=n>0,o=a&&t>=n;return{empId:e.id,name:e.name,planned:n,logged:t,done:o,scheduled:a,wsEff:e.wsEff,totalEff:e.totalEff,debt:r-e.actual,expected:r,actualTotal:e.actual,isNext:!1,inSettling:!1}}).sort((e,t)=>t.planned-t.logged-(e.planned-e.logged)||t.debt-e.debt);let o=n.map(e=>e.actual),s=o.length?Math.max(...o):0,c=o.length?Math.min(...o):0,l=Math.max(0,s-c);
y={fairnessScore:Math.max(0,Math.min(100,Math.round(100-l*2))),maxDebt:Number((s-r).toFixed(2)),minDebt:Number((c-r).toFixed(2)),cycleDays:0,startDate:null}}let b=I.getScheduleConfig();if(b.enabled&&v.length>1){let e=I.getScheduleOverrides(),n=b.cycleDays||7,r=b.cycleStartDate||o.startDate||s,i=_>0?t/_*n:0;if(v=v.map(t=>{let a=e[t.empId]||{};if(a.locked)return{...t,_schedDev:0};let o=a.trainsPerCycle??i,
s=I.getScheduleDeviation(t.empId,o,r,n);return{...t,_schedDev:s.deviation,_schedExpected:s.expected,_schedActual:s.actual}}),b.mode===`strict`){let n=v.filter(t=>!e[t.empId]?.locked),r={};n.forEach(e=>{r[e.empId]=0});for(let e=0;e<t;e++)n.sort((e,t)=>{let n=(e._schedDev||0)-r[e.empId],i=(t._schedDev||0)-r[t.empId];return Math.abs(i-n)>.001?i-n:(e._schedActual||0)-(t._schedActual||0)}),n.length>0&&(r[n[0].empId]+=1);
v=v.map(t=>{if(e[t.empId]?.locked)return{...t,planned:0,scheduled:!1,done:!1};let n=r[t.empId]??0,i=u(t.empId);return{...t,planned:n,logged:i,done:n>0&&i>=n,scheduled:n>0}}).sort((e,t)=>t.planned-e.planned||(t._schedDev||0)-(e._schedDev||0))}else v=v.sort((e,t)=>{if(t.planned!==e.planned)return t.planned-e.planned;let n=(t._schedDev||0)-(e._schedDev||0);return Math.abs(n)>.1?n:(t.debt||0)-(e.debt||0)}
)}let x=!1;return v.forEach(e=>{!x&&e.scheduled&&!e.done?(e.isNext=!0,x=!0):e.isNext=!1}),{today:v,queue:o,active:f,stats:y}},getConcentratedForecast(e,t,n,r){this.getRotation(),this.trainToday();let i=new Set(I.runningSales().filter(e=>e.active!==!1&&!e.includeInRotation).map(e=>e.buyerEmpId)),a=Object.entries(e||{}).filter(([n,r])=>r.position!==`Director`&&String(n)!==String(t||``)&&!this.trainExclSet(e).has(n)&&!i.has(n)&&(r.days_in_company==null||r.days_in_company>=(I.getSettings().settlingInDays??3))).map(([e,
t])=>({id:e,name:t.name,totalEff:t.effectiveness?.total||t.effectiveness?.working_stats||0}));if(!a.length||n<=0)return[];let o=this.rotationScores(a.map(e=>e.id)),s=a.map(e=>({...e,actual:o[e.id]||0})),c=[];for(let e=0;e<r;e++){s.sort((e,t)=>e.actual-t.actual||e.totalEff-t.totalEff);let e=s[0];c.push({empId:e.id,name:e.name}),e.actual+=n}return c},getSnapshots(){let e=this.get(`snapshots`,null);if(e!==null)return e;
try{let e=localStorage.getItem(I.lsk(`TCM_snapshots_mirror`));if(e){let t=JSON.parse(e);if(Array.isArray(t)&&t.length)return console.log(`[TCM] Restored ${t.length} snapshots from localStorage mirror.`),this.set(`snapshots`,t),t}}catch{}return[]},getEESnapshots(){return this.get(`ee_snapshots`,[])},saveEESnapshot(e){let t=this.getEESnapshots(),n=t.findIndex(t=>t.date===e.date);n>=0?t[n]=e:t.push(e),
t.length>400&&t.splice(0,t.length-400),this.set(`ee_snapshots`,t)},buildEESnapshot(e,t){let n=String(t||``),r=I.getSettings().inactiveThreshold??p.INACTIVE_WARN_DAYS,i={};return Object.entries(e||{}).filter(([e,t])=>t.position!==`Director`&&String(e)!==n).forEach(([e,t])=>{let n=t.effectiveness?.working_stats||0,a=t.effectiveness?.merits||0,o=t.effectiveness?.settled_in||0,s=t.effectiveness?.management||0,
c=t.effectiveness?.addiction||0,l=n+a+o+s,u=Math.floor(K.daysSince(t.last_action?.timestamp)||0);i[e]={name:t.name,position:t.position,wage:t.wage,wsEE:n,merits:a,settledIn:o,mgmt:s,addiction:c,totalEx:l,totalIncl:t.effectiveness?.total||l+c,inactiveDays:u,inactive:u>=r}}),{date:this.trainToday(),employees:i}},saveSnapshot(e){let t=this.getSnapshots(),n=t.findIndex(t=>t.date===e.date);if(n>=0){if(new Date().toISOString().slice(0,
10)!==e.date)return;t[n]=e}else t.push(e);t.length>365&&t.splice(0,t.length-365),this.set(`snapshots`,t);try{localStorage.setItem(I.lsk(`TCM_snapshots_mirror`),JSON.stringify(t))}catch{}},fixSnapshotDates(){let e=this.getSnapshots(),t=[],n=[],r=e.map(e=>{if(!e.ts)return n.push(e.date),e;if(new Date(e.ts).getUTCHours()>=18)return e;let r=new Date(e.date+`T00:00:00Z`);r.setUTCDate(r.getUTCDate()-1);let i=r.toISOString().slice(0,
10);return t.push(`${e.date} -> ${i}`),{...e,date:i}}),i={};r.forEach(e=>{(!i[e.date]||(e.ts||0)>(i[e.date].ts||0))&&(i[e.date]=e)});let a=r.length-Object.keys(i).length,o=Object.values(i).sort((e,t)=>e.date<t.date?-1:1);this.set(`snapshots`,o);try{localStorage.setItem(I.lsk(`TCM_snapshots_mirror`),JSON.stringify(o))}catch{}return console.log(`[TCM] Snapshot date migration: ${t.length} shifted, ${a} collision(s) resolved (kept later capture), ${n.length} skipped (no timestamp).`),
t.length&&console.log(`[TCM] Shifted:`,t),n.length&&console.log(`[TCM] Skipped (no ts, left as-is):`,n),{shifted:t.length,collisions:a,skipped:n.length,total:o.length}},getTrainedLog(){return this.get(`trained_log`,{})},getProcessedLogIds(){return this.get(`processed_log_ids`,[])},saveProcessedLogIds(e){this.set(`processed_log_ids`,e)},trimStorage(){try{let e=15552e6,t=Date.now(),n=this.get(`trained_log`,
{}),r=!1,i=this.getRotation().startDate||``;for(let a of Object.keys(n)){let o=n[a].length;n[a]=n[a].filter(n=>!n.date||i&&n.date>=i?!0:t-new Date(n.date+`T00:00:00Z`).getTime()<e),n[a].length!==o&&(r=!0),n[a].length||(delete n[a],r=!0)}r&&this.set(`trained_log`,n);let a=this.get(`snapshots`,null);if(Array.isArray(a)){let n=new Date(t-e).toISOString().slice(0,10),r=a.filter(e=>(e.date||``)>=n);if(r.length!==a.length){
this.set(`snapshots`,r);try{localStorage.setItem(I.lsk(`TCM_snapshots_mirror`),JSON.stringify(r))}catch{}}}let o=this.get(`processed_log_ids`,[]);o.length>1e3&&this.set(`processed_log_ids`,o.slice(-1e3)),console.log(`[TCM] Storage trim complete.`)}catch(e){console.warn(`[TCM] Storage trim error:`,e)}},wipeCompanyData(){this.set(`trained_log`,{}),this.saveProcessedLogIds([]),this.set(`last_log_sync_ts`,
0),this.set(`benchmark_cache_v2`,{}),this.clearBenchmarkPartial(),this.set(`snapshots`,[]),this.set(`ranking_cache`,null),this.saveTrainSales([]),this.set(`paid_contracts`,[]),this.set(`day_costs`,null),this.set(`costs_locked`,null),this.set(`company_day`,null);try{localStorage.removeItem(I.lsk(`TCM_snapshots_mirror`))}catch{}b.set(I.lsk(`TCM_low_stock_cache`),``);let e=this.getRotation();e.startDate=``,
e.queue=[],e.joinDates={},e.resetDates={},e.settlingHandled={},this.saveRotation(e)},getRosterBackups(){return this.get(`roster_backups`,[])||[]},saveRosterBackup(e){let t=this.getRosterBackups();t.unshift(e),this.set(`roster_backups`,t.slice(0,15))},deleteRosterBackup(e){this.set(`roster_backups`,this.getRosterBackups().filter(t=>t.id!==e))},renameRosterBackup(e,t){this.set(`roster_backups`,this.getRosterBackups().map(n=>n.id===e?{
...n,label:t}:n))},getRosterSources(){return this.get(`roster_sources`,{})||{}},saveRosterSource(e){let t=this.getRosterSources();t[String(e.id)]=e;let n=Object.keys(t);n.length>20&&(n.sort((e,n)=>(t[e].ts||0)-(t[n].ts||0)),n.slice(0,n.length-20).forEach(e=>delete t[e])),this.set(`roster_sources`,t)},deleteRosterSource(e){let t=this.getRosterSources();delete t[String(e)],this.set(`roster_sources`,t)}
,buildSavedSourceCache(e){let t=this.getRosterSources(),n={},r=0;return(e||[]).forEach(e=>{let i=t[String(e)];i&&(n[String(e)]=i.employees||{},r=Math.max(r,i.ts||0))}),Object.keys(n).length?{ts:r,companyData:n}:null},getLastCompanyId(){return this.get(`last_company_id`,null)},setLastCompanyId(e){this.set(`last_company_id`,String(e||``))},getIsDirector(){return this.get(`is_director`,null)},setIsDirector(e){
this.set(`is_director`,e)},getKnownEmployeeNames(){return this.get(`known_employee_names`,{})},rememberEmployeeNames(e){let t=this.getKnownEmployeeNames(),n=!1;for(let[r,i]of Object.entries(e||{}))i&&t[r]!==i&&(t[r]=i,n=!0);n&&this.set(`known_employee_names`,t)},getLastLogSyncTs(){return this.get(`last_log_sync_ts`,0)},setLastLogSyncTs(e){this.set(`last_log_sync_ts`,e||Date.now())},getTrainLogSyncError(){
return this.get(`train_log_sync_error`,null)},setTrainLogSyncError(e){this.set(`train_log_sync_error`,e||null)},importUserTrainingLog(e,t,n,r,i){let a=[];if(!e?.log||(Array.isArray(e.log)?a=e.log:typeof e.log==`object`&&(a=Object.values(e.log)),!a.length))return 0;let o=this.getProcessedLogIds(),s=new Set(o),c=this.getTrainedLog(),l=this.getKnownEmployeeNames(),u=r?String(r):null,d=0;for(let e of a){
let t=String(e.id||``),r=String(e.data?.receiver||``);if(!r||t&&s.has(t))continue;if(u&&String(e.data?.company||``)!==u){console.log(`[TCM] import skipped (company mismatch): log`,t,`entry company =`,e.data?.company,`expected`,u);continue}let a=(c[r]||[]).find(e=>e.name),o=n&&n[r]||e.data?.receiver_name||a?.name||l[r]||`Employee #${r}`,f=e.timestamp,p=null,m=e.data?.working_stats_received||``;if(m){
let e=m.split(`,`);p={man:parseInt(e[0])||0,int:parseInt(e[1])||0,end:parseInt(e[2])||0}}let h=p?{...p,_logId:t}:t?{_logId:t}:null,g=this.logTrained(r,o,f,h,i?.[r],c);t&&s.add(t),g&&d++}let f=a.filter(e=>!u||String(e.data?.company||``)===u).reduce((e,t)=>Math.min(e,t.timestamp||1/0),1/0)*1e3;return this.dropUnconfirmedTrains(c,Date.now(),Math.max(f,Date.now()-6048e5)),this.set(`trained_log`,c),this.saveProcessedLogIds([...s].slice(-500)),
d},dropUnconfirmedTrains(e,t=Date.now(),n=t-864e5){let r=e=>{let t=e%864e5-432e5;return t>=0&&t<1e4},i=0;for(let a of Object.keys(e)){let o=e[a].filter(e=>!(e.ts&&!e._logId&&!e.stats&&!r(e.ts)&&e.ts<t-36e4&&e.ts>n));i+=e[a].length-o.length,e[a]=o}return i&&console.log(`[TCM] Removed ${i} train(s) that the Torn log never confirmed`),i},logTrained(e,t,n,r,i,a){let o=a||this.getTrainedLog(),s=!1,c=this.trainDay(n?n*1e3:Date.now());
if(o[e]||(o[e]=[]),n){let a=n*1e3,l=r?._logId||null,u=l?o[e].find(e=>e._logId===l)||o[e].filter(e=>!e._logId&&!e.stats&&e.date===c&&Math.abs(e.ts-a)<=3e4).sort((e,t)=>Math.abs(e.ts-a)-Math.abs(t.ts-a))[0]:o[e].find(e=>e.date===c&&e.ts===a);if(u)l&&!u._logId&&(u._logId=l,r&&!u.stats&&(u.stats=r),i&&!u.pos&&(u.pos=i));else{let n={date:c,ts:a,name:t};r&&(n.stats=r,l&&(n._logId=l)),i&&(n.pos=i),o[e].push(n),
s=!0}}else o[e].push({date:c,name:t||``,...i?{pos:i}:{}}),s=!0;return s&&o[e].length>365&&this._capEmpLog(o,e),a||this.set(`trained_log`,o),s},_capEmpLog(e,t){let n=e[t],r=e=>e.ts||new Date((e.date||`1970-01-01`)+`T00:00:00Z`).getTime();n.sort((e,t)=>r(e)-r(t));let i=this.getRotation().startDate||``,a=n.length-365,o=0;for(;a>0&&o<n.length&&!(i&&(n[o].date||``)>=i);)o++,a--;o&&n.splice(0,o)},getEmpTrainLog(e){
return this.getTrainedLog()[e]||[]},removeTrainedEntry(e,t,n){let r=this.getTrainedLog();if(!r[e])return 0;let i=new Set,a=[];r[e].forEach((e,n)=>{if(e.date!==t||!e.ts)return;let r=e._logId||e.ts;i.has(r)||(i.add(r),a.push(n))}),a.sort((t,n)=>(r[e][n].ts||0)-(r[e][t].ts||0));let o=a.slice(0,Math.max(1,n||1)),s=new Set(o);return r[e]=r[e].filter((e,t)=>!s.has(t)),r[e].length||delete r[e],this.set(`trained_log`,
r),o.length},resetFloor(e=Date.now()){let t=new Date(e),n=Date.UTC(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate(),18,0,0);return e>=n?n:n-864e5},tornDayStart(){return this.resetAt(this.closedDay()).ms},noteCompanyDay(e,t=Date.now()){let n=this.get(`company_day`,null);if(n?.day&&n.day!==e){let r=Math.min(t,Math.max(n.at||0,this.resetFloor(t)));this.set(`company_day`,{...n,day:e,at:t,start:r}),this.noteReset(new Date(r).toISOString().slice(0,
10),r,`seen`)&&this.relabelTrains(r)}else this.set(`company_day`,{...n,day:e,at:t,start:n?.day===e?n.start??null:null})},resetAt(e){let t=this.get(`company_day`,null),n=t?.resets?.[e],r=Date.parse(e+`T18:00:00Z`);return n?typeof n==`number`?{ms:n,src:`seen`}:n:t?.start!=null&&t.start<r&&t.at>=r&&t.at<r+72e5?{ms:r+72e5,src:`pending`}:{ms:r,src:`fallback`}},noteReset(e,t,n){let r=this.get(`company_day`,
null)||{},i={...r.resets||{}},a=i[e],o=typeof a==`number`?{ms:a,src:`seen`}:a,s={news:2,seen:1};if(o&&(s[o.src]>s[n]||o.src===n&&o.ms<=t))return!1;i[e]={ms:t,src:n};for(let e of Object.keys(i).sort().slice(0,-120))delete i[e];return this.set(`company_day`,{...r,resets:i}),!0},noteReports(e){for(let t of e||[]){let e=t.ts*1e3;this.noteReset(new Date(e).toISOString().slice(0,10),e,`news`)&&this.relabelTrains(e)}
},contractRows(e,t){let n=e=>+e.slice(8,10)+`/`+ +e.slice(5,7),r=(t[e.buyerEmpId]||[]).filter(t=>t.date>=e.startDate).sort((e,t)=>(e.ts||0)-(t.ts||0)||e.date.localeCompare(t.date));return[[`Note`,`A company day runs from one daily reset to the next (about 18:08 TCT). Trains after the reset count for the next day.`],[],[`Employee`,`Train time (TCT)`,`Counted for`,`After reset`,`Used Train Value`],...r.map(t=>{
let r=t.ts?new Date(t.ts).toISOString().slice(0,10):null,i=r&&r<t.date?this.resetAt(r).src===`fallback`?`yes (18:00 used, reset not seen)`:`yes`:``;return[e.buyerName,r?n(r)+` `+new Date(t.ts).toISOString().slice(11,16):``,n(t.date),i,e.pricePerTrain]}),[`TOTAL`,``,``,``,r.length*e.pricePerTrain]]},relabelTrains(e,t=108e5){let n=this.getTrainedLog(),r=!1;for(let i of Object.values(n))for(let n of i||[]){
if(!n?.ts||e!=null&&Math.abs(n.ts-e)>t)continue;let i=this.trainDay(n.ts);n.date!==i&&(n.date=i,r=!0)}r&&this.set(`trained_log`,n)},shiftDate(e,t){return new Date(Date.parse(e+`T12:00:00Z`)+t*864e5).toISOString().slice(0,10)},trainDay(e){let t=new Date(e).toISOString().slice(0,10);return e>=this.resetAt(t).ms?this.shiftDate(t,1):t},trainToday(){return this.trainDay(Date.now())},closedDay(){return this.shiftDate(this.trainToday(),
-1)},companyWeek(e){return this.shiftDate(e,-((new Date(e+`T12:00:00Z`).getUTCDay()+6)%7))},nextResetAt(){let e=Object.values(this.get(`company_day`,null)?.resets||{}).map(e=>typeof e==`number`?e:e.ms).sort((e,t)=>t-e)[0];return Date.parse(this.trainToday()+`T00:00:00Z`)+(e?e%864e5:648e5)},migrateTrainDays(){if(!this.coId()||this.get(`train_days_v1`,!1))return;let e=this.getTrainedLog();for(let t of Object.values(e))for(let e of t||[])e?.ts&&(e.date=this.trainDay(e.ts));
this.set(`trained_log`,e),this.set(`train_days_v1`,!0)},getTrainedOnDate(e){let t=this.getTrainedLog(),n=[];for(let[r,i]of Object.entries(t)){let t=new Set;for(let a of i){if(a.date!==e||!a.ts)continue;let i=a._logId||a.ts;t.has(i)||(t.add(i),n.push({empId:r,...a}))}}return n},getTrainedInWindow(e,t){let n=this.getTrainedLog(),r=[];for(let[i,a]of Object.entries(n)){let n=new Set;for(let o of a){if(!o.ts||o.ts<e||o.ts>=t)continue;
let a=o._logId||o.ts;n.has(a)||(n.add(a),r.push({empId:i,...o}))}}return r},getTodayTrained(){return this.getTrainedOnDate(this.trainToday())},uniqTrains(e){let t=new Set;return(e||[]).filter(e=>{if(!e.ts)return!0;let n=e._logId||e.ts;return!t.has(n)&&(t.add(n),!0)})},trainsByDate(e){let t={};for(let[n,r]of Object.entries(e||{}))for(let e of this.uniqTrains(r))e.ts&&(t[e.date]=t[e.date]||[]).push({
...e,empId:n});return t},contractUsed(e,t){return this.uniqTrains((t[e.buyerEmpId]||[]).filter(t=>t.ts&&t.date>=(e.startDate||``))).length+(e.doneAdjust||0)},getTrainSummary(e){let t=this.getTrainedLog(),n={};for(let[r,i]of Object.entries(t)){let t=e?i.filter(t=>t.date>=e):i,a=this.uniqTrains(t);if(a.length>0){let e=a.reduce((e,t)=>t.date>e.date?t:e,a[0]);n[r]={name:e.name,count:a.length,lastTrained:e.date,
lastTrainedPosition:e.pos||``,entries:a}}}return n},rotationScores(e,t){let n=this.getRotation(),r=n.startDate||``,i=n.resetDates||{},a=this.getTrainedLog(),o=this.getTrainSales().filter(e=>e.buyerEmpId&&!e.deleted&&(e.active===!1||e.includeInRotation)),s={};e.forEach(e=>{let t=new Set;s[e]=(a[e]||[]).filter(e=>{if(!e.ts||!e.date)return!1;let n=e._logId||e.ts;return!t.has(n)&&(t.add(n),!0)}).map(e=>e.date)}
);let c=(e,t,n)=>s[e].filter(e=>(!t||e>=t)&&(!n||e<n)).length,l=(e,t,n)=>o.filter(t=>String(t.buyerEmpId)===String(e)).reduce((r,i)=>{let a=(i.startDate||``)>(t||``)?i.startDate:t,o=c(e,a,n);return r+Math.min(o,i.totalTrains||o)},0),u=e=>i[e]&&i[e]>r?i[e]:r,d=[...e].sort((e,t)=>u(e).localeCompare(u(t))),f={},p={};for(let e of d){let r=u(e),i=d.filter(e=>u(e)<r);f[e]=i.length?i.reduce((e,t)=>e+f[t]+c(t,
u(t),r)-l(t,u(t),r),0)/i.length:0,p[e]=Math.max(0,f[e]+c(e,r,null)-l(e,r,null)+(n.credit?.[e]||0)),t&&(t[e]={trained:c(e,r,null),bought:l(e,r,null),start:f[e]+(n.credit?.[e]||0)})}return p},getEmpAllTimeCount(e,t){let n=(this.getTrainedLog()[e]||[]).filter(e=>e.ts&&(!t||e.date>=t)),r=new Set;return n.filter(e=>{let t=e._logId||e.ts;return!r.has(t)&&(r.add(t),!0)}).length},getTrainSales(){return this.get(`train_sales`,
[])},runningSales(e=!1){let t=this.trainToday(),n=this.getTrainSales().filter(e=>e.active!==!1&&!e.deleted&&R(e,t)),r=e&&this.getSettings().contractPick;return r&&n.some(e=>e.id===r)?n.filter(e=>e.id===r):n},saveTrainSales(e){this.set(`train_sales`,e)},getPaidContracts(){return this.get(`paid_contracts`,[])},savePaidContract(e){let t=this.getPaidContracts();t.push(e),this.set(`paid_contracts`,t)},getOverrides(){
return this.get(`overrides`,{})},benchCacheValid(e,t,n){return!!(e&&e.typeInt===t&&e.sameSize===n)},optBenchChoice(e,t){let n=[`same`,`above`,`top`].filter(n=>{let r=this.getBenchmarkCache(n,t);return!!(r&&r.typeInt===e&&r.companyData&&Object.keys(r.companyData).length)}),r=this.getSettings(),i=[this.get(`opt_bench_cat`,null),$._benchSelectedCat,r.benchSelectedCat].find(e=>n.includes(e))||n[0]||null;
return{avail:n,cat:i,cache:i?this.getBenchmarkCache(i,t):null}},optBenchSelect(e,t,n){if(e.length<2)return``;let r={same:`Same rating`,above:`Next tier up`,top:`Top tier`};return`<select id="${n}" style="margin-left:auto;background:#0d1117;border:1px solid #374151;border-radius:3px;color:#e5e7eb;padding:2px 4px;font-size:11px;">`+e.map(e=>`<option value="${e}" ${e===t?`selected`:``}>${r[e]}</option>`).join(``)+`</select>`}
,getBenchmarkCache(e,t){let n=this.get(`benchmark_cache_v2`,{});if(e!==void 0){let r=e+`_`+(t?`1`:`0`),i=n[r]||n[e]||null;return i?(i.companyData&&Object.keys(i.companyData).length||(i.companyData=this.get(`bench_rosters_`+r,{})),console.log(`[TCM] getBenchmarkCache: key="${r}" companies=${Object.keys(i.companies||{}).length} rosters=${Object.keys(i.companyData||{}).length} age=${Math.round((Date.now()-(i.ts||0))/6e4)}m`),
i):null}let r=Object.entries(n);return r.length?r.sort(([,e],[,t])=>(t.ts||0)-(e.ts||0))[0][1]:null},saveBenchmarkCache(e){let t=this.get(`benchmark_cache_v2`,{}),n=e.filter+`_`+(e.sameSize?`1`:`0`),{companyData:r,...i}=e;t[n]=i,this.set(`benchmark_cache_v2`,t),this.set(`bench_rosters_`+n,r||{}),console.log(`[TCM] saveBenchmarkCache: key="${n}" companies=${Object.keys(i.companies||{}).length} rosters=${Object.keys(r||{
}).length} totalCos=${i.totalCos}`),Q.putBenchCache(n,{...i,companyData:r||{}}).catch(e=>console.warn(`[TCM] IndexedDB benchmark save failed (localStorage copy is still fine):`,e))},getBenchmarkPartial(){let e=this.get(`benchmark_partial`,null);return e?(e.companyData&&Object.keys(e.companyData).length||(e.companyData=this.get(`bench_partial_rosters`,{})),console.log(`[TCM] getBenchmarkPartial: done=${e.done}/${e.total} rosters=${Object.keys(e.companyData||{
}).length}`),e):null},saveBenchmarkPartial(e){let{companyData:t,...n}=e;this.set(`benchmark_partial`,n),this.set(`bench_partial_rosters`,t||{}),Q.putBenchCache(`partial_`+e.typeInt+`_`+e.filter+`_`+(e.sameSize?`1`:`0`),e).catch(e=>console.warn(`[TCM] IndexedDB partial-progress save failed (localStorage copy is still fine):`,e))},clearBenchmarkPartial(){this.set(`benchmark_partial`,null),this.set(`bench_partial_rosters`,
null)},deleteBenchmarkCache(e,t){let n=this.get(`benchmark_cache_v2`,{}),r=e+`_`+(t?`1`:`0`);delete n[r],delete n[e],this.set(`benchmark_cache_v2`,n),this.set(`bench_rosters_`+r,null),this.set(`bench_rosters_`+e,null),Q.deleteBenchCache(r).catch(()=>{}),Q.deleteBenchCache(e).catch(()=>{})},getRolePlannerConfig(){return this.get(`role_planner_cfg`,{roles:[],mode:`priority`})},saveRolePlannerConfig(e){
this.set(`role_planner_cfg`,e)},getStockPerf(){return this.get(`stock_perf`,[])},saveStockPerfEntry(e){let t=this.getStockPerf(),n=new Date(Date.now()-12096e5).toISOString().slice(0,10);t=t.filter(e=>e.date>=n);let r=t.findIndex(t=>t.date===e.date);r>=0?t[r]=e:t.push(e),t.sort((e,t)=>e.date.localeCompare(t.date)),this.set(`stock_perf`,t)},async fixStockPerfDates(e){let t;try{t=(await Q.getStockPerfRange(e,
null)).slice().sort((e,t)=>e.date.localeCompare(t.date))}catch(n){console.warn(`[TCM] Could not read IndexedDB for duplicate cleanup, checking local cache only:`,n),t=this.getStockPerf().filter(t=>t.typeId===e).slice().sort((e,t)=>e.date.localeCompare(t.date))}let n=0,r=[];for(let e=0;e<t.length;e++){let i=t[e],a=t[e+1];a&&new Date(a.date+`T00:00:00Z`)-new Date(i.date+`T00:00:00Z`)===864e5&&i.employeeCount===a.employeeCount&&JSON.stringify(i.products)===JSON.stringify(a.products)&&(n++,
r.push(i.date))}await Promise.all(r.map(t=>Q.deleteStockPerf(e,t).catch(()=>{})));let i=this.getStockPerf().filter(t=>!(t.typeId===e&&r.includes(t.date)));return this.set(`stock_perf`,i),console.log(`[TCM] Stock Performance cleanup: removed ${n} duplicate/corrupted row(s), checked against full IndexedDB history.`),{removed:n,total:t.length-n}},getPriceHistory(){return this.get(`price_history`,[])},
savePriceHistoryEntry(e){let t=this.getPriceHistory(),n=new Date(Date.now()-7776e6).toISOString().slice(0,10);t=t.filter(t=>!(t.typeId===e.typeId&&t.date<n));let r=t.findIndex(t=>t.date===e.date&&t.typeId===e.typeId);if(r>=0){let n=t[r],i={};Object.entries(e.items||{}).forEach(([e,t])=>{let r=n.items?.[e];if(r&&r.price>0){let n=r.price,a=r.rrpPct,o=t.cost||r.cost,s=t.sold||0;i[e]={...t,price:n,rrpPct:a,
cost:o,profit:(n-o)*s,revenue:n*s,_currentPrice:t.price===n?void 0:t.price}}else i[e]=t}),t[r]={...e,items:i}}else t.push(e);t.sort((e,t)=>e.date.localeCompare(t.date)),this.set(`price_history`,t)},getActivePriceExperiment(){return this.get(`active_price_experiment`,null)},saveActivePriceExperiment(e){this.set(`active_price_experiment`,e)},clearActivePriceExperiment(){this.set(`active_price_experiment`,
null)},getPriceExperimentHistory(){return this.get(`price_experiment_history`,[])},savePriceExperimentToHistory(e){let t=this.getPriceExperimentHistory(),n=t.findIndex(t=>t.id===e.id);n>=0?t[n]=e:t.unshift(e),t.length>20&&t.splice(20),this.set(`price_experiment_history`,t)},analyzeBestRrp(e,t,n){let r=K.lastClosedDate(),i={};(t||[]).forEach(t=>{t.typeId!==e||t.date>r||(i[t.date]=Object.fromEntries(Object.entries(t.products||{
}).map(([e,t])=>{let n=t.price||0,r=t.sold_amount||0;return[e,{price:n,rrpPct:t.rrp>0?Math.round(n/t.rrp*100):null,sold:r,profit:(n-(t.cost||0))*r,revenue:t.sold_worth||n*r}]})))}),this.getPriceHistory().forEach(t=>{t.typeId===e&&t.date<=r&&(i[t.date]={...i[t.date]||{},...t.items||{}})});let a=Object.fromEntries((this.getSnapshots()||[]).filter(e=>e?.date).map(e=>[e.date,e.adBudget])),o=e=>n!=null&&e!=null&&(n===0?e===0:Math.abs(e-n)<=n*.25),
s={};Object.entries(i).forEach(([e,t])=>{let n=a[e];Object.entries(t).forEach(([e,t])=>{let r=Math.round(t.price||0);if(r<=0)return;let i=(s[e]=s[e]||{})[r]=s[e][r]||{days:0,sold:0,profit:0,revenue:0,adSum:0,adDays:0,nearDays:0,nearProfit:0,rrpPct:t.rrpPct||null};i.days++,i.sold+=t.sold||0,i.profit+=t.profit||0,i.revenue+=t.revenue||0,n!=null&&(i.adSum+=n,i.adDays++),o(n)&&(i.nearDays++,i.nearProfit+=t.profit||0)}
)});let c=(e,t,n)=>e.filter(e=>t(e)!=null&&(n==null||e.nearDays>=n)).reduce((e,n)=>!e||t(n)>t(e)?n:e,null)?.pct??null,l={};return Object.entries(s).forEach(([e,t])=>{let n=Object.entries(t).map(([e,t])=>({pct:Number(e),rrpPct:t.rrpPct,days:t.days,nearDays:t.nearDays,avgSold:t.sold/t.days,avgProfit:t.profit/t.days,avgRevenue:t.revenue/t.days,avgAd:t.adDays?t.adSum/t.adDays:null,nearProfit:t.nearDays?t.nearProfit/t.nearDays:null,
avgNet:t.profit/t.days-(t.adDays?t.adSum/t.adDays:0)})).sort((e,t)=>e.pct-t.pct);l[e]={ranked:n,bestProfitPct:c(n,e=>e.avgProfit),bestRevenuePct:c(n,e=>e.avgRevenue),bestSoldPct:c(n,e=>e.avgSold),bestAtAdPct:c(n,e=>e.nearProfit,2),bestNetPct:c(n,e=>e.avgNet)}}),{items:l,days:Object.keys(i).length}},getWeeklyTargets(){return this.get(`weekly_targets`,{})},saveWeeklyTargets(e){this.set(`weekly_targets`,
e)},computeTodayPlan(e,t,n){let r=this.getWeeklyTargets();this.getRotation();let i=this.trainExclSet(e),a=this.trainToday(),o=new Date(a+`T12:00:00Z`).getUTCDay(),s=this.companyWeek(a),c=o===0?7:o,l=Object.keys(e||{}).filter(n=>e[n].position!==`Director`&&String(n)!==String(t||``)&&!i.has(n)&&(e[n].days_in_company==null||e[n].days_in_company>=(I.getSettings().settlingInDays??3))),u=l.filter(e=>(r[e]||0)>0),
d=l.filter(e=>(r[e]||0)===0),f={};l.forEach(e=>{f[e]=0});let p=Math.max(0,n||0),m={};for(u.forEach(e=>{let t=r[e]/7,n=Math.floor(t*c),i=this.getEmpAllTimeCount(e,s);m[e]=Math.max(0,n-i)});p>0&&u.some(e=>m[e]>0);){let e=u.filter(e=>m[e]>0).sort((e,t)=>m[t]-m[e])[0];if(!e)break;f[e]++,m[e]--,p--}if(p>0&&d.length){let t=this.rotationScores(d);for(;p>0;){let n=[...d].sort((n,r)=>t[n]===t[r]?(e[n]?.effectiveness?.total||0)-(e[r]?.effectiveness?.total||0):t[n]-t[r])[0];
if(!n)break;f[n]=(f[n]||0)+1,t[n]++,p--}}return{planned:f,fixedIds:u,poolIds:d,targets:r,weekStart:s,daysElapsed:c}},getManualScheduleQueue(){return this.get(`manual_schedule_queue`,{queue:[],pointer:0})},saveManualScheduleQueue(e){this.set(`manual_schedule_queue`,e)},getManualScheduleLog(){return this.get(`manual_schedule_log`,{})},getScheduleConfig(){return this.get(`schedule_config`,{enabled:!1,
mode:`soft`,cycleDays:7,cycleStartDate:null})},saveScheduleConfig(e){this.set(`schedule_config`,e)},getScheduleOverrides(){return this.get(`schedule_overrides`,{})},saveScheduleOverrides(e){this.set(`schedule_overrides`,e)},getScheduleDeviation(e,t,n,r){let i=this.getTrainedLog(),a=n||this.trainToday(),o=(i[e]||[]).filter(e=>e.ts&&e.date>=a).length,s=this.daysSinceStart(a),c=t*Math.min(1,s/Math.max(1,
r));return{actual:o,expected:Number(c.toFixed(2)),deviation:Number((c-o).toFixed(2))}},getProxyKeys(){return this.get(`proxy_keys`,[])},saveProxyKeys(e){this.set(`proxy_keys`,e)},getProxyLastFetch(){return this.get(`proxy_last_fetch`,{})},saveProxyLastFetch(e){this.set(`proxy_last_fetch`,e)},dropProxyKey(e){this.saveProxyKeys(this.getProxyKeys().filter(t=>t.id!==e));let t=this.getProxyLastFetch();delete t[e],
this.saveProxyLastFetch(t)}};if(location.hostname===`tornstats.com`||location.hostname===`www.tornstats.com`){(function(){let e={date:/date/i,daily:/income/i,salaries:/wage/i,adBudget:/ad\s*budget/i,dailyStockCost:/stock/i,netProfit:/profit/i};function t(){let t=Array.from(document.querySelectorAll(`table`));for(let n of t){let t=n.querySelector(`thead tr`)||n.querySelector(`tr`);if(!t)continue;let r=Array.from(t.querySelectorAll(`th, td`)).map(e=>e.textContent.trim());
if(r.some(t=>e.daily.test(t))&&r.some(t=>e.netProfit.test(t)))return{table:n,headerCells:r}}return null}function n(e){let t=(e||``).replace(/[^0-9.\-]/g,``),n=parseFloat(t);return isNaN(n)?0:Math.round(n)}function r(e){return e.map(e=>{let[t,n,r]=e.date.split(`-`);return`${r}/${n}/${t.slice(2)}  $${e.daily}  $${e.salaries}  $${e.adBudget}  $${e.dailyStockCost}  $${e.netProfit}`}).join(`
`)}function i(e){let t=!1;try{GM_setClipboard(e,`text`),t=!0}catch{}try{navigator.clipboard&&navigator.clipboard.writeText&&(navigator.clipboard.writeText(e),t=!0)}catch{}return t}function a(t){let r={};if(Object.keys(e).forEach(n=>{let i=t.headerCells.findIndex(t=>e[n].test(t));i!==-1&&(r[n]=i)}),r.date===void 0)return[];let i=Array.from(t.table.querySelectorAll(`tbody tr`));i.length||(i=Array.from(t.table.querySelectorAll(`tr`)).slice(1));
let a=[];for(let e of i){let t=Array.from(e.querySelectorAll(`td, th`)).map(e=>e.textContent.trim());if(!t.length)continue;let i=t[r.date]||``;if(/weekly|total/i.test(i))continue;let o=i.match(/(\d{2})\/(\d{2})\/(\d{2})/);if(!o)continue;let[,s,c,l]=o,u=`20${l}-${c}-${s}`;a.push({date:u,daily:r.daily===void 0?0:n(t[r.daily]),salaries:r.salaries===void 0?0:n(t[r.salaries]),adBudget:r.adBudget===void 0?0:n(t[r.adBudget]),
dailyStockCost:r.dailyStockCost===void 0?0:n(t[r.dailyStockCost]),netProfit:r.netProfit===void 0?0:n(t[r.netProfit]),popularity:0,efficiency:0,environment:0,ts:new Date(u+`T12:00:00Z`).getTime()})}return a}function o(){let e=Array.from(document.querySelectorAll(`.dataTables_info, [id$="_info"]`)).map(e=>e.textContent).join(` `)||document.body.innerText,t=/Showing\s+[\d,]+\s+to\s+([\d,]+)\s+of\s+([\d,]+)/i.exec(e);
return!t||t[1]===t[2]}function s(){return document.querySelector(`select[aria-controls="history-table"]`)||Array.from(document.querySelectorAll(`select`)).find(e=>Array.from(e.options).some(e=>e.value===`-1`||/^all$/i.test(e.text.trim())))}function c(){if(document.getElementById(`tcm-ts-capture-btn`))return;let e=document.createElement(`button`);e.id=`tcm-ts-capture-btn`,e.textContent=`↑ Send Finance Data to SCM`,
e.title=`Set "entries per page" to All first, so every day is sent.`,e.style.cssText=`position:fixed;bottom:16px;right:16px;z-index:99999;padding:10px 14px;background:#1f2937;color:#4ade80;border:1px solid #374151;border-radius:8px;font-family:sans-serif;font-size:13px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.4);`;function n(){if(!o()){e.textContent=`⚠ Not all days are shown. Set "entries per page" to All, then press again.`,
e.style.color=`#f59e0b`,setTimeout(()=>{e.textContent=`↑ Send Finance Data to SCM`,e.style.color=`#4ade80`},6e3);return}let n=t(),s=n?a(n):[];if(!s.length){e.textContent=`✕ No finance table found on this page`,e.style.color=`#f59e0b`,setTimeout(()=>{e.textContent=`↑ Send Finance Data to SCM`,e.style.color=`#4ade80`},3e3);return}I.set(`tornstats_staging`,{rows:s,capturedAt:Date.now()});let c=i(r(s));
e.textContent=c?`✓ Captured ${s.length} rows — copied to clipboard, open SCM on Torn to import`:`✓ Captured ${s.length} rows — open SCM on Torn to import (clipboard copy failed, use paste box)`,setTimeout(()=>{e.textContent=`↑ Send Finance Data to SCM`,e.style.color=`#4ade80`},4e3)}e.addEventListener(`click`,()=>{let t=s(),r=t&&Array.from(t.options).find(e=>e.value===`-1`||/^all$/i.test(e.text.trim()));
r&&t.value!==r.value?(e.textContent=`↻ Loading full history...`,t.value=r.value,t.dispatchEvent(new Event(`change`,{bubbles:!0})),setTimeout(n,800)):n()}),document.body.appendChild(e)}document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,c):c(),new MutationObserver(()=>{document.getElementById(`tcm-ts-capture-btn`)||c()}).observe(document.body,{childList:!0,subtree:!1}),setInterval(()=>{
document.getElementById(`tcm-ts-capture-btn`)||c()},5e3)})();return}let L={getCfg(){return I.get(`google_sync_cfg`,{webAppUrl:``,sheetUrl:``,enabled:!1,lastSync:null,lastSyncOk:null})},saveCfg(e){I.set(`google_sync_cfg`,e)},async syncAll(e){let t=this.getCfg();if(!t.webAppUrl)return null;let n=e=>(e==null?0:Number(e)).toLocaleString(`en-US`),r=[],i=I.getSettings().syncSheets||{finance:!0,trains:!0,
contracts:!0,tax:!0,stock:!0,eeranking:!0},a=I.getSnapshots();if(a.length){let e=[...a].sort((e,t)=>t.date.localeCompare(e.date)),t=I.getSettings().contractsInNet!==!1,o=I.getPaidContracts(),s={};t&&o.forEach(e=>{e.paidAt&&(s[e.paidAt]=(s[e.paidAt]||0)+(e.totalEarned||0))});let c=[t?[`Date`,`Gross Revenue`,`Salaries`,`Ad Spend`,`Net Profit`,`Contracts Revenue`,`Adj. Net Profit`,`Popularity`,`Efficiency`,`Environment`]:[`Date`,`Gross Revenue`,`Salaries`,`Ad Spend`,`Net Profit`,`Popularity`,`Efficiency`,`Environment`],
...e.map(e=>{if(t){let t=s[e.date]||0;return[e.date,n(e.daily),n(e.salaries),n(e.adBudget),n(e.netProfit),n(t),n((e.netProfit||0)+t),n(e.popularity),n(e.efficiency),n(e.environment)]}return[e.date,n(e.daily),n(e.salaries),n(e.adBudget),n(e.netProfit),n(e.popularity),n(e.efficiency),n(e.environment)]})],l=I.getSettings(),u=l.finGoodColor||`#b6d7a8`,d=l.finBadColor||`#ea9999`,f=l.finHeaderColor||`#6495ED`,
p=(()=>{let t=[f],n=null;for(let r=0;r<e.length;r++){let i=e[r+1];i?(e[r].netProfit||0)>(i.netProfit||0)?(n=u,t.push(u)):(e[r].netProfit||0)<(i.netProfit||0)?(n=d,t.push(d)):t.push(n):t.push(n)}return t})(),m=[`#ffffff`,...e.map(()=>null)];i.finance!==!1&&r.push({name:`Finance`,rows:c,rowColors:p,rowTextColors:m})}let o=I.getTrainedLog(),s=e?.employees||{},c=[];for(let[e,t]of Object.entries(o)){let n=s[e]?.name||e,
r={},i=new Set;for(let e of t){if(!e.ts)continue;let t=e._logId||e.ts;i.has(t)||(i.add(t),r[e.date]=(r[e.date]||0)+1)}Object.entries(r).forEach(([e,t])=>c.push({name:n,date:e,count:t}))}I.get(`train_sheet_sort`,`latest`)===`user`?c.sort((e,t)=>e.name.localeCompare(t.name)||t.date.localeCompare(e.date)):c.sort((e,t)=>t.date.localeCompare(e.date)||e.name.localeCompare(t.name));let l=[[`Employee`,`Date`,`Trains`]];
c.forEach(({name:e,date:t,count:r})=>l.push([e,t,n(r)])),i.trains!==!1&&l.length>1&&r.push({name:`Trains`,rows:l,rowColors:[I.getSettings().trainsHeaderColor||`#6495ED`,...l.slice(1).map(()=>null)],rowTextColors:[`#ffffff`,...l.slice(1).map(()=>null)]});let u=I.getTrainSales();if(u.length){let e=[...u].filter(e=>!e.deleted).sort((e,t)=>(t.startDate||``).localeCompare(e.startDate||``)),t=[[`Buyer`,`Date`,`Trains`,`Price/Train`,`Cumulative Earned`,`Contract Start`,`Contract End`,`Total Required`,`Total Done`,`Progress`]],
a=[I.getSettings().contractsHeaderColor||`#000000`],s=[`#ffffff`];e.forEach((r,i)=>{let c=(o[r.buyerEmpId]||[]).filter(e=>e.ts&&e.date&&e.date>=r.startDate),l=new Set,u=c.filter(e=>{let t=e._logId||e.ts;return!l.has(t)&&(l.add(t),!0)}).sort((e,t)=>(e.ts||0)-(t.ts||0)),d=Math.max(0,u.length+(r.doneAdjust||0)),f=(Math.max(0,r.totalTrains-d)===0||r.active===!1)&&u.length>0?u[u.length-1].date:`—`,p;if(p=d>=r.totalTrains?`#d9ead3`:r.active===!1?`#EAD1DC`:`#CFE2F3`,
u.length===0)t.push([r.buyerName,`—`,`×0`,n(r.pricePerTrain),0,`—`,r.startDate,n(r.totalTrains),0,`0/${r.totalTrains}`]),a.push(p),s.push(null);else{let e={};u.forEach(t=>{let n=t.date||``;e[n]=(e[n]||0)+1});let i=Object.entries(e).sort(([e],[t])=>e.localeCompare(t)),o=0;i.forEach(([e,i],c)=>{o+=i;let l=c===0;t.push([r.buyerName,e,i>1?`×${i}`:`×1`,l?n(r.pricePerTrain):``,n(o*r.pricePerTrain),l?f:``,
l?r.startDate:``,l?n(r.totalTrains):``,l?n(d):``,l?`${d}/${r.totalTrains}`:``]),a.push(p),s.push(null)})}i<e.length-1&&(t.push([``,``,``,``,``,``,``,``,``,``]),a.push(null),s.push(null))}),i.contracts!==!1&&r.push({name:`Contracts`,rows:t,rowColors:a,rowTextColors:s})}let d=e?.typeId===32||e?.typeName===`Lingerie Store`;try{let t=Z.loadCfg(),a=e?.employees||{};if(d&&Object.keys(t.employees||{}).length){
let e=t.manualOnly||!1,o=e?null:X._taxData;if(!o&&!e){let e=I.getApiKey();if(e)try{o=await Z.fetchLogs(e)}catch{}}if(e||o){let s=Z.mergeManualPayments(!e&&o?Z.processPayments(o,a,t):{},t);t.settings?.periodsToShow;let c=[[`Employee`,`Torn ID`,`Tax Type`,`Period Type`,`Required / Period`,`This Period Paid`,`Total Paid`,`Status`,`Last Payment`,`Paid Until`,`Periods Left`]],l=[`#6495ED`],u=[`#ffffff`],
d=[];Object.keys(a).sort().forEach(e=>{let r=a[e],i=t.employees[e]||{};if(i.exempt)return;let o=i.period||`weekly`,c=i.type||`money`,l=i.amount||0,u=c===`money`?n(l):`${l} Xanax`,f=Z.calcPaidUntil(e,a,s,t),p=Z.currentPeriod(o,t),m=(s[e]||{})[p]||{money:0,items:0},h=c===`item`?m.items:m.money,g=c===`item`?`${h} Xanax`:n(h),_=f?f.totalPaid:0,v=c===`item`?`${_} Xanax`:`$${(_/1e6).toFixed(2)}M`,y=f&&!f.expired,
b=f?parseFloat(f.periodsLeft):0,x=y&&b<2,S=y?`PAID`:`UNPAID`,C=`#ea9999`;y&&!x?C=`#90EE90`:x&&(C=`#FF00FF`),d.push({row:[r?.name||e,e,c,o,u,g,v,S,f?f.paidFromStr:``,f?f.paidUntilStr:``,f?f.periodsLeft.toFixed(1):`0`],isCovered:y,isAboutToExpire:x,rowColor:C})}),d.sort((e,t)=>e.isCovered&&!e.isAboutToExpire&&(!t.isCovered||t.isAboutToExpire)?-1:(!e.isCovered||e.isAboutToExpire)&&t.isCovered&&!t.isAboutToExpire?1:e.isAboutToExpire&&!t.isAboutToExpire?-1:!e.isAboutToExpire&&t.isAboutToExpire?1:0),
d.forEach(({row:e,rowColor:t})=>{c.push(e),l.push(t),u.push(null)}),i.tax!==!1&&c.length>1&&r.push({name:`Tax Collections`,rows:c,rowColors:l,rowTextColors:u})}}}catch(e){console.warn(`[TCM] Tax sync skipped:`,e)}let f=e?.typeInt?Number(e.typeInt):0;if(f>0&&e?.typeName&&e?.stock&&Object.keys(e.stock||{}).length){let t=K.lastClosedDate(),a=I.getStockPerf().filter(e=>e.typeId===f&&e.date<=t);if(a.length){
let t=[[`Date`,`Product`,`Cost`,`RRP`,`Price`,`Sold`,`Created`,`Stock`,`On Order`,`Worth`,`Profit`,`Net Flow`,`Employees`,`Positions`]],o=[...a].sort((e,t)=>t.date.localeCompare(e.date));o.forEach((e,r)=>{let i=o[r+1],a=Object.entries(e.positions||{}).map(([e,t])=>`${e}:${t}`).join(` `);Object.entries(e.products||{}).forEach(([r,o])=>{let s=o.sold_amount||0,c=K.soldPrice(o),l=o.cost||0,u=o.in_stock||0,
d=(c-l)*s,f=i?.products?.[r],p=f==null?``:u-(f.in_stock||0)+s,m=f==null||p===``?``:p-s;t.push([e.date,r,n(l),n(o.rrp||0),n(c),n(s),p===``?`—`:n(p),n(u),n(o.on_order||0),n(o.sold_worth||0),n(d),m===``?`—`:n(m),e.employeeCount,a])})}),i.stock!==!1&&r.push({name:`Stock Performance ${e.typeName}`,rows:t,rowColors:[`#1a1a2e`,...Array(t.length-1).fill(null)],rowTextColors:[`#4ade80`,...Array(t.length-1).fill(null)],
appendMode:!0})}}if(i.eeranking!==!1&&e?.employees){let t=I.trainToday(),i=I.buildEESnapshot(e.employees,e.directorId),a=new Map;I.getEESnapshots().forEach(e=>a.set(e.date,e)),a.set(t,i);let o=e=>{let t=new Date(e+`T00:00:00Z`),n=t.getUTCDay();return t.setUTCDate(t.getUTCDate()+(n===0?-6:1-n)),t.toISOString().slice(0,10)},s=new Set,c=[...a.values()].sort((e,t)=>t.date.localeCompare(e.date)).filter(e=>{
let t=o(e.date);return!s.has(t)&&s.size>=8?!1:(s.add(t),!0)}),l=[[`Week`,`Date`,`Employee`,`Position`,`WS EE`,`Merits`,`Settled-In`,`Management`,`Total (ex-Addiction)`,`Addiction`,`Total (incl-Addiction)`,`Inactivity (days)`,`Week Total`]],u=null,d={},f=()=>{u!==null&&Object.values(d).sort((e,t)=>t.sum-e.sum).forEach(e=>{l.push([`Week of ${u}`,``,e.name,`WEEK TOTAL`,``,``,``,``,``,``,``,``,n(e.sum-e.inactiveCount)])}
)};c.forEach(e=>{let t=o(e.date);u!==null&&t!==u&&(f(),d={}),u=t,Object.entries(e.employees||{}).sort((e,t)=>(t[1].totalEx||0)-(e[1].totalEx||0)).forEach(([r,i])=>{l.push([`Week of ${t}`,e.date,i.name,i.position,n(i.wsEE),n(i.merits),n(i.settledIn),n(i.mgmt),n(i.totalEx),n(i.addiction),n(i.totalIncl),i.inactiveDays??``,``]),d[r]||(d[r]={name:i.name,sum:0,inactiveCount:0}),d[r].sum+=(i.totalEx||0)-(i.addiction||0),
i.inactive&&(d[r].inactiveCount+=1)})}),f(),l.length>1&&r.push({name:`EE Ranking`,rows:l,rowColors:[`#1a1a2e`,...Array(l.length-1).fill(null)],rowTextColors:[`#4ade80`,...Array(l.length-1).fill(null)]})}let p=[`Finance`,`Trains`,`Contracts`,`Tax Collections`,`EE Ranking`];e?.typeName&&p.push(`Stock Performance ${e.typeName}`);let m=new Set(r.map(e=>e.name)),h=p.filter(e=>!m.has(e)),g=JSON.stringify({
sheets:r,deleteSheets:h});return new Promise(e=>{GM_xmlhttpRequest({method:`POST`,url:t.webAppUrl,data:g,headers:{"Content-Type":`text/plain`},timeout:3e4,onload(t){if(t.status===200){let t=L.getCfg();t.lastSync=new Date().toISOString(),t.lastSyncOk=!0,L.saveCfg(t),e({allOk:!0})}else{let t=L.getCfg();t.lastSync=new Date().toISOString(),t.lastSyncOk=!1,L.saveCfg(t),e({allOk:!1})}},onerror(t){console.warn(`[TCM] Google Sheets sync error:`,
t);let n=L.getCfg();n.lastSync=new Date().toISOString(),n.lastSyncOk=!1,L.saveCfg(n),e({allOk:!1})},ontimeout(){console.warn(`[TCM] Google Sheets sync timeout`),e({allOk:!1})}})})}},G={_lastCall:0,_queue:[],_busy:!1,_ts:Date.now(),_request(e,t,n,r=1){let i=e+(e.includes(`?`)?`&`:`?`)+`_ts=`+Date.now();GM_xmlhttpRequest({method:`GET`,url:i,timeout:15e3,anticache:!0,headers:{"Cache-Control":`no-cache, no-store`,
Pragma:`no-cache`},onload(i){try{let e=JSON.parse(i.responseText);e.error?n({code:e.error.code,msg:G._errorMsg(e.error.code,e.error.error)}):t(e)}catch{r<3?setTimeout(()=>G._request(e,t,n,r+1),2e3*r):n({code:-1,msg:`Could not parse API response after 3 attempts.`})}},onerror(){r<3?setTimeout(()=>G._request(e,t,n,r+1),2e3*r):n({code:-2,msg:`Network error — check your connection.`})},ontimeout(){n({code:-3,
msg:`Request timed out. Try again.`})}})},_process(){if(this._busy||!this._queue.length)return;this._busy=!0;let e=Math.round(6e4/Math.max(10,Math.min(100,parseInt(I.getSettings().apiRateLimit)||60))),t=Math.max(0,e-(Date.now()-this._lastCall));setTimeout(()=>{let{url:e,resolve:t,reject:n}=this._queue.shift();this._lastCall=Date.now(),this._request(e,t,n),this._busy=!1,this._process()},t)},call(e){
return new Promise((t,n)=>{this._queue.push({url:e,resolve:t,reject:n}),this._process()})},_companyScopedKey(e){let t=I.extraCo();if(t)return{key:t.key};let n=I.getCompanyKey();return n?{key:n}:I.getIsDirector()===!1?{error:{code:0,msg:e||`You are not the director — your personal key can't be used for company data. Ask the director for a company key in SCM settings.`}}:{key:I.getApiKey()}},getCompanyData(){
let e=this._companyScopedKey(`Company data requires the director's API key — you are not the director. Ask them to set one in SCM settings.`);return e.error?Promise.reject(e.error):e.key?this.call(`${p.API_BASE}/company/?selections=profile,employees,detailed,stock,news&key=${e.key}`):Promise.reject({code:0,msg:`No API key set.`})},getReportNews(){let e=this._companyScopedKey();return e.error||!e.key?Promise.reject(e.error||{
code:0,msg:`No API key set.`}):this.call(`${p.API_BASE}/v2/company/news?cat=main&limit=100&striptags=true&key=${e.key}`).then(e=>ce.parse(Object.fromEntries((e?.news||[]).map(e=>[e.id,{news:e.text,timestamp:e.timestamp}]))).reports)},getMyTornId(){let e=I.getApiKey();return e?this.call(`${p.API_BASE}/user/?key=${e}`):Promise.reject({code:0,msg:`No API key set.`})},getUserTrainingLog(e,t,n){let r=n?{
key:n}:this._companyScopedKey(`Training log requires the director's API key — you are not the director. Ask them to set one in SCM settings.`);if(r.error)return Promise.reject(r.error);let i=r.key;if(!i)return Promise.reject({code:0,msg:`No API key set.`});let a=Math.floor((Date.now()-(e||84)*864e5)/1e3),o=t||100,s={},c=this;function l(e,t,n,r){let u=`${p.API_BASE}/v2/user/log?log=6263&sort=desc&limit=100&from=${a}&to=${e}&key=${i}`;
console.log(`[TCM] getUserTrainingLog: fetching page ${t} (to=${new Date(e*1e3).toISOString()})…`),c.call(u).then(e=>{let i=e?.log,c=i?Array.isArray(i)?i:Object.values(i):[],u=null;c.forEach(e=>{let t=e.id||`${e.timestamp}_${JSON.stringify(e.data||{})}`;s[t]=e,e.timestamp&&(u===null||e.timestamp<u)&&(u=e.timestamp)});let d=c.length<100||u===null||u<=a||t>=o;console.log(`[TCM] getUserTrainingLog: page ${t} → ${c.length} entries (running total ${Object.keys(s).length}), oldest=${u?new Date(u*1e3).toISOString():`n/a`}, exhausted=${d}`),
d?n({log:s}):l(u-1,t+1,n,r)}).catch(e=>{console.error(`[TCM] getUserTrainingLog: page ${t} FAILED:`,e),r(e)})}return new Promise((e,t)=>{l(Math.floor(Date.now()/1e3),1,e,t)})},async copyCompanyRoster(e,t={}){let n=String(e),r=X.state?.typeInt,i=t.force?{}:I.getRosterSources()[n]?.employees||{},a=e=>Object.prototype.hasOwnProperty.call(e||{},`workingStats`),o=Math.max(10,Math.min(100,parseInt(I.getSettings().apiRateLimit)||60)),
s={},c=null,l=0;for(let e=0;e<30;e++){let u=e===0?Object.keys(i).filter(e=>i[e]?.workingStats):Object.keys(s).filter(e=>a(s[e]));try{c=await w.call(`/v1/bench/company`,{companyId:n,myType:r??null,have:u},{timeout:9e4})}catch(e){throw{...e,userMsg:e.code===`type_mismatch`?`That company is a different type than yours.`:e.msg}}for(let[e,t]of Object.entries(c.employees||{})){let n=s[e]||(s[e]={position:t.position,
name:t.name||null});a(t)?n.workingStats=t.workingStats:!a(n)&&i[e]?.workingStats&&(n.workingStats=i[e].workingStats)}let d=Object.keys(s).filter(e=>s[e].position!==`Director`&&!i[e]?.workingStats);if(e===0&&(l=d.length),t.onProgress?.(d.filter(e=>a(s[e])).length,l),!c.more)break;await new Promise(e=>setTimeout(e,Math.ceil(40/o*6e4)))}let u={id:n,name:c?.name||`Company `+n,typeInt:c?.typeInt??r,stars:c?.stars??null,
ts:Date.now(),employees:s};return I.saveRosterSource(u),console.log(`[TCM Roster] saved`,n,u.name,Object.keys(s).length,`employees,`,Object.values(s).filter(e=>e.workingStats).length,`with working stats`),u},_errorMsg(e,t){return{0:`Unknown error.`,1:`API key is empty.`,2:`Incorrect API key.`,3:`Wrong request type for this key.`,4:`Wrong API fields requested.`,5:`Rate limited.`,6:`Malformed ID in request — try again or reload.`,
7:`Your account isn't currently in a company, so Torn can't return company data — join/rejoin a company, or switch to a key for an account that's in one.`,8:`IP temporarily blocked.`,9:`Torn API temporarily disabled — try again shortly.`,10:`Key owner is in federal jail.`,11:`API key was changed or removed — re-add it in settings.`,12:`Key lacks read access.`,13:`Daily API limit reached.`,14:`Torn API backend error — try again shortly.`,
15:`API key access level too low — Full key required.`,16:`Access level too low for this selection.`,17:`Torn API backend error — try again shortly.`,18:`API key was paused by its owner.`,20:`API key was revoked.`,22:`Key owner needs to complete 2FA on Torn.`}[e]||(t?`${t} (code ${e})`:`Unknown API error (code ${e}).`)}},K={statEff(e,t){if(!t||t<=0||!e||e<=0)return 0;let n=Math.min(46.5,54/t*e),r=Math.max(0,
4.9*Math.log2(e/t));return Math.floor(n+r)},totalEff(e,t,n,r){return this.statEff(e,t)+this.statEff(n,r)},eeTier(e){return e>=p.EE_TIER_4?4:e>=p.EE_TIER_3?3:e>=p.EE_TIER_2?2:+(e>=p.EE_TIER_1)},trainsToNextTier(e,t,n,r,i,a,o,s){o||=p.TRAIN_PRIMARY,s||=p.TRAIN_SECONDARY;let c=[p.EE_TIER_1,p.EE_TIER_2,p.EE_TIER_3,p.EE_TIER_4],l=a===void 0?e:a,u=c.find(e=>e>l);if(!u)return null;let d=l-e,f=this.totalEff(t,
n,r,i),m=0,h=t,g=r;for(;m<500;){m++,h+=o,g+=s;let t=e+(this.totalEff(h,n,g,i)-f)+d;if(t>=u)return{trains:m,targetTier:this.eeTier(t),threshold:u}}return null},crossesTier(e,t){return this.eeTier(t)>this.eeTier(e)},daysSince(e){return e?(Date.now()/1e3-e)/86400:1/0},soldPrice(e){let t=e?.sold_amount||0,n=e?.sold_worth||0;return t>0&&n>0?Math.round(n/t):e?.price||0},lastClosedDate(){return I.closedDay()}
,totalSalaries(e){return Object.values(e||{}).reduce((e,t)=>e+(t.wage||0),0)},fmtNum(e){return!e&&e!==0?`?`:e>=1e9?(e/1e9).toFixed(2)+`B`:e>=1e6?(e/1e6).toFixed(2)+`M`:e>=1e3?(e/1e3).toFixed(1)+`K`:Math.round(e).toString()},fmtCash(e){if(e==null||isNaN(e))return`$?`;let t=Math.abs(Math.round(e)),n=e<0?`-`:``;return t>=1e9?n+`$`+(t/1e9).toFixed(2)+`B`:n+`$`+t.toLocaleString(`en-US`)}},q={normalize(e){
return e&&(p.POSITION_ALIASES[e]||e)},resolve(e,t){if(!t||!e)return null;if(t[e])return{key:e,data:t[e]};let n=this.normalize(e);if(t[n])return{key:n,data:t[n]};let r=e.toLowerCase();for(let[e,n]of Object.entries(t))if(e.toLowerCase()===r)return{key:e,data:n};for(let[n,i]of Object.entries(t)){let t=n.toLowerCase();if((r.startsWith(t)||t.startsWith(r))&&Math.abs(n.length-e.length)<=5)return{key:n,data:i}
}return null}},oe={_done:new Map,_pending:new Map,_listeners:new Set,onUpdate(e){this._listeners.add(e)},_notify(){this._listeners.forEach(e=>{try{e()}catch(e){console.error(`[TCM plan]`,e)}})},_store(e,t){this._done.set(e,{...t,at:Date.now()}),this._done.size>30&&this._done.delete(this._done.keys().next().value)},_get(e){let t=this._done.get(e);return t?.error&&Date.now()-t.at>3e4?(this._done.delete(e),
null):t},request(e,t=`/v1/roster`){let n=t+JSON.stringify(e),r=this._get(n);if(r)return r.error?Promise.reject(r.error):Promise.resolve(r.data);if(this._pending.has(n))return this._pending.get(n);let i=w.call(t,e).then(e=>(this._store(n,{data:e}),e),e=>{throw this._store(n,{error:e}),e});return this._pending.set(n,i),i.catch(()=>{}).finally(()=>{this._pending.delete(n),this._notify()}),i},peek(e,t=`/v1/roster`){
return this._get(t+JSON.stringify(e))||(this.request(e,t).catch(()=>{}),{pending:!0})},clearErrors(){for(let[e,t]of this._done)t.error&&this._done.delete(e);this._notify()}};document.addEventListener(`click`,e=>{e.target?.closest?.(`.tcm-plan-retry`)&&(e.preventDefault(),oe.clearErrors())});let J={_statKey:{man:`manual_labor`,int:`intelligence`,end:`endurance`},wsAvgByPosition(e){let t={};Object.values(e||{
}).forEach(e=>{Object.values(e||{}).forEach(e=>{let n=e.workingStats?.value;if(typeof n==`number`&&n>0&&e.position){let r=q.normalize(e.position)||e.position;(t[r]=t[r]||[]).push(n)}})});let n={};return Object.entries(t).forEach(([e,t])=>{n[e]={avg:Math.round(t.reduce((e,t)=>e+t,0)/t.length),count:t.length}}),n},_wsEE(e,t){let n=e[this._statKey[t.primary]]||0,r=e[this._statKey[t.secondary]]||0;return!t.priReq||n/t.priReq<p.OPT_MIN_FIT?null:K.totalEff(n,
t.priReq,r,t.secReq)},_emp(e){return{name:e.name||``,position:e.position||``,manual_labor:e.manual_labor||0,intelligence:e.intelligence||0,endurance:e.endurance||0,effectiveness:{total:e.effectiveness?.total||0,working_stats:e.effectiveness?.working_stats||0}}},planBody({empList:e,positions:t,minGain:n,quotaMode:r,selfQuotas:i,benchShare:a,wsAvg:o}){return{op:`plan`,positions:t,empList:e.map(([e,t])=>[String(e),
this._emp(t)]),minGain:Number(n??3),quotaMode:r||null,selfQuotas:r===`self`?i:void 0,benchShare:r===`bench`?a:void 0,wsAvg:o||null}},_result(e){return{roster:new Map(e.assigned||[]),quotas:e.quotas||null}},plan(e){let t=oe.peek(this.planBody(e));return t.pending?{pending:!0}:t.error?{error:t.error}:this._result(t.data)},async planAsync(e){return this._result(await oe.request(this.planBody(e)))},waitHtml(e){
return e.error?`<div class="tcm-notice" style="border-color:#7f1d1d;color:#fca5a5;">⚠ Could not build the plan on the SCM server: ${String(e.error.msg||`request failed`).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e])} <button class="tcm-btn tcm-plan-retry" style="margin-left:6px;">Retry</button></div>`:`<div class="tcm-notice"><span class="tcm-spin"></span> Building the plan on the SCM server…</div>`}
,benchInputs(e,t){let{employees:n,typeName:r,typeInt:i,directorId:a}=e||{},o=Y.positions(r)||{},s=I.getSettings().benchSameSize,c=Array.isArray(t),l=c?I.buildSavedSourceCache(t):I.getBenchmarkCache(t,s);if(c?!l:!I.benchCacheValid(l,i,s))return{status:`no_cache`,cache:l};let u=l.companyData||{},d=this.wsAvgByPosition(u);if(!Object.keys(d).length)return{status:`no_ws`,cache:l};let f=Object.entries(n||{
}).filter(([e,t])=>t.position!==`Director`&&String(e)!==String(a||``));if(!f.length)return{status:`no_emps`,cache:l};let p={},m=0;Object.values(u).forEach(e=>{m++,Object.values(e||{}).forEach(e=>{if(e.position===`Director`)return;let t=q.normalize(e.position)||e.position;p[t]=(p[t]||0)+1})});let h=e=>{let t=q.normalize(e)||e;return m?(p[t]||0)/m:0},g=e=>d[q.normalize(e)||e]||null,_={empList:f,positions:o,
minGain:I.getSettings().rosterMinGain,quotaMode:`bench`,wsAvg:d,benchShare:Object.fromEntries(Object.keys(o).map(e=>[e,h(e)||0]))};return{status:`ok`,positions:o,empList:f,posAvg:d,wsAvgFn:g,companies:m,cache:l,opts:_}},fromBenchmark(e,t){let n=this.benchInputs(e,t);if(n.status!==`ok`)return n;let r=this.plan(n.opts);return r.pending?{...n,status:`pending`}:r.error?{...n,status:`error`,error:r.error}
:{...n,quotas:r.quotas,roster:r.roster}},async fromBenchmarkAsync(e,t){let n=this.benchInputs(e,t);if(n.status!==`ok`)return n;try{let e=await this.planAsync(n.opts);return{...n,quotas:e.quotas,roster:e.roster}}catch(e){return{...n,status:`error`,error:e}}}},se={_last:{},_emp(e,t){let n=e.effectiveness||{},r={name:e.name||``,position:e.position||``,manual_labor:e.manual_labor||0,intelligence:e.intelligence||0,
endurance:e.endurance||0,effectiveness:{total:n.total||0,working_stats:n.working_stats||0}};return t&&(Object.assign(r.effectiveness,{merits:n.merits||0,settled_in:n.settled_in||0,management:n.management||0,addiction:n.addiction||0}),r.days_in_company=e.days_in_company??null,r.last_action={timestamp:e.last_action?.timestamp||0}),r},_emps(e,t){return Object.fromEntries(Object.entries(e||{}).map(([e,
n])=>[String(e),this._emp(n,t)]))},_peek(e,t){let n=oe.peek(t,`/v1/brain`);return n.data?(this._last[e]=n.data,n):this._last[e]?{data:this._last[e],stale:!0}:n},analysis(e){let t=I.getSettings();return this._peek(`analysis`,{op:`analyse`,positions:Y.positions(e.typeName)||null,employees:this._emps(e.employees,!0),directorId:String(e.directorId||``),snapshot:e.snapshot?{daily:e.snapshot.daily||0,salaries:e.snapshot.salaries||0,
adBudget:e.snapshot.adBudget||0}:null,profile:{daily_income:e.profile?.daily_income||0,employees_hired:e.profile?.employees_hired||0,employees_capacity:e.profile?.employees_capacity||0},environment:e.detailed?.environment||0,settings:{addictionThreshold:t.addictionThreshold??null,inactiveThreshold:t.inactiveThreshold??null,inactiveReplaceThreshold:t.inactiveReplaceThreshold??null,holdsTGP:!!t.stocks?.TGP}
,weights:t.weights||null})},simulate(e,t,n){return oe.request({op:`simulate`,positions:Y.positions(t)||null,emp:this._emp(e,!1),trains:n},`/v1/brain`).then(e=>e.sim)}};oe.onUpdate(()=>{if(!X.state||![`optimize`,`benchmark`,`recs`,`projections`,`proxy_ee_perf`].includes(X._currentTab))return;let e=document.getElementById(`tcm-body`)?.scrollTop||0;X._renderTab(X._currentTab);let t=document.getElementById(`tcm-body`);
t&&(t.scrollTop=e)});let Y={version:p.DATA_VERSION,lastVerified:p.DATA_VERIFIED,typeName(e){return p.TYPE_MAP[e]||null},positions(e){let t=this._db?.[e];if(!t)return null;let n=I.getOverrides()[e]||{};if(!Object.keys(n).length)return t;let r={};for(let[e,i]of Object.entries(t))r[e]={...i,...n[e]||{}};return r},_db:null,load(){if(this._db)return Promise.resolve(this._db);let e=p.NS+`pos_cache`,t=()=>{
X.state&&X._currentTab&&X._renderTab(X._currentTab)},n=null,r=0;try{let t=JSON.parse(b.get(e,``)||`null`);t?.positions&&Date.now()-t.at<2592e6&&(n=t.positions,r=t.at)}catch{}if(n&&Date.now()-r<6048e5)return Promise.resolve(this._db=n);let i=this._loading||=w.call(`/v1/positions`,{}).then(r=>{if(!r?.positions)throw{status:0,code:`no_positions`,msg:`The SCM server sent no company data.`};let i=!n||JSON.stringify(n)!==JSON.stringify(r.positions);
return this._db=r.positions,this._err=null,b.set(e,JSON.stringify({at:Date.now(),positions:r.positions})),i&&t(),this._db}).catch(e=>{if(this._loading=null,e.status===401||e.status===403)throw this._db=null,this._err=e,t(),e;if(n)return this._db=n;throw this._err=e,t(),e});return n?(this._db=n,i.catch(()=>{}),Promise.resolve(n)):i}},ce={TRAIN_RE:/XID=(\d+)[^>]*>([^<]+)<\/a>\s+has been trained by the director/i,
REPORT_RE:/(\w+ report): We had a total of ([\d,]+) customers? and made a gross income of \$([\d,]+)/i,parse(e){if(!e)return{trains:[],reports:[]};let t=[],n=[];for(let[r,i]of Object.entries(e)){let e=i.news||``,a=i.timestamp,o=e.match(this.TRAIN_RE);if(o){t.push({id:r,empId:o[1],empName:o[2].trim(),ts:a});continue}let s=e.match(this.REPORT_RE);s&&n.push({id:r,day:s[1],customers:parseInt(s[2].replace(/,/g,``),
10),income:parseInt(s[3].replace(/,/g,``),10),ts:a,date:new Date(a*1e3).toISOString().slice(0,10)})}return t.sort((e,t)=>t.ts-e.ts),n.sort((e,t)=>t.ts-e.ts),{trains:t,reports:n}},getTodayTrainedFromNews(e){let t=I.trainToday();return e.filter(e=>I.trainDay(e.ts*1e3)===t)}},le={buildSnapshot(e,t,n,r,i){let a=e?.daily_income||0,o=e?.weekly_income||0,s=K.totalSalaries(t),c=n?.advertising_budget||0,l=0,
u=p.STOCK_PRICES[i]||{};if(r)for(let[e,t]of Object.entries(r)){let n=t.sold_amount||t.sold_daily||0,r=u[e]||0;n>0&&r>0&&(l+=n*r)}let d=s+c+l;return{date:I.closedDay(),daily:a,weekly:o,salaries:s,adBudget:c,dailyStockCost:l,netProfit:a-d,popularity:n?.popularity||0,efficiency:n?.efficiency||0,environment:n?.environment||0,trainsAvail:n?.trains_available??0,companyValue:n?.value||0,ts:Date.now()}},getTrend(){
let e=I.getSnapshots();if(e.length<8)return null;let t=e.slice(-7),n=e.slice(-14,-7);if(!n.length)return null;let r=t.reduce((e,t)=>e+t.daily,0)/t.length,i=n.reduce((e,t)=>e+t.daily,0)/n.length,a=r-i;return{delta:a,pct:(a/i*100).toFixed(1)}},getRecentSnapshots(e){let t=new Date;t.setUTCHours(0,0,0,0);let n=new Date(t.getTime()-(e-1)*864e5).toISOString().slice(0,10);return I.getSnapshots().filter(e=>e.date>=n).sort((e,
t)=>e.date.localeCompare(t.date))},getSnapshotsForRange(e){if(e===`all`)return I.getSnapshots().slice().sort((e,t)=>e.date.localeCompare(t.date));if(e===`custom`){let e=X._financeCustomStart||`0000-01-01`,t=X._financeCustomEnd||`9999-12-31`;return I.getSnapshots().filter(n=>n.date>=e&&n.date<=t).sort((e,t)=>e.date.localeCompare(t.date))}let t={7:7,30:30,90:90}[e]||30;return le.getRecentSnapshots(t)}
},ue={sync(e){let t=I.getRotation();t.queue=t.queue.filter(t=>e.includes(t));for(let n of e)!t.queue.includes(n)&&!t.excluded.includes(n)&&t.queue.push(n);return t.pointer>=t.queue.length&&(t.pointer=0),I.saveRotation(t),t},current(){let e=I.getRotation();return e.queue[e.pointer]||null},advance(e=1){let t=I.getRotation();t.queue.length&&(t.pointer=(t.pointer+e)%t.queue.length,I.saveRotation(t))},exclude(e){
let t=I.getRotation();t.queue=t.queue.filter(t=>t!==e),t.excluded.includes(e)||t.excluded.push(e),t.pointer>=t.queue.length&&(t.pointer=0),I.saveRotation(t)},include(e,t){let n=I.getRotation();n.excluded=n.excluded.filter(t=>t!==e),!n.queue.includes(e)&&t.includes(e)&&n.queue.push(e),I.saveRotation(n)},get(){return I.getRotation()}},de={GIF_BASE:`https://raw.githubusercontent.com/DeRonin00/TCM/main/help/`,
_off:null,_miss:new Set,T:{overview:[`Overview`,[`Your company at a glance: daily income, customers, stock, efficiency and every employee.`,`Click an employee row to open their stats, EE, addiction and pay.`,`Warnings at the top point to things to fix today (low stock, inactive staff, addiction).`,`Data refreshes by itself every 2 minutes. Use the ↻ button in the header to refresh now.`]],finance:[`Finance`,
[`Daily income, wages, ads and profit, saved every day so you build a history.`,`Wage Advisor suggests a salary for each employee from their stats and position.`,`Ad Spend Analysis shows whether your advertising pays for itself.`,`Contract Income adds up what your contracts earned.`]],graphs:[`Graphs`,[`Pick what to graph with the chips at the top: money, costs, products, company stats and trains.`,`Each pick gets its own card: the latest value, the change since a week before, and a line over the days.`,`Choose 7 days, 30 days, 90 days or All. SCM remembers your picks.`,`Tap or hover a point for its exact value. Everything comes from what SCM already saved; no extra API calls.`]],
stock:[`Stock`,[`Every product, sorted by how soon it runs out.`,`Price Intelligence tracks your prices and sales so you can see which RRP% made the most money.`,`Start a price experiment to test a new price for a few days, then compare.`,`On Torn's Stock page, Smart Balance fills the order boxes for you.`]],recs:[`Advice`,[`A list of things SCM thinks you should change, most important first.`,`Each card says what to do and why.`,`Dismiss a card if you don't care about it, or snooze it to see it again later.`,`Restore all brings back everything you dismissed.`]],
optimize:[`Optimize`,[`Optimizer: finds the best position for each employee from their working stats.`,`EE Performance: shows how efficient every employee is in their current role.`,`Hiring: fetches applicants and ranks them for your open positions.`,`Role Planner: set how many of each role you want, then Run Assignment to fill them.`]],projections:[`Projections`,[`Simulates your company in the future: income, stars and costs.`,`Change the numbers (employees, ads, prices) to see what happens before you do it in Torn.`]],
benchmark:[`Benchmark`,[`Compares your company with other companies of the same type.`,`Overview: top companies by daily income and how you rank.`,`Employee Stats: average working stats per position across those companies.`,`Build Roster: suggests a roster based on what the best companies run.`,`Fetching takes a while the first time. It is cached, and Resume Fetch continues where it stopped.`]],rotation:[`Training`,
[`Plans who gets your company trains each day.`,`Pick a mode: Priority, Rotational or Weekly. The week grid at the top shows who trains each day.`,`Train profiles: set the Prim and Sec stat for an employee. SCM picks the training position that matches.`,`Exclude employees: ticked employees never get trains until you untick them.`,`Then go to Torn's Train page and use Train next. One click is one train.`,`A company day runs from one daily reset to the next (about 18:08 TCT). A train after the reset counts for the next day. Example: a train on 13/11 at 18:20 counts for 14/11.`]],
calc:[`Contracts`,[`Calculator: how many trains an employee needs to reach a target stat, and in which position.`,`Train Sales: log trains you sell to other people and what they paid.`,`Add Contract: track a training contract until it is paid.`,`A company day runs from one daily reset to the next (about 18:08 TCT). A train after the reset counts for the next day, and Export marks it.`]],proxy_keys:[`Multi-Company: API Keys`,
[`Add the API keys of other companies you manage or help.`,`SCM then reads those companies too, so you can compare them in the next tabs.`,`Keys stay on this device.`]],proxy_compare:[`Multi-Company: Overview`,[`You made from: pick a company and a range (7 days, 30 days, 3 months, all, or your own dates) to see your cut, the company's net, its average and its best day.`,`Each company has its own cut %. Apply to all sets every company at once.`,`Below, one card per company with its latest day: money, ads, EE, popularity and efficiency. EE by role opens the role breakdown.`,`Only days SCM saved count. SCM saves a day each time it refreshes the company.`]],
proxy_table:[`Multi-Company: Compare`,[`One table with every company side by side: revenue, net, your cut, ads, EE, popularity, efficiency, environment and trains.`,`Tick the companies to compare at the top, any number of them. All and None pick every company or none.`,`Your cut uses each company's own cut %, set in Overview. Below the table: your cut over 7 days, 30 days and all time, and the EE of each role per company.`]],
proxy_history:[`Multi-Company: History`,[`The last 30 days of each added company, saved as you use SCM.`]],proxy_ee_perf:[`Multi-Company: EE Performance`,[`Employee efficiency across all your added companies in one table.`]],wage:[`Wage Advisor`,[`Suggests a salary for each employee.`,`Change the multiplier to pay more or less than the suggestion.`,`Hide an employee to leave their salary alone. Restore All shows them again.`]],
week:[`This Week`,[`The training plan for the next 7 days. Today is the first column.`,`The number shows trains for that day. Names show who gets them.`,`After the daily reset (18:00-18:15 TCT) the plan moves forward a day.`]],balance:[`Training Balance`,[`Shows who got more or fewer trains than planned.`,`Employees behind the plan are picked first, so it evens out over time.`]],excl:[`Exclude employees from trains`,
[`Tick an employee to stop SCM from giving them trains in every mode.`,`Untick to bring them back. Their history is kept.`]],ads:[`Ad Spend Analysis`,[`Compares what you spent on ads with the customers and income they brought.`,`Best ad budget compares your past days at each budget and marks the one that made the most profit after ads.`]],contracts:[`Contract Income`,[`Total earned from training contracts. Remove All clears the list.`]],
monthly:[`All-Time Monthly Breakdown`,[`Income, wages and profit for every month SCM has data for.`]],eeopt:[`EE Performance Optimizer`,[`Press Calculate Best Positions. SCM tries every employee in every position.`,`Final Roster is the best result. Position Ranking shows the runners-up.`,`Export CSV saves the results to a file.`]],trainscalc:[`Trains Calculator`,[`Enter current and target stats, pick a training position, and see how many trains it takes.`,`Or enter a number of trains to see the stats you end up with.`,`Train-Swap: train in one position, then switch back to the main role.`]],
rrp:[`Best RRP%`,[`Which price (as % of RRP) made you the most money in the past.`,`More days of data make this more accurate.`]],priceintel:[`Price Intelligence`,[`Your prices and sales for each product over time.`,`Use it with a price experiment to find the best price.`]],schedlog:[`Generated Schedule Log`,[`What the planner suggested each day, so you can check it later.`]],tn_bar:[`Train next (Torn Train page)`,
[`Train next trains the employee SCM picked for today, in the matching position.`,`One click is one train. SCM never trains more than you click.`,`The plan comes from the Training tab in the SCM panel.`]],emp_bar:[`SCM on the Employees page`,[`Roster: SCM builds the best position for each employee on the SCM server and fills Torn's dropdowns.`,`Check the changes, then press Torn's own Submit Changes. Nothing is saved until you do.`,`Min EE gain per move: a move is kept only if it raises EE by at least this much.`,`Backup saves the current roster. Restore puts it back.`,`Salary: set rates or a custom salary for an employee, then Apply sends it to Torn.`]],
smart_bal:[`Smart Balance`,[`Fills the stock order boxes so every product ends up balanced to 100% of your capacity.`,`Check the numbers, then place the order yourself with Torn's button.`]],copy_roster:[`Copy roster`,[`On a company's details page, copies that company's roster into SCM.`,`Use it in the Benchmark or Role Planner to compare or copy their setup.`]],price_bar:[`Price recommendations`,[`Shows a suggested price for each product on Torn's Pricing page.`,`Turn the popup on or off with the button in this bar.`]],
funds:[`Withdraw and deposit presets`,[`One-click amounts for the company funds page.`,`Press ⚙ to set your own amounts. One click fills the amount and presses Withdraw or Deposit for you, so check the amount first.`]]},LABELS:[[`wage advisor`,`wage`],[`this week`,`week`],[`training balance`,`balance`],[`ad spend analysis`,`ads`],[`contract income`,`contracts`],[`all-time monthly`,`monthly`],[`ee performance optimizer`,`eeopt`],
[`trains calculator`,`trainscalc`],[`best rrp`,`rrp`],[`price intelligence`,`priceintel`],[`generated schedule log`,`schedlog`],[`multi-company api keys`,`proxy_keys`],[`company comparison`,`proxy_table`],[`company history`,`proxy_history`]],PAGE:[[`#tcm-train-inject-bar`,`tn_bar`,`in`],[`#tcm-emp-apply-bar`,`emp_bar`,`in`],[`#tcm-smart-balance-btn`,`smart_bal`,`after`],[`#tcm-copy-roster-bar`,`copy_roster`,`in`],
[`#tcm-price-rec-bar`,`price_bar`,`in`],[`#tcm-dep-wrap`,`funds`,`in`],[`#tcm-excl-box > summary`,`excl`,`in`]],WHY:{overview:`Why open it: one look tells you if anything needs fixing today.`,finance:`Why open it: wages are usually your biggest cost. Paying right keeps profit up and staff happy.`,stock:`Why open it: running out of stock means zero sales for that product.`,graphs:`Why open it: a line over weeks shows whether a change you made helped or hurt.`,
recs:`Why open it: SCM checks your whole company and lists the fixes worth the most money first.`,optimize:`Why open it: the right person in the right role raises efficiency, which raises income.`,projections:`Why open it: try a change on paper before you pay for it in Torn.`,benchmark:`Why open it: see what the best companies of your type do differently.`,rotation:`Why open it: company trains are free stats. Spreading them well grows your whole team.`,
calc:`Why open it: know how many trains a goal costs before you promise it.`,wage:`Why it matters: overpaying wastes money, underpaying makes good staff leave.`,week:`Why it matters: you see who is next, so every train lands where it helps most.`,ads:`Why it matters: ads cost money every day, so check they bring in more than they cost.`,rrp:`Why it matters: price too low loses profit, too high loses customers.`,
tn_bar:`Why it matters: training the right person in the right position takes one click.`,emp_bar:`Why it matters: the best roster for your staff can raise efficiency without hiring anyone.`},GOALS:[[`train`,`Train someone in a different stat`,`SCM moves them into a position that trains that stat, then puts them back.`,[{tab:`rotation`,ensure:[`#tcm-view-week`],at:`#tcm-tp-on`,up:`label`,t:`Open Training › This Week and tick "🎯 Train employees in chosen stats".`}
,{tab:`rotation`,ensure:[`#tcm-view-week`,`#tcm-tp-on`],at:`.tcm-tp-row`,t:`Find the employee. Set Prim to the stat you want trained most and Sec to the second one. The → shows the position SCM will train them in.`},{tab:`rotation`,ensure:[`#tcm-view-week`,`#tcm-tp-on`],at:`#tcm-tp-save`,t:`Press Save profiles.`},{torn:`option=employees`,at:`#tcm-train-next-btn`,fallback:`#tcm-train-inject-bar`,t:`On Torn's Employees page, press ▶ Train Next. Each press is one step: SCM sets each move in the list, saves them all with one Submit Changes, trains everyone, then sets them back and saves again.`}
]],[`roles`,`Assign roles effectively`,`SCM builds the best roster from what top companies run, and you apply it one move at a time.`,[{tab:`benchmark`,ensure:[`#tcm-benchsub-overview`],at:`.tcm-bench-cat`,up:`.tcm-mode-toggle`,t:`Benchmark › Overview. Pick who to compare with. Same Rating is a good start.`},{tab:`benchmark`,ensure:[`#tcm-benchsub-overview`],at:`#tcm-bench-workingstats`,up:`label`,
t:`Tick "Fetch working stats". The roster builder needs it.`},{tab:`benchmark`,ensure:[`#tcm-benchsub-overview`],at:`#tcm-bench-load`,t:`Press ▶ Load Benchmark and wait until it finishes. The first load takes a few minutes.`},{torn:`option=employees`,at:`[data-act="bk-make"]`,fallback:`#tcm-emp-apply-bar`,t:`On Torn's Employees page, press 💾 Backup now first, so you can undo everything later.`},{torn:`option=employees`,
at:`[data-act="roster-pick"]`,fallback:`#tcm-emp-apply-bar`,t:`Press 📋 Build Roster, then pick the benchmark range you loaded (for example Same ★).`},{torn:`option=employees`,at:`[data-act="roster-step"]`,fallback:`#tcm-emp-apply-bar`,t:`Press ▶ Apply next move until it says Roster matches. Each press changes one employee.`},{torn:`option=employees`,at:`[data-act="submit"]`,fallback:`#tcm-emp-apply-bar`,
t:`Press ✓ Roster matches — Submit Changes. Nothing changes in Torn until you do.`}]],[`wages`,`Pay the right salaries`,`Recommended pay = highest stat × multiplier + merit EE × merit rate.`,[{tab:`finance`,ensure:[`.tcm-fin-sub[data-sub="wages"]`],at:`#tcm-global-mult`,up:`div`,t:`Finance › Wage Advisor. Set the Global Multiplier ($ per point of each employee's highest stat) and press Save.`},{tab:`finance`,
ensure:[`.tcm-fin-sub[data-sub="wages"]`],at:`#tcm-merit-rate`,up:`div`,t:`Optional: set the Merit EE Rate ($ per merit EE point) and press Save.`},{tab:`finance`,ensure:[`.tcm-fin-sub[data-sub="wages"]`],at:`.tcm-wage-mult`,up:`div`,t:`Someone should earn more or less? Change their own Multiplier. Press Hide to leave their salary alone.`},{torn:`option=employees`,at:`[data-act="sal-step"]`,fallback:`#tcm-emp-apply-bar`,
t:`On Torn's Employees page, press ▶ Apply next salary until it says Salaries match. Each press changes one salary.`},{torn:`option=employees`,at:`[data-act="submit"]`,fallback:`#tcm-emp-apply-bar`,t:`Press ✓ Salaries match — Submit. Nothing changes in Torn until you do.`}]],[`price`,`Price my products`,`Test a price for a few days, then keep the one that made the most profit.`,[{tab:`stock`,ensure:[`.tcm-stock-sub[data-sub="experiments"]`],
at:`#tcm-exp-rrp-pct`,up:`div`,t:`Stock › Experiments. Give the test a name, set Target RRP % (your price as a % of RRP) and how many days to run it.`},{tab:`stock`,ensure:[`.tcm-stock-sub[data-sub="experiments"]`],at:`#tcm-exp-start-btn`,t:`Press ▶ Start Experiment.`},{torn:`option=pricing`,at:`#tcm-price-rec-bar`,t:`On Torn's Pricing page, set that price and leave it for the whole test.`},{tab:`stock`,
ensure:[`.tcm-stock-sub[data-sub="experiments"]`],at:`Best RRP`,t:`When the test ends, press ✓ Complete. Best RRP% shows the price that made the most profit (★).`}]],[`stock`,`Never run out of stock`,`Zero stock means zero sales for that product.`,[{tab:`stock`,ensure:[`.tcm-stock-sub[data-sub="current"]`],at:`Products`,t:`Stock › Current Stock lists your products, the ones running out first at the top.`}
,{torn:`option=stock`,at:`#tcm-smart-balance-btn`,t:`On Torn's Stock page, press ⚖ Smart Balance 100%. It fills the order boxes so every product is balanced.`},{torn:`option=stock`,t:`Check the amounts, then press Torn's own order button.`}]],[`ads`,`Set my ad budget`,`Check your ads bring in more than they cost.`,[{tab:`finance`,ensure:[`.tcm-fin-sub[data-sub="overview"]`],at:`Ad Spend Analysis`,t:`Finance › Finance Overview › Ad Spend Analysis compares what you spend on ads with the income they bring.`}
,{t:`Change the budget in Torn and keep it for 3+ days. Finance › Ad Budget then marks the budget that made the most profit after ads.`}]],[`hire`,`Hire someone good`,`Rank applicants by the efficiency they would have in your company.`,[{tab:`optimize`,ensure:[`#tcm-opt-sub-hiring`],at:`#tcm-hire-fetch-apps`,t:`Optimize › Hiring. Press ↺ Fetch Applicants.`},{tab:`optimize`,ensure:[`#tcm-opt-sub-hiring`],
at:`#tcm-hire-apps-results`,t:`The best fits are at the top. Hire them on Torn's Applications page.`}]],[`top`,`Earn like the top companies`,`See what the best companies of your type run.`,[{tab:`benchmark`,ensure:[`#tcm-benchsub-overview`],at:`.tcm-bench-cat`,up:`.tcm-mode-toggle`,t:`Benchmark › Overview. Pick who to compare with: same rating, higher, or the top.`},{tab:`benchmark`,ensure:[`#tcm-benchsub-overview`],
at:`#tcm-bench-load`,t:`Press ▶ Load Benchmark and wait until it finishes. Tick "Fetch working stats" first if you want their stats too.`},{tab:`benchmark`,ensure:[`#tcm-benchsub-stats`],t:`Employee Stats shows the average working stats per position in those companies.`},{tab:`benchmark`,ensure:[`#tcm-benchsub-advisor`],t:`Build Roster shows the roster those companies run, matched to your staff.`}]],
[`sell`,`Sell trains to someone`,`Log the contract, and SCM reserves their trains every day.`,[{tab:`calc`,ensure:[`#tcm-calcsub-calculator`],at:`Trains Calculator`,t:`Contracts › Calculator. Work out how many trains the buyer's goal needs.`},{tab:`calc`,ensure:[`#tcm-calcsub-sales`],at:`#sale-emp`,up:`div`,t:`Contracts › Train Sales › Add Contract. Pick the employee who bought the trains.`},{tab:`calc`,
ensure:[`#tcm-calcsub-sales`],at:`#sale-trains`,up:`div`,t:`Enter the number of trains and the price (per train or for the whole contract). Set Daily trains to reserve trains for them each day.`},{tab:`calc`,ensure:[`#tcm-calcsub-sales`],at:`#sale-add`,t:`Press Add Contract.`},{tab:`rotation`,ensure:[`#tcm-view-week`],at:`#tcm-mode-contract-rot`,t:`In Training › This Week, pick Contracts so their reserved trains go first.`}
]],[`tax`,`Collect tax from employees`,`See who paid and who still owes.`,[{tab:`finance`,ensure:[`.tcm-fin-sub[data-sub="tax"]`],at:`#tc-config-toggle`,fallback:`#tc-reload`,t:`Finance › Tax Collection. Press ⚙ Config and set the tax for each employee: money or item, amount and period.`},{tab:`finance`,ensure:[`.tcm-fin-sub[data-sub="tax"]`],at:`#tc-reload`,t:`Press ↺ Reload to read payments from your Torn log. If it says your key can't read logs, make a new key with the link in Settings.`}
]],[`multi`,`Run several companies`,`Watch every company you manage from one panel.`,[{tab:`proxy_keys`,at:`#proxy-add-key-btn`,t:`Multi-Co › API Keys. Press + Add API Key.`},{tab:`proxy_keys`,at:`.proxy-key-val`,up:`div`,t:`Type a label and that company director's API key. 📋 Copy Link gives them a link that makes the right key.`},{tab:`proxy_keys`,at:`#proxy-refresh-all-btn`,t:`Press ↺ Refresh All Companies.`}
,{tab:`proxy_compare`,t:`Overview shows what you made from each company over any range, and one card per company. History keeps the last 30 days.`}]],[`companies`,`Look after another company`,`Save up to 2 more companies and switch between them. Each one keeps its own data.`,[{settings:1,ensure:[`.tcm-set-nav button[data-sec="account"]`],at:`#tcm-cos-card`,t:`Settings › Account › Companies. Ask the director of the other company for an API key (Full, or Custom with company and log access).`}
,{settings:1,ensure:[`.tcm-set-nav button[data-sec="account"]`],at:`#tcm-cos-card details`,fallback:`#tcm-cos-card`,t:`Press + Add a company, paste the key, read the note and tick the box. Then press Check key and add.`},{at:`#tcm-co-btn`,fallback:`#tcm-title`,t:`Press the company name in the title to switch. Torn company pages always show your own company.`}]],[`phone`,`Use SCM on my phone too`,`Same training log and settings on every device, end-to-end encrypted.`,
[{settings:1,ensure:[`.tcm-set-nav button[data-sec="sync"]`],at:`#tcm-sync-pass`,up:`div`,fallback:`#tcm-sync-card`,t:`Settings › Sync › Sync between devices. Type a sync passphrase twice (8+ characters) and use the same one on every device. Already shows "● On"? This device is set up; skip to the last step.`},{settings:1,ensure:[`.tcm-set-nav button[data-sec="sync"]`],at:`#tcm-sync-ok`,up:`label`,
fallback:`#tcm-sync-card`,t:`Tick the box, then press Turn on sync.`},{t:`On your phone: install SCM, open Settings › Sync between devices, and type the same passphrase.`}]]],GOAL_OF:{rotation:`train`,tn_bar:`train`,week:`train`,balance:`train`,excl:`train`,trainscalc:`sell`,schedlog:`train`,optimize:`roles`,emp_bar:`roles`,eeopt:`roles`,wage:`wages`,finance:`wages`,stock:`stock`,smart_bal:`stock`,
rrp:`price`,priceintel:`price`,price_bar:`price`,benchmark:`top`,calc:`sell`,contracts:`sell`,proxy_keys:`multi`,proxy_compare:`multi`,proxy_table:`multi`,proxy_history:`multi`,proxy_ee_perf:`multi`,ads:`ads`},TORN_BASE:`https://www.torn.com/companies.php?step=your&type=1#/`,goalsHtml(e){let t=E.esc,n=this.GOALS.find(t=>t[0]===e);return n?`<div class="tcm-goals"><div class="tcm-start-head"><span class="tcm-start-go" data-goal="">‹ All goals</span><b>${t(n[1])}</b></div>
<div class="tcm-start-sub">${t(n[2])}</div>
<button class="tcm-btn green u-w-100p u-mb-8" data-tour="0">▶ Show me, step by step</button>
${n[3].map((e,n)=>`<div class="tcm-start-step"><span class="tcm-start-dot">${n+1}</span><div class="u-f-1 tcm-start-t u-b4">${t(e.t)}</div><span class="tcm-start-go" data-tour="${n}" title="Start the walkthrough from this step">Show me</span></div>`).join(``)}
</div>`:`<div class="tcm-goals"><div class="tcm-start-head"><b>What do you want to do?</b></div>
<div class="tcm-start-sub">Pick a goal to see the exact steps. Press Show me and SCM walks you through them.</div>
${this.GOALS.map(e=>`<div class="tcm-goal-row" data-goal="${e[0]}"><div class="u-f-1"><div class="tcm-start-t">${t(e[1])}</div><div class="tcm-start-d">${t(e[2])}</div></div><span class="tcm-goal-arrow">›</span></div>`).join(``)}
</div>`},showGoals(e){let t=document.getElementById(`tcm-body`);t&&(X._currentTab=`goals`,this._goal=e||``,document.querySelectorAll(`#tcm-sub-tabs .tcm-tab`).forEach(e=>e.classList.remove(`active`)),t.innerHTML=this.goalsHtml(this._goal),t.scrollTop=0)},_sleep:e=>new Promise(t=>setTimeout(t,e)),_find(e,t){if(!e)return null;if(t||=document,/^[#.\[]/.test(e))try{return t.querySelector(e)}catch{return null}
let n=e.toLowerCase().replace(/[^a-z0-9% ]/g,``);return[...t.querySelectorAll(`.tcm-section-label`)].find(e=>(e.textContent||``).toLowerCase().replace(/[^a-z0-9% ]/g,``).trim().startsWith(n))||null},startTour(e,t){this.tour={goal:e,i:t||0},this._tourShow()},endTour(){this.tour=null,I.set(`tour`,null),this._tourClear()},_tourClear(){clearTimeout(this._tourT),this._tourRun=(this._tourRun||0)+1,document.getElementById(`tcm-tour-tip`)?.remove(),
document.querySelectorAll(`.tcm-tour-hl`).forEach(e=>{e.classList.remove(`tcm-tour-hl`),e.dataset.tcmPos&&(e.style.position=``,delete e.dataset.tcmPos)})},async _tourShow(){this._tourClear();let e=this._tourRun,t=this.tour&&this.GOALS.find(e=>e[0]===this.tour.goal),n=t&&t[3][this.tour.i];if(!n){this.endTour();return}I.set(`tour`,{goal:this.tour.goal,i:this.tour.i,ts:Date.now()});let r=document.getElementById(`tcm-wrap`);
if(n.torn){if(!location.pathname.includes(`companies.php`)||!location.hash.includes(n.torn)){this._tourTip(t,n,null,`Opening the Torn page…`);let e=location.pathname.includes(`companies.php`)&&location.search.includes(`step=your`);if(location.href=this.TORN_BASE+n.torn,!e)return;await this._sleep(600)}}else n.settings?(r&&r.style.display===`none`&&document.getElementById(`tcm-launcher`)?.click(),X._currentTab!==`settings`&&document.getElementById(`tcm-btn-settings`)?.click(),
await this._sleep(250)):n.tab&&(r&&r.style.display===`none`&&(document.getElementById(`tcm-launcher`)?.click(),await this._sleep(300)),X._currentTab!==n.tab&&(X._goTab?.(n.tab),await this._sleep(200)));for(let t of n.ensure||[]){if(e!==this._tourRun)return;let n=document.querySelector(`#tcm-body `+t);n&&(n.type===`checkbox`?!n.checked:!n.classList.contains(`active`)&&n.getAttribute(`aria-selected`)!==`true`)&&(n.click(),
await this._sleep(250))}if(e!==this._tourRun)return;if(!n.at&&!n.fallback){this._tourTip(t,n,null);return}let i=n.torn?document:document.getElementById(`tcm-wrap`)||document,a=Date.now()+(n.torn?2e4:4e3),o=Date.now()+(n.torn?1500:500),s=null,c=!1;for(;e===this._tourRun&&Date.now()<a&&(s=this._find(n.at,i),!(s||Date.now()>o&&this._find(n.fallback,i)));)!c&&n.torn&&(this._tourTip(t,n,this._find(n.fallback,
i),`Waiting for the SCM bar to load…`),c=!0),await this._sleep(200);e===this._tourRun&&(s||=this._find(n.fallback,i),s&&n.up&&(s=s.closest(n.up)||s),this._tourTip(t,n,s))},_tourTip(e,t,n,r){document.getElementById(`tcm-tour-tip`)?.remove(),document.querySelectorAll(`.tcm-tour-hl`).forEach(e=>{e.classList.remove(`tcm-tour-hl`),e.dataset.tcmPos&&(e.style.position=``,delete e.dataset.tcmPos)});let i=this.tour.i,
a=e[3].length,o=document.createElement(`div`);o.id=`tcm-tour-tip`;let s=getComputedStyle(document.getElementById(`tcm-wrap`)||document.body).getPropertyValue(`--a`).trim();s&&o.style.setProperty(`--a`,s),o.innerHTML=`<div class="tcm-tour-top"><span></span><span class="tcm-tour-x" data-tour-act="exit" title="Stop the walkthrough">✕</span></div><div class="tcm-tour-t"></div><div class="tcm-tour-note"></div>
<div class="tcm-tour-btns">${i>0?`<button class="tcm-btn" data-tour-act="back">‹ Back</button>`:``}<button class="tcm-btn green" data-tour-act="next">${i+1<a?`Next ›`:`Done ✓`}</button></div>`,o.querySelector(`.tcm-tour-top span`).textContent=`Step `+(i+1)+` of `+a+` · `+e[1],o.querySelector(`.tcm-tour-t`).textContent=t.t,o.querySelector(`.tcm-tour-note`).textContent=r||(t.at&&!n?`Could not find this on the page. Follow the text above.`:``),
document.body.appendChild(o),n&&(n.scrollIntoView({block:`center`,behavior:`smooth`}),getComputedStyle(n).position===`static`&&(n.style.position=`relative`,n.dataset.tcmPos=`1`),n.classList.add(`tcm-tour-hl`));let c=()=>{if(!o.isConnected)return;let e=o.offsetWidth,t=o.offsetHeight,r=window.innerWidth,i=window.innerHeight;if(!n||!n.isConnected){o.style.left=Math.max(8,(r-e)/2)+`px`,o.style.top=Math.max(8,
i-t-24)+`px`;return}let a=n.getBoundingClientRect(),s=a.bottom+12+t<i?a.bottom+12:a.top-t-12>8?a.top-t-12:i-t-12;o.style.left=Math.max(8,Math.min(a.left,r-e-8))+`px`,o.style.top=Math.max(8,s)+`px`};c(),this._tourT=setTimeout(c,450),o._place=c},overviewHtml(e){let t=E.esc,n=``;I.get(`start_card_off`,!1)||(I.get(`start_here_hidden`,!1)?n+=`<div class="tcm-start tcm-start-mini" data-start-show="1"><span class="tcm-start-t">🎯 What do you want to do?</span><span class="tcm-start-go">Show</span></div>`:n+=`<div class="tcm-start">
<div class="tcm-start-head"><b>What do you want to do?</b><span class="tcm-start-hide" data-start-hide="1" title="Fold this card into one line. Settings › Panel can remove it completely.">Hide</span></div>
<div class="tcm-start-sub">Pick a goal. SCM shows the exact steps and can walk you through them.</div>
<div class="tcm-goal-chips">${[`train`,`roles`,`wages`,`price`,`stock`,`top`].map(e=>`<span class="tcm-goal-chip" data-goal="${e}">${t(this.GOALS.find(t=>t[0]===e)[1])}</span>`).join(``)}<span class="tcm-goal-chip" data-goal="">More…</span></div>
</div>`);try{let t=(se.analysis(e).data?.recs||[]).slice(),r=I.get(`rec_dismissed`,{}),i=I.get(`rec_snooze`,{}),a=Date.now(),o={high:0,critical:0,medium:1,warn:1,low:2,info:3},s=t.filter(e=>{let t=(e.empId||`global`)+`_`+(e.title||``).replace(/\s+/g,`_`).slice(0,40);return!r[t]&&!(i[t]>a)}).sort((e,t)=>(o[e.level]??2)-(o[t.level]??2)).slice(0,3);s.length&&!I.get(`top3_off`,!1)&&(n+=`<div class="tcm-top3">
<div class="tcm-start-head"><b>Today's top ${s.length===1?`fix`:s.length+` fixes`}</b><span class="tcm-start-go" data-go="recs">All advice</span><span class="tcm-start-hide" data-top3-off="1" title="Turn this off. Settings › Panel turns it back on.">Turn off</span></div>
${s.map((e,t)=>`<div class="tcm-top3-row"><span class="tcm-top3-n">${t+1}</span><div class="u-f-1"><div class="tcm-start-t">${e.title}</div><div class="tcm-start-d">${e.reason||``}</div></div></div>`).join(``)}
</div>`)}catch{}return n},off(){return this._off===null&&(this._off=!!I.getSettings().hideHelp),this._off},btn(e){return`<span class="tcm-help" data-help="${e}" title="How this works" role="button" tabindex="0">?</span>`},scan(){if(this.off()){document.querySelectorAll(`.tcm-help, .tcm-help-row`).forEach(e=>e.remove());return}let e=document.getElementById(`tcm-body`),t=X._currentTab;if(e&&this.T[t]){
let n=e.querySelector(`:scope > .tcm-help-row`);n&&n.dataset.tab===t||(n?.remove(),e.insertAdjacentHTML(`afterbegin`,`<div class="tcm-help-row" data-tab="${t}">${this.btn(t)}<span>How the ${this.T[t][0]} tab works</span></div>`))}document.querySelectorAll(`#tcm-wrap .tcm-section-label:not([data-help-done])`).forEach(e=>{e.dataset.helpDone=`1`;let t=(e.textContent||``).replace(/[^a-z0-9%\- ]/gi,``).trim().toLowerCase(),
n=this.LABELS.find(([e])=>t.startsWith(e));n&&e.insertAdjacentHTML(`beforeend`,` `+this.btn(n[1]))}),this.PAGE.forEach(([e,t,n])=>{let r=document.querySelector(e);r&&((n===`in`?r.querySelector(`:scope > .tcm-help`):r.nextElementSibling?.classList.contains(`tcm-help`))||r.insertAdjacentHTML(n===`in`?`beforeend`:`afterend`,this.btn(t)))})},close(){document.getElementById(`tcm-help-pop`)?.remove()},open(e,
t){this.close();let n=this.T[e];if(!n)return;let r=document.createElement(`div`);r.id=`tcm-help-pop`;let i=getComputedStyle(document.getElementById(`tcm-wrap`)||document.body).getPropertyValue(`--a`).trim();i&&r.style.setProperty(`--a`,i),r.innerHTML=`<div class="tcm-help-head"><b></b><span class="tcm-help-x" title="Close">✕</span></div><ul></ul>`,r.querySelector(`b`).textContent=n[0];let a=r.querySelector(`ul`);
if(this.WHY[e]){let t=document.createElement(`div`);t.className=`tcm-help-why`,t.textContent=this.WHY[e],r.insertBefore(t,a)}n[1].forEach(e=>{let t=document.createElement(`li`);t.textContent=e,a.appendChild(t)});let o=this.GOAL_OF[e],s=o&&this.GOALS.find(e=>e[0]===o);if(s&&document.getElementById(`tcm-body`)){let e=document.createElement(`div`);e.className=`tcm-help-goal`,e.dataset.goal=o,e.textContent=`Step by step: `+s[1]+` ›`,
r.appendChild(e)}if(!this._miss.has(e)){let t=document.createElement(`img`);t.alt=``,t.onerror=()=>{this._miss.add(e),t.remove()},t.src=this.GIF_BASE+e+`.gif`,r.insertBefore(t,a)}document.body.appendChild(r);let c=t.getBoundingClientRect(),l=r.offsetWidth;r.style.left=Math.max(8,Math.min(c.left-12,window.innerWidth-l-8))+`px`;let u=c.bottom+6,d=r.offsetHeight;r.style.top=(u+d>window.innerHeight-8&&c.top-d-6>8?c.top-d-6:u)+`px`}
,init(){if(this._started)return;this._started=!0,GM_addStyle(` .tcm-help{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;margin-left:6px;border-radius:50%;font:700 11px/1 Inter,sans-serif;color:rgb(var(--a,96,165,250));background:rgba(var(--a,96,165,250),0.12);border:1px solid rgba(var(--a,96,165,250),0.45);cursor:pointer;text-transform:none;letter-spacing:0;vertical-align:middle;flex:0 0 auto;user-select:none}
.tcm-help:hover{background:rgba(var(--a,96,165,250),0.28)}
.tcm-help-row{display:flex;align-items:center;gap:6px;margin:0 0 8px;font:600 11px Inter,sans-serif;color:#9ca3af}
.tcm-help-row .tcm-help{margin-left:0}
#tcm-help-pop{position:fixed;z-index:2147483646;width:min(340px,calc(100vw - 16px));max-height:70vh;overflow:auto;padding:10px 12px;background:#0d1117;color:#e5e7eb;border:1px solid rgba(var(--a,96,165,250),0.5);border-radius:8px;box-shadow:0 8px 28px rgba(0,0,0,0.55);font:12px/1.45 Inter,sans-serif;text-align:left}
#tcm-help-pop .tcm-help-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;color:rgb(var(--a,96,165,250));font-size:13px}
#tcm-help-pop .tcm-help-x{cursor:pointer;color:#9ca3af;padding:0 2px}
#tcm-help-pop img{display:block;width:100%;border-radius:6px;margin:4px 0 8px}
#tcm-help-pop ul{margin:0;padding-left:16px}
#tcm-help-pop li{margin:3px 0}
#tcm-wrap.light .tcm-help-row{color:#6b7280}
#tcm-help-pop .tcm-help-why{margin:0 0 6px;padding:6px 8px;border-radius:6px;background:rgba(var(--a,96,165,250),0.1);color:#f3f4f6;font-weight:600}
.tcm-start,.tcm-top3{margin:0 0 10px;padding:10px 12px;border:1px solid rgba(var(--a,96,165,250),0.35);border-radius:8px;background:rgba(var(--a,96,165,250),0.06);font-family:Inter,sans-serif}
.tcm-start-head{display:flex;align-items:center;gap:8px;margin-bottom:4px;font-size:13px;color:rgb(var(--a,96,165,250))}
.tcm-start-head b{flex:1}
.tcm-start-head span{font-size:11px;color:#9ca3af}
.tcm-start-sub{font-size:11px;color:#9ca3af;margin-bottom:6px}
.tcm-start-step,.tcm-top3-row{display:flex;align-items:flex-start;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,0.05)}
.tcm-start-dot,.tcm-top3-n{flex:0 0 18px;height:18px;border-radius:50%;border:1px solid rgba(var(--a,96,165,250),0.5);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:rgb(var(--a,96,165,250))}
.tcm-start-t{font-size:12px;font-weight:600;color:#e5e7eb}
.tcm-start-d{font-size:11px;color:#9ca3af;margin-top:1px}
.tcm-start-go,.tcm-start-hide{cursor:pointer;font-size:11px;font-weight:700;color:rgb(var(--a,96,165,250)) !important;padding:2px 8px;border:1px solid rgba(var(--a,96,165,250),0.4);border-radius:4px;white-space:nowrap}
#tcm-wrap.light .tcm-start-t{color:#111827}
.tcm-start-mini{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;cursor:pointer}
.tcm-goals{padding:2px 0;font-family:Inter,sans-serif}
.tcm-goal-row{display:flex;align-items:center;gap:8px;padding:8px 10px;margin:5px 0;border:1px solid rgba(var(--a,96,165,250),0.25);border-radius:6px;cursor:pointer}
.tcm-goal-row:hover,.tcm-goal-chip:hover{background:rgba(var(--a,96,165,250),0.12)}
.tcm-goal-arrow{font-size:18px;color:rgb(var(--a,96,165,250))}
.tcm-goal-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.tcm-goal-chip{cursor:pointer;font-size:11px;font-weight:600;padding:4px 9px;border-radius:12px;border:1px solid rgba(var(--a,96,165,250),0.4);color:#e5e7eb}
#tcm-wrap.light .tcm-goal-chip{color:#111827}
.tcm-tour-hl{z-index:2147483640 !important;outline:3px solid rgb(var(--a,244,114,182)) !important;outline-offset:3px;border-radius:4px;box-shadow:0 0 0 4px rgba(var(--a,244,114,182),0.25),0 0 0 9999px rgba(0,0,0,0.5) !important}
#tcm-tour-tip{position:fixed;z-index:2147483647;width:min(320px,calc(100vw - 16px));padding:10px 12px;background:#0d1117;color:#e5e7eb;border:1px solid rgb(var(--a,244,114,182));border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,0.6);font:13px/1.45 Inter,sans-serif;transition:top 0.2s,left 0.2s}
#tcm-tour-tip .tcm-tour-top{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:rgb(var(--a,244,114,182));font-weight:700;margin-bottom:4px}
#tcm-tour-tip .tcm-tour-x{cursor:pointer;color:#9ca3af}
#tcm-tour-tip .tcm-tour-t{font-weight:600}
#tcm-tour-tip .tcm-tour-note{font-size:11px;color:#f59e0b;margin-top:4px}
#tcm-tour-tip .tcm-tour-note:empty{display:none}
#tcm-tour-tip .tcm-tour-btns{display:flex;justify-content:flex-end;gap:6px;margin-top:8px}
#tcm-help-pop .tcm-help-goal{margin-top:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.08);color:rgb(var(--a,96,165,250));cursor:pointer;font-weight:600}
`),document.addEventListener(`click`,e=>{let t=e.target.closest?.(`.tcm-help`);if(t){if(e.preventDefault(),e.stopPropagation(),e.type!==`click`)return;let n=document.getElementById(`tcm-help-pop`);if(n&&n.dataset.key===t.dataset.help){this.close();return}this.open(t.dataset.help,t);let r=document.getElementById(`tcm-help-pop`);r&&(r.dataset.key=t.dataset.help)}else e.type===`click`&&(e.target.closest?.(`.tcm-help-x`)||!e.target.closest?.(`#tcm-help-pop`))&&this.close()}
,!0),document.addEventListener(`click`,e=>{let t=e.target.closest?.(`#tcm-wrap [data-goal], #tcm-help-pop [data-goal]`);if(t){e.preventDefault(),e.stopPropagation(),this.close(),document.getElementById(`tcm-wrap`)?.style.display===`none`&&document.getElementById(`tcm-launcher`)?.click(),this.showGoals(t.dataset.goal);return}let n=e.target.closest?.(`#tcm-wrap [data-tour]`);if(n){e.preventDefault(),
e.stopPropagation(),this.startTour(this._goal,Number(n.dataset.tour));return}let r=e.target.closest?.(`#tcm-tour-tip [data-tour-act]`);if(r){e.preventDefault(),e.stopPropagation();let t=r.dataset.tourAct;if(t===`exit`||t===`next`&&this.tour&&this.tour.i+1>=(this.GOALS.find(e=>e[0]===this.tour.goal)?.[3].length||0)){this.endTour();return}this.tour.i+=t===`back`?-1:1,this._tourShow();return}let i=e.target.closest?.(`#tcm-btn-discord.tcm-discord-new`);
if(i&&(I.set(`discord_seen`,!0),i.classList.remove(`tcm-discord-new`),i.querySelector(`.tcm-discord-dot`)?.remove()),e.target.closest?.(`#tcm-btn-goals`)){e.preventDefault(),e.stopPropagation(),this.showGoals(``);return}let a=e.target.closest?.(`#tcm-wrap [data-go]`),o=e.target.closest?.(`#tcm-wrap [data-start-hide]`),s=e.target.closest?.(`#tcm-wrap [data-start-show]`);e.target.closest?.(`#tcm-wrap [data-top3-off]`)?(e.preventDefault(),
e.stopPropagation(),I.set(`top3_off`,!0),X._renderTab(X._currentTab)):o||s?(e.preventDefault(),e.stopPropagation(),I.set(`start_here_hidden`,!!o),X._renderTab(X._currentTab)):a&&(e.preventDefault(),e.stopPropagation(),a.dataset.go===`settings`?document.getElementById(`tcm-btn-settings`)?.click():X._goTab?.(a.dataset.go))},!0),document.addEventListener(`mousedown`,e=>{e.target.closest?.(`.tcm-help`)&&e.stopPropagation()}
,!0),window.addEventListener(`scroll`,()=>document.getElementById(`tcm-tour-tip`)?._place?.(),!0),window.addEventListener(`resize`,()=>document.getElementById(`tcm-tour-tip`)?._place?.());let e=I.get(`tour`,null);e&&e.goal&&Date.now()-(e.ts||0)<18e5?(this.tour={goal:e.goal,i:e.i||0},setTimeout(()=>this._tourShow(),1200)):e&&I.set(`tour`,null),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&(this.close(),
this.tour&&this.endTour()),(e.key===`Enter`||e.key===` `)&&e.target.classList?.contains(`tcm-help`)&&(e.preventDefault(),this.open(e.target.dataset.help,e.target))}),new MutationObserver(()=>{try{this.scan()}catch{}}).observe(document.body,{childList:!0,subtree:!0}),this.scan()}},X={container:null,state:null,_resizing:!1,injectStyles(){GM_addStyle(` @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');#tcm-wrap{position:fixed;box-sizing:border-box;top:80px;left:20px;width:440px;min-width:340px;min-height:200px;max-height:90vh;background:linear-gradient(180deg,#0d1117 0%,#090c11 100%);border:1px solid #252d3d;border-radius:8px;font-family:'Inter','Segoe UI',system-ui,sans-serif;font-size:13px;line-height:1.5;z-index:2147483640;box-shadow:0 12px 40px rgba(0,0,0,0.85),0 0 0 1px rgba(74,222,128,0.14),0 0 80px rgba(74,222,128,0.06);display:flex;flex-direction:column;overflow:hidden;resize:both;color:#d1d5db}
#tcm-wrap.pinned{resize:none}
#tcm-wrap.tcm-full{top:0 !important;left:0 !important;right:0 !important;bottom:0 !important;width:100vw !important;height:100vh !important;height:100dvh !important;min-width:0 !important;max-width:none !important;max-height:none !important;border-radius:0 !important;resize:none !important}
#tcm-wrap.tcm-full #tcm-body{max-height:none !important}
#tcm-titlebar{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(135deg,#111827 0%,#0e1520 60%,#111827 100%);padding:0 12px;height:44px;border-bottom:1px solid #1e2a3a;cursor:grab;flex-shrink:0;position:relative;user-select:none}
#tcm-titlebar::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent 0%,rgba(74,222,128,0.3) 30%,rgba(74,222,128,0.5) 50%,rgba(74,222,128,0.3) 70%,transparent 100%);animation:tcm-glow-pulse 3s ease-in-out infinite}
#tcm-titlebar:active{cursor:grabbing}
#tcm-title{display:flex;align-items:center;gap:8px;font-family:'Inter',sans-serif;font-weight:700;font-size:13px;color:#4ade80;letter-spacing:0.05em;text-transform:uppercase;text-shadow:0 0 18px rgba(74,222,128,0.35);flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden}
#tcm-co-btn{flex:0 0 auto;min-width:0;max-width:75%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tcm-title .tcm-title-txt,#tcm-title span.tcm-version{flex:0 1000 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
#tcm-title span.tcm-version{font-size:10px;color:#2d3a4a;font-weight:400;letter-spacing:0;text-transform:none;text-shadow:none}
#tcm-controls{flex-shrink:0;display:flex;gap:4px;align-items:center}
.tcm-ctrl-btn{background:rgba(255,255,255,0.02);border:1px solid #252d3d;border-radius:4px;color:#4b5563;cursor:pointer;padding:4px 8px;font-size:12px;font-family:'JetBrains Mono',monospace;transition:all 0.15s ease;line-height:1.4}
.tcm-ctrl-btn:hover{border-color:#4ade80;color:#4ade80;background:rgba(74,222,128,0.07);transform:translateY(-1px);box-shadow:0 2px 8px rgba(74,222,128,0.15)}
.tcm-ctrl-btn.active{border-color:#4ade80;color:#4ade80;background:rgba(74,222,128,0.1);box-shadow:0 0 8px rgba(74,222,128,0.2) inset}
.tcm-discord-btn{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;vertical-align:middle}
.tcm-discord-btn svg{display:block}
.tcm-discord-btn{position:relative}
.tcm-ctrl-btn.tcm-discord-new{color:#8c96ff;border-color:#5865f2;animation:tcm-discord-glow 1.8s ease-in-out infinite}
@keyframes tcm-discord-glow{0%,100%{box-shadow:0 0 0 0 rgba(88,101,242,0.55)}
50%{box-shadow:0 0 0 5px rgba(88,101,242,0)}
}
@media (prefers-reduced-motion:reduce){.tcm-ctrl-btn.tcm-discord-new{animation:none;box-shadow:0 0 0 2px rgba(88,101,242,0.5)}
}
.tcm-discord-dot{position:absolute;top:-7px;right:-9px;background:#ef4444;color:#fff;font:700 8px/1 sans-serif;padding:2px 3px;border-radius:6px;letter-spacing:0.03em;pointer-events:none}
.tcm-ctrl-btn.tcm-discord-btn:hover{border-color:#5865f2;color:#5865f2;background:rgba(88,101,242,0.1);box-shadow:0 2px 8px rgba(88,101,242,0.2)}
.tcm-ctrl-btn.danger:hover{border-color:#ef4444;color:#ef4444;background:rgba(239,68,68,0.08);box-shadow:0 2px 8px rgba(239,68,68,0.15)}
#tcm-tabs{display:flex;flex-direction:column;background:#0a0e14;flex-shrink:0;user-select:none}
#tcm-sub-tabs{display:flex;flex-wrap:wrap;border-bottom:1px solid #1a2332;padding:2px 4px 0;gap:1px}
.tcm-tab{padding:6px 11px;font-size:11px;font-weight:600;color:#4b5563;cursor:pointer;white-space:nowrap;border-bottom:2px solid transparent;border-radius:4px 4px 0 0;transition:all 0.15s ease;text-transform:uppercase;letter-spacing:0.06em;font-family:'Inter',sans-serif}
.tcm-tab:hover{color:#9ca3af;background:rgba(255,255,255,0.03)}
.tcm-tab.active{color:#4ade80;border-bottom-color:#4ade80;background:rgba(74,222,128,0.09);text-shadow:0 0 12px rgba(74,222,128,0.55),0 0 28px rgba(74,222,128,0.2);animation:tcm-tab-shimmer 3.5s ease-in-out infinite}
#tcm-body{flex:1;overflow-y:auto;padding:12px;scrollbar-width:thin;scrollbar-color:#1e2a3a transparent}
#tcm-body::-webkit-scrollbar{width:5px}
#tcm-body::-webkit-scrollbar-track{background:transparent}
#tcm-body::-webkit-scrollbar-thumb{background:#1e2a3a;border-radius:3px}
#tcm-body::-webkit-scrollbar-thumb:hover{background:#2d3a4a}
#tcm-statusbar{display:flex;align-items:center;justify-content:space-between;user-select:none;background:#070a0e;padding:4px 12px;border-top:1px solid #141c28;font-size:10px;color:#2d3a4a;flex-shrink:0;font-family:'JetBrains Mono',monospace}
#tcm-statusbar span.ok{color:#34d472}
#tcm-statusbar span.warn{color:#f59e0b}
#tcm-statusbar span.err{color:#ef4444}
.tcm-card{background:linear-gradient(180deg,#111c2b 0%,#0f1825 100%);border:1px solid #1e2a3a;border-radius:6px;margin-bottom:8px;overflow:hidden;transition:all 0.25s ease}
.tcm-card:hover{border-color:#2d3d52;box-shadow:0 8px 32px rgba(0,0,0,0.55),0 0 0 1px rgba(74,222,128,0.08);transform:translateY(-1px)}
.tcm-card-header{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:rgba(0,0,0,0.2);border-bottom:1px solid #1a2535;cursor:pointer;font-weight:700;font-size:11px;color:#4b6080;text-transform:uppercase;letter-spacing:0.08em;transition:color 0.15s}
.tcm-card-header:hover{color:#9ca3af}
.tcm-card-body{padding:10px 12px}
.tcm-row{display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.03);font-size:13px;line-height:1.4}
.tcm-row:last-child{border-bottom:none}
.tcm-row .lbl{color:#8b95a5;font-size:13px;font-weight:500}
.tcm-row .val{font-weight:600;color:#e8ecf0;font-family:'JetBrains Mono',monospace;font-size:13px}
.tcm-row .val.green{color:#4ade80;text-shadow:0 0 8px rgba(74,222,128,0.2)}
.tcm-row .val.red{color:#f87171}
.tcm-row .val.amber{color:#fbbf24}
.tcm-row .val.blue{color:#60a5fa}
.tcm-badge{display:inline-flex;align-items:center;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;font-family:'Inter',sans-serif;vertical-align:middle}
.tcm-badge.high{background:rgba(239,68,68,0.18);color:#fca5a5;border:1px solid rgba(239,68,68,0.4);box-shadow:0 0 6px rgba(239,68,68,0.1) inset;animation:tcm-pulse-red 2.5s ease-in-out infinite}
.tcm-badge.medium{background:rgba(245,158,11,0.18);color:#fcd34d;border:1px solid rgba(245,158,11,0.4)}
.tcm-badge.low{background:rgba(96,165,250,0.18);color:#93c5fd;border:1px solid rgba(96,165,250,0.4)}
.tcm-badge.green{background:rgba(74,222,128,0.18);color:#6ee7b7;border:1px solid rgba(74,222,128,0.4);box-shadow:0 0 6px rgba(74,222,128,0.1) inset}
.tcm-badge.tier-0{background:rgba(239,68,68,0.12);color:#f87171;border:1px solid rgba(239,68,68,0.25)}
.tcm-badge.tier-1{background:rgba(245,158,11,0.12);color:#fbbf24;border:1px solid rgba(245,158,11,0.3)}
.tcm-badge.tier-2{background:rgba(52,211,153,0.12);color:#34d399;border:1px solid rgba(52,211,153,0.3);box-shadow:0 0 6px rgba(52,211,153,0.1) inset}
.tcm-badge.tier-3{background:rgba(96,165,250,0.12);color:#93c5fd;border:1px solid rgba(96,165,250,0.3);box-shadow:0 0 6px rgba(96,165,250,0.1) inset}
.tcm-badge.tier-4{background:rgba(167,139,250,0.18);color:#c4b5fd;border:1px solid rgba(167,139,250,0.4);box-shadow:0 0 8px rgba(167,139,250,0.15) inset}
.tcm-rec{padding:10px 12px;margin-bottom:7px;border-radius:6px;border-left:3px solid #1f2937;background:linear-gradient(135deg,#0d1420 0%,#0b1018 100%);position:relative;overflow:hidden;transition:all 0.2s ease;animation:tcm-slide-in 0.25s ease}
.tcm-rec:hover{transform:translateX(3px);filter:brightness(1.1)}
.tcm-rec::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;opacity:0.15;background:linear-gradient(90deg,transparent,currentColor,transparent)}
.tcm-rec.high{border-left-color:#ef4444;background:linear-gradient(135deg,#130a0a 0%,#0d1018 100%);box-shadow:-3px 0 18px rgba(239,68,68,0.2)}
.tcm-rec.medium{border-left-color:#f59e0b;background:linear-gradient(135deg,#130f06 0%,#0d1018 100%)}
.tcm-rec.low{border-left-color:#60a5fa;background:linear-gradient(135deg,#071020 0%,#0d1018 100%)}
.tcm-rec .rec-title{font-weight:700;font-size:13px;color:#e8ecf0;margin-bottom:4px;line-height:1.3}
.tcm-rec .rec-body{font-size:12px;color:#b0b8c4;line-height:1.6}
.tcm-rec .rec-meta{display:flex;gap:5px;margin-top:6px;flex-wrap:wrap}
.tcm-emp{display:flex;justify-content:space-between;align-items:center;min-height:78px;padding:9px 6px;border-bottom:1px solid rgba(255,255,255,0.04);font-size:13px;line-height:1.5;border-radius:3px;transition:background 0.1s}
.tcm-emp:hover{background:rgba(255,255,255,0.02)}
.tcm-emp:last-child{border-bottom:none}
.tcm-emp .emp-name{color:#e8ecf0;font-weight:600;font-size:13px}
.tcm-emp .emp-sub{font-size:11px;color:#8b95a5;margin-top:2px;font-family:'Inter',sans-serif}
.tcm-emp .emp-right{text-align:right;flex-shrink:0;margin-left:8px;width:150px}
.tcm-bar{width:60px;height:4px;background:#1a2535;border-radius:2px;overflow:hidden;display:inline-block;vertical-align:middle;margin-left:4px}
.tcm-bar-fill{height:100%;border-radius:2px;background:linear-gradient(90deg,#34d472,#4ade80);transition:width 0.4s ease;box-shadow:0 0 6px rgba(74,222,128,0.4)}
.tcm-bar-fill.red{background:linear-gradient(90deg,#dc2626,#ef4444);box-shadow:0 0 6px rgba(239,68,68,0.3)}
.tcm-bar-fill.amber{background:linear-gradient(90deg,#d97706,#f59e0b);box-shadow:0 0 6px rgba(245,158,11,0.3)}
.tcm-btn{background:linear-gradient(180deg,#1a2535 0%,#141d2b 100%);border:1px solid #252d3d;border-radius:5px;color:#b0b8c4;padding:5px 11px;cursor:pointer;font-size:12px;font-family:'Inter',sans-serif;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;transition:all 0.15s ease;line-height:1.4}
.tcm-btn:hover{background:linear-gradient(180deg,#253045 0%,#1c2738 100%);border-color:#3d4f68;color:#e8ecf0;transform:translateY(-1px);box-shadow:0 3px 10px rgba(0,0,0,0.3)}
.tcm-btn:active{transform:translateY(0);box-shadow:none}
.tcm-btn.green{background:rgba(74,222,128,0.1);border-color:rgba(74,222,128,0.35);color:#4ade80}
.tcm-btn.green:hover{background:rgba(74,222,128,0.18);border-color:rgba(74,222,128,0.55);box-shadow:0 3px 12px rgba(74,222,128,0.2)}
.tcm-btn.red{background:rgba(239,68,68,0.1);border-color:rgba(239,68,68,0.35);color:#f87171}
.tcm-btn.red:hover{background:rgba(239,68,68,0.18);border-color:rgba(239,68,68,0.5);box-shadow:0 3px 10px rgba(239,68,68,0.15)}
.tcm-btn.amber{background:rgba(245,158,11,0.1);border-color:rgba(245,158,11,0.35);color:#fbbf24}
.tcm-btn.amber:hover{background:rgba(245,158,11,0.18);box-shadow:0 3px 10px rgba(245,158,11,0.15)}
.tcm-input{background:#070a0e;border:1px solid #1a2535;border-radius:5px;color:#e8ecf0;padding:6px 9px;font-size:13px;font-family:'Inter',sans-serif;outline:none;transition:border-color 0.15s,box-shadow 0.15s;line-height:1.4}
.tcm-input:focus{border-color:#4ade80;box-shadow:0 0 0 2px rgba(74,222,128,0.1)}
.tcm-filter-bar{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px}
.tcm-filter-btn{padding:3px 10px;border-radius:999px;background:#111c2b;border:1px solid #1e2a3a;color:#4b6080;cursor:pointer;font-size:11px;font-family:'Inter',sans-serif;font-weight:600;transition:all 0.15s ease;text-transform:uppercase;letter-spacing:0.04em}
.tcm-filter-btn:hover{border-color:rgba(74,222,128,0.5);color:#4ade80;background:rgba(74,222,128,0.05)}
.tcm-filter-btn.active{background:rgba(74,222,128,0.12);border-color:rgba(74,222,128,0.5);color:#4ade80;box-shadow:0 0 8px rgba(74,222,128,0.1) inset}
.tcm-queue-item{display:flex;justify-content:space-between;align-items:center;padding:7px 10px;margin-bottom:4px;border-radius:6px;background:linear-gradient(135deg,#0c1422 0%,#0a1018 100%);border:1px solid #1a2535;font-size:13px;font-family:'Inter',sans-serif;line-height:1.4;transition:border-color 0.15s}
.tcm-queue-item:hover{border-color:#2d3d52}
.tcm-queue-item.current{background:linear-gradient(135deg,#071a10 0%,#061210 100%);border-color:rgba(74,222,128,0.4);box-shadow:0 0 12px rgba(74,222,128,0.06),inset 0 0 20px rgba(74,222,128,0.03);color:#4ade80}
.tcm-queue-item.trained-today{opacity:0.6}
.tcm-queue-item .q-name{font-weight:600;color:#d8dde6}
.tcm-queue-item .q-meta{font-size:11px;color:#4b6080;margin-top:2px;font-family:'Inter',sans-serif}
.tcm-train-log{width:100%;border-collapse:collapse;font-size:12px}
.tcm-train-log th{color:#9ca3af;font-weight:600;padding:4px 8px;text-align:left;font-size:11px;text-transform:uppercase;border-bottom:1px solid #1f2937;font-family:'Inter',sans-serif}
.tcm-train-log td{padding:5px 8px;border-bottom:1px solid #0d1117;color:#d1d5db;font-family:'Inter',sans-serif}
.tcm-train-log td:first-child{color:#e5e7eb;font-weight:600}
.tcm-train-log .count-high{color:#4ade80;font-weight:700;font-family:'JetBrains Mono',monospace}
.tcm-train-log .count-mid{color:#f59e0b;font-weight:700;font-family:'JetBrains Mono',monospace}
.tcm-train-log .count-low{color:#ef4444;font-weight:700;font-family:'JetBrains Mono',monospace}
.tcm-section-label{font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.12em;font-family:'Inter',sans-serif;padding:8px 0 5px;border-bottom:1px solid #1f2937;margin-bottom:10px}
.tcm-stat-chip{display:inline-block;background:#1f2937;border-radius:3px;padding:2px 7px;font-size:11px;font-family:'JetBrains Mono',monospace;color:#d1d5db;margin:2px 3px 2px 0}
#tcm-wrap .tcm-tos{width:100%;border-collapse:collapse;font-size:11px;margin:0 0 10px}
#tcm-wrap .tcm-tos td{padding:6px 8px;border-top:1px solid #1f2937;vertical-align:top;text-align:left;line-height:1.5;color:#d1d5db !important;background:transparent}
#tcm-wrap .tcm-tos td.k{font-weight:700;color:#f3f4f6 !important;white-space:nowrap}
#tcm-wrap .tcm-tos em{font-style:normal;font-weight:700;color:#4ade80}
#tcm-wrap.light .tcm-tos td{color:#374151 !important;border-color:#e5e7eb}
#tcm-wrap.light .tcm-tos td.k{color:#111827 !important}
#tcm-wrap.light .tcm-tos em{color:#15803d}
#tcm-wrap .tcm-set-nav{position:sticky;top:-13px;z-index:3;display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;margin:0 0 12px;padding:3px;background:#0b0f15;border:1px solid #1f2937;border-radius:9px}
#tcm-wrap .tcm-set-nav::-webkit-scrollbar{display:none}
#tcm-wrap .tcm-set-nav button{flex:1 0 auto;margin:0;padding:7px 10px;border:0;border-radius:7px;background:transparent;color:#8b95a7;font:600 12px 'Inter',system-ui,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;white-space:nowrap;transition:background .15s,color .15s}
#tcm-wrap .tcm-set-nav button:hover{color:#e5e7eb}
#tcm-wrap .tcm-set-nav button[aria-selected="true"]{background:#1c2533;color:#f3f4f6;box-shadow:inset 0 0 0 1px #2b3647}
#tcm-wrap .tcm-set-sec.off{display:none !important}
#tcm-wrap .tcm-set-card{background:#10151e;border:1px solid #1d2532;border-radius:10px;padding:13px 14px;margin:0 0 10px}
#tcm-wrap .tcm-set-card.warn{border-color:rgba(239,68,68,0.28)}
#tcm-wrap .tcm-set-card h4{margin:0 0 3px;font:700 13px 'Inter',system-ui,sans-serif;color:#f3f4f6;letter-spacing:0;text-transform:none}
#tcm-wrap .tcm-set-card .sub{margin:0 0 11px;font-size:11.5px;line-height:1.55;color:#8b95a7}
#tcm-wrap .tcm-set-card .sub:last-child{margin-bottom:0}
#tcm-wrap .tcm-set-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#tcm-wrap .tcm-set-row + .tcm-set-row{margin-top:8px}
#tcm-wrap .tcm-set-hint{font-size:11px;color:#6b7585}
#tcm-wrap .tcm-set-check{display:flex;align-items:center;gap:9px;padding:7px 0;margin:0;font-size:12.5px;color:#e5e7eb;cursor:pointer}
#tcm-wrap .tcm-set-check + .tcm-set-check{border-top:1px solid #1a212c}
#tcm-wrap .tcm-set-check input{accent-color:#4ade80;width:15px;height:15px;margin:0;flex-shrink:0}
#tcm-wrap #tcm-gift-id::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none}
#tcm-wrap .tcm-ad p{margin:6px 0 0;font-size:12.5px;line-height:1.5;color:#aab3c2}
#tcm-wrap .tcm-ad p strong{color:#4ade80}
#tcm-wrap .tcm-ad-ans{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px;font-size:13px;color:#aab3c2}
#tcm-wrap .tcm-ad-ans b{font-size:26px;font-weight:700;color:#4ade80;font-variant-numeric:tabular-nums;line-height:1.1}
#tcm-wrap .tcm-ad .tcm-ad-warn{margin-top:8px;padding:8px 10px;border:1px solid rgba(245,158,11,0.3);border-radius:6px;background:rgba(245,158,11,0.06);color:#e7c38a}
#tcm-wrap .tcm-ad-tbl{width:100%;margin:12px 0 4px;border-collapse:collapse;font-size:12.5px;font-variant-numeric:tabular-nums}
#tcm-wrap .tcm-ad-tbl th{padding:0 8px 6px;font-size:11px;font-weight:600;color:#6b7280;text-align:right;border-bottom:1px solid #1d2532}
#tcm-wrap .tcm-ad-tbl th:first-child,#tcm-wrap .tcm-ad-tbl td:first-child{text-align:left;padding-left:0}
#tcm-wrap .tcm-ad-tbl td{padding:8px;text-align:right;color:#d1d5db;border-bottom:1px solid #161d28}
#tcm-wrap .tcm-ad-tbl td:last-child{font-weight:600;color:#f3f4f6}
#tcm-wrap .tcm-ad-tbl tr.best td{background:rgba(74,222,128,0.07)}
#tcm-wrap .tcm-ad-tbl tr.best td:last-child{color:#4ade80}
#tcm-wrap .tcm-ad-tbl tr.few td{color:#6b7280}
#tcm-wrap .tcm-ad-tbl em{margin-left:6px;padding:1px 6px;border-radius:9px;background:rgba(74,222,128,0.15);color:#4ade80;font-style:normal;font-size:10px;font-weight:700}
#tcm-wrap .tcm-ad-tbl small{display:block;font-size:10px;color:#b45309}
#tcm-wrap .tcm-ad-how{margin-top:10px;font-size:12px;color:#8b95a7}
#tcm-wrap .tcm-ad-how summary{cursor:pointer;color:#93c5fd;font-weight:600}
#tcm-wrap .tcm-ad-how ol{margin:8px 0 0;padding-left:18px;line-height:1.55}
#tcm-wrap .tcm-ad-how li + li{margin-top:4px}
#tcm-wrap.light .tcm-ad p,#tcm-wrap.light .tcm-ad-ans{color:#4b5563}
#tcm-wrap.light .tcm-ad-tbl td{color:#374151;border-color:#eceef2}
#tcm-wrap.light .tcm-ad-tbl td:last-child{color:#111827}
#tcm-wrap .tcm-gift-steps{container-type:inline-size;list-style:none;counter-reset:gs;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:4px 0 12px;padding:0}
#tcm-wrap .tcm-gift-steps li{counter-increment:gs;position:relative;padding:10px 10px 10px 38px;background:#0c1119;border:1px solid #1d2532;border-radius:8px}
#tcm-wrap .tcm-gift-steps li::before{content:counter(gs);position:absolute;left:10px;top:10px;width:20px;height:20px;border-radius:50%;background:rgba(74,222,128,0.12);color:#4ade80;font:700 11px/20px 'Inter',system-ui,sans-serif;text-align:center}
#tcm-wrap .tcm-gift-steps b{display:block;font-size:12.5px;font-weight:600;color:#f3f4f6;line-height:1.35}
#tcm-wrap .tcm-gift-steps span{display:block;margin-top:2px;font-size:11.5px;line-height:1.45;color:#8b95a7}
@media (max-width:560px){#tcm-wrap .tcm-gift-steps{grid-template-columns:1fr}
}
#tcm-wrap .tcm-gift-anon{display:flex;gap:10px;align-items:flex-start;margin:0 0 12px;padding:10px 12px;border:1px solid #1d2532;border-radius:8px;cursor:pointer}
#tcm-wrap .tcm-gift-anon:has(input:checked){border-color:rgba(167,139,250,0.45);background:rgba(167,139,250,0.06)}
#tcm-wrap .tcm-gift-anon input{margin:2px 0 0;width:15px;height:15px;accent-color:#a78bfa;flex:none}
#tcm-wrap .tcm-gift-anon b{display:block;font-size:12.5px;font-weight:600;color:#f3f4f6}
#tcm-wrap .tcm-gift-anon small{display:block;margin-top:2px;font-size:11.5px;line-height:1.45;color:#8b95a7}
#tcm-wrap .tcm-gift-how{margin:0 0 14px;padding:12px;border:1px solid rgba(74,222,128,0.3);border-radius:8px;background:rgba(74,222,128,0.04)}
#tcm-wrap .tcm-gift-how-top{font-size:12px;color:#8b95a7}
#tcm-wrap .tcm-gift-how-top b{font-size:14px;color:#f3f4f6;font-weight:700}
#tcm-wrap .tcm-gift-how-top span{margin-left:4px;font-size:11px;color:#5f6b7d;font-variant-numeric:tabular-nums}
#tcm-wrap .tcm-gift-how-top em{margin-left:8px;padding:1px 7px;border-radius:10px;background:rgba(167,139,250,0.14);color:#c4b5fd;font-style:normal;font-size:10.5px;font-weight:600}
#tcm-wrap .tcm-gift-price{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 0 10px;font-size:12px;color:#8b95a7}
#tcm-wrap .tcm-gift-price b{color:#f3f4f6;font-variant-numeric:tabular-nums}
#tcm-wrap .tcm-gift-price a{color:#93c5fd;text-underline-offset:2px}
#tcm-wrap .tcm-gift-msg{display:flex;align-items:center;gap:10px;padding:6px 6px 6px 12px;border:1px solid #263041;border-radius:8px;background:#0a0e15}
#tcm-wrap .tcm-gift-msg span{font-size:11px;color:#5f6b7d}
#tcm-wrap .tcm-gift-msg code{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;font:700 15px 'JetBrains Mono',monospace;color:#4ade80;user-select:all}
#tcm-wrap .tcm-gift-msg .tcm-btn,#tcm-wrap .tcm-gift-how-act .tcm-btn{margin:0;text-decoration:none;display:inline-flex;align-items:center}
#tcm-wrap .tcm-gift-how-act{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#tcm-wrap .tcm-gift-how p{margin:10px 0 0;font-size:11.5px;line-height:1.45;color:#8b95a7}
#tcm-wrap .tcm-gf-sum small{display:block;margin-top:2px;font-size:11px;color:#5f6b7d}
#tcm-wrap.light .tcm-gift-steps li,#tcm-wrap.light .tcm-gift-anon,#tcm-wrap.light .tcm-gift-msg{background:#f8f9fb;border-color:#e3e6eb}
#tcm-wrap.light .tcm-gift-steps b,#tcm-wrap.light .tcm-gift-anon b,#tcm-wrap.light .tcm-gift-how-top b,#tcm-wrap.light .tcm-gift-price b{color:#111827}
#tcm-wrap.light .tcm-gift-msg code{color:#15803d}
#tcm-wrap .tcm-gf-sum{margin:2px 0 10px;font-size:12px;color:#8b95a7}
#tcm-wrap .tcm-gf-sum strong{font-weight:600}
#tcm-wrap .tcm-gf-empty{margin:4px 0 0;padding:14px;border:1px dashed #263041;border-radius:8px;font-size:12px;color:#8b95a7;text-align:center}
#tcm-wrap .tcm-gf-list{container-type:inline-size;display:flex;flex-direction:column;gap:6px}
#tcm-wrap .tcm-gf-head{display:flex;justify-content:space-between;margin:10px 2px 0;font-size:11px;font-weight:600;color:#8b95a7}
#tcm-wrap .tcm-gf-head:first-child{margin-top:0}
#tcm-wrap .tcm-gf-head span:last-child{font-variant-numeric:tabular-nums;color:#5f6b7d}
#tcm-wrap .tcm-gf{display:grid;grid-template-columns:minmax(0,1fr) 92px auto;grid-template-areas:"who left act";align-items:center;gap:4px 12px;padding:9px 10px 9px 12px;background:#0c1119;border:1px solid #1d2532;border-radius:8px;transition:border-color .15s ease-out}
#tcm-wrap .tcm-gf:hover{border-color:#2b3647}
#tcm-wrap .tcm-gf-who{grid-area:who;min-width:0;display:flex;flex-direction:column;gap:1px}
#tcm-wrap .tcm-gf-who a{color:#f3f4f6;font-size:13px;font-weight:600;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tcm-wrap .tcm-gf-who a:hover{text-decoration:underline;text-underline-offset:2px}
#tcm-wrap .tcm-gf-who span{font-size:11px;color:#5f6b7d;font-variant-numeric:tabular-nums}
#tcm-wrap .tcm-gf-left{grid-area:left;display:grid;grid-template-columns:auto 1fr;column-gap:5px;align-items:baseline;line-height:1.15}
#tcm-wrap .tcm-gf-left b{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums;color:#4ade80}
#tcm-wrap .tcm-gf-left span{font-size:11px;color:#8b95a7}
#tcm-wrap .tcm-gf-left small{grid-column:1 / -1;font-size:10.5px;color:#5f6b7d}
#tcm-wrap .tcm-gf[data-g="soon"] .tcm-gf-left b,#tcm-wrap .tcm-gf[data-g="wait"] .tcm-gf-left b{color:#f59e0b}
#tcm-wrap .tcm-gf[data-g="ended"] .tcm-gf-left b{color:#f87171}
#tcm-wrap .tcm-gf[data-g="life"] .tcm-gf-left b{color:#a78bfa}
#tcm-wrap .tcm-gf[data-g="soon"]{border-color:rgba(245,158,11,0.35)}
#tcm-wrap .tcm-gf[data-g="ended"]{opacity:.8}
#tcm-wrap .tcm-gf-act{grid-area:act;display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:6px}
#tcm-wrap .tcm-gf-act .tcm-btn{display:inline-flex;align-items:center;justify-content:center;min-height:30px;margin:0;padding:0 10px !important;font-size:11px;text-decoration:none;white-space:nowrap}
#tcm-wrap .tcm-gf.has-pend{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"who left" "act act"}
#tcm-wrap .tcm-gf.has-pend .tcm-gf-left{grid-template-columns:auto auto;justify-content:end;text-align:right}
#tcm-wrap .tcm-gf.has-pend .tcm-gf-act{padding-top:6px;margin-top:2px;border-top:1px solid #161d28}
#tcm-wrap .tcm-gf-act .tcm-btn[disabled]{opacity:.4;cursor:default;transform:none;box-shadow:none}
#tcm-wrap .tcm-gf-pend{display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:0 4px 0 10px;border:1px solid rgba(74,222,128,0.35);border-radius:6px;background:rgba(74,222,128,0.06);white-space:nowrap}
#tcm-wrap .tcm-gf-pend strong{font-size:12px;font-weight:700;color:#4ade80;font-variant-numeric:tabular-nums}
#tcm-wrap .tcm-gf-pend small{font-size:10.5px;color:#8b95a7;font-variant-numeric:tabular-nums}
#tcm-wrap .tcm-gf-x{width:22px;height:22px;padding:0;border:0;border-radius:4px;background:none;color:#8b95a7;font-size:11px;cursor:pointer}
#tcm-wrap .tcm-gf-x:hover{color:#f87171;background:rgba(239,68,68,0.1)}
#tcm-wrap .tcm-gf-act .tcm-gf-go{font-weight:700}
#tcm-wrap .tcm-gf-rm{margin:0 0 0 2px;padding:5px 4px;border:0;background:none;font:500 11px 'Inter',system-ui,sans-serif;color:#6b7280;cursor:pointer;border-radius:4px}
#tcm-wrap .tcm-gf-rm:hover{color:#f87171}
#tcm-wrap .tcm-gf a:focus-visible,#tcm-wrap .tcm-gf button:focus-visible{outline:2px solid #4ade80;outline-offset:2px}
@container (max-width:430px){#tcm-wrap .tcm-gf{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"who left" "act act"}
#tcm-wrap .tcm-gf-left{grid-template-columns:auto auto;justify-content:end;text-align:right}
#tcm-wrap .tcm-gf-act{flex-wrap:wrap;justify-content:flex-start;padding-top:6px;margin-top:2px;border-top:1px solid #161d28}
#tcm-wrap .tcm-gf-pend{flex:1;justify-content:space-between}
#tcm-wrap .tcm-gf-act .tcm-btn{flex:1;text-align:center}
#tcm-wrap .tcm-gf-rm{margin-left:auto}
}
#tcm-wrap.light .tcm-gf{background:#f8f9fb;border-color:#e3e6eb}
#tcm-wrap.light .tcm-gf-who a{color:#111827}
#tcm-wrap.light .tcm-gf-act{border-color:#eceef2}
#tcm-wrap.light .tcm-gf-left b{color:#15803d}
#tcm-wrap.light .tcm-gf[data-g="soon"] .tcm-gf-left b,#tcm-wrap.light .tcm-gf[data-g="wait"] .tcm-gf-left b{color:#b45309}
#tcm-wrap.light .tcm-gf[data-g="ended"] .tcm-gf-left b{color:#dc2626}
#tcm-wrap.light .tcm-gf[data-g="life"] .tcm-gf-left b{color:#7c3aed}
#tcm-wrap .tcm-set-kv{display:flex;justify-content:space-between;gap:10px;padding:6px 0;font-size:12px;color:#8b95a7}
#tcm-wrap .tcm-set-kv + .tcm-set-kv{border-top:1px solid #1a212c}
#tcm-wrap .tcm-set-kv b{font-weight:600;color:#e5e7eb;font-family:'JetBrains Mono',monospace;font-size:11.5px;text-align:right}
#tcm-wrap .tcm-set-kv b.ok{color:#4ade80}
#tcm-wrap .tcm-set-kv b.bad{color:#f87171}
#tcm-wrap .tcm-set-kv b.amber{color:#f59e0b}
#tcm-wrap .tcm-set-num{width:70px !important;text-align:center;font-family:'JetBrains Mono',monospace;margin:0 !important}
#tcm-wrap .tcm-set-list{margin:0 0 11px;padding-left:18px;font-size:11.5px;line-height:1.6;color:#aab3c2}
#tcm-wrap .tcm-set-list li{margin:3px 0}
#tcm-wrap .tcm-set-more{margin-top:10px;border-top:1px solid #1a212c;padding-top:8px}
#tcm-wrap .tcm-set-more>summary{cursor:pointer;font-size:11.5px;font-weight:600;color:#7aa7ff;list-style:none}
#tcm-wrap .tcm-set-more>summary::-webkit-details-marker{display:none}
#tcm-wrap .tcm-set-more>summary::before{content:'▸ '}
#tcm-wrap .tcm-set-more[open]>summary::before{content:'▾ '}
#tcm-wrap .tcm-set-more[open]>summary{margin-bottom:8px}
#tcm-wrap .tcm-set-msg{font-size:11.5px;margin-top:8px;color:#8b95a7}
#tcm-wrap .tcm-set-msg.bad{color:#f87171}
#tcm-wrap .tcm-set-msg.ok{color:#4ade80}
#tcm-wrap.light .tcm-set-nav{background:#eef0f3;border-color:#dfe3e8}
#tcm-wrap.light .tcm-set-nav button{color:#5b6472}
#tcm-wrap.light .tcm-set-nav button:hover{color:#111827}
#tcm-wrap.light .tcm-set-nav button[aria-selected="true"]{background:#ffffff;color:#111827;box-shadow:0 1px 2px rgba(0,0,0,0.08),inset 0 0 0 1px #dfe3e8}
#tcm-wrap.light .tcm-set-card{background:#ffffff;border-color:#e3e6eb}
#tcm-wrap.light .tcm-set-card h4{color:#111827}
#tcm-wrap.light .tcm-set-card .sub,#tcm-wrap.light .tcm-set-kv{color:#5b6472}
#tcm-wrap.light .tcm-set-kv b,#tcm-wrap.light .tcm-set-check{color:#1f2937}
#tcm-wrap.light .tcm-set-check + .tcm-set-check,#tcm-wrap.light .tcm-set-kv + .tcm-set-kv,#tcm-wrap.light .tcm-set-more{border-color:#eceef2}
#tcm-wrap.light .tcm-set-list{color:#374151}
#tcm-wrap.light .tcm-set-kv b.ok,#tcm-wrap.light .tcm-set-msg.ok{color:#15803d}
#tcm-wrap{--k-ok:#4ade80;--k-warn:#f59e0b;--k-bad:#ef4444;--k-info:#60a5fa;--k-gold:#fbbf24;--k-t1:#e5e7eb;--k-t2:#d1d5db;--k-t3:#9ca3af;--k-t4:#6b7280;--k-t5:#4b5563;--k-t6:#374151;--k-ln:#1f2937;--k-vio:#a78bfa;--k-red2:#f87171;--k-yel:#facc15;--k-t0:#f3f4f6;--k-t2b:#c9d1d9}
#tcm-wrap.light{--k-ok:#15803d;--k-warn:#b45309;--k-bad:#b91c1c;--k-info:#1d4ed8;--k-gold:#b45309;--k-t1:#111827;--k-t2:#374151;--k-t3:#374151;--k-t4:#374151;--k-t5:#1f2937;--k-t6:#374151;--k-ln:#e5e7eb;--k-vio:#6d28d9;--k-red2:#b91c1c;--k-yel:#a16207;--k-t0:#111827;--k-t2b:#374151}
#tcm-wrap .k-ok{color:var(--k-ok) !important}
#tcm-wrap .k-warn{color:var(--k-warn) !important}
#tcm-wrap .k-bad{color:var(--k-bad) !important}
#tcm-wrap .k-info{color:var(--k-info) !important}
#tcm-wrap .k-gold{color:var(--k-gold) !important}
#tcm-wrap .k-t1{color:var(--k-t1) !important}
#tcm-wrap .k-t2{color:var(--k-t2) !important}
#tcm-wrap .k-t3{color:var(--k-t3) !important}
#tcm-wrap .k-t4{color:var(--k-t4) !important}
#tcm-wrap .k-t5{color:var(--k-t5) !important}
#tcm-wrap .k-t6{color:var(--k-t6) !important}
#tcm-wrap .k-fs9{font-size:9px !important}
#tcm-wrap .k-fs10{font-size:10px !important}
#tcm-wrap .k-fs11{font-size:11px !important}
#tcm-wrap .k-fs12{font-size:12px !important}
#tcm-wrap .k-fs14{font-size:14px !important}
#tcm-wrap .k-fs15{font-size:15px !important}
#tcm-wrap .k-b4{font-weight:400 !important}
#tcm-wrap .k-b6{font-weight:600 !important}
#tcm-wrap .k-b7{font-weight:700 !important}
#tcm-wrap .k-b8{font-weight:800 !important}
#tcm-wrap .k-mono{font-family:'JetBrains Mono',monospace !important}
#tcm-wrap .k-r{text-align:right !important}
#tcm-wrap .k-nw{white-space:nowrap !important}
#tcm-wrap .k-min0{min-width:0 !important}
#tcm-wrap .k-ell{white-space:nowrap !important;overflow:hidden !important;text-overflow:ellipsis !important}
#tcm-wrap .k-line{font-size:12px;padding:4px 0}
#tcm-wrap .k-line.sm{font-size:11px}
#tcm-wrap .k-line.xs{font-size:11px;padding:3px 0}
#tcm-wrap .k-cap{font-size:10px;color:var(--k-t4);text-transform:uppercase;letter-spacing:0.05em}
#tcm-wrap .k-note{font-size:10px;color:var(--k-t5);margin-top:6px}
#tcm-wrap .k-note.rule{margin-top:8px;line-height:1.5;border-top:1px solid var(--k-ln);padding-top:6px}
#tcm-wrap .k-chips{display:flex;gap:6px;flex-wrap:wrap}
#tcm-wrap .k-chip{font-size:11px;font-weight:700;border:1px solid;border-radius:4px;padding:2px 7px;white-space:nowrap}
#tcm-wrap .k-chip.ok{color:var(--k-ok);background:#4ade801a;border-color:#4ade8055}
#tcm-wrap .k-chip.bad{color:var(--k-bad);background:#ef44441a;border-color:#ef444455}
#tcm-wrap .k-chip.warn{color:var(--k-warn);background:#f59e0b1a;border-color:#f59e0b55}
#tcm-wrap .k-chip.info{color:var(--k-info);background:#60a5fa1a;border-color:#60a5fa55}
#tcm-wrap .k-chip.t4{color:var(--k-t4);background:#6b72801a;border-color:#6b728055}
#tcm-wrap .k-link{border-radius:4px;padding:3px 10px;font-size:11px;font-weight:600;text-decoration:none;white-space:nowrap;cursor:pointer}
#tcm-wrap .k-link.ok{background:rgba(74,222,128,0.1);border:1px solid rgba(74,222,128,0.3);color:var(--k-ok)}
#tcm-wrap .k-link.info{background:rgba(96,165,250,0.1);border:1px solid rgba(96,165,250,0.3);color:var(--k-info)}
#tcm-wrap.light .k-link.ok{background:rgba(22,163,74,0.12)}
#tcm-wrap.light .k-link.info{background:rgba(29,78,216,0.08)}
#tcm-wrap .k-names{font-size:11px;color:var(--k-t3);margin-top:4px;line-height:1.5}
#tcm-wrap .k-names>b{font-weight:700}
#tcm-wrap .k-stats{display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap;margin-bottom:8px}
#tcm-wrap .k-stat{font-family:'JetBrains Mono',monospace;font-size:16px;font-weight:700;color:var(--k-t1)}
#tcm-wrap .k-stat.big{font-size:22px;font-weight:800;line-height:1.1}
#tcm-wrap .k-bar{height:3px;background:#1f2937;border-radius:2px;margin-top:2px}
#tcm-wrap .k-bar>i{display:block;height:3px;border-radius:2px;font-style:normal}
#tcm-wrap .k-head{display:flex;align-items:center;gap:8px;padding:8px 0 6px;border-bottom:1px solid var(--k-ln);margin-bottom:10px;flex-wrap:wrap}
#tcm-wrap .k-head .nm{font-size:15px;font-weight:800;color:var(--k-ok);letter-spacing:0.02em}
#tcm-wrap .k-head .st{margin-left:2px;letter-spacing:1px}
#tcm-wrap .k-head .st>span{font-size:15px;line-height:1}
#tcm-wrap .k-eg{display:grid;grid-template-columns:minmax(0,1fr) 46px 36px 40px 50px;gap:3px 6px;align-items:center}
#tcm-wrap .k-eg.hd{padding:8px 6px 4px;margin-top:8px;border-bottom:1px solid #374151;font-size:9px;color:var(--k-t4);text-transform:uppercase;letter-spacing:0.05em}
#tcm-wrap .tcm-ov-emp{border-left:3px solid transparent;border-bottom:1px solid var(--k-ln)}
#tcm-wrap .tcm-ov-emp.f-bad{border-left-color:#ef4444}
#tcm-wrap .tcm-ov-emp.f-warn{border-left-color:#f59e0b}
#tcm-wrap .tcm-ov-emp.f-ok{border-left-color:#4ade80}
#tcm-wrap .tcm-ov-emp>summary{padding:5px 6px}
#tcm-wrap .k-en{font-weight:600;color:var(--k-t1);font-size:12px}
#tcm-wrap .k-ep{font-size:10px;color:var(--k-t4)}
#tcm-wrap .k-ee{font-family:'JetBrains Mono',monospace;font-weight:800;font-size:13px}
#tcm-wrap .k-cell{text-align:right;font-family:'JetBrains Mono',monospace;font-size:11px}
#tcm-wrap .tcm-st-hi{color:#ffffff;font-weight:700}
#tcm-wrap .tcm-ov-emp>summary{list-style:none;cursor:pointer}
#tcm-wrap .tcm-ov-emp>summary::-webkit-details-marker{display:none}
#tcm-wrap .tcm-ov-emp>summary:hover{background:rgba(255,255,255,0.03)}
#tcm-wrap .tcm-ov-emp .tcm-ov-chev{display:inline-block;color:#6b7280;font-size:11px;margin-left:4px;transition:transform .15s}
#tcm-wrap .tcm-ov-emp[open] .tcm-ov-chev{transform:rotate(90deg)}
#tcm-wrap .tcm-ov-det{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 10px;margin:0 6px 6px 6px;padding:7px 9px;background:rgba(255,255,255,0.03);border:1px solid #1f2937;border-radius:6px;font-family:'JetBrains Mono',monospace;font-size:11px}
#tcm-wrap .tcm-ov-det>div{white-space:nowrap}
#tcm-wrap .tcm-ov-det .k{color:#6b7280;margin-right:4px}
#tcm-wrap.light .tcm-ov-emp>summary:hover,#tcm-wrap.light .tcm-ov-det{background:rgba(0,0,0,0.03);border-color:#e5e7eb}
#tcm-wrap .tcm-st-lo{color:#8b95a7;font-weight:500}
#tcm-wrap.light .tcm-st-hi{color:#000000}
#tcm-wrap.light .tcm-st-lo{color:#6b7280}
#tcm-wrap.theme-purple,#tcm-launcher.theme-purple,html.tcm-th-purple{--a:167,139,250;--bg1:#150f24;--bg2:#0e0a18;--bd:#33264d;--tb1:#1d1533;--tb2:#150f26;--c1:#1f1636;--c2:#181229;--tabs:#100b1c;--stat:#0b0714;--b1:#2a1f45;--b2:#20173a;--bbd:#3a2c5c}
#tcm-wrap.theme-ocean,#tcm-launcher.theme-ocean,html.tcm-th-ocean{--a:56,189,248;--bg1:#0a1624;--bg2:#07101b;--bd:#1c3652;--tb1:#0f2236;--tb2:#0b1a2b;--c1:#0f2338;--c2:#0c1c2e;--tabs:#08121e;--stat:#060d16;--b1:#16314b;--b2:#102740;--bbd:#214566}
#tcm-wrap.theme-ember,#tcm-launcher.theme-ember,html.tcm-th-ember{--a:251,146,60;--bg1:#1a110a;--bg2:#120c07;--bd:#4a2f1a;--tb1:#24170d;--tb2:#1b110a;--c1:#271a0f;--c2:#20150c;--tabs:#150d07;--stat:#0e0904;--b1:#3a2614;--b2:#2e1e10;--bbd:#5a3b20}
#tcm-wrap.theme-rose,#tcm-launcher.theme-rose,html.tcm-th-rose{--a:244,114,182;--bg1:#1c0e17;--bg2:#130a10;--bd:#4d2640;--tb1:#26121f;--tb2:#1c0e17;--c1:#281320;--c2:#20101a;--tabs:#150a11;--stat:#0e070b;--b1:#3d1c32;--b2:#2f1627;--bbd:#5e2c4e}
#tcm-wrap.theme-midnight,#tcm-launcher.theme-midnight,html.tcm-th-midnight{--a:74,222,128;--bg1:#000000;--bg2:#000000;--bd:#1c1c1c;--tb1:#0a0a0a;--tb2:#050505;--c1:#0b0b0b;--c2:#080808;--tabs:#000000;--stat:#000000;--b1:#151515;--b2:#0e0e0e;--bbd:#262626}
html[class*="tcm-th-"] .tcm-pl-top,html[class*="tcm-th-"] .tcm-pl-pos,html[class*="tcm-th-"] .tcm-pl-how,html[class*="tcm-th-"] #tcm-emp-apply-bar,html[class*="tcm-th-"] #tcm-train-inject-bar{background:linear-gradient(180deg,var(--c1) 0%,var(--c2) 100%) !important;border-color:var(--bd) !important}
html[class*="tcm-th-"] .tcm-pl-row{border-top-color:var(--bd) !important}
html[class*="tcm-th-"] .tcm-mc-stats{background:var(--bd) !important}
html[class*="tcm-th-"] .tcm-mc-stat{background:var(--c2) !important}
html[class*="tcm-th-"] .tcm-mc-sel,html[class*="tcm-th-"] .tcm-mc-date,html[class*="tcm-th-"] .tcm-mc-num{background:var(--stat) !important;border-color:var(--bbd) !important}
html[class*="tcm-th-"] .tcm-mc-pill{background:var(--b1) !important;border-color:var(--bbd) !important}
html[class*="tcm-th-"] .tcm-mc-pill.on{background:rgba(var(--a),0.15) !important;border-color:rgba(var(--a),0.45) !important;color:rgb(var(--a)) !important}
html[class*="tcm-th-"] .tcm-mc-bar{background:var(--b1) !important}
html[class*="tcm-th-"] .tcm-pl-head{border-bottom-color:var(--bd) !important}
html[class*="tcm-th-"] #tcm-copy-roster-bar,html[class*="tcm-th-"] #tcm-price-rec-bar{background:var(--stat) !important;border-color:var(--bd) !important}
html[class*="tcm-th-"] #tcm-emp-apply-bar .tcm-ea-sec:not(:first-child){border-top-color:var(--bd) !important}
html[class*="tcm-th-"] #tcm-emp-apply-bar .tcm-ea-btn,html[class*="tcm-th-"] #tcm-train-inject-bar .tcm-tb-mode.on:not(.amber){border-color:rgba(var(--a),0.45) !important;background:rgba(var(--a),0.12) !important;color:rgb(var(--a)) !important}
#tcm-wrap[class*="theme-"]{background:linear-gradient(180deg,var(--bg1) 0%,var(--bg2) 100%);border-color:var(--bd);box-shadow:0 12px 40px rgba(0,0,0,0.85),0 0 0 1px rgba(var(--a),0.16),0 0 80px rgba(var(--a),0.07)}
#tcm-wrap[class*="theme-"] #tcm-titlebar{background:linear-gradient(135deg,var(--tb1) 0%,var(--tb2) 60%,var(--tb1) 100%);border-bottom-color:var(--bd)}
#tcm-wrap[class*="theme-"] #tcm-titlebar::after{background:linear-gradient(90deg,transparent 0%,rgba(var(--a),0.3) 30%,rgba(var(--a),0.5) 50%,rgba(var(--a),0.3) 70%,transparent 100%)}
#tcm-wrap[class*="theme-"] #tcm-title{color:rgb(var(--a));text-shadow:0 0 18px rgba(var(--a),0.35)}
#tcm-wrap[class*="theme-"] .tcm-ctrl-btn{border-color:var(--bbd)}
#tcm-wrap[class*="theme-"] .tcm-ctrl-btn:hover,#tcm-wrap[class*="theme-"] .tcm-ctrl-btn.active{border-color:rgb(var(--a));color:rgb(var(--a));background:rgba(var(--a),0.1);box-shadow:none}
#tcm-wrap[class*="theme-"] #tcm-tabs{background:var(--tabs)}
#tcm-wrap[class*="theme-"] #tcm-sub-tabs{border-bottom-color:var(--bd)}
#tcm-wrap[class*="theme-"] .tcm-tab.active{color:rgb(var(--a));border-bottom-color:rgb(var(--a));background:rgba(var(--a),0.1);text-shadow:0 0 12px rgba(var(--a),0.45);animation:none}
#tcm-wrap[class*="theme-"] #tcm-statusbar{background:var(--stat);border-top-color:var(--bd)}
#tcm-wrap[class*="theme-"] .tcm-card{background:linear-gradient(180deg,var(--c1) 0%,var(--c2) 100%);border-color:var(--bd)}
#tcm-wrap[class*="theme-"] .tcm-card:hover{border-color:var(--bbd);box-shadow:0 8px 32px rgba(0,0,0,0.55),0 0 0 1px rgba(var(--a),0.1)}
#tcm-wrap[class*="theme-"] .tcm-btn{background:linear-gradient(180deg,var(--b1) 0%,var(--b2) 100%);border-color:var(--bbd)}
#tcm-wrap[class*="theme-"] .tcm-btn:hover{background:var(--b1);border-color:rgba(var(--a),0.5)}
#tcm-wrap[class*="theme-"] .tcm-btn.green{background:rgba(var(--a),0.12);border-color:rgba(var(--a),0.4);color:rgb(var(--a))}
#tcm-wrap[class*="theme-"] .tcm-btn.green:hover{background:rgba(var(--a),0.2);border-color:rgba(var(--a),0.6);box-shadow:0 3px 12px rgba(var(--a),0.2)}
#tcm-wrap[class*="theme-"] .tcm-input{background:var(--stat);border-color:var(--bbd)}
#tcm-wrap[class*="theme-"] .tcm-input:focus{border-color:rgb(var(--a));box-shadow:0 0 0 2px rgba(var(--a),0.15)}
#tcm-wrap[class*="theme-"] .tcm-filter-btn:hover{border-color:rgba(var(--a),0.5);color:rgb(var(--a));background:rgba(var(--a),0.06)}
#tcm-wrap[class*="theme-"] .tcm-filter-btn.active{background:rgba(var(--a),0.14);border-color:rgba(var(--a),0.5);color:rgb(var(--a));box-shadow:none}
#tcm-wrap[class*="theme-"] #tcm-body::-webkit-scrollbar-thumb{background:var(--bbd)}
#tcm-wrap[class*="theme-"] .tcm-set-nav{background:var(--stat);border-color:var(--bd)}
#tcm-wrap[class*="theme-"] .tcm-set-nav button[aria-selected="true"]{background:rgba(var(--a),0.14);box-shadow:inset 0 0 0 1px rgba(var(--a),0.4);color:#f3f4f6}
#tcm-wrap[class*="theme-"] .tcm-set-card{background:var(--c2);border-color:var(--bd)}
#tcm-wrap[class*="theme-"] .tcm-set-check input{accent-color:rgb(var(--a))}
#tcm-wrap[class*="theme-"] .tcm-queue-item{background:linear-gradient(135deg,var(--c1) 0%,var(--c2) 100%);border-color:var(--bd)}
#tcm-wrap[class*="theme-"] .tcm-mode-toggle{border-color:var(--bd)}
#tcm-wrap[class*="theme-"] .tcm-mode-toggle button{background:var(--stat);border-right-color:var(--bd)}
#tcm-wrap[class*="theme-"] .tcm-mode-toggle button.active{background:rgba(var(--a),0.12);color:rgb(var(--a))}
#tcm-wrap[class*="theme-"] .u-bg-111827{background:var(--c2) !important}
#tcm-wrap[class*="theme-"] .u-bg-0a0e14,#tcm-wrap[class*="theme-"] .u-bg-0d1117{background:var(--stat) !important}
#tcm-wrap[class*="theme-"] .u-bd-1-solid-1f2937{border-color:var(--bd) !important}
#tcm-wrap[class*="theme-"] .u-bdb-1-solid-1f2937,#tcm-wrap[class*="theme-"] .u-bdb-1-solid-111827{border-bottom-color:var(--bd) !important}
#tcm-wrap[class*="theme-"] .u-bdt-1-solid-1f2937{border-top-color:var(--bd) !important}
#tcm-launcher[class*="theme-"]{background:linear-gradient(135deg,var(--c1) 0%,var(--bg2) 100%);border-color:rgba(var(--a),0.4);color:rgb(var(--a));box-shadow:0 0 10px rgba(var(--a),0.22),0 4px 14px rgba(0,0,0,0.7);text-shadow:0 0 12px rgba(var(--a),0.5)}
#tcm-launcher[class*="theme-"]:hover{border-color:rgba(var(--a),0.75);box-shadow:0 0 18px rgba(var(--a),0.38),0 4px 16px rgba(0,0,0,0.7)}
#tcm-launcher[class*="theme-"].err{border-color:rgba(239,68,68,0.5);color:#f87171}
#tcm-launcher[class*="theme-"].loading{border-color:rgba(245,158,11,0.5);color:#fbbf24}
.tcm-pal-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px 10px;margin:6px 0}
.tcm-pal{display:flex;align-items:center;gap:7px;font-size:12px;color:#d1d5db;cursor:pointer}
.tcm-pal input[type=color]{width:30px;height:22px;padding:0;border:1px solid #374151;border-radius:4px;background:none;cursor:pointer;flex-shrink:0}
.tcm-pal-x{margin-left:auto;color:#6b7280;font-weight:700;padding:0 4px}
.tcm-pal-x:hover{color:#ef4444}
.tcm-pal-x.off{display:none}
#tcm-wrap.light .tcm-pal{color:#374151}
#tcm-wrap.light .tcm-pal input[type=color]{border-color:#d1d5db}
.tcm-theme-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
.tcm-theme-opt{position:relative;margin:0;padding:0;border:1px solid #252d3d;border-radius:9px;background:transparent;cursor:pointer;overflow:hidden;text-align:left;font:600 11px 'Inter',system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#9ca3af;transition:border-color .15s,transform .15s}
.tcm-theme-opt:hover{transform:translateY(-1px);border-color:#3d4f68}
.tcm-theme-opt[aria-pressed="true"]{border-color:#e5e7eb;color:#f3f4f6;box-shadow:0 0 0 1px #e5e7eb inset}
.tcm-theme-opt .sw{display:block;height:38px;position:relative}
.tcm-theme-opt .sw i{position:absolute;left:8px;right:8px;bottom:7px;height:5px;border-radius:3px}
.tcm-theme-opt .sw b{position:absolute;left:8px;top:7px;width:30px;height:5px;border-radius:3px;opacity:.9}
.tcm-theme-opt .nm{display:block;padding:6px 8px 7px;background:rgba(0,0,0,0.25)}
.tcm-pl{container-type:inline-size;font-family:Inter,sans-serif;font-size:12.5px;line-height:1.5;color:#d1d5db}
.tcm-pl p{margin:4px 0 0;color:#9ca3af}
.tcm-pl p strong{color:#f3f4f6;font-variant-numeric:tabular-nums}
.tcm-pl .up,.tcm-pl p strong.up{color:#4ade80}
.tcm-pl .down,.tcm-pl p strong.down{color:#f87171}
.tcm-pl .st{color:#6b7280}
.tcm-pl .mv{color:#fbbf24;font-weight:600}
.tcm-pl-top:not(#u_a#u_b#u_c){padding:14px 16px;border:1px solid #1e2a3a;border-radius:6px;background:linear-gradient(180deg,#111c2b 0%,#0f1825 100%)}
.tcm-pl-ans{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;margin-bottom:6px;font-size:13px;color:#9ca3af}
.tcm-pl-ans b{font-size:22px;font-weight:800;letter-spacing:-0.01em;color:#4ade80;line-height:1.15}
.tcm-pl .tcm-pl-warn:not(#u_a#u_b#u_c){margin:10px 0 0;padding:8px 12px;border:1px solid rgba(245,158,11,0.3);border-radius:6px;background:rgba(245,158,11,0.07);color:#fcd34d}
.tcm-pl-pos:not(#u_a#u_b#u_c){margin-top:12px;border:1px solid #1e2a3a;border-radius:6px;overflow:hidden;background:linear-gradient(180deg,#111c2b 0%,#0f1825 100%)}
.tcm-pl-head:not(#u_a#u_b#u_c){display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:9px 14px;background:rgba(0,0,0,0.2);border-bottom:1px solid #1a2535}
.tcm-pl-head b{font-size:13.5px;font-weight:700;color:#f3f4f6}
.tcm-pl-fill:not(#u_a#u_b#u_c){padding:1px 8px;border-radius:10px;font-size:11px;font-weight:700;color:#9ca3af;background:rgba(156,163,175,0.12);font-variant-numeric:tabular-nums}
.tcm-pl-fill.ok:not(#u_a#u_b#u_c){color:#4ade80;background:rgba(74,222,128,0.12)}
.tcm-pl-fill.short:not(#u_a#u_b#u_c){color:#fbbf24;background:rgba(245,158,11,0.14)}
.tcm-pl-fill.extra:not(#u_a#u_b#u_c){color:#60a5fa;background:rgba(96,165,250,0.14)}
.tcm-pl-avg{margin-left:auto;font-size:11px;color:#6b7280;font-variant-numeric:tabular-nums}
.tcm-pl-avg b{font-size:11px;font-weight:600;color:#9ca3af}
.tcm-pl-row:not(#u_a#u_b#u_c){display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) 52px 66px;gap:10px;align-items:center;padding:8px 14px;border-top:1px solid #162030;font-variant-numeric:tabular-nums}
.tcm-pl-row:hover:not(#u_a#u_b#u_c){background:rgba(255,255,255,0.025)}
.tcm-pl-row>span:nth-child(n+3){text-align:right}
.tcm-pl-row>span:first-child{color:#f3f4f6;font-weight:600;overflow-wrap:anywhere}
.tcm-pl-row>span:nth-child(3){color:#e5e7eb}
.tcm-pl-row>span:last-child{font-weight:700}
.tcm-pl-row small{display:block;font-size:10px;font-weight:600;color:#f87171}
.tcm-pl-th:not(#u_a#u_b#u_c){padding:7px 14px 5px;border-top:0}
.tcm-pl-th:hover:not(#u_a#u_b#u_c){background:none}
.tcm-pl-th>span,.tcm-pl-th>span:first-child,.tcm-pl-th>span:nth-child(3),.tcm-pl-th>span:last-child{font-size:10px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.08em;white-space:nowrap}
.tcm-pl-none{margin:0;padding:10px 14px;color:#6b7280}
.tcm-pl-how{margin-top:12px;padding:10px 14px;border:1px solid #1e2a3a;border-radius:6px;font-size:12px;color:#9ca3af}
.tcm-pl-how summary{cursor:pointer;color:#93c5fd;font-weight:600}
.tcm-pl-how ol{margin:8px 0 2px;padding-left:18px;line-height:1.6}
.tcm-pl-how li + li{margin-top:4px}
@container (max-width:430px){.tcm-pl-row:not(#u_a#u_b#u_c){grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) 40px 50px;gap:6px;padding:8px 10px}
.tcm-pl-head:not(#u_a#u_b#u_c){padding:8px 10px}
.tcm-pl-avg{margin-left:0;flex-basis:100%}
}
.tcm-pl .warn{color:#fbbf24}
.tcm-pl-row>span.dim,.tcm-pl .dim{color:#9ca3af;font-weight:500}
.tcm-pl-sub{margin-bottom:6px;font-size:10px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.08em}
.tcm-pl-ctl:not(#u_a#u_b#u_c){display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:8px}
.tcm-pl-chk{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#e5e7eb;cursor:pointer}
.tcm-pl-note{font-size:11px;color:#6b7280}
.tcm-pl-top p#tcm-bench-eta{margin-top:10px}
.tcm-mc-earn .tcm-pl-sub:not(#u_a#u_b#u_c){display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.tcm-mc-earn .tcm-pl-ans b{color:#60a5fa}
.tcm-mc-earn .tcm-pl-ans b.down{color:#f87171}
.tcm-mc-sel:not(#u_a#u_b#u_c),.tcm-mc-date:not(#u_a#u_b#u_c),.tcm-mc-num:not(#u_a#u_b#u_c){background:#0d1117;border:1px solid #374151;border-radius:4px;color:#f3f4f6;padding:3px 7px;font:600 12px Inter,sans-serif;text-transform:none;letter-spacing:0}
.tcm-mc-sel:not(#u_a#u_b#u_c){font-size:12.5px;font-weight:700;max-width:100%}
.tcm-mc-num:not(#u_a#u_b#u_c){width:56px;text-align:right}
.tcm-mc-pill:not(#u_a#u_b#u_c){background:#1f2937;border:1px solid #374151;color:#9ca3af;border-radius:4px;padding:3px 9px;font-size:11px;font-weight:600;cursor:pointer}
.tcm-mc-pill.on:not(#u_a#u_b#u_c){background:rgba(74,222,128,0.15);border-color:rgba(74,222,128,0.4);color:#4ade80}
.tcm-mc-btn:not(#u_a#u_b#u_c){background:rgba(96,165,250,0.1);border:1px solid rgba(96,165,250,0.3);color:#60a5fa;border-radius:4px;padding:3px 10px;font-size:11px;font-weight:700;cursor:pointer}
.tcm-mc-all:not(#u_a#u_b#u_c){border-bottom:0;border-top:1px solid #1a2535}
.tcm-mc-gap:not(#u_a#u_b#u_c){margin-top:16px}
.tcm-mc-pad:not(#u_a#u_b#u_c){padding:8px 14px 12px}
.tcm-mc-key:not(#u_a#u_b#u_c){margin-top:8px;padding:10px 14px}
.tcm-mc-name{display:flex;flex-direction:column;flex:1;min-width:0}
.tcm-mc-name .st{font-size:11px}
.tcm-mc-yours{display:flex;flex-direction:column;align-items:flex-end}
.tcm-mc-yours span,.tcm-mc-stat>span{font-size:10px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.08em}
.tcm-mc-yours b{font-size:16px;font-weight:800;font-variant-numeric:tabular-nums}
.tcm-px-co-del:not(#u_a#u_b#u_c){align-self:flex-start;background:none;border:0;padding:0 0 0 6px;color:#6b7280;font-size:13px;cursor:pointer}
.tcm-px-co-del:hover:not(#u_a#u_b#u_c){color:#f87171}
.tcm-mc-stats:not(#u_a#u_b#u_c){display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;background:#162030}
.tcm-mc-stat:not(#u_a#u_b#u_c){display:flex;flex-direction:column;gap:1px;padding:8px 12px;background:#0f1825}
.tcm-mc-stat>b{font-size:14px;font-weight:800;color:#f3f4f6;font-variant-numeric:tabular-nums}
.tcm-mc-stat small{font-size:10.5px;font-weight:700}
.tcm-mc-bar:not(#u_a#u_b#u_c){display:block;height:4px;margin-top:4px;border-radius:2px;overflow:hidden;background:#1f2937}
.tcm-mc-bar>i:not(#u_a#u_b#u_c){display:block;height:100%;background:#4ade80}
.tcm-mc-bar>i.warn:not(#u_a#u_b#u_c){background:#fbbf24}
.tcm-mc-bar>i.down:not(#u_a#u_b#u_c){background:#f87171}
.tcm-mc-roles:not(#u_a#u_b#u_c){border-top:1px solid #1a2535}
.tcm-mc-roles summary{padding:8px 14px;color:#93c5fd;font-size:12px;font-weight:600;cursor:pointer}
.tcm-mc-hist>.tcm-pl-row>span:nth-child(n+2){text-align:right}
@container (max-width:430px){.tcm-mc-stats:not(#u_a#u_b#u_c){grid-template-columns:repeat(2,minmax(0,1fr))}
.tcm-mc-hist>.tcm-pl-row:not(#u_a#u_b#u_c){font-size:11px}
}
.tcm-pl-empty{margin:12px 0 0;padding:12px 14px;border:1px dashed #263246;border-radius:6px;color:#9ca3af}
.tcm-pl-bar{display:flex;align-items:center;gap:8px}
.tcm-pl-bar i{display:block;flex:1;min-width:30px;height:6px;border-radius:3px;background:#1f2937;overflow:hidden}
.tcm-pl-bar i b{display:block;height:100%;border-radius:3px}
.tcm-pl-bar em{min-width:34px;font-style:normal;font-size:11.5px;font-weight:700;text-align:right}
.tcm-pl-co{margin-top:8px;border-top:1px solid #162030;padding-top:8px}
.tcm-pl-cohead{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;font-size:12px}
.tcm-pl-cohead b{color:#f3f4f6;font-size:12.5px}
.tcm-pl-cohead .up{margin-left:auto;font-weight:700;font-variant-numeric:tabular-nums}
.tcm-pl-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
.tcm-pl-chip{padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;color:#fbbf24;background:rgba(245,158,11,0.12)}
.tcm-pl-chip.have{color:#4ade80;background:rgba(74,222,128,0.12)}
#tcm-wrap.light .tcm-pl .warn{color:#b45309}
#tcm-wrap.light .tcm-pl-chk,#tcm-wrap.light .tcm-pl-cohead b{color:#111827}
#tcm-wrap.light .tcm-pl-bar i{background:#e5e7eb}
#tcm-wrap.light .tcm-pl-co{border-color:#eef0f3}
.tcm-pl .info{color:#60a5fa}
.tcm-pl-first{border-top:0 !important}
.tcm-pl-nm{color:#f3f4f6;font-weight:600}
.tcm-pl-miss{margin-top:8px;font-size:11.5px;color:#9ca3af}
.tcm-pl-miss summary{cursor:pointer}
.tcm-pl-miss div{margin-top:3px;font-size:11px;color:#6b7280}
.tcm-next{font-family:Inter,sans-serif;margin-bottom:12px;padding:14px 16px;border:1px solid rgba(var(--c),0.35);border-radius:6px;background:linear-gradient(180deg,rgba(var(--c),0.08) 0%,rgba(var(--c),0.03) 100%)}
.tcm-next-k{margin-bottom:6px;font-size:10px;font-weight:700;color:rgb(var(--c));text-transform:uppercase;letter-spacing:0.08em}
.tcm-next-m{display:flex;justify-content:space-between;align-items:center;gap:12px}
.tcm-next-n{font-size:20px;font-weight:800;letter-spacing:-0.01em;line-height:1.2;overflow-wrap:anywhere}
.tcm-next-s{margin-top:2px;font-size:12px;color:#9ca3af}
.tcm-next-c{font-size:26px;font-weight:800;color:#f3f4f6;font-variant-numeric:tabular-nums;line-height:1.1}
.tcm-next-f{margin-top:10px;padding-top:8px;border-top:1px solid rgba(var(--c),0.18);font-size:12px;color:#9ca3af}
.tcm-next-f.up{color:#4ade80}
#tcm-wrap.light .tcm-next-c{color:#111827}
#tcm-wrap .tcm-gr{font-family:Inter,sans-serif}
#tcm-wrap .tcm-gr-bar{margin-bottom:14px;padding:14px 16px;border:1px solid #1f2937;border-radius:8px;background:rgba(255,255,255,0.02)}
#tcm-wrap .tcm-gr-head:not(#u_a#u_b#u_c){display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px}
#tcm-wrap .tcm-gr-head b{font-size:13px;color:#e5e7eb}
#tcm-wrap .tcm-gr-rngs:not(#u_a#u_b#u_c){display:inline-flex;border:1px solid #374151;border-radius:6px;overflow:hidden}
#tcm-wrap .tcm-gr-rng:not(#u_a#u_b#u_c){padding:5px 11px;border:0;background:transparent;color:#9ca3af;font-size:11px;font-weight:600;cursor:pointer}
#tcm-wrap .tcm-gr-rng.on:not(#u_a#u_b#u_c){background:rgba(74,222,128,0.15);color:#4ade80}
#tcm-wrap .tcm-gr-grp:not(#u_a#u_b#u_c){display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px}
#tcm-wrap .tcm-gr-gname{width:74px;font-size:10px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.08em}
#tcm-wrap .tcm-gr-chip:not(#u_a#u_b#u_c){padding:5px 11px;border:1px solid #374151;border-radius:999px;background:transparent;color:#9ca3af;font-size:11.5px;cursor:pointer}
#tcm-wrap .tcm-gr-chip.on:not(#u_a#u_b#u_c){border-color:rgba(74,222,128,0.5);background:rgba(74,222,128,0.12);color:#4ade80;font-weight:600}
#tcm-wrap .tcm-gr-grid:not(#u_a#u_b#u_c){display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
#tcm-wrap .tcm-gr-card:not(#u_a#u_b#u_c){min-width:0;padding:14px 16px 12px;border:1px solid #1f2937;border-radius:8px;background:linear-gradient(180deg,rgba(255,255,255,0.035) 0%,rgba(255,255,255,0.01) 100%)}
#tcm-wrap .tcm-gr-top:not(#u_a#u_b#u_c){display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px}
#tcm-wrap .tcm-gr-name{font-size:10.5px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.08em}
#tcm-wrap .tcm-gr-big{margin-top:4px;font-size:24px;font-weight:800;color:#f3f4f6;font-variant-numeric:tabular-nums;line-height:1.1}
#tcm-wrap .tcm-gr-sub{margin-top:2px;font-size:11px;color:#6b7280}
#tcm-wrap .tcm-gr-chg{text-align:right;font-size:13px;font-weight:700;color:#9ca3af;white-space:nowrap}
#tcm-wrap .tcm-gr-chg.up{color:#4ade80}
#tcm-wrap .tcm-gr-chg.down{color:#ef4444}
#tcm-wrap .tcm-gr-chg span{display:block;margin-top:2px;font-size:10.5px;font-weight:500;color:#6b7280}
#tcm-wrap .tcm-gr-svg{display:block;width:100%;height:auto;overflow:visible}
#tcm-wrap .tcm-gr-gl{stroke:#1f2937;stroke-width:1}
#tcm-wrap .tcm-gr-zero{stroke:#4b5563;stroke-width:1;stroke-dasharray:3 3}
#tcm-wrap .tcm-gr-ax{fill:#6b7280;font-size:9.5px;font-family:Inter,sans-serif}
#tcm-wrap .tcm-gr-end{stroke:#0b0f17;stroke-width:1.5}
#tcm-wrap .tcm-gr-svg [data-tip]{cursor:pointer}
#tcm-wrap .tcm-gr-card:not(#u_a#u_b#u_c){position:relative}
#tcm-wrap .tcm-gr-avg{stroke:#9ca3af;stroke-width:1;stroke-dasharray:5 4;opacity:0.7}
#tcm-wrap .tcm-gr-roll{fill:none;stroke:#e5e7eb;stroke-width:1.5;stroke-linejoin:round;opacity:0.45}
#tcm-wrap .tcm-gr-vg{stroke:#6b7280;stroke-width:1;stroke-dasharray:2 3;pointer-events:none}
#tcm-wrap .tcm-gr-hot{r:4.5;stroke:#f3f4f6;stroke-width:1.5}
#tcm-wrap .tcm-gr-pop:not(#u_a#u_b#u_c){display:none;position:absolute;z-index:5;padding:6px 10px;border:1px solid #374151;border-radius:6px;background:#111827;box-shadow:0 4px 14px rgba(0,0,0,0.5);pointer-events:none;white-space:nowrap;text-align:center}
#tcm-wrap .tcm-gr-pop,#tcm-wrap .tcm-gr-pop *,#tcm-wrap .tcm-gr-vg,#tcm-wrap .tcm-gr-hot{transition:none !important;animation:none !important}
#tcm-wrap .tcm-gr-pop b{font-size:14px;font-weight:800;font-variant-numeric:tabular-nums}
#tcm-wrap .tcm-gr-pop span{display:block;margin-top:1px;font-size:11px;color:#9ca3af}
#tcm-wrap .tcm-gr-pop.multi:not(#u_a#u_b#u_c){text-align:left}
#tcm-wrap .tcm-gr-pop.multi div{font-size:11.5px;color:#d1d5db;line-height:1.6}
#tcm-wrap .tcm-gr-pop.multi b{font-size:12px}
#tcm-wrap .tcm-gr-pop i{display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:2px}
#tcm-wrap .tcm-gr-pop.multi span{margin-top:3px;padding-top:3px;border-top:1px solid #1f2937}
#tcm-wrap .tcm-gr-key:not(#u_a#u_b#u_c){display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;width:100%;font-size:11px}
#tcm-wrap .tcm-gr-key i.ln{display:inline-block;width:16px;height:2px;margin:0 0 0 8px;border-radius:1px;vertical-align:middle}
#tcm-wrap .tcm-gr-key i.ln:first-child{margin-left:0}
#tcm-wrap .tcm-gr-key i.roll{background:rgba(229,231,235,0.45)}
#tcm-wrap .tcm-gr-key i.avg{height:0;border-top:1px dashed #9ca3af;background:none}
#tcm-wrap.light .tcm-gr-pop:not(#u_a#u_b#u_c){border-color:#e5e7eb;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,0.12)}
#tcm-wrap.light .tcm-gr-roll{stroke:#374151}
#tcm-wrap .tcm-gr-foot:not(#u_a#u_b#u_c){display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:8px;padding-top:8px;border-top:1px solid #1f2937;font-size:11.5px;color:#6b7280}
#tcm-wrap .tcm-gr-foot b{color:#d1d5db;font-weight:600;font-variant-numeric:tabular-nums}
#tcm-wrap .tcm-gr-foot i{display:inline-block;width:8px;height:8px;margin-right:5px;border-radius:2px}
#tcm-wrap .tcm-gr-empty{padding:14px 0 4px;font-size:12px;color:#6b7280}
#tcm-wrap .tcm-gr-empty.big{padding:30px 16px;border:1px dashed #374151;border-radius:8px;text-align:center}
#tcm-wrap .tcm-gr-card.wide:not(#u_a#u_b#u_c){grid-column:1 / -1}
#tcm-wrap .tcm-gr-tools:not(#u_a#u_b#u_c){display:flex;gap:4px}
#tcm-wrap .tcm-gr-x:not(#u_a#u_b#u_c){width:26px;height:26px;padding:0;border:1px solid #374151;border-radius:6px;background:transparent;color:#9ca3af;font-size:12px;cursor:pointer}
#tcm-wrap .tcm-gr-x:hover{color:#f3f4f6;border-color:#6b7280}
#tcm-wrap .tcm-gr-bact:not(#u_a#u_b#u_c){display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:12px;font-size:11.5px;color:#6b7280}
#tcm-wrap .tcm-gr-new:not(#u_a#u_b#u_c),#tcm-wrap .tcm-gr-save:not(#u_a#u_b#u_c){padding:6px 14px;border:1px solid rgba(96,165,250,0.5);border-radius:6px;background:rgba(96,165,250,0.12);color:#60a5fa;font-size:12px;font-weight:700;cursor:pointer}
#tcm-wrap .tcm-gr-save:disabled{opacity:0.45;cursor:default}
#tcm-wrap .tcm-gr-cancel:not(#u_a#u_b#u_c){padding:6px 14px;border:1px solid #374151;border-radius:6px;background:transparent;color:#9ca3af;font-size:12px;cursor:pointer}
#tcm-wrap .tcm-gr-build:not(#u_a#u_b#u_c){margin-bottom:14px;padding:14px 16px;border:1px solid rgba(96,165,250,0.45);border-radius:8px;background:rgba(96,165,250,0.05)}
#tcm-wrap .tcm-gr-bname:not(#u_a#u_b#u_c){box-sizing:border-box;width:100%;max-width:360px;margin:8px 0 2px;padding:7px 10px;border:1px solid #374151;border-radius:6px;background:#0d1117;color:#e5e7eb;font-size:12.5px}
#tcm-wrap.light .tcm-gr-bname:not(#u_a#u_b#u_c){background:#fff;color:#111827;border-color:#d1d5db}
#tcm-wrap .tcm-gr-note{margin-top:12px;font-size:11px;color:#6b7280}
#tcm-wrap .tcm-gr-band{fill:rgba(96,165,250,0.18);stroke:rgba(96,165,250,0.6);stroke-width:1;pointer-events:none}
#tcm-wrap .tcm-gr-svg{user-select:none}
#tcm-wrap .tcm-gr-zoom:not(#u_a#u_b#u_c){display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;font-size:12px;color:#9ca3af}
#tcm-wrap .tcm-gr-zoom b{color:#e5e7eb}
#tcm-wrap .tcm-gr-unz:not(#u_a#u_b#u_c){order:9;margin-left:auto;padding:3px 9px;border:1px solid rgba(96,165,250,0.5);border-radius:6px;background:rgba(96,165,250,0.12);color:#60a5fa;font-size:11px;font-weight:600;cursor:pointer}
#tcm-wrap .tcm-gr-zoom .tcm-gr-rng:not(#u_a#u_b#u_c){border:1px solid #374151;border-radius:6px}
#tcm-wrap.light .tcm-gr-bar,#tcm-wrap.light .tcm-gr-card:not(#u_a#u_b#u_c){border-color:#e5e7eb;background:#fff}
#tcm-wrap.light .tcm-gr-big,#tcm-wrap.light .tcm-gr-head b,#tcm-wrap.light .tcm-gr-foot b{color:#111827}
#tcm-wrap.light .tcm-gr-gl{stroke:#e5e7eb}
#tcm-wrap.light .tcm-gr-foot:not(#u_a#u_b#u_c){border-top-color:#e5e7eb}
#tcm-wrap.light .tcm-gr-end{stroke:#fff}
#tcm-wrap.light .tcm-pl-nm{color:#111827}
.tcm-pl-field{display:flex;flex-direction:column;gap:4px;font-size:10px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.06em}
.tcm-pl-pad{padding:10px 14px;font-size:12px;color:#9ca3af}
.tcm-pl .tcm-pl-mk:not(#u_a#u_b#u_c){padding:10px 12px;border:1px solid rgba(96,165,250,0.35);border-left:3px solid #60a5fa;border-radius:6px;background:rgba(96,165,250,0.08);color:#cbd5e1}
.tcm-pl .tcm-pl-mk b:not(#u_a#u_b#u_c){display:block;color:#93c5fd;font-size:12px;margin:0 0 4px}
.tcm-pl .tcm-pl-mk p:not(#u_a#u_b#u_c){margin:0;font-size:12.5px;line-height:1.5}
.tcm-pl .tcm-pl-mk strong:not(#u_a#u_b#u_c){color:#e5e7eb}
.tcm-pl .tcm-pl-mk .up:not(#u_a#u_b#u_c){color:#4ade80}
.tcm-pl-pad .tcm-pl-co:first-of-type{border-top:0}
.tcm-pl-row small.tcm-pl-req{display:block;margin-top:1px;font-size:10.5px;font-weight:400;color:#6b7280}
.tcm-pl-row small.u-info{display:block;font-size:10px;font-weight:500}
.tcm-pl-tag{margin-left:6px;padding:0 6px;border-radius:8px;font-style:normal;font-size:10px;font-weight:700;background:rgba(255,255,255,0.06)}
.tcm-pl-tier{font-size:10px;opacity:0.75}
.tcm-pl-row.l3>span:nth-child(3){text-align:left}
.tcm-pl-ee{margin-left:4px;color:#e5e7eb;font-variant-numeric:tabular-nums}
.tcm-pl-row small.tcm-pl-req.warn{color:#fbbf24}
.tcm-pl-row small.tcm-pl-req.info{color:#60a5fa}
.tcm-pl-chips.tcm-pl-pad{margin:0}
#tcm-wrap.light .tcm-pl-ee{color:#111827}
.tcm-pl-best:not(#u_a#u_b#u_c){background:rgba(74,222,128,0.06)}
.tcm-pl-row small.tcm-pl-in{display:inline;font-size:10px;font-weight:500;color:#6b7280}
.tcm-pl-pos>p.tcm-pl-pad{color:#9ca3af}
@container (max-width:430px){.tcm-pl-px:not(#u_a#u_b#u_c){grid-template-columns:minmax(0,1.1fr) 34px minmax(0,0.8fr) minmax(0,1fr) !important}
.tcm-pl-px>span:nth-child(n+5){display:none}
}
.tcm-pl-kv:not(#u_a#u_b#u_c){grid-template-columns:minmax(0,1fr) auto;padding:6px 14px}
.tcm-pl-kv>span:first-child{color:#9ca3af;font-weight:500}
.tcm-pl-btns{display:inline-flex;flex-wrap:wrap;justify-content:flex-end;gap:4px}
.tcm-pl-row>span.tcm-pl-left{text-align:left}
.tcm-pl-row>span.tcm-pl-r{text-align:right}
.tcm-pl-fold>summary{list-style:none;cursor:pointer}
.tcm-pl-fold>summary::-webkit-details-marker{display:none}
.tcm-pl-day{border-top:1px solid #162030;padding:8px 14px}
.tcm-pl-day>summary{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;cursor:pointer;font-size:12.5px}
.tcm-pl-day>summary b{color:#f3f4f6}
.tcm-pl .tcm-pl-warnline:not(#u_a#u_b#u_c){color:#fbbf24}
.tcm-pl-day>p.tcm-pl-note{margin:6px 0 0}
.tcm-pl-day>summary .up{font-weight:700;font-variant-numeric:tabular-nums}
.tcm-pl-day>summary .dim{font-size:11px}
.tcm-pl-sub-row:not(#u_a#u_b#u_c){border-top-style:dashed}
.tcm-pl-arr{font-size:9px}
.tcm-pl .tcm-pl-best-tag{background:rgba(74,222,128,0.16);color:#4ade80}
@container (max-width:520px){.tcm-pl-perf:not(#u_a#u_b#u_c){grid-template-columns:minmax(0,1.5fr) minmax(0,0.8fr) minmax(0,0.7fr) minmax(0,1.1fr) minmax(0,0.7fr) !important}
.tcm-pl-perf>span:nth-child(4),.tcm-pl-perf>span:nth-child(5),.tcm-pl-perf>span:nth-child(6),.tcm-pl-staff{display:none}
}
#tcm-wrap.light .tcm-pl-day{border-color:#eef0f3}
#tcm-wrap.light .tcm-pl-day>summary b{color:#111827}
#tcm-train-inject-bar .tcm-tb-lbl{flex:0 0 118px;font-size:12px;font-weight:700;color:#e5e7eb}
#tcm-train-inject-bar .tcm-tb-mode{padding:4px 12px;border-radius:5px;border:1px solid #2a3647;background:rgba(255,255,255,0.03);color:#9ca3af;font-size:12px;font-weight:600;cursor:pointer;font-family:Inter,sans-serif}
#tcm-train-inject-bar .tcm-tb-mode:hover{border-color:#3b4a60;color:#e5e7eb}
#tcm-train-inject-bar .tcm-tb-mode.on{border-color:rgba(74,222,128,0.55);background:rgba(74,222,128,0.14);color:#4ade80}
#tcm-train-inject-bar .tcm-tb-mode.on.amber{border-color:rgba(245,158,11,0.55);background:rgba(245,158,11,0.12);color:#f59e0b}
#tcm-train-inject-bar .tcm-tb-fb{padding-left:126px;box-sizing:border-box}
@media (max-width:600px){#tcm-train-inject-bar .tcm-tb-lbl{flex-basis:100%}
#tcm-train-inject-bar .tcm-tb-fb{padding-left:0}
}
#tcm-wrap.light .tcm-pl,#tcm-wrap.light .tcm-pl p,#tcm-wrap.light .tcm-pl-ans,#tcm-wrap.light .tcm-pl-how{color:#4b5563}
#tcm-wrap.light .tcm-pl p strong,#tcm-wrap.light .tcm-pl-head b,#tcm-wrap.light .tcm-pl-row>span:first-child,#tcm-wrap.light .tcm-pl-row>span:nth-child(3){color:#111827}
#tcm-wrap.light .tcm-pl-top,#tcm-wrap.light .tcm-pl-pos{background:#fff;border-color:#e5e7eb}
#tcm-wrap.light .tcm-pl-head{background:#f9fafb;border-color:#e5e7eb}
#tcm-wrap.light .tcm-pl-row,#tcm-wrap.light .tcm-pl-how{border-color:#eef0f3}
#tcm-wrap.light .tcm-pl-ans b,#tcm-wrap.light .tcm-pl .up{color:#16a34a}
#tcm-wrap.light .tcm-pl .mv{color:#b45309}
.tcm-notice{background:rgba(74,222,128,0.07);border:1px solid rgba(74,222,128,0.22);border-radius:4px;padding:9px 13px;font-size:12px;color:#c9d1d9;margin-bottom:10px;line-height:1.6}
.tcm-warn-box{background:rgba(245,158,11,0.06);border:1px solid rgba(245,158,11,0.2);border-radius:4px;padding:7px 11px;font-size:12px;color:#d97706;margin-bottom:10px;line-height:1.55}
.tcm-spin{display:inline-block;width:14px;height:14px;border:2px solid #1f2937;border-top-color:#4ade80;border-radius:50%;animation:tcm-spin 0.8s linear infinite;vertical-align:middle;margin-right:6px}
@keyframes tcm-spin{to{transform:rotate(360deg)}
}
@keyframes tcm-pulse-red{0%,100%{box-shadow:0 0 6px rgba(239,68,68,0.1) inset,0 0 0 rgba(239,68,68,0)}
50%{box-shadow:0 0 14px rgba(239,68,68,0.5) inset,0 0 12px rgba(239,68,68,0.15)}
}
@keyframes tcm-glow-pulse{0%,100%{opacity:0.35}
50%{opacity:0.85}
}
@keyframes tcm-slide-in{from{opacity:0;transform:translateY(-5px)}
to{opacity:1;transform:translateY(0)}
}
@keyframes tcm-tab-shimmer{0%,100%{text-shadow:0 0 10px rgba(74,222,128,0.3)}
50%{text-shadow:0 0 18px rgba(74,222,128,0.75),0 0 36px rgba(74,222,128,0.2)}
}
.tcm-mode-toggle{display:flex;gap:0;border:1px solid #1f2937;border-radius:4px;overflow:hidden}
.tcm-mode-toggle button{flex:1;padding:5px 10px;background:#0d1117;border:none;color:#9ca3af;cursor:pointer;font-size:12px;font-family:'Inter',sans-serif;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;transition:all 0.15s;border-right:1px solid #1f2937}
.tcm-mode-toggle button:last-child{border-right:none}
.tcm-mode-toggle button.active{background:rgba(74,222,128,0.1);color:#4ade80}
.tcm-proj{background:#0d1117;border:1px solid #1f2937;border-radius:4px;padding:10px 12px;margin-bottom:10px}
.tcm-proj .proj-name{font-weight:700;color:#4ade80;font-size:13px;margin-bottom:6px;font-family:'Inter',sans-serif}
.tcm-sim-row{display:flex;gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap}
.tcm-sim-result{font-size:11px;font-family:'JetBrains Mono',monospace;color:#6b7280;line-height:1.6}
.tcm-loading{text-align:center;padding:40px 20px;color:#9ca3af;font-size:13px;font-family:'Inter',sans-serif}
.tcm-divider{border:none;border-top:1px solid #1f2937;margin:10px 0}
.tcm-salary-table{width:100%;font-size:12px;border-collapse:collapse}
.tcm-salary-table th{color:#9ca3af;font-weight:600;padding:4px 7px;text-align:left;font-size:12px;text-transform:uppercase;border-bottom:1px solid #1f2937;font-family:'Inter',sans-serif}
.tcm-salary-table td{padding:5px 7px;border-bottom:1px solid #0d1117;font-family:'JetBrains Mono',monospace;color:#9ca3af;font-size:11px}
.tcm-salary-table td:first-child{color:#e5e7eb;font-family:'Inter',sans-serif;font-weight:600;font-size:12px}
.tcm-salary-table .pos-diff{color:#4ade80;font-weight:700}
.tcm-salary-table .neg-diff{color:#ef4444;font-weight:700}
#tcm-launcher{position:fixed;width:${p.ICON_SIZE}px;height:${p.ICON_SIZE}px;background:linear-gradient(135deg,#111c2b 0%,#0d1420 100%);border:1px solid rgba(74,222,128,0.3);border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2147483647;box-shadow:0 0 10px rgba(74,222,128,0.2),0 4px 14px rgba(0,0,0,0.7),inset 0 1px 0 rgba(74,222,128,0.08);user-select:none;font-size:18px;color:#4ade80;transition:all 0.2s ease;font-family:'JetBrains Mono',monospace;box-sizing:border-box;overflow:visible;text-shadow:0 0 12px rgba(74,222,128,0.5)}
#tcm-launcher:hover{border-color:rgba(74,222,128,0.7);background:linear-gradient(135deg,#162440 0%,#101c30 100%);box-shadow:0 0 18px rgba(74,222,128,0.35),0 4px 16px rgba(0,0,0,0.7);transform:scale(1.06)}
#tcm-launcher:active{transform:scale(0.97)}
#tcm-launcher.err{border-color:rgba(239,68,68,0.5);color:#f87171;text-shadow:0 0 12px rgba(239,68,68,0.5);box-shadow:0 0 12px rgba(239,68,68,0.25),0 4px 14px rgba(0,0,0,0.7)}
#tcm-launcher.loading{border-color:rgba(245,158,11,0.5);color:#fbbf24;text-shadow:0 0 12px rgba(245,158,11,0.5);box-shadow:0 0 12px rgba(245,158,11,0.2),0 4px 14px rgba(0,0,0,0.7)}
#tcm-launcher .tcm-launcher-label{position:absolute;bottom:-2px;right:-2px;background:#070a0e;border:1px solid rgba(74,222,128,0.2);border-radius:3px;font-size:8px;padding:0 3px;color:rgba(74,222,128,0.6);line-height:1.5;font-family:'Inter',sans-serif;font-weight:700;letter-spacing:0.04em;pointer-events:none}
.tcm-chart-wrap{background:#0a0e14;border:1px solid #1f2937;border-radius:4px;padding:10px 12px;margin-bottom:10px;position:relative}
.tcm-chart-svg{display:block;width:100%;overflow:visible}
.tcm-chart-label{font-size:10px;fill:#6b7280;font-family:'JetBrains Mono',monospace}
#tcm-wrap.light .tcm-verify-card{background:#ffffff;border-color:#e5e7eb}
#tcm-wrap.light .tcm-verify-message{color:#374151}
#tcm-wrap.light .tcm-verify-id{color:#9ca3af}
#tcm-wrap.light{background:#c8cdd3;border-color:#b0b6bc;color:#1f2937;box-shadow:0 8px 32px rgba(0,0,0,0.14),0 0 0 1px rgba(22,163,74,0.05)}
#tcm-wrap.light #tcm-titlebar{background:#b8bec5;border-color:#a8aeb5}
#tcm-wrap.light #tcm-title{color:#16a34a}
#tcm-wrap.light #tcm-title span.tcm-version{color:#d1d5db}
#tcm-wrap.light #tcm-tabs{background:#bdc3ca;border-color:#a8aeb5}
#tcm-wrap.light .tcm-tab{color:#374151}
#tcm-wrap.light .tcm-tab:hover{color:#111827}
#tcm-wrap.light .tcm-tab.active{color:#16a34a;border-bottom-color:#16a34a}
#tcm-wrap.light #tcm-body::-webkit-scrollbar-thumb{background:#9fa3a8}
#tcm-wrap.light #tcm-body{scrollbar-color:#9fa3a8 transparent}
#tcm-wrap.light #tcm-statusbar{background:#cecfd1;border-color:#b8babe;color:#4b5563}
#tcm-wrap.light #tcm-statusbar span.ok{color:#16a34a}
#tcm-wrap.light #tcm-statusbar span.warn{color:#d97706}
#tcm-wrap.light #tcm-statusbar span.err{color:#dc2626}
#tcm-wrap.light .tcm-card{background:#d4d8dc;border-color:#b8bdc3}
#tcm-wrap.light .tcm-card-header{background:#c8cdd3;border-color:#b0b6bc;color:#1f2937}
#tcm-wrap.light .tcm-card-header:hover{color:#1f2937}
#tcm-wrap.light .tcm-card-body{background:#d4d8dc}
#tcm-wrap.light .tcm-row{border-color:#c8cacd}
#tcm-wrap.light .tcm-row .lbl{color:#4b5563}
#tcm-wrap.light .tcm-row .val{color:#111827}
#tcm-wrap.light .tcm-row .val.green{color:#16a34a}
#tcm-wrap.light .tcm-row .val.red{color:#dc2626}
#tcm-wrap.light .tcm-row .val.amber{color:#d97706}
#tcm-wrap.light .tcm-row .val.blue{color:#2563eb}
#tcm-wrap.light .tcm-rec{background:#f9fafb}
#tcm-wrap.light .tcm-rec .rec-title{color:#111827}
#tcm-wrap.light .tcm-rec .rec-body{color:#374151}
#tcm-wrap.light .tcm-emp{border-color:#f3f4f6}
#tcm-wrap.light .tcm-emp .emp-name{color:#111827}
#tcm-wrap.light .tcm-emp .emp-sub{color:#6b7280}
#tcm-wrap.light .tcm-bar{background:#e5e7eb}
#tcm-wrap.light .tcm-ctrl-btn{border-color:#e5e7eb;color:#6b7280}
#tcm-wrap.light .tcm-ctrl-btn:hover{border-color:#16a34a;color:#16a34a}
#tcm-wrap.light .tcm-ctrl-btn.active{border-color:#16a34a;color:#16a34a;background:rgba(22,163,74,0.07)}
#tcm-wrap.light .tcm-btn{background:#f3f4f6;border-color:#e5e7eb;color:#374151}
#tcm-wrap.light .tcm-btn:hover{background:#e5e7eb;border-color:#d1d5db;color:#111827}
#tcm-wrap.light .tcm-btn.green{background:rgba(22,163,74,0.1);border-color:rgba(22,163,74,0.3);color:#16a34a}
#tcm-wrap.light .tcm-btn.green:hover{background:rgba(22,163,74,0.2)}
#tcm-wrap.light .tcm-btn.red{background:rgba(220,38,38,0.1);border-color:rgba(220,38,38,0.3);color:#dc2626}
#tcm-wrap.light .tcm-btn.amber{background:rgba(217,119,6,0.1);border-color:rgba(217,119,6,0.3);color:#d97706}
#tcm-wrap.light .tcm-input{background:#d4d6d8;border-color:#b0b3b8;color:#111827}
#tcm-wrap.light .tcm-input:focus{border-color:#16a34a}
#tcm-wrap.light .tcm-notice{background:rgba(22,163,74,0.06);border-color:rgba(22,163,74,0.22);color:#374151}
#tcm-wrap.light .tcm-warn-box{background:rgba(217,119,6,0.06);border-color:rgba(217,119,6,0.2);color:#92400e}
#tcm-wrap.light .tcm-section-label{color:#9ca3af;border-color:#e5e7eb}
#tcm-wrap.light .tcm-divider{border-color:#e5e7eb}
#tcm-wrap.light .tcm-stat-chip{background:#f3f4f6;color:#374151}
#tcm-wrap.light .tcm-queue-item{background:#ffffff;border-color:#e5e7eb}
#tcm-wrap.light .tcm-queue-item.current{background:rgba(22,163,74,0.05);border-color:rgba(22,163,74,0.3)}
#tcm-wrap.light .tcm-queue-item .q-name{color:#111827}
#tcm-wrap.light .tcm-queue-item .q-meta{color:#6b7280}
#tcm-wrap.light .tcm-train-log th{color:#6b7280;border-color:#e5e7eb}
#tcm-wrap.light .tcm-train-log td{border-color:#f3f4f6;color:#374151}
#tcm-wrap.light .tcm-train-log td:first-child{color:#111827}
#tcm-wrap.light .tcm-filter-btn{background:#f3f4f6;border-color:#e5e7eb;color:#6b7280}
#tcm-wrap.light .tcm-filter-btn:hover{border-color:#16a34a;color:#16a34a}
#tcm-wrap.light .tcm-filter-btn.active{background:rgba(22,163,74,0.1);border-color:#16a34a;color:#16a34a}
#tcm-wrap.light .tcm-mode-toggle{border-color:#e5e7eb}
#tcm-wrap.light .tcm-mode-toggle button{background:#f9fafb;color:#6b7280;border-right-color:#e5e7eb}
#tcm-wrap.light .tcm-mode-toggle button.active{background:rgba(22,163,74,0.1);color:#16a34a}
#tcm-wrap.light .tcm-proj{background:#ffffff;border-color:#e5e7eb}
#tcm-wrap.light .tcm-proj .proj-name{color:#16a34a}
#tcm-wrap.light .tcm-sim-result{color:#9ca3af}
#tcm-wrap.light .tcm-loading{color:#6b7280}
#tcm-wrap.light .tcm-salary-table th{color:#6b7280;border-color:#e5e7eb}
#tcm-wrap.light .tcm-salary-table td{border-color:#f3f4f6;color:#6b7280}
#tcm-wrap.light .tcm-salary-table td:first-child{color:#111827}
#tcm-wrap.light .tcm-chart-wrap{background:#f9fafb;border-color:#e5e7eb}
#tcm-wrap.light .tcm-chart-label{fill:#9ca3af}
#tcm-wrap.light .tcm-verify-card{background:#ffffff;border-color:#e5e7eb}
#tcm-wrap.light .tcm-verify-message{color:#374151}
#tcm-wrap.light .tcm-verify-id{color:#9ca3af}
#tcm-wrap.light .tcm-spin{border-color:#e5e7eb;border-top-color:#16a34a}
#tcm-launcher.light-theme{background:#d4d6d8;border-color:#b0b3b8;color:#15803d;box-shadow:0 0 6px rgba(22,163,74,0.25),0 2px 8px rgba(0,0,0,0.15)}
#tcm-launcher.light-theme:hover{border-color:rgba(22,163,74,0.5);background:rgba(22,163,74,0.05)}
#tcm-launcher.light-theme .tcm-launcher-label{background:#f9fafb;border-color:#e5e7eb;color:#9ca3af}
#tcm-wrap.light *[style*="background:#0d1117"],#tcm-wrap.light *[style*="background: #0d1117"]{background:#e0e2e4 !important;color:inherit !important}
#tcm-wrap.light *[style*="background:#111827"],#tcm-wrap.light *[style*="background: #111827"]{background:#e8e9ea !important}
#tcm-wrap.light *[style*="background:#0a0e14"],#tcm-wrap.light *[style*="background: #0a0e14"]{background:#d8dadc !important}
#tcm-wrap.light *[style*="background:#1a1a2e"]{background:#1e3a5f !important}
#tcm-wrap.light *[style*="background:#130808"]{background:#fff5f5 !important}
#tcm-wrap.light *[style*="background:#080f09"]{background:#f0fdf4 !important}
#tcm-wrap.light *[style*="color:#4ade80"],#tcm-wrap.light *[style*="color: #4ade80"]{color:#15803d !important}
#tcm-wrap.light *[style*="color:#f59e0b"],#tcm-wrap.light *[style*="color: #f59e0b"]{color:#b45309 !important}
#tcm-wrap.light *[style*="color:#ef4444"],#tcm-wrap.light *[style*="color: #ef4444"]{color:#b91c1c !important}
#tcm-wrap.light *[style*="color:#60a5fa"],#tcm-wrap.light *[style*="color: #60a5fa"]{color:#1d4ed8 !important}
#tcm-wrap.light *[style*="color:#a78bfa"],#tcm-wrap.light *[style*="color: #a78bfa"]{color:#6d28d9 !important}
#tcm-wrap.light *[style*="color:#fbbf24"]{color:#b45309 !important}
#tcm-wrap.light *[style*="color:#f87171"]{color:#b91c1c !important}
#tcm-wrap.light *[style*="color:#facc15"]{color:#a16207 !important}
#tcm-wrap.light *[style*="color:#e5e7eb"],#tcm-wrap.light *[style*="color: #e5e7eb"]{color:#111827 !important}
#tcm-wrap.light *[style*="color:#f3f4f6"],#tcm-wrap.light *[style*="color: #f3f4f6"]{color:#111827 !important}
#tcm-wrap.light *[style*="color:#d1d5db"],#tcm-wrap.light *[style*="color: #d1d5db"]{color:#374151 !important}
#tcm-wrap.light *[style*="color:#c9d1d9"],#tcm-wrap.light *[style*="color: #c9d1d9"]{color:#374151 !important}
#tcm-wrap.light *[style*="color:#9ca3af"],#tcm-wrap.light *[style*="color: #9ca3af"]{color:#374151 !important}
#tcm-wrap.light *[style*="color:#6b7280"],#tcm-wrap.light *[style*="color: #6b7280"]{color:#374151 !important}
#tcm-wrap.light *[style*="color:#4b5563"]{color:#1f2937 !important}
#tcm-wrap.light *[style*="background:rgba(74,222,128"]{background:rgba(22,163,74,0.12) !important}
#tcm-wrap.light *[style*="background: rgba(74,222,128"]{background:rgba(22,163,74,0.12) !important}
#tcm-wrap.light *[style*="background:rgba(239,68,68"]{background:rgba(220,38,38,0.08) !important}
#tcm-wrap.light *[style*="background:rgba(245,158,11"]{background:rgba(180,83,9,0.08) !important}
#tcm-wrap.light *[style*="background:rgba(96,165,250"]{background:rgba(29,78,216,0.08) !important}
#tcm-wrap.light *[style*="background:rgba(167,139,250"]{background:rgba(109,40,217,0.08)!important}
#tcm-wrap.light *[style*="border:1px solid #1f2937"],#tcm-wrap.light *[style*="border: 1px solid #1f2937"]{border-color:#e5e7eb !important}
#tcm-wrap.light *[style*="border-bottom:1px solid #1f2937"]{border-color:#e5e7eb !important}
#tcm-wrap.light *[style*="border-bottom:1px solid #111827"]{border-color:#f3f4f6 !important}
#tcm-wrap.light *[style*="border-bottom:1px solid #0d1117"]{border-color:#f3f4f6 !important}
#tcm-wrap.light *[style*="border-top:1px solid #1f2937"]{border-color:#e5e7eb !important}
#tcm-wrap.light *[style*="border-top:2px solid #1f2937"]{border-color:#e5e7eb !important}
#tcm-wrap.light *[style*="border-color:#1f2937"]{border-color:#e5e7eb !important}
.u-a-tcmpulse-1_6s-infinite:not(#u_a#u_b#u_c){animation:tcmPulse 1.6s infinite}
.u-acc-4ade80:not(#u_a#u_b#u_c){accent-color:#4ade80}
.u-acc-a78bfa:not(#u_a#u_b#u_c){accent-color:#a78bfa}
.u-acc-f59e0b:not(#u_a#u_b#u_c){accent-color:#f59e0b}
.u-ai-baseline:not(#u_a#u_b#u_c){align-items:baseline}
.u-ai-center:not(#u_a#u_b#u_c){align-items:center}
.u-ai-flex-end:not(#u_a#u_b#u_c){align-items:flex-end}
.u-ai-flex-start:not(#u_a#u_b#u_c){align-items:flex-start}
.u-as-flex-end:not(#u_a#u_b#u_c){align-self:flex-end}
.u-b4:not(#u_a#u_b#u_c){font-weight:400}
.u-b6:not(#u_a#u_b#u_c){font-weight:600}
.u-b7:not(#u_a#u_b#u_c){font-weight:700}
.u-b8:not(#u_a#u_b#u_c){font-weight:800}
.u-b9:not(#u_a#u_b#u_c){font-weight:900}
.u-bad:not(#u_a#u_b#u_c){color:var(--k-bad,#ef4444)}
.u-bc-collapse:not(#u_a#u_b#u_c){border-collapse:collapse}
.u-bd-0:not(#u_a#u_b#u_c){border:0}
.u-bd-1-dashed-rgba-239-68-68-0_3:not(#u_a#u_b#u_c){border:1px dashed rgba(239,68,68,0.3)}
.u-bd-1-solid-1f2937:not(#u_a#u_b#u_c){border:1px solid #1f2937}
.u-bd-1-solid-374151:not(#u_a#u_b#u_c){border:1px solid #374151}
.u-bd-1-solid-60a5fa:not(#u_a#u_b#u_c){border:1px solid #60a5fa}
.u-bd-1-solid-7f1d1d:not(#u_a#u_b#u_c){border:1px solid #7f1d1d}
.u-bd-1-solid-rgba-107-114-128-0_55:not(#u_a#u_b#u_c){border:1px solid rgba(107,114,128,0.55)}
.u-bd-1-solid-rgba-167-139-250-0_3:not(#u_a#u_b#u_c){border:1px solid rgba(167,139,250,0.3)}
.u-bd-1-solid-rgba-239-68-68-0_2:not(#u_a#u_b#u_c){border:1px solid rgba(239,68,68,0.2)}
.u-bd-1-solid-rgba-239-68-68-0_25:not(#u_a#u_b#u_c){border:1px solid rgba(239,68,68,0.25)}
.u-bd-1-solid-rgba-239-68-68-0_3:not(#u_a#u_b#u_c){border:1px solid rgba(239,68,68,0.3)}
.u-bd-1-solid-rgba-239-68-68-0_4:not(#u_a#u_b#u_c){border:1px solid rgba(239,68,68,0.4)}
.u-bd-1-solid-rgba-239-68-68-0_55:not(#u_a#u_b#u_c){border:1px solid rgba(239,68,68,0.55)}
.u-bd-1-solid-rgba-245-158-11-0_2:not(#u_a#u_b#u_c){border:1px solid rgba(245,158,11,0.2)}
.u-bd-1-solid-rgba-245-158-11-0_25:not(#u_a#u_b#u_c){border:1px solid rgba(245,158,11,0.25)}
.u-bd-1-solid-rgba-245-158-11-0_3:not(#u_a#u_b#u_c){border:1px solid rgba(245,158,11,0.3)}
.u-bd-1-solid-rgba-245-158-11-0_35:not(#u_a#u_b#u_c){border:1px solid rgba(245,158,11,0.35)}
.u-bd-1-solid-rgba-245-158-11-0_4:not(#u_a#u_b#u_c){border:1px solid rgba(245,158,11,0.4)}
.u-bd-1-solid-rgba-245-158-11-0_5:not(#u_a#u_b#u_c){border:1px solid rgba(245,158,11,0.5)}
.u-bd-1-solid-rgba-245-158-11-0_55:not(#u_a#u_b#u_c){border:1px solid rgba(245,158,11,0.55)}
.u-bd-1-solid-rgba-251-191-36-0_6:not(#u_a#u_b#u_c){border:1px solid rgba(251,191,36,0.6)}
.u-bd-1-solid-rgba-74-222-128-0_15:not(#u_a#u_b#u_c){border:1px solid rgba(74,222,128,0.15)}
.u-bd-1-solid-rgba-74-222-128-0_2:not(#u_a#u_b#u_c){border:1px solid rgba(74,222,128,0.2)}
.u-bd-1-solid-rgba-74-222-128-0_25:not(#u_a#u_b#u_c){border:1px solid rgba(74,222,128,0.25)}
.u-bd-1-solid-rgba-74-222-128-0_3:not(#u_a#u_b#u_c){border:1px solid rgba(74,222,128,0.3)}
.u-bd-1-solid-rgba-74-222-128-0_4:not(#u_a#u_b#u_c){border:1px solid rgba(74,222,128,0.4)}
.u-bd-1-solid-rgba-96-165-250-0_25:not(#u_a#u_b#u_c){border:1px solid rgba(96,165,250,0.25)}
.u-bd-1-solid-rgba-96-165-250-0_3:not(#u_a#u_b#u_c){border:1px solid rgba(96,165,250,0.3)}
.u-bd-1-solid-rgba-96-165-250-0_4:not(#u_a#u_b#u_c){border:1px solid rgba(96,165,250,0.4)}
.u-bd-1-solid-rgba-96-165-250-0_55:not(#u_a#u_b#u_c){border:1px solid rgba(96,165,250,0.55)}
.u-bd-2-solid-f59e0b:not(#u_a#u_b#u_c){border:2px solid #f59e0b}
.u-bd-2-solid-rgba-245-158-11-0_4:not(#u_a#u_b#u_c){border:2px solid rgba(245,158,11,0.4)}
.u-bd-2-solid-rgba-74-222-128-0_4:not(#u_a#u_b#u_c){border:2px solid rgba(74,222,128,0.4)}
.u-bd-2-solid-rgba-96-165-250-0_4:not(#u_a#u_b#u_c){border:2px solid rgba(96,165,250,0.4)}
.u-bd-none:not(#u_a#u_b#u_c){border:none}
.u-bdb-1-solid-111827:not(#u_a#u_b#u_c){border-bottom:1px solid #111827}
.u-bdb-1-solid-1f2937:not(#u_a#u_b#u_c){border-bottom:1px solid #1f2937}
.u-bdb-1-solid-rgba-245-158-11-0_1:not(#u_a#u_b#u_c){border-bottom:1px solid rgba(245,158,11,0.1)}
.u-bdb-1-solid-rgba-96-165-250-0_12:not(#u_a#u_b#u_c){border-bottom:1px solid rgba(96,165,250,0.12)}
.u-bdb-2-solid-1f2937:not(#u_a#u_b#u_c){border-bottom:2px solid #1f2937}
.u-bdc-2563eb:not(#u_a#u_b#u_c){border-color:#2563eb}
.u-bdc-2d3d52:not(#u_a#u_b#u_c){border-color:#2d3d52}
.u-bdc-374151:not(#u_a#u_b#u_c){border-color:#374151}
.u-bdc-7f1d1d:not(#u_a#u_b#u_c){border-color:#7f1d1d}
.u-bdc-rgba-245-158-11-0_3:not(#u_a#u_b#u_c){border-color:rgba(245,158,11,0.3)}
.u-bdc-rgba-245-158-11-0_4:not(#u_a#u_b#u_c){border-color:rgba(245,158,11,0.4)}
.u-bdc-rgba-255-255-255-0_2:not(#u_a#u_b#u_c){border-color:rgba(255,255,255,0.2)}
.u-bdc-rgba-74-222-128-0_4:not(#u_a#u_b#u_c){border-color:rgba(74,222,128,0.4)}
.u-bdc-rgba-96-165-250-0_4:not(#u_a#u_b#u_c){border-color:rgba(96,165,250,0.4)}
.u-bdc-rgba-96-165-250-0_45:not(#u_a#u_b#u_c){border-color:rgba(96,165,250,0.45)}
.u-bdt-1-solid-111827:not(#u_a#u_b#u_c){border-top:1px solid #111827}
.u-bdt-1-solid-1a2332:not(#u_a#u_b#u_c){border-top:1px solid #1a2332}
.u-bdt-1-solid-1f2937:not(#u_a#u_b#u_c){border-top:1px solid #1f2937}
.u-bdt-1-solid-rgba-245-158-11-0_15:not(#u_a#u_b#u_c){border-top:1px solid rgba(245,158,11,0.15)}
.u-bdt-1-solid-rgba-96-165-250-0_15:not(#u_a#u_b#u_c){border-top:1px solid rgba(96,165,250,0.15)}
.u-bdt-2-solid-1f2937:not(#u_a#u_b#u_c){border-top:2px solid #1f2937}
.u-bg-0a0e14:not(#u_a#u_b#u_c){background:#0a0e14}
.u-bg-0d1117:not(#u_a#u_b#u_c){background:#0d1117}
.u-bg-111827:not(#u_a#u_b#u_c){background:#111827}
.u-bg-130808:not(#u_a#u_b#u_c){background:#130808}
.u-bg-1a0d0d:not(#u_a#u_b#u_c){background:#1a0d0d}
.u-bg-1f2937:not(#u_a#u_b#u_c){background:#1f2937}
.u-bg-2563eb:not(#u_a#u_b#u_c){background:#2563eb}
.u-bg-4ade80:not(#u_a#u_b#u_c){background:#4ade80}
.u-bg-none:not(#u_a#u_b#u_c){background:none}
.u-bg-rgba-0-0-0-0_25:not(#u_a#u_b#u_c){background:rgba(0,0,0,0.25)}
.u-bg-rgba-107-114-128-0_15:not(#u_a#u_b#u_c){background:rgba(107,114,128,0.15)}
.u-bg-rgba-167-139-250-0_08:not(#u_a#u_b#u_c){background:rgba(167,139,250,0.08)}
.u-bg-rgba-167-139-250-0_15:not(#u_a#u_b#u_c){background:rgba(167,139,250,0.15)}
.u-bg-rgba-239-68-68-0_07:not(#u_a#u_b#u_c){background:rgba(239,68,68,0.07)}
.u-bg-rgba-239-68-68-0_08:not(#u_a#u_b#u_c){background:rgba(239,68,68,0.08)}
.u-bg-rgba-239-68-68-0_1:not(#u_a#u_b#u_c){background:rgba(239,68,68,0.1)}
.u-bg-rgba-239-68-68-0_12:not(#u_a#u_b#u_c){background:rgba(239,68,68,0.12)}
.u-bg-rgba-245-158-11-0_04:not(#u_a#u_b#u_c){background:rgba(245,158,11,0.04)}
.u-bg-rgba-245-158-11-0_05:not(#u_a#u_b#u_c){background:rgba(245,158,11,0.05)}
.u-bg-rgba-245-158-11-0_06:not(#u_a#u_b#u_c){background:rgba(245,158,11,0.06)}
.u-bg-rgba-245-158-11-0_08:not(#u_a#u_b#u_c){background:rgba(245,158,11,0.08)}
.u-bg-rgba-245-158-11-0_1:not(#u_a#u_b#u_c){background:rgba(245,158,11,0.1)}
.u-bg-rgba-245-158-11-0_12:not(#u_a#u_b#u_c){background:rgba(245,158,11,0.12)}
.u-bg-rgba-245-158-11-0_15:not(#u_a#u_b#u_c){background:rgba(245,158,11,0.15)}
.u-bg-rgba-245-158-11-0_2:not(#u_a#u_b#u_c){background:rgba(245,158,11,0.2)}
.u-bg-rgba-251-191-36-0_2:not(#u_a#u_b#u_c){background:rgba(251,191,36,0.2)}
.u-bg-rgba-255-255-255-0_12:not(#u_a#u_b#u_c){background:rgba(255,255,255,0.12)}
.u-bg-rgba-74-222-128-0_05:not(#u_a#u_b#u_c){background:rgba(74,222,128,0.05)}
.u-bg-rgba-74-222-128-0_06:not(#u_a#u_b#u_c){background:rgba(74,222,128,0.06)}
.u-bg-rgba-74-222-128-0_07:not(#u_a#u_b#u_c){background:rgba(74,222,128,0.07)}
.u-bg-rgba-74-222-128-0_08:not(#u_a#u_b#u_c){background:rgba(74,222,128,0.08)}
.u-bg-rgba-74-222-128-0_1:not(#u_a#u_b#u_c){background:rgba(74,222,128,0.1)}
.u-bg-rgba-74-222-128-0_12:not(#u_a#u_b#u_c){background:rgba(74,222,128,0.12)}
.u-bg-rgba-74-222-128-0_15:not(#u_a#u_b#u_c){background:rgba(74,222,128,0.15)}
.u-bg-rgba-75-85-99-0_4:not(#u_a#u_b#u_c){background:rgba(75,85,99,0.4)}
.u-bg-rgba-96-165-250-0_06:not(#u_a#u_b#u_c){background:rgba(96,165,250,0.06)}
.u-bg-rgba-96-165-250-0_07:not(#u_a#u_b#u_c){background:rgba(96,165,250,0.07)}
.u-bg-rgba-96-165-250-0_08:not(#u_a#u_b#u_c){background:rgba(96,165,250,0.08)}
.u-bg-rgba-96-165-250-0_1:not(#u_a#u_b#u_c){background:rgba(96,165,250,0.1)}
.u-bg-rgba-96-165-250-0_12:not(#u_a#u_b#u_c){background:rgba(96,165,250,0.12)}
.u-bs-border-box:not(#u_a#u_b#u_c){box-sizing:border-box}
.u-c-34d399:not(#u_a#u_b#u_c){color:#34d399}
.u-c-6b7585:not(#u_a#u_b#u_c){color:#6b7585}
.u-c-7aa7ff:not(#u_a#u_b#u_c){color:#7aa7ff}
.u-c-8b95a7:not(#u_a#u_b#u_c){color:#8b95a7}
.u-c-e8ecf0:not(#u_a#u_b#u_c){color:#e8ecf0}
.u-c-fca5a5:not(#u_a#u_b#u_c){color:#fca5a5}
.u-c-fcd34d:not(#u_a#u_b#u_c){color:#fcd34d}
.u-c-fff:not(#u_a#u_b#u_c){color:#fff}
.u-c-ffffff:not(#u_a#u_b#u_c){color:#ffffff}
.u-cur-pointer:not(#u_a#u_b#u_c){cursor:pointer}
.u-f-1:not(#u_a#u_b#u_c){flex:1}
.u-fd-column:not(#u_a#u_b#u_c){flex-direction:column}
.u-ff-inter-sans-serif:not(#u_a#u_b#u_c){font-family:Inter,sans-serif}
.u-ff-inter-sans-serif-2:not(#u_a#u_b#u_c){font-family:'Inter',sans-serif}
.u-fs10:not(#u_a#u_b#u_c){font-size:10px}
.u-fs11:not(#u_a#u_b#u_c){font-size:11px}
.u-fs11_5:not(#u_a#u_b#u_c){font-size:11.5px}
.u-fs12:not(#u_a#u_b#u_c){font-size:12px}
.u-fs13:not(#u_a#u_b#u_c){font-size:13px}
.u-fs14:not(#u_a#u_b#u_c){font-size:14px}
.u-fs15:not(#u_a#u_b#u_c){font-size:15px}
.u-fs16:not(#u_a#u_b#u_c){font-size:16px}
.u-fs18:not(#u_a#u_b#u_c){font-size:18px}
.u-fs20:not(#u_a#u_b#u_c){font-size:20px}
.u-fs22:not(#u_a#u_b#u_c){font-size:22px}
.u-fs24:not(#u_a#u_b#u_c){font-size:24px}
.u-fs28:not(#u_a#u_b#u_c){font-size:28px}
.u-fs32:not(#u_a#u_b#u_c){font-size:32px}
.u-fs40:not(#u_a#u_b#u_c){font-size:40px}
.u-fs9:not(#u_a#u_b#u_c){font-size:9px}
.u-fst-italic:not(#u_a#u_b#u_c){font-style:italic}
.u-fw-wrap:not(#u_a#u_b#u_c){flex-wrap:wrap}
.u-gap-10:not(#u_a#u_b#u_c){gap:10px}
.u-gap-12:not(#u_a#u_b#u_c){gap:12px}
.u-gap-14:not(#u_a#u_b#u_c){gap:14px}
.u-gap-16:not(#u_a#u_b#u_c){gap:16px}
.u-gap-2:not(#u_a#u_b#u_c){gap:2px}
.u-gap-20:not(#u_a#u_b#u_c){gap:20px}
.u-gap-3:not(#u_a#u_b#u_c){gap:3px}
.u-gap-4:not(#u_a#u_b#u_c){gap:4px}
.u-gap-4-14:not(#u_a#u_b#u_c){gap:4px 14px}
.u-gap-5:not(#u_a#u_b#u_c){gap:5px}
.u-gap-6:not(#u_a#u_b#u_c){gap:6px}
.u-gap-8:not(#u_a#u_b#u_c){gap:8px}
.u-gold:not(#u_a#u_b#u_c){color:var(--k-gold,#fbbf24)}
.u-gtc-1fr-1fr:not(#u_a#u_b#u_c){grid-template-columns:1fr 1fr}
.u-gtc-1fr-1fr-1fr:not(#u_a#u_b#u_c){grid-template-columns:1fr 1fr 1fr}
.u-gtc-repeat-4-1fr:not(#u_a#u_b#u_c){grid-template-columns:repeat(4,1fr)}
.u-gtc-repeat-7-1fr:not(#u_a#u_b#u_c){grid-template-columns:repeat(7,1fr)}
.u-gtc-repeat-auto-fill-minmax-110-1fr:not(#u_a#u_b#u_c){grid-template-columns:repeat(auto-fill,minmax(110px,1fr))}
.u-gtc-repeat-auto-fit-minmax-110-1fr:not(#u_a#u_b#u_c){grid-template-columns:repeat(auto-fit,minmax(110px,1fr))}
.u-gtc-repeat-auto-fit-minmax-220-1fr:not(#u_a#u_b#u_c){grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.u-h-10:not(#u_a#u_b#u_c){height:10px}
.u-h-12:not(#u_a#u_b#u_c){height:12px}
.u-h-13:not(#u_a#u_b#u_c){height:13px}
.u-h-14:not(#u_a#u_b#u_c){height:14px}
.u-h-15:not(#u_a#u_b#u_c){height:15px}
.u-h-16:not(#u_a#u_b#u_c){height:16px}
.u-h-18:not(#u_a#u_b#u_c){height:18px}
.u-h-26:not(#u_a#u_b#u_c){height:26px}
.u-h-3:not(#u_a#u_b#u_c){height:3px}
.u-h-4:not(#u_a#u_b#u_c){height:4px}
.u-h-5:not(#u_a#u_b#u_c){height:5px}
.u-h-6:not(#u_a#u_b#u_c){height:6px}
.u-info:not(#u_a#u_b#u_c){color:var(--k-info,#60a5fa)}
.u-jc-center:not(#u_a#u_b#u_c){justify-content:center}
.u-jc-flex-end:not(#u_a#u_b#u_c){justify-content:flex-end}
.u-jc-space-between:not(#u_a#u_b#u_c){justify-content:space-between}
.u-lh-1:not(#u_a#u_b#u_c){line-height:1}
.u-lh-1_4:not(#u_a#u_b#u_c){line-height:1.4}
.u-lh-1_5:not(#u_a#u_b#u_c){line-height:1.5}
.u-lh-1_6:not(#u_a#u_b#u_c){line-height:1.6}
.u-lh-1_65:not(#u_a#u_b#u_c){line-height:1.65}
.u-lh-1_7:not(#u_a#u_b#u_c){line-height:1.7}
.u-ls-0:not(#u_a#u_b#u_c){letter-spacing:0}
.u-ls-0_04em:not(#u_a#u_b#u_c){letter-spacing:0.04em}
.u-ls-0_05em:not(#u_a#u_b#u_c){letter-spacing:0.05em}
.u-ls-0_06em:not(#u_a#u_b#u_c){letter-spacing:0.06em}
.u-ls-0_07em:not(#u_a#u_b#u_c){letter-spacing:0.07em}
.u-ls-0_08em:not(#u_a#u_b#u_c){letter-spacing:0.08em}
.u-ls-0_12em:not(#u_a#u_b#u_c){letter-spacing:0.12em}
.u-ls-0_1em:not(#u_a#u_b#u_c){letter-spacing:0.1em}
.u-ls-0_5:not(#u_a#u_b#u_c){letter-spacing:0.5px}
.u-ls-4:not(#u_a#u_b#u_c){letter-spacing:4px}
.u-m-0:not(#u_a#u_b#u_c){margin:0}
.u-m-0-0-6:not(#u_a#u_b#u_c){margin:0 0 6px}
.u-m-0-0-8:not(#u_a#u_b#u_c){margin:0 0 8px}
.u-m-10-0-6:not(#u_a#u_b#u_c){margin:10px 0 6px}
.u-m-12-0:not(#u_a#u_b#u_c){margin:12px 0}
.u-m-12-auto-0:not(#u_a#u_b#u_c){margin:12px auto 0}
.u-m-14-0-10:not(#u_a#u_b#u_c){margin:14px 0 10px}
.u-m-4-0-0:not(#u_a#u_b#u_c){margin:4px 0 0}
.u-m-4-0-10:not(#u_a#u_b#u_c){margin:4px 0 10px}
.u-m-4-0-8:not(#u_a#u_b#u_c){margin:4px 0 8px}
.u-m-5-0:not(#u_a#u_b#u_c){margin:5px 0}
.u-m-6-0-10:not(#u_a#u_b#u_c){margin:-6px 0 10px}
.u-m-6-0-8:not(#u_a#u_b#u_c){margin:6px 0 8px}
.u-m-8-0:not(#u_a#u_b#u_c){margin:8px 0}
.u-maxh-260:not(#u_a#u_b#u_c){max-height:260px}
.u-maxh-480:not(#u_a#u_b#u_c){max-height:480px}
.u-maxh-80vh:not(#u_a#u_b#u_c){max-height:80vh}
.u-maxw-100p:not(#u_a#u_b#u_c){max-width:100%}
.u-maxw-120:not(#u_a#u_b#u_c){max-width:120px}
.u-maxw-140:not(#u_a#u_b#u_c){max-width:140px}
.u-maxw-340:not(#u_a#u_b#u_c){max-width:340px}
.u-maxw-500:not(#u_a#u_b#u_c){max-width:500px}
.u-maxw-80:not(#u_a#u_b#u_c){max-width:80px}
.u-mb-0:not(#u_a#u_b#u_c){margin-bottom:0}
.u-mb-10:not(#u_a#u_b#u_c){margin-bottom:10px}
.u-mb-12:not(#u_a#u_b#u_c){margin-bottom:12px}
.u-mb-14:not(#u_a#u_b#u_c){margin-bottom:14px}
.u-mb-16:not(#u_a#u_b#u_c){margin-bottom:16px}
.u-mb-2:not(#u_a#u_b#u_c){margin-bottom:2px}
.u-mb-3:not(#u_a#u_b#u_c){margin-bottom:3px}
.u-mb-4:not(#u_a#u_b#u_c){margin-bottom:4px}
.u-mb-5:not(#u_a#u_b#u_c){margin-bottom:5px}
.u-mb-6:not(#u_a#u_b#u_c){margin-bottom:6px}
.u-mb-7:not(#u_a#u_b#u_c){margin-bottom:7px}
.u-mb-8:not(#u_a#u_b#u_c){margin-bottom:8px}
.u-min0:not(#u_a#u_b#u_c){min-width:0}
.u-minh-14:not(#u_a#u_b#u_c){min-height:14px}
.u-minh-16:not(#u_a#u_b#u_c){min-height:16px}
.u-minh-18:not(#u_a#u_b#u_c){min-height:18px}
.u-minh-20:not(#u_a#u_b#u_c){min-height:20px}
.u-minw-100:not(#u_a#u_b#u_c){min-width:100px}
.u-minw-110:not(#u_a#u_b#u_c){min-width:110px}
.u-minw-120:not(#u_a#u_b#u_c){min-width:120px}
.u-minw-130:not(#u_a#u_b#u_c){min-width:130px}
.u-minw-140:not(#u_a#u_b#u_c){min-width:140px}
.u-minw-160:not(#u_a#u_b#u_c){min-width:160px}
.u-minw-180:not(#u_a#u_b#u_c){min-width:180px}
.u-minw-220:not(#u_a#u_b#u_c){min-width:220px}
.u-minw-26:not(#u_a#u_b#u_c){min-width:26px}
.u-minw-30:not(#u_a#u_b#u_c){min-width:30px}
.u-minw-34:not(#u_a#u_b#u_c){min-width:34px}
.u-minw-380:not(#u_a#u_b#u_c){min-width:380px}
.u-minw-40:not(#u_a#u_b#u_c){min-width:40px}
.u-minw-58:not(#u_a#u_b#u_c){min-width:58px}
.u-minw-680:not(#u_a#u_b#u_c){min-width:680px}
.u-minw-700:not(#u_a#u_b#u_c){min-width:700px}
.u-minw-90:not(#u_a#u_b#u_c){min-width:90px}
.u-ml-10:not(#u_a#u_b#u_c){margin-left:10px}
.u-ml-2:not(#u_a#u_b#u_c){margin-left:2px}
.u-ml-3:not(#u_a#u_b#u_c){margin-left:3px}
.u-ml-4:not(#u_a#u_b#u_c){margin-left:4px}
.u-ml-5:not(#u_a#u_b#u_c){margin-left:5px}
.u-ml-6:not(#u_a#u_b#u_c){margin-left:6px}
.u-ml-8:not(#u_a#u_b#u_c){margin-left:8px}
.u-ml-auto:not(#u_a#u_b#u_c){margin-left:auto}
.u-mono:not(#u_a#u_b#u_c){font-family:'JetBrains Mono',monospace}
.u-mr-3:not(#u_a#u_b#u_c){margin-right:3px}
.u-mt-1:not(#u_a#u_b#u_c){margin-top:1px}
.u-mt-10:not(#u_a#u_b#u_c){margin-top:10px}
.u-mt-12:not(#u_a#u_b#u_c){margin-top:12px}
.u-mt-14:not(#u_a#u_b#u_c){margin-top:14px}
.u-mt-16:not(#u_a#u_b#u_c){margin-top:16px}
.u-mt-2:not(#u_a#u_b#u_c){margin-top:2px}
.u-mt-3:not(#u_a#u_b#u_c){margin-top:3px}
.u-mt-4:not(#u_a#u_b#u_c){margin-top:4px}
.u-mt-5:not(#u_a#u_b#u_c){margin-top:5px}
.u-mt-6:not(#u_a#u_b#u_c){margin-top:6px}
.u-mt-8:not(#u_a#u_b#u_c){margin-top:8px}
.u-nw:not(#u_a#u_b#u_c){white-space:nowrap}
.u-ok:not(#u_a#u_b#u_c){color:var(--k-ok,#4ade80)}
.u-ol-none:not(#u_a#u_b#u_c){outline:none}
.u-op-0_4:not(#u_a#u_b#u_c){opacity:0.4}
.u-op-0_5:not(#u_a#u_b#u_c){opacity:0.5}
.u-op-0_6:not(#u_a#u_b#u_c){opacity:0.6}
.u-op-0_7:not(#u_a#u_b#u_c){opacity:0.7}
.u-op-0_8:not(#u_a#u_b#u_c){opacity:0.8}
.u-op-_7:not(#u_a#u_b#u_c){opacity:.7}
.u-ov-hidden:not(#u_a#u_b#u_c){overflow:hidden}
.u-ovx-auto:not(#u_a#u_b#u_c){overflow-x:auto}
.u-ovy-auto:not(#u_a#u_b#u_c){overflow-y:auto}
.u-p-0:not(#u_a#u_b#u_c){padding:0}
.u-p-0-3:not(#u_a#u_b#u_c){padding:0 3px}
.u-p-1-4:not(#u_a#u_b#u_c){padding:1px 4px}
.u-p-1-5:not(#u_a#u_b#u_c){padding:1px 5px}
.u-p-1-6:not(#u_a#u_b#u_c){padding:1px 6px}
.u-p-1-7:not(#u_a#u_b#u_c){padding:1px 7px}
.u-p-1-8:not(#u_a#u_b#u_c){padding:1px 8px}
.u-p-10-12:not(#u_a#u_b#u_c){padding:10px 12px}
.u-p-10-14:not(#u_a#u_b#u_c){padding:10px 14px}
.u-p-12:not(#u_a#u_b#u_c){padding:12px}
.u-p-12-14:not(#u_a#u_b#u_c){padding:12px 14px}
.u-p-14:not(#u_a#u_b#u_c){padding:14px}
.u-p-14-16:not(#u_a#u_b#u_c){padding:14px 16px}
.u-p-16:not(#u_a#u_b#u_c){padding:16px}
.u-p-18-14:not(#u_a#u_b#u_c){padding:18px 14px}
.u-p-2:not(#u_a#u_b#u_c){padding:2px}
.u-p-2-0:not(#u_a#u_b#u_c){padding:2px 0}
.u-p-2-12-8:not(#u_a#u_b#u_c){padding:2px 12px 8px}
.u-p-2-4:not(#u_a#u_b#u_c){padding:2px 4px}
.u-p-2-5:not(#u_a#u_b#u_c){padding:2px 5px}
.u-p-2-6:not(#u_a#u_b#u_c){padding:2px 6px}
.u-p-2-7:not(#u_a#u_b#u_c){padding:2px 7px}
.u-p-2-8:not(#u_a#u_b#u_c){padding:2px 8px}
.u-p-24-16:not(#u_a#u_b#u_c){padding:24px 16px}
.u-p-3:not(#u_a#u_b#u_c){padding:3px}
.u-p-3-0:not(#u_a#u_b#u_c){padding:3px 0}
.u-p-3-0-4:not(#u_a#u_b#u_c){padding:3px 0 4px}
.u-p-3-1:not(#u_a#u_b#u_c){padding:3px 1px}
.u-p-3-10:not(#u_a#u_b#u_c){padding:3px 10px}
.u-p-3-4:not(#u_a#u_b#u_c){padding:3px 4px}
.u-p-3-5:not(#u_a#u_b#u_c){padding:3px 5px}
.u-p-3-6:not(#u_a#u_b#u_c){padding:3px 6px}
.u-p-3-8:not(#u_a#u_b#u_c){padding:3px 8px}
.u-p-4:not(#u_a#u_b#u_c){padding:4px}
.u-p-4-0:not(#u_a#u_b#u_c){padding:4px 0}
.u-p-4-0-2:not(#u_a#u_b#u_c){padding:4px 0 2px}
.u-p-4-0-6:not(#u_a#u_b#u_c){padding:4px 0 6px}
.u-p-4-0-8:not(#u_a#u_b#u_c){padding:4px 0 8px}
.u-p-4-10:not(#u_a#u_b#u_c){padding:4px 10px}
.u-p-4-12:not(#u_a#u_b#u_c){padding:4px 12px}
.u-p-4-3:not(#u_a#u_b#u_c){padding:4px 3px}
.u-p-4-6:not(#u_a#u_b#u_c){padding:4px 6px}
.u-p-4-6-4-0:not(#u_a#u_b#u_c){padding:4px 6px 4px 0}
.u-p-4-8:not(#u_a#u_b#u_c){padding:4px 8px}
.u-p-4-8-4-0:not(#u_a#u_b#u_c){padding:4px 8px 4px 0}
.u-p-4-8-8:not(#u_a#u_b#u_c){padding:4px 8px 8px}
.u-p-5:not(#u_a#u_b#u_c){padding:5px}
.u-p-5-0:not(#u_a#u_b#u_c){padding:5px 0}
.u-p-5-10:not(#u_a#u_b#u_c){padding:5px 10px}
.u-p-5-16:not(#u_a#u_b#u_c){padding:5px 16px}
.u-p-5-4:not(#u_a#u_b#u_c){padding:5px 4px}
.u-p-5-6:not(#u_a#u_b#u_c){padding:5px 6px}
.u-p-5-6-5-0:not(#u_a#u_b#u_c){padding:5px 6px 5px 0}
.u-p-5-8:not(#u_a#u_b#u_c){padding:5px 8px}
.u-p-5-8-5-0:not(#u_a#u_b#u_c){padding:5px 8px 5px 0}
.u-p-6-0:not(#u_a#u_b#u_c){padding:6px 0}
.u-p-6-0-12:not(#u_a#u_b#u_c){padding:6px 0 12px}
.u-p-6-10:not(#u_a#u_b#u_c){padding:6px 10px}
.u-p-6-14:not(#u_a#u_b#u_c){padding:6px 14px}
.u-p-6-16:not(#u_a#u_b#u_c){padding:6px 16px}
.u-p-6-4:not(#u_a#u_b#u_c){padding:6px 4px}
.u-p-6-8:not(#u_a#u_b#u_c){padding:6px 8px}
.u-p-6-8-6-0:not(#u_a#u_b#u_c){padding:6px 8px 6px 0}
.u-p-7:not(#u_a#u_b#u_c){padding:7px}
.u-p-7-0:not(#u_a#u_b#u_c){padding:7px 0}
.u-p-7-10:not(#u_a#u_b#u_c){padding:7px 10px}
.u-p-7-12:not(#u_a#u_b#u_c){padding:7px 12px}
.u-p-8:not(#u_a#u_b#u_c){padding:8px}
.u-p-8-0:not(#u_a#u_b#u_c){padding:8px 0}
.u-p-8-0-5:not(#u_a#u_b#u_c){padding:8px 0 5px}
.u-p-8-10:not(#u_a#u_b#u_c){padding:8px 10px}
.u-p-8-12:not(#u_a#u_b#u_c){padding:8px 12px}
.u-p-8-22:not(#u_a#u_b#u_c){padding:8px 22px}
.u-p-9-12:not(#u_a#u_b#u_c){padding:9px 12px}
.u-pb-8:not(#u_a#u_b#u_c){padding-bottom:8px}
.u-pe-none:not(#u_a#u_b#u_c){pointer-events:none}
.u-pl-20:not(#u_a#u_b#u_c){padding-left:20px}
.u-pos-absolute:not(#u_a#u_b#u_c){position:absolute}
.u-pos-relative:not(#u_a#u_b#u_c){position:relative}
.u-pos-sticky:not(#u_a#u_b#u_c){position:sticky}
.u-pt-10:not(#u_a#u_b#u_c){padding-top:10px}
.u-pt-2:not(#u_a#u_b#u_c){padding-top:2px}
.u-pt-4:not(#u_a#u_b#u_c){padding-top:4px}
.u-pt-8:not(#u_a#u_b#u_c){padding-top:8px}
.u-r:not(#u_a#u_b#u_c){text-align:right}
.u-rad-2:not(#u_a#u_b#u_c){border-radius:2px}
.u-rad-3:not(#u_a#u_b#u_c){border-radius:3px}
.u-rad-4:not(#u_a#u_b#u_c){border-radius:4px}
.u-rad-5:not(#u_a#u_b#u_c){border-radius:5px}
.u-rad-6:not(#u_a#u_b#u_c){border-radius:6px}
.u-rad-8:not(#u_a#u_b#u_c){border-radius:8px}
.u-red2:not(#u_a#u_b#u_c){color:var(--k-red2,#f87171)}
.u-sh-0-3-10-rgba-0-0-0-0_6:not(#u_a#u_b#u_c){box-shadow:0 3px 10px rgba(0,0,0,0.6)}
.u-t0:not(#u_a#u_b#u_c){color:var(--k-t0,#f3f4f6)}
.u-t1:not(#u_a#u_b#u_c){color:var(--k-t1,#e5e7eb)}
.u-t2:not(#u_a#u_b#u_c){color:var(--k-t2,#d1d5db)}
.u-t2b:not(#u_a#u_b#u_c){color:var(--k-t2b,#c9d1d9)}
.u-t3:not(#u_a#u_b#u_c){color:var(--k-t3,#9ca3af)}
.u-t4:not(#u_a#u_b#u_c){color:var(--k-t4,#6b7280)}
.u-t5:not(#u_a#u_b#u_c){color:var(--k-t5,#4b5563)}
.u-ta-center:not(#u_a#u_b#u_c){text-align:center}
.u-ta-left:not(#u_a#u_b#u_c){text-align:left}
.u-ta-pan-x:not(#u_a#u_b#u_c){touch-action:pan-x}
.u-tdec-line-through:not(#u_a#u_b#u_c){text-decoration:line-through}
.u-tdec-none:not(#u_a#u_b#u_c){text-decoration:none}
.u-tdec-underline:not(#u_a#u_b#u_c){text-decoration:underline}
.u-top-0:not(#u_a#u_b#u_c){top:0}
.u-tov-ellipsis:not(#u_a#u_b#u_c){text-overflow:ellipsis}
.u-tt-none:not(#u_a#u_b#u_c){text-transform:none}
.u-tt-uppercase:not(#u_a#u_b#u_c){text-transform:uppercase}
.u-va-middle:not(#u_a#u_b#u_c){vertical-align:middle}
.u-va-top:not(#u_a#u_b#u_c){vertical-align:top}
.u-vio:not(#u_a#u_b#u_c){color:var(--k-vio,#a78bfa)}
.u-w-10:not(#u_a#u_b#u_c){width:10px}
.u-w-100p:not(#u_a#u_b#u_c){width:100%}
.u-w-110:not(#u_a#u_b#u_c){width:110px}
.u-w-12:not(#u_a#u_b#u_c){width:12px}
.u-w-120:not(#u_a#u_b#u_c){width:120px}
.u-w-13:not(#u_a#u_b#u_c){width:13px}
.u-w-14:not(#u_a#u_b#u_c){width:14px}
.u-w-140:not(#u_a#u_b#u_c){width:140px}
.u-w-15:not(#u_a#u_b#u_c){width:15px}
.u-w-150:not(#u_a#u_b#u_c){width:150px}
.u-w-16:not(#u_a#u_b#u_c){width:16px}
.u-w-18:not(#u_a#u_b#u_c){width:18px}
.u-w-32:not(#u_a#u_b#u_c){width:32px}
.u-w-44:not(#u_a#u_b#u_c){width:44px}
.u-w-46:not(#u_a#u_b#u_c){width:46px}
.u-w-50:not(#u_a#u_b#u_c){width:50px}
.u-w-52:not(#u_a#u_b#u_c){width:52px}
.u-w-54:not(#u_a#u_b#u_c){width:54px}
.u-w-55:not(#u_a#u_b#u_c){width:55px}
.u-w-56:not(#u_a#u_b#u_c){width:56px}
.u-w-58:not(#u_a#u_b#u_c){width:58px}
.u-w-60:not(#u_a#u_b#u_c){width:60px}
.u-w-64:not(#u_a#u_b#u_c){width:64px}
.u-w-80:not(#u_a#u_b#u_c){width:80px}
.u-w-95:not(#u_a#u_b#u_c){width:95px}
.u-w-auto:not(#u_a#u_b#u_c){width:auto}
.u-warn:not(#u_a#u_b#u_c){color:var(--k-warn,#f59e0b)}
.u-wb-break-all:not(#u_a#u_b#u_c){word-break:break-all}
.u-ws-pre-wrap:not(#u_a#u_b#u_c){white-space:pre-wrap}
.u-z-20:not(#u_a#u_b#u_c){z-index:20}
#tcm-wrap.light .u-bg-0d1117{background:#e0e2e4 !important;color:inherit !important}
#tcm-wrap.light .u-bg-111827{background:#e8e9ea !important}
#tcm-wrap.light .u-bg-0a0e14{background:#d8dadc !important}
#tcm-wrap.light .u-bg-130808{background:#fff5f5 !important}
#tcm-wrap.light .u-acc-4ade80,#tcm-wrap.light .u-ok{color:#15803d !important}
#tcm-wrap.light .u-acc-f59e0b,#tcm-wrap.light .u-warn{color:#b45309 !important}
#tcm-wrap.light .u-bad{color:#b91c1c !important}
#tcm-wrap.light .u-info{color:#1d4ed8 !important}
#tcm-wrap.light .u-acc-a78bfa,#tcm-wrap.light .u-vio{color:#6d28d9 !important}
#tcm-wrap.light .u-gold{color:#b45309 !important}
#tcm-wrap.light .u-red2{color:#b91c1c !important}
#tcm-wrap.light .u-t1{color:#111827 !important}
#tcm-wrap.light .u-t0{color:#111827 !important}
#tcm-wrap.light .u-t2{color:#374151 !important}
#tcm-wrap.light .u-t2b{color:#374151 !important}
#tcm-wrap.light .u-t3{color:#374151 !important}
#tcm-wrap.light .u-t4{color:#374151 !important}
#tcm-wrap.light .u-t5{color:#1f2937 !important}
#tcm-wrap.light .u-bg-rgba-74-222-128-0_05,#tcm-wrap.light .u-bg-rgba-74-222-128-0_06,#tcm-wrap.light .u-bg-rgba-74-222-128-0_07,#tcm-wrap.light .u-bg-rgba-74-222-128-0_08,#tcm-wrap.light .u-bg-rgba-74-222-128-0_1,#tcm-wrap.light .u-bg-rgba-74-222-128-0_12,#tcm-wrap.light .u-bg-rgba-74-222-128-0_15{background:rgba(22,163,74,0.12) !important}
#tcm-wrap.light .u-bg-rgba-239-68-68-0_07,#tcm-wrap.light .u-bg-rgba-239-68-68-0_08,#tcm-wrap.light .u-bg-rgba-239-68-68-0_1,#tcm-wrap.light .u-bg-rgba-239-68-68-0_12{background:rgba(220,38,38,0.08) !important}
#tcm-wrap.light .u-bg-rgba-245-158-11-0_04,#tcm-wrap.light .u-bg-rgba-245-158-11-0_05,#tcm-wrap.light .u-bg-rgba-245-158-11-0_06,#tcm-wrap.light .u-bg-rgba-245-158-11-0_08,#tcm-wrap.light .u-bg-rgba-245-158-11-0_1,#tcm-wrap.light .u-bg-rgba-245-158-11-0_12,#tcm-wrap.light .u-bg-rgba-245-158-11-0_15,#tcm-wrap.light .u-bg-rgba-245-158-11-0_2{background:rgba(180,83,9,0.08) !important}
#tcm-wrap.light .u-bg-rgba-96-165-250-0_06,#tcm-wrap.light .u-bg-rgba-96-165-250-0_07,#tcm-wrap.light .u-bg-rgba-96-165-250-0_08,#tcm-wrap.light .u-bg-rgba-96-165-250-0_1,#tcm-wrap.light .u-bg-rgba-96-165-250-0_12{background:rgba(29,78,216,0.08) !important}
#tcm-wrap.light .u-bg-rgba-167-139-250-0_08,#tcm-wrap.light .u-bg-rgba-167-139-250-0_15{background:rgba(109,40,217,0.08)!important}
#tcm-wrap.light .u-bd-1-solid-1f2937{border-color:#e5e7eb !important}
#tcm-wrap.light .u-bdb-1-solid-1f2937{border-color:#e5e7eb !important}
#tcm-wrap.light .u-bdb-1-solid-111827{border-color:#f3f4f6 !important}
#tcm-wrap.light .u-bdt-1-solid-1f2937{border-color:#e5e7eb !important}
#tcm-wrap.light .u-bdt-2-solid-1f2937{border-color:#e5e7eb !important}
#tcm-cat-tabs{display:flex;background:#070a0e;border-bottom:1px solid #252d3d;flex-shrink:0;padding:0 4px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
#tcm-cat-tabs::-webkit-scrollbar{display:none}
.tcm-cat{padding:8px 14px;font-size:12px;font-weight:700;color:#4b5563;cursor:pointer;border-bottom:2px solid transparent;text-transform:uppercase;letter-spacing:0.06em;transition:all 0.15s;white-space:nowrap;user-select:none;flex-shrink:0}
.tcm-cat:hover{color:#9ca3af;background:rgba(255,255,255,0.02)}
.tcm-cat.active{color:#4ade80;border-bottom-color:#4ade80;background:rgba(74,222,128,0.08);text-shadow:0 0 14px rgba(74,222,128,0.6),0 0 32px rgba(74,222,128,0.2);animation:tcm-tab-shimmer 3.5s ease-in-out infinite}
#tcm-wrap.light #tcm-cat-tabs{background:#bdc3ca;border-color:#a8aeb5}
#tcm-wrap.light .tcm-cat{color:#374151}
#tcm-wrap.light .tcm-cat:hover{color:#111827}
#tcm-wrap.light .tcm-cat.active{color:#16a34a;border-bottom-color:#16a34a;background:rgba(22,163,74,0.05);text-shadow:none}
`)},_findIconSlot(e,t){try{p.ICON_SIZE+p.ICON_GAP;let n=[];for(let t of document.querySelectorAll(`*`)){if(t.id===`tcm-launcher`||t.id===`tcm-wrap`||window.getComputedStyle(t).position!==`fixed`)continue;let r=t.getBoundingClientRect();r.width<10||r.height<10||Math.abs(r.left-e)>60||n.push({top:r.top,bottom:r.bottom})}let r=t,i=0;for(;i<40;){let e=r+p.ICON_SIZE,t=n.find(t=>!(e+p.ICON_GAP<=t.top||r>=t.bottom+p.ICON_GAP));
if(!t)break;r=t.bottom+p.ICON_GAP,i++}return Math.min(r,window.innerHeight-p.ICON_SIZE-8)}catch{return t}},_coName(e){let t=I.getCompanies().find(t=>t.co===String(e));return t?t.name:I.inCompany(e,()=>I.get(`state_cache`,null))?.profile?.name||`Your company`},_switchCo(e){I.set(`active_co`,String(e)===I.homeCo()?``:String(e));let t=[`calc`,`settings`,`verify`].includes(this._currentTab);try{sessionStorage.setItem(`tcm_reopen`,
JSON.stringify({tab:t?`overview`:this._currentTab,cat:t?`management`:this._currentCat}))}catch{}location.reload()},_coMenu(e){let t=document.getElementById(`tcm-co-menu`);if(t){t.remove();return}let n=I.homeCo(),r=I.coId(),i=/companies\.php|joblist\.php/.test(location.pathname),a=[{co:n,home:!0},...I.getCompanies()].map(e=>{let t=(e.home?` <span class="k-ok">yours</span>`:``)+(e.lic&&![`active`,`unknown`].includes(e.lic)?` 🔒`:``)+(e.fetchFail?` ⚠`:``);
return`<div class="tcm-co-mi" data-co="${E.esc(e.co)}" style="padding:7px 9px;border-radius:6px;cursor:pointer;${e.co===r?`background:rgba(236,92,156,.15);`:``}">${e.co===r?`● `:``}${E.esc(this._coName(e.co))} <span class="k-t3">#${E.esc(e.co)}</span>${t}</div>`}).join(``),o=document.createElement(`div`);o.id=`tcm-co-menu`,o.style.cssText=`position:absolute;z-index:10;min-width:240px;padding:6px;border-radius:9px;background:var(--tcm-bg,#1f141d);border:1px solid rgba(255,255,255,.15);box-shadow:0 8px 30px rgba(0,0,0,.6);font-size:13px;`,
o.innerHTML=a+(i?`<div class="k-t3" style="padding:6px 9px;font-size:11px;">Torn company pages always show your own company.</div>`:``)+`<div style="border-top:1px solid rgba(255,255,255,.12);margin:5px 0;"></div>`+(I.getCompanies().length<2?`<div class="tcm-co-mi k-ok" data-manage="add" style="padding:7px 9px;cursor:pointer;font-weight:700;">+ Add another company</div>`:``)+`<div class="tcm-co-mi" data-manage="1" style="padding:7px 9px;cursor:pointer;">⚙ Manage companies…</div>`;
let s=e.getBoundingClientRect(),c=document.getElementById(`tcm-wrap`).getBoundingClientRect();o.style.left=s.left-c.left+`px`,o.style.top=s.bottom-c.top+4+`px`,document.getElementById(`tcm-wrap`).appendChild(o),o.addEventListener(`click`,e=>{let t=e.target.closest(`.tcm-co-mi`);t&&(o.remove(),t.dataset.manage?(this._settingsSec=`account`,document.getElementById(`tcm-btn-settings`)?.click(),setTimeout(()=>{
let e=document.getElementById(`tcm-cos-card`),n=e?.querySelector(`details`);n&&t.dataset.manage===`add`&&(n.open=!0,document.getElementById(`tcm-co-key`)?.focus()),e?.scrollIntoView({block:`center`})},80)):t.dataset.co!==r&&this._switchCo(t.dataset.co))})},buildUI(){document.getElementById(`tcm-wrap`)?.remove(),document.getElementById(`tcm-launcher`)?.remove();let e=I.getSettings(),t=Math.min(e.iconX??20,
window.innerWidth-p.ICON_SIZE-8),n=Math.min(e.iconY||200,window.innerHeight-p.ICON_SIZE-8),r;e.iconYLocked?r=n:(r=this._findIconSlot(t,n),r!==n&&(e.iconY=r,I.saveSettings(e)));let i=document.createElement(`div`);i.id=`tcm-launcher`,i.title=`Solenya's Company Manager — click to open`,i.innerHTML=`&#x2B21;<span class="tcm-launcher-label">SCM</span>`,i.style.left=t+`px`,i.style.top=r+`px`,document.body.appendChild(i),
this.launcher=i;let a=document.createElement(`div`);if(a.id=`tcm-wrap`,ge){let t=e.uiX&&e.uiX>0?Math.min(e.uiX,window.innerWidth-60):4,n=e.uiY&&e.uiY>0?Math.min(e.uiY,window.innerHeight-100):60;a.style.left=t+`px`,a.style.top=n+`px`,a.style.width=Math.min(e.uiW||window.innerWidth-8,window.innerWidth-8)+`px`,e.uiH&&(a.style.height=Math.min(e.uiH,window.innerHeight*.85)+`px`)}else{a.style.left=(e.uiX||70)+`px`,
a.style.top=(e.uiY||80)+`px`;let t=!e.uiSized&&(!e.uiW||e.uiW===400)?Math.min(600,window.innerWidth-20):e.uiW;t&&(a.style.width=t+`px`),e.uiH&&(a.style.height=e.uiH+`px`)}let o=null;try{o=sessionStorage.getItem(`tcm_reopen`)}catch{}a.style.display=o||e.persistOpen&&!e.minimized?`flex`:`none`,e.pinned&&a.classList.add(`pinned`),a.addEventListener(`mousedown`,()=>{a.classList.add(`focused`)}),document.addEventListener(`mousedown`,
e=>{a.contains(e.target)||a.classList.remove(`focused`)}),a.innerHTML=`
<div id="tcm-titlebar">
<div id="tcm-title">
<span class="tcm-title-txt">&#x2B21; Company Manager</span>
<button class="tcm-ctrl-btn" id="tcm-co-btn" title="Switch company, or add another one" style="width:auto;padding:0 9px;font-size:12px;font-weight:700;font-family:inherit;letter-spacing:0;color:inherit;opacity:1;border-color:currentColor;">${E.esc(X._coName(I.coId()))} &#x25BE;</button>
<span class="tcm-version">v${p.VERSION}</span>
</div>
<div id="tcm-controls">
${Ve(!!I.get(`discord_seen`,!1))}
<button class="tcm-ctrl-btn" id="tcm-btn-goals" title="I want to… (step-by-step goals)">&#x1F3AF;</button>
<button class="tcm-ctrl-btn" id="tcm-btn-refresh" title="Refresh data">&#x21BB;</button>
<button class="tcm-ctrl-btn ${e.pinned?`active`:``}" id="tcm-btn-pin" title="Pin (disable drag)">&#x1F4CC;</button>
<button class="tcm-ctrl-btn" id="tcm-btn-settings" title="Settings">&#x2699;</button>
<button class="tcm-ctrl-btn ${e.fullScreen?`active`:``}" id="tcm-btn-full" title="Full screen">&#x2922;</button>
<button class="tcm-ctrl-btn" id="tcm-btn-theme" title="Toggle light/dark mode">&#x263C;</button>
<button class="tcm-ctrl-btn danger" id="tcm-btn-close" title="Close">&#x2715;</button>
</div>
</div>
<div id="tcm-tabs">
<div id="tcm-cat-tabs">
<div class="tcm-cat active" data-cat="management">Management</div>
<div class="tcm-cat" data-cat="expansion">Expansion</div>
<div class="tcm-cat" data-cat="training">Training</div>
<div class="tcm-cat" data-cat="proxy">Multi-Co</div>
</div>
<div id="tcm-sub-tabs"></div>
</div>
<div id="tcm-body">
<div class="tcm-loading"><span class="tcm-spin"></span>Initialising...</div>
</div>
<div id="tcm-statusbar">
<span id="tcm-status-text">Ready</span>
<span>SCM v${p.VERSION}</span>
</div>
`,document.body.appendChild(a),this.container=a;let s={management:[{id:`overview`,label:`Overview`},{id:`finance`,label:`Finance`},{id:`stock`,label:`Stock`},{id:`graphs`,label:`Graphs`}],expansion:[{id:`recs`,label:`Advice`},{id:`optimize`,label:`Optimize`},{id:`projections`,label:`Projections`},{id:`benchmark`,label:`Benchmark`}],training:[{id:`rotation`,label:`Training`},{id:`calc`,label:`Contracts`}
],proxy:[{id:`proxy_compare`,label:`Overview`},{id:`proxy_table`,label:`Compare`},{id:`proxy_history`,label:`History`},{id:`proxy_ee_perf`,label:`EE Performance`},{id:`proxy_keys`,label:`API Keys`}]};this._renderSubTabs=(e,t)=>{let n=document.getElementById(`tcm-sub-tabs`);if(!n)return;n.innerHTML=``;let r=s[e]||[];if(e===`management`){let e=!!(this.state?.stock&&Object.keys(this.state.stock).length>0);
r=r.filter(t=>t.id!==`stock`||e)}t&&!r.find(e=>e.id===t)&&r.length&&(t=r[0].id),r.forEach(e=>{let r=document.createElement(`div`);r.className=`tcm-tab`+(e.id===t?` active`:``),r.dataset.tab=e.id,r.textContent=e.label,r.addEventListener(`click`,t=>{t.stopPropagation(),t.preventDefault(),n.querySelectorAll(`.tcm-tab`).forEach(e=>e.classList.remove(`active`)),r.classList.add(`active`),this._renderTab(e.id)}
),n.appendChild(r)})},a.querySelectorAll(`.tcm-cat`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation(),t.preventDefault(),a.querySelectorAll(`.tcm-cat`).forEach(e=>e.classList.remove(`active`)),e.classList.add(`active`),this._currentCat=e.dataset.cat;let n=(s[e.dataset.cat]||[])[0]?.id||`overview`;this._renderSubTabs(e.dataset.cat,n),this._renderTab(n)})}),this._goTab=e=>{let t=Object.keys(s).find(t=>s[t].some(t=>t.id===e));
t&&(this._currentCat=t,a.querySelectorAll(`.tcm-cat`).forEach(e=>e.classList.toggle(`active`,e.dataset.cat===t)),this._renderSubTabs(t,e),this._renderTab(e))};let c=Object.values(s).some(e=>e.some(e=>e.id===this._currentTab))?this._currentTab:`overview`,l=Object.keys(s).find(e=>s[e].some(e=>e.id===c))||`management`;this._currentCat=l,a.querySelectorAll(`.tcm-cat`).forEach(e=>e.classList.toggle(`active`,
e.dataset.cat===l)),this._renderSubTabs(l,c),a.querySelector(`#tcm-co-btn`)?.addEventListener(`click`,e=>{e.stopPropagation(),this._coMenu(e.currentTarget)}),a.querySelector(`#tcm-btn-refresh`).addEventListener(`click`,()=>{$.refresh(!1).finally(()=>$._startCountdown())}),a.classList.toggle(`tcm-full`,!!I.getSettings().fullScreen),a.querySelector(`#tcm-btn-full`).addEventListener(`click`,e=>{let t=I.getSettings();
t.fullScreen=!t.fullScreen,I.saveSettings(t),a.classList.toggle(`tcm-full`,t.fullScreen),e.currentTarget.classList.toggle(`active`,t.fullScreen),e.currentTarget.title=t.fullScreen?`Exit full screen`:`Full screen`}),a.querySelector(`#tcm-btn-theme`).addEventListener(`click`,()=>{let e=this.THEMES.findIndex(e=>e[0]===this._themeId());this._setTheme(this.THEMES[(e+1)%this.THEMES.length][0])}),a.querySelector(`#tcm-btn-close`).addEventListener(`click`,
()=>{a.style.display=`none`;let e=I.getSettings();e.minimized=!0,I.saveSettings(e)}),a.querySelector(`#tcm-btn-pin`).addEventListener(`click`,()=>{let e=I.getSettings();e.pinned=!e.pinned,I.saveSettings(e),e.pinned?(a.classList.add(`pinned`),a.querySelector(`#tcm-btn-pin`).classList.add(`active`)):(a.classList.remove(`pinned`),a.querySelector(`#tcm-btn-pin`).classList.remove(`active`))}),a.querySelector(`#tcm-btn-settings`).addEventListener(`click`,
()=>this._renderSettings()),i.addEventListener(`click`,()=>{if(a.style.display!==`none`){a.style.display=`none`;return}a.style.display=`flex`;let e=I.getSettings();e.minimized=!1,I.saveSettings(e),$._pendingLoad=!1,this.state&&this._renderTab(this._currentTab),$.refreshUntilGood()}),this._attachDrag(),this._attachLauncherDrag(),this._applyTheme()},_currentTab:`overview`,_currentCat:`management`,_renderTab(e){
this._currentTab=e;let t=document.getElementById(`tcm-body`);if(!t)return;if(!this.state){t.innerHTML=`<div class="tcm-loading"><span class="tcm-spin"></span>Loading data...</div>`;return}if(!Y._db){let n=Y._err;n||Y.load().catch(()=>{}),t.innerHTML=n?`<div class="tcm-notice">⚠ ${E.esc(n.msg||`Could not load company data from the SCM server.`)} <button class="tcm-btn tcm-pos-retry">Retry</button></div>`:`<div class="tcm-loading"><span class="tcm-spin"></span>Loading company data...</div>`,
t.querySelector(`.tcm-pos-retry`)?.addEventListener(`click`,()=>{Y._err=null,this._renderTab(e)});return}let n=this._updateBannerHTML?this._updateBannerHTML():``;switch(e){case`goals`:t.innerHTML=de.goalsHtml(de._goal||``);break;case`overview`:t.innerHTML=n+D.promptHtml()+this._tabOverview(this.state),D.attachPrompt(),t._tcmOvToggle||(t._tcmOvToggle=!0,t.addEventListener(`toggle`,e=>{let t=e.target;
if(!t?.classList?.contains(`tcm-ov-emp`))return;let n=X._ovOpen||=new Set;t.open?n.add(t.dataset.emp):n.delete(t.dataset.emp)},!0)),document.getElementById(`tcm-overview-sync-btn`)?.addEventListener(`click`,async()=>{let e=document.getElementById(`tcm-overview-sync-btn`);e&&(e.disabled=!0,e.textContent=`↑ Syncing...`);let t=await L.syncAll(X.state);e&&(e.disabled=!1,e.textContent=t?.allOk?`✓ Synced`:`⚠ Failed`,
setTimeout(()=>{let e=document.getElementById(`tcm-overview-sync-btn`);e&&(e.textContent=`↑ Sync Now`)},2e3)),t?.allOk&&X._renderTab(`overview`)});break;case`finance`:t.innerHTML=n+this._tabFinance(this.state),this._attachFinanceHandlers(t);break;case`graphs`:{t.innerHTML=n+this._tabGraphs(this.state);let e=t.querySelector(`.tcm-gr`),r=t=>e?.querySelectorAll(`.tcm-gr-card`).forEach(e=>{e!==t&&(clearTimeout(e._grT),
e.querySelector(`.tcm-gr-pop`)?.style.setProperty(`display`,`none`),e.querySelector(`.tcm-gr-vg`)?.style.setProperty(`display`,`none`),e.querySelectorAll(`.tcm-gr-hot`).forEach(e=>e.classList.remove(`tcm-gr-hot`)))}),i=e=>{let t=e.target.closest?.(`[data-tip]`),n=t?.closest(`svg`),i=t?.closest(`.tcm-gr-card`);if(!t||!i)return;r(i);let a=[...n.querySelectorAll(`[data-tip]`)].filter(e=>e.dataset.x===t.dataset.x),
o=n.querySelector(`.tcm-gr-vg`);o||(o=document.createElementNS(`http://www.w3.org/2000/svg`,`line`),o.setAttribute(`class`,`tcm-gr-vg`),o.setAttribute(`y1`,n.dataset.t||`10`),o.setAttribute(`y2`,n.dataset.b||`128`),n.insertBefore(o,n.firstChild)),o.setAttribute(`x1`,t.dataset.x),o.setAttribute(`x2`,t.dataset.x),o.style.display=``,n.querySelectorAll(`.tcm-gr-hot`).forEach(e=>e.classList.remove(`tcm-gr-hot`)),
a.forEach(e=>e.querySelector(`circle:last-child`)?.classList.add(`tcm-gr-hot`));let s=()=>{i._grAt=Date.now();let e=i.querySelector(`.tcm-gr-pop`);e||(e=document.createElement(`div`),e.className=`tcm-gr-pop`,i.appendChild(e)),e.textContent=``;let r=document.createElement(`span`);r.textContent=t.dataset.tip.split(`|`)[0];for(let t of a){let[,n,r]=t.dataset.tip.split(`|`),i=document.createElement(`div`);
if(n){let e=document.createElement(`i`);e.style.background=t.dataset.c||``,i.append(e,n+` `)}let a=document.createElement(`b`);a.textContent=r,n||(a.style.color=t.dataset.c||``),i.append(a),e.append(i)}e.append(r),e.classList.toggle(`multi`,a.length>1);let o=i.getBoundingClientRect(),s=a.map(e=>e.querySelector(`circle`).getBoundingClientRect()),c=s.reduce((e,t)=>t.top<e.top?t:e,s[0]),l=c.left+c.width/2-o.left,
u=n.getBoundingClientRect();e.style.display=`block`;let d=e.offsetWidth||120,f=l>(u.left+u.right)/2-o.left;e.style.left=(f?u.left-o.left+8:u.right-o.left-d-8)+`px`,e.style.top=u.top-o.top+4+`px`};clearTimeout(i._grT);let c=125-(Date.now()-(i._grAt||0));c<=0?s():i._grT=setTimeout(s,c)};e?.addEventListener(`mouseover`,i),e?.addEventListener(`mouseleave`,()=>r(null)),e?.querySelectorAll(`.tcm-gr-svg`).forEach(e=>e.addEventListener(`mouseleave`,
()=>r(null))),e?.addEventListener(`click`,n=>{let r=n.target.closest(`[data-gr-pick]`),a=n.target.closest(`[data-gr-range]`),o=e=>n.target.closest(`[data-gr-${e}]`)?.getAttribute(`data-gr-${e}`),s=X._grBuild,c=I.getSettings(),l=c.graphCombos||[];s&&(s.name=e.querySelector(`.tcm-gr-bname`)?.value??s.name);let u=()=>{let e=t.scrollTop;this._renderTab(`graphs`),t.scrollTop=e};if(o(`unzoom`))return X._grZoom=null,
u();if(o(`new`))return X._grBuild={name:``,ids:[]},u();if(o(`bcancel`))return X._grBuild=null,u();if(o(`bpick`)&&s){let e=o(`bpick`);return s.ids=s.ids.includes(e)?s.ids.filter(t=>t!==e):[...s.ids,e],u()}if(o(`bsave`)&&s&&s.ids.length>=2){let e=p.STOCK_PRICES[this.state?.typeName],t=ie({service:!!e&&Object.keys(e).length===0}),n=(s.name||``).trim()||s.ids.map(e=>t.find(t=>t.id===e)?.label).join(` + `),
r={id:s.edit||Date.now().toString(36),name:n.slice(0,40),ids:s.ids};return c.graphCombos=s.edit?l.map(e=>e.id===s.edit?r:e):[...l,r],I.saveSettings(c),X._grBuild=null,u()}if(o(`edit`)){let e=l.find(e=>e.id===o(`edit`));return e&&(X._grBuild={name:e.name,ids:[...e.ids],edit:e.id}),u()}if(o(`del`))return c.graphCombos=l.filter(e=>e.id!==o(`del`)),I.saveSettings(c),X._grBuild?.edit===o(`del`)&&(X._grBuild=null),
u();if(!r&&!a)return i(n);let d=I.getSettings();if(r){let e=d.graphPicks||ae,t=r.dataset.grPick;d.graphPicks=e.includes(t)?e.filter(e=>e!==t):[...e,t]}else d.graphRange=Number(a.dataset.grRange),X._grZoom=null;I.saveSettings(d),this._renderTab(`graphs`)});let a=(e,t)=>{let n=null,r=1/0;return e.querySelectorAll(`[data-d]`).forEach(e=>{let i=e.firstElementChild.getBoundingClientRect(),a=Math.abs(i.left+i.width/2-t);
a<r&&(r=a,n=e)}),n};e?.addEventListener(`dblclick`,e=>{if(!X._grZoom||!e.target.closest?.(`.tcm-gr-svg`))return;X._grZoom=null;let n=t.scrollTop;this._renderTab(`graphs`),t.scrollTop=n}),e?.addEventListener(`mousedown`,e=>{let n=e.button===0?e.target.closest?.(`.tcm-gr-svg`):null,r=n&&a(n,e.clientX);if(!r)return;e.preventDefault();let i=r,o=Number(n.dataset.t||10),s=document.createElementNS(`http://www.w3.org/2000/svg`,`rect`);
s.setAttribute(`class`,`tcm-gr-band`),s.setAttribute(`x`,r.dataset.x),s.setAttribute(`width`,`0`),s.setAttribute(`y`,o),s.setAttribute(`height`,Number(n.dataset.b||128)-o),n.appendChild(s);let c=e=>{i=a(n,e.clientX)||i;let t=Number(r.dataset.x),o=Number(i.dataset.x);s.setAttribute(`x`,Math.min(t,o)),s.setAttribute(`width`,Math.abs(o-t))};window.addEventListener(`mousemove`,c),window.addEventListener(`mouseup`,
()=>{window.removeEventListener(`mousemove`,c),s.remove();let e=be(r.dataset.d,i.dataset.d);if(e){X._grZoom=e;let n=t.scrollTop;this._renderTab(`graphs`),t.scrollTop=n}},{once:!0})});break}case`recs`:t.innerHTML=n+this._tabRecommendations(this.state),this._attachRecHandlers();break;case`rotation`:t.innerHTML=n+this._tabRotation(this.state),this._attachRotationHandlers(this.state);break;case`optimize`:t.innerHTML=n+this._tabOptimizer(this.state),
this._attachOptimizerHandlers(this.state);break;case`projections`:t.innerHTML=n+this._tabProjections(this.state),this._attachSimHandlers(this.state);break;case`stock`:t.innerHTML=n+this._tabStock(this.state),t.querySelectorAll(`.tcm-stock-sub`).forEach(e=>{e.addEventListener(`click`,()=>{X._stockSubTab=e.dataset.sub,this._renderTab(`stock`)})}),document.getElementById(`tcm-perf-fix-dates-btn`)?.addEventListener(`click`,
async()=>{if(!confirm(`This checks your full saved history (not just the recent cache) for stale duplicate rows and corrects Finance history dates. Safe to click even if there's nothing to fix. Continue?`))return;let e=document.getElementById(`tcm-perf-fix-dates-btn`);e&&(e.textContent=`⏳ Checking…`);let t=await I.fixStockPerfDates(Number(this.state?.typeInt)),n=I.fixSnapshotDates();alert(`Done. Stock Performance: ${t.removed} duplicate row(s) removed. Finance history: ${n.shifted} corrected, ${n.collisions} duplicate(s) resolved, ${n.skipped} skipped. See console for details.`),
X._renderTab(`stock`)}),document.getElementById(`tcm-perf-refresh-btn`)?.addEventListener(`click`,()=>{X._renderTab(`stock`)}),document.getElementById(`tcm-stockperf-body`)?.addEventListener(`click`,e=>{let t=e.target.closest(`.tcm-bd-rebuild`),n=t&&(X._bestDays||[]).find(e=>e.date===t.dataset.date);if(!n)return;let r=a(n,Object.keys(X.state?.employees||{}));r.companyId=String(X.state?.profile?.ID||``),
I.saveRosterBackup(r),t.disabled=!0,t.textContent=`✓ Saved as a backup`,t.closest(`details`).querySelector(`.tcm-bd-msg`).innerHTML=`Saved as "${E.esc(r.label)}". On <a href="https://www.torn.com/companies.php?step=your&type=1#/option=employees" class="u-ok">Torn's Employees page</a>, open Position backup and press Restore on it, then step through the moves.`}),t.querySelectorAll(`.tcm-perf-range-btn`).forEach(e=>{
e.addEventListener(`click`,async()=>{let n=e.dataset.days===`all`?`all`:Number(e.dataset.days),r=Number(this.state?.typeInt),i=document.getElementById(`tcm-stockperf-body`);if(!i||!r)return;t.querySelectorAll(`.tcm-perf-range-btn`).forEach(e=>e.classList.remove(`active`)),e.classList.add(`active`);let a=I.getSettings();a.stockPerfRangeDays=n,I.saveSettings(a),await this._loadStockPerfRange(i,r,n)})}
);{let e=I.getSettings().stockPerfRangeDays||7,t=document.getElementById(`tcm-stockperf-body`),n=Number(this.state?.typeInt);t&&n&&this._loadStockPerfRange(t,n,e,!1)}document.getElementById(`tcm-exp-start-btn`)?.addEventListener(`click`,()=>{let e=document.getElementById(`tcm-exp-name`)?.value.trim(),t=parseFloat(document.getElementById(`tcm-exp-rrp-pct`)?.value)||0,n=parseInt(document.getElementById(`tcm-exp-days`)?.value)||7,
r=document.getElementById(`tcm-exp-notes`)?.value.trim()||``;if(!e){alert(`Please enter an experiment name.`);return}if(t<=0||t>500){alert(`Target RRP% must be between 1 and 500.`);return}let i={};Object.entries(X.state?.stock||{}).forEach(([e,n])=>{(n.rrp||0)>0&&(i[e]=Math.round(n.rrp*(t/100)))});let a={id:`exp_`+Date.now(),typeId:Number(X.state?.typeInt||0),name:e,notes:r,targetRrpPct:t,plannedDays:n,
startDate:I.trainToday(),endDate:null,status:`active`,targetPrices:i,dailySnapshots:{}};I.saveActivePriceExperiment(a),X._stockSubTab=`experiments`,this._renderTab(`stock`)}),document.getElementById(`tcm-exp-complete-btn`)?.addEventListener(`click`,()=>{let e=I.getActivePriceExperiment();if(!e)return;let t=I.getPriceHistory().filter(t=>t.typeId===e.typeId&&t.date>=e.startDate),n={};t.forEach(e=>{Object.entries(e.items||{
}).forEach(([e,t])=>{n[e]||(n[e]={days:0,totalSold:0,totalProfit:0,totalRevenue:0}),n[e].days++,n[e].totalSold+=t.sold||0,n[e].totalProfit+=t.profit||0,n[e].totalRevenue+=t.revenue||0})}),Object.values(n).forEach(e=>{e.avgSold=e.days>0?e.totalSold/e.days:0,e.avgProfit=e.days>0?e.totalProfit/e.days:0,e.avgRevenue=e.days>0?e.totalRevenue/e.days:0});let r={...e,status:`completed`,endDate:I.trainToday(),
daysCollected:t.length,summary:n};I.savePriceExperimentToHistory(r),I.clearActivePriceExperiment(),this._renderTab(`stock`)}),document.getElementById(`tcm-exp-cancel-btn`)?.addEventListener(`click`,()=>{if(!confirm(`Cancel experiment? Data collected so far will be saved to history.`))return;let e=I.getActivePriceExperiment();e&&(e.status=`cancelled`,e.endDate=I.trainToday(),e.daysCollected=I.getPriceHistory().filter(t=>t.typeId===e.typeId&&t.date>=e.startDate).length,
I.savePriceExperimentToHistory(e)),I.clearActivePriceExperiment(),this._renderTab(`stock`)}),document.querySelectorAll(`.tcm-exp-hist-delete`).forEach(e=>{e.addEventListener(`click`,()=>{if(!confirm(`Remove this experiment record permanently?`))return;let t=I.getPriceExperimentHistory().filter(t=>t.id!==e.dataset.id);I.set(`price_experiment_history`,t),this._renderTab(`stock`)})}),document.getElementById(`tcm-price-history-clear`)?.addEventListener(`click`,
()=>{if(!confirm(`Clear all collected price history? This resets the RRP% analysis. Cannot be undone.`))return;let e=I.getPriceHistory().filter(e=>e.typeId!==Number(X.state?.typeInt||0));I.set(`price_history`,e),this._renderTab(`stock`)});break;case`calc`:t.innerHTML=n+this._tabCalc(this.state),this._attachCalcHandlers(this.state);break;case`benchmark`:t.innerHTML=n+this._tabBenchmark(this.state),this._attachBenchmarkHandlers(this.state);
break;case`proxy_keys`:case`proxy_compare`:case`proxy_table`:case`proxy_history`:case`proxy_ee_perf`:try{(e===`proxy_compare`||e===`proxy_table`)&&X._proxySnapCache||e===`proxy_history`&&X._proxyMetaCache||e===`proxy_ee_perf`&&X._proxyEEPerfSnapCache?this._tabProxy(this.state,e):t.innerHTML=n+this._tabProxy(this.state,e),this._attachProxyHandlers(this.state,e)}catch(e){console.error(`[TCM] proxy tab render failed:`,
e),t.innerHTML=`<div class="tcm-rec high"><div class="rec-title">⚠ Tab failed to load: ${e.message}</div></div>
<pre class="u-ws-pre-wrap u-fs10 u-t4">${(e.stack||``).toString().slice(0,600)}</pre>`}}document.getElementById(`tcm-update-snooze`)?.addEventListener(`click`,()=>{let e=Date.now()+36e5;b.set(`TCM_update_snooze_until`,e),X._updateSnoozedUntil=e,document.getElementById(`tcm-update-notice`)?.remove()}),document.getElementById(`tcm-update-dismiss-inline`)?.addEventListener(`click`,()=>{let e=X._updateVersion||b.get(`TCM_update_pending_v`,``);
b.set(`TCM_update_dismissed_v`,e),b.set(`TCM_update_pending_v`,``),X._updateVersion=null,document.getElementById(`tcm-update-notice`)?.remove()})},render(e,t=!1){this.state=e;let n=document.getElementById(`tcm-tabs`);if(n&&(n.style.display=``),this.launcher&&this.launcher.classList.remove(`err`,`loading`),this._setStatus(`Last updated ${new Date().toLocaleTimeString()}`,`ok`),this._applyTheme(),this._renderSubTabs&&(!(e.stock&&Object.keys(e.stock).length>0)&&this._currentTab===`stock`&&!t&&(this._currentTab=`overview`),
this._renderSubTabs(this._currentCat||`management`,this._currentTab)),t){let e=this._updateBannerHTML?this._updateBannerHTML():``;if(e&&!document.getElementById(`tcm-update-notice`)){let t=document.getElementById(`tcm-body`);t&&(t.insertAdjacentHTML(`afterbegin`,e),document.getElementById(`tcm-update-snooze`)?.addEventListener(`click`,()=>{let e=Date.now()+36e5;b.set(`TCM_update_snooze_until`,e),X._updateSnoozedUntil=e,
document.getElementById(`tcm-update-notice`)?.remove()}),document.getElementById(`tcm-update-dismiss-inline`)?.addEventListener(`click`,()=>{let e=X._updateVersion||b.get(`TCM_update_pending_v`,``);b.set(`TCM_update_dismissed_v`,e),b.set(`TCM_update_pending_v`,``),X._updateVersion=null,document.getElementById(`tcm-update-notice`)?.remove()}))}}let r=[`calc`,`settings`,`verify`],i=this._currentTab===`optimize`&&(I.getSettings().optSubTab||`optimizer`)===`hiring`;
if(!r.includes(this._currentTab)&&!(t&&i)){let e={overview:`management`,finance:`management`,stock:`management`,graphs:`management`,recs:`expansion`,optimize:`expansion`,projections:`expansion`,benchmark:`expansion`,rotation:`training`,calc:`training`,proxy_keys:`proxy`,proxy_compare:`proxy`,proxy_table:`proxy`,proxy_history:`proxy`,proxy_ee_perf:`proxy`}[this._currentTab]||`management`;e===this._currentCat?document.querySelectorAll(`#tcm-sub-tabs .tcm-tab`).forEach(e=>e.classList.toggle(`active`,
e.dataset.tab===this._currentTab)):(this._currentCat=e,document.querySelectorAll(`.tcm-cat`).forEach(t=>t.classList.toggle(`active`,t.dataset.cat===e)),this._renderSubTabs&&this._renderSubTabs(e,this._currentTab)),this._renderTab(this._currentTab)}},_setStatus(e,t){let n=document.getElementById(`tcm-status-text`);n&&(n.textContent=e,n.className=t||``,t===`ok`&&(n.dataset.lastUpdate=e))},THEMES:[[`dark`,`Dark`,`#0d1117`,`#4ade80`],
[`light`,`Light`,`#e8eaec`,`#15803d`],[`purple`,`Purple`,`#150f24`,`#a78bfa`],[`ocean`,`Ocean`,`#0a1624`,`#38bdf8`],[`ember`,`Ember`,`#1a110a`,`#fb923c`],[`rose`,`Rose`,`#1c0e17`,`#f472b6`],[`midnight`,`Midnight`,`#000000`,`#4ade80`]],PALETTE:[[`ok`,`Good`,[`ok`]],[`warn`,`Warning`,[`warn`]],[`bad`,`Bad`,[`bad`,`red2`]],[`info`,`Info`,[`info`]],[`gold`,`Highlight`,[`gold`]],[`vio`,`Purple`,[`vio`]],
[`text`,`Main text`,[`t0`,`t1`,`t2`,`t2b`]],[`sub`,`Secondary text`,[`t3`]],[`muted`,`Muted text`,[`t4`,`t5`]]],ROW_COLOURS:[[`rowBad`,`Needs attention`,`#ef4444`,`bad`],[`rowWarn`,`Watch`,`#f59e0b`,`warn`],[`rowOk`,`Strong`,`#4ade80`,`ok`]],_palPick(e,t){let n=this._palette()[e];return`<label class="tcm-pal"><input type="color" data-pal="${e}" value="${n||this._palDefault(e)}" /><span>${t}</span><b class="tcm-pal-x${n?``:` off`}" data-pal-x="${e}" title="Back to the theme colour">×</b></label>`}
,_palSet(e,t){let n=I.getSettings(),r={...n.palette||{}};t===null||t===!1?delete r[e]:r[e]=t,n.palette=r,I.saveSettings(n),this._applyPalette()},_palette(){let e=I.getSettings().palette||{},t={};return Object.keys(e).forEach(n=>{(n===`rowTint`?e[n]===!0:/^#[0-9a-f]{6}$/i.test(e[n]||``))&&(t[n]=e[n])}),t},_palDefault(e){let t=this.ROW_COLOURS.find(t=>t[0]===e);if(t)return t[2];let n=this.PALETTE.find(t=>t[0]===e)?.[2][0],
r=document.getElementById(`tcm-wrap`),i=r&&n?getComputedStyle(r).getPropertyValue(`--k-`+n).trim():``;return/^#[0-9a-f]{6}$/i.test(i)?i:`#888888`},_applyPalette(){let e=this._palette(),t=[],n=[];this.PALETTE.forEach(([r,,i])=>{e[r]&&(i.forEach(n=>t.push(`--k-${n}: ${e[r]};`)),n.push(`${i.map(e=>`#tcm-wrap#tcm-wrap.light .u-${e}`).join(`, `)} { color: ${e[r]} !important; }`))}),t.length&&n.unshift(`#tcm-wrap#tcm-wrap { ${t.join(` `)} }`);
let r=(e,t)=>`rgba(${parseInt(e.slice(1,3),16)},${parseInt(e.slice(3,5),16)},${parseInt(e.slice(5,7),16)},${t})`;this.ROW_COLOURS.forEach(([t,,i,a])=>{let o=e[t]||(e.rowTint?i:``);o&&n.push(`#tcm-wrap#tcm-wrap .tcm-ov-emp.f-${a} { border-left-color: ${o};${e.rowTint?` background: ${r(o,.08)};`:``} }`)});let i=document.getElementById(`tcm-palette`);i||(i=document.createElement(`style`),i.id=`tcm-palette`),
document.head.append(i),i.textContent=n.join(`
`)},_themeId(){let e=I.getSettings().theme;return this.THEMES.some(t=>t[0]===e)?e:`dark`},_setTheme(e){let t=I.getSettings();t.theme=e,I.saveSettings(t),this._applyTheme()},_applyTheme(){I.getSettings();let e=this._themeId(),t=document.getElementById(`tcm-wrap`),n=document.getElementById(`tcm-launcher`),r=document.getElementById(`tcm-btn-theme`);this._applyPalette();let i=t=>{[...t.classList].filter(e=>e.startsWith(`theme-`)).forEach(e=>t.classList.remove(e)),
[`dark`,`light`].includes(e)||t.classList.add(`theme-`+e)};t&&(t.classList.toggle(`light`,e===`light`),i(t)),n&&(n.classList.toggle(`light-theme`,e===`light`),i(n));let a=document.documentElement;if([...a.classList].filter(e=>e.startsWith(`tcm-th-`)).forEach(e=>a.classList.remove(e)),[`dark`,`light`].includes(e)||a.classList.add(`tcm-th-`+e),r){let t=this.THEMES.find(t=>t[0]===e)[1];r.textContent=`◐`,
r.title=`Theme: ${t} (click for the next one, or pick one in Settings)`,r.classList.toggle(`active`,e!==`dark`)}},_updateBannerHTML(){let e=X._updateVersion||b.get(`TCM_update_pending_v`,``),t=e=>(e||`0`).split(`.`).map(Number).reduce((e,t,n)=>e+t*1e3**(2-n),0);return!e||t(e)<=t(p.VERSION)?(b.set(`TCM_update_pending_v`,``),b.set(`TCM_update_available`,``),X._updateVersion=null,``):b.get(`TCM_update_dismissed_v`,``)===e||Date.now()<(X._updateSnoozedUntil||b.get(`TCM_update_snooze_until`,
0))?``:`
<div id="tcm-update-notice" class="u-bg-rgba-245-158-11-0_12 u-bd-1-solid-rgba-245-158-11-0_5 u-rad-6 u-p-10-14 u-mb-10 u-ai-center u-gap-10 u-fw-wrap" style="display:flex;">
<span class="u-warn u-b8 u-fs14">⚠ Update Available</span>
<span class="u-t1 u-fs13 u-f-1">
New version <strong class="u-c-fff">v${e}</strong> is out
(you have v${p.VERSION}).
</span>
<a href="${p.INSTALL_URL}" target="_blank" rel="noopener"
class="u-bg-rgba-245-158-11-0_2 u-bd-1-solid-rgba-245-158-11-0_5 u-warn u-rad-4 u-p-5-10 u-b7 u-fs12 u-tdec-none u-nw">
⬡ Update now →
</a>
<button id="tcm-update-snooze" class="u-bg-rgba-75-85-99-0_4 u-bd-1-solid-374151 u-t3 u-rad-4 u-p-5-8 u-cur-pointer u-fs11 u-nw">
Remind me in 1h
</button>
<button id="tcm-update-dismiss-inline" class="u-bg-none u-bd-none u-t4 u-cur-pointer u-fs16 u-p-0 u-lh-1">✕</button>
</div>`},_computeProxySnapshot(e,t){let n=e.company||{},r=e.company_employees||{},i=e.company_detailed||{},a=n.company_type,o=p.TYPE_MAP[a]||``,s=String(n.director||``),c=Object.entries(r).filter(([e,t])=>t.position!==`Director`&&String(e)!==s),l=c.reduce((e,[,t])=>e+(t.effectiveness?.total||t.effectiveness?.working_stats||0),0),u=c.length>0?Math.round(l/c.length):0,d={};c.forEach(([,e])=>{let t=q.normalize(e.position)||e.position;
d[t]||(d[t]={count:0,totalEE:0,avgEE:0});let n=e.effectiveness?.total||e.effectiveness?.working_stats||0;d[t].count++,d[t].totalEE+=n}),Object.values(d).forEach(e=>{e.avgEE=e.count>0?Math.round(e.totalEE/e.count):0});let f=n.daily_income||0,m=c.reduce((e,[,t])=>e+(t.wage||0),0),h=i.advertising_budget||0;return{companyId:String(n.ID||n.id||``),date:F(Date.now()),companyName:n.name||``,typeName:o,typeInt:a,
stars:n.rating||0,apiKeyId:t,daily:f,salaries:m,adBudget:h,netProfit:f-m-h,popularity:i.popularity||0,efficiency:i.efficiency||0,environment:i.environment||0,employeeCount:c.length,trainsAvailable:i.trains_available||0,totalEE:l,avgEE:u,roleEE:d,adPctRevenue:f>0?Math.round(h/f*100):0,revenuePerEE:l>0?Math.round(f/l):0,employees:r,directorId:s}},_tabProxy(e,t){return t===`proxy_compare`?this._tabProxyCompare():t===`proxy_table`?this._tabProxyTable():t===`proxy_history`?this._tabProxyHistory():t===`proxy_ee_perf`?this._tabProxyEEPerformance():this._tabProxyKeys()}
,_tabProxyKeys(){let e=I.getProxyKeys(),t=I.getProxyLastFetch(),n=`<div class="tcm-pl"><div class="tcm-pl-top">
<div class="tcm-pl-ans"><b>${e.length}</b> compan${e.length===1?`y`:`ies`} added</div>
<p>Add one <strong>Custom API key</strong> per company you manage (or one per director), with <strong>company: profile, employees, detailed, stock</strong>.</p>
<p>SCM refreshes every company every 5 minutes while it is open. ↺ Refresh All Companies does it now.</p>
<div class="tcm-pl-ctl">
<button class="tcm-btn green" id="proxy-add-key-btn">+ Add API Key</button>
<button class="tcm-btn" id="proxy-refresh-all-btn">↺ Refresh All Companies</button>
</div>
<div id="proxy-refresh-progress" class="u-fs12 u-t4 u-minh-16"></div>
</div>
<div class="tcm-pl-pos"><div class="tcm-pl-head"><b>Ask a director for a key</b></div>
<div class="tcm-mc-pad"><p>Send them the link. It opens Torn's key page with the right boxes ticked; they make the key and send it to you.</p>
<div class="tcm-pl-ctl">
<a href="https://www.torn.com/preferences.php#tab=api?step=addNewKey&company=profile,employees,detailed,stock&sensitiveData=1&title=SCM%20MultiCo" target="_blank" rel="noopener"
class="tcm-btn u-fs11 u-p-4-10 u-tdec-none">⚡ Open Pre-Filled Key Page</a>
<button class="tcm-btn u-fs11 u-p-4-10" id="proxy-copy-key-link">📋 Copy Link</button>
</div></div></div>
<div class="tcm-pl-sub tcm-mc-gap">Keys</div>`;return e.length?e.forEach((e,r)=>{let i=t[e.id]||{},a=i.ts?Math.round((Date.now()-i.ts)/6e4):null,o=i.ok===!1?`#ef4444`:i.ok===!0?`#4ade80`:`#6b7280`,s=i.ok===!1?`⚠ ${i.error||`Failed`}`:i.ok===!0?`✓ ${i.companyName||`OK`}`:`Not fetched yet`;n+=`
<div class="tcm-pl-pos tcm-mc-key">
<div class="u-jc-space-between u-ai-flex-start u-fw-wrap u-gap-8" style="display:flex;">
<div class="u-f-1 u-minw-180">
<input type="text" class="proxy-key-label tcm-input" data-idx="${r}"
value="${(e.label||``).replace(/"/g,`&quot;`)}"
placeholder="Label (e.g. My Nightclub)"
style="width:100%;box-sizing:border-box;margin-bottom:6px;font-size:12px;"/>
<input type="password" class="proxy-key-val tcm-input u-w-100p u-bs-border-box u-fs12 u-mono" data-idx="${r}"
value="${e.apiKey||``}"
placeholder="API Key"
/>
</div>
<div class="u-fd-column u-ai-flex-end u-gap-5" style="display:flex;flex-shrink:0;">
<span style="font-size:12px;font-weight:700;color:${o};">${s}</span>
${a===null?``:`<span class="u-fs10 u-t4">${a}m ago</span>`}
<button class="tcm-btn proxy-save-key u-fs11 u-p-3-8" data-idx="${r}"
>Save</button>
<button class="tcm-btn red proxy-del-key u-fs11 u-p-3-8" data-idx="${r}"
>✕ Remove</button>
</div>
</div>
</div>`}):n+=`<div class="tcm-notice">No keys yet — click <strong>+ Add API Key</strong> to begin.</div>`,n+`<div class="tcm-pl-ctl tcm-mc-gap"><button class="tcm-btn red" id="proxy-clear-db-btn">✕ Clear All Proxy Data</button>
<span class="tcm-pl-note">Deletes every added company's saved days. Keys stay.</span></div></div>`},_tabProxyTable(){let e=document.getElementById(`tcm-body`);return setTimeout(async()=>{if(e&&document.body.contains(e))try{let t=X._proxySnapCache||await Q.getAllLatestSnapshots();if(X._proxySnapCache=t,X._currentTab!==`proxy_table`)return;if(!t.length){e.innerHTML=`<div class="tcm-section-label">Company Comparison</div>
<div class="tcm-notice">No data yet. Go to <strong>API Keys</strong> and click
<strong>↺ Refresh All Companies</strong>.</div>`;return}let n=X._pxTrack(t.map(e=>e.companyId),`_proxyCompareSelected`,`_proxyCompareKnown`),r=t.filter(e=>n.has(e.companyId)).sort((e,t)=>(t.netProfit||0)-(e.netProfit||0)),i=e=>e==null?`—`:Math.abs(e)>=1e6?`${e<0?`-`:``}$${(Math.abs(e)/1e6).toFixed(2)}M`:`${e<0?`-`:``}$${Math.abs(Math.round(e)).toLocaleString(`en-US`)}`,a=e=>e>=70?`#4ade80`:e>=40?`#f59e0b`:`#ef4444`,
o=e=>e>=100?`#4ade80`:e>=50?`#f59e0b`:`#ef4444`,s=e=>e>=0?`#4ade80`:`#ef4444`,c=I.getSettings(),l=e=>Ne(c,e),u=(e,t)=>`<td style="text-align:right;padding:6px 4px;font-family:'JetBrains Mono',monospace;${e}">${t}</td>`,d=e=>`<td style="text-align:center;padding:6px 4px;color:${a(e||0)};font-weight:700;">${e||0}%</td>`,f=`<div class="tcm-section-label">Company Comparison — ${r.length} companies</div>
<div class="u-ovx-auto u-ta-pan-x u-maxw-100p u-mb-16" style="-webkit-overflow-scrolling:touch;">
<table class="u-w-100p u-bc-collapse u-fs12 u-minw-680">
<thead><tr class="u-bg-0a0e14">${[[`ta-left u-p-6-8`,`t3`,`Company`],[`ta-center u-p-6-4`,`gold`,`★`],[`r u-p-6-4`,`t3`,`Revenue/day`,1],[`r u-p-6-4`,`ok`,`Net/day`,1],[`r u-p-6-4`,`info`,`Your Cut/day`,1],[`r u-p-6-4`,`t3`,`Ad budget`,1],[`r u-p-6-4`,`t3`,`Ad%`],[`r u-p-6-4`,`vio`,`Total EE`,1],[`r u-p-6-4`,`vio`,`Avg EE`,1],[`r u-p-6-4`,`info`,`Rev/EE`,1],[`ta-center u-p-6-4`,`warn`,`Pop`],[`ta-center u-p-6-4`,`info`,`Eff`],
[`ta-center u-p-6-4`,`c-34d399`,`Env`],[`ta-center u-p-6-4`,`t3`,`Trains`]].map(([e,t,n,r])=>`<th class="u-${e} u-${t} u-fs10 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937${r?` u-nw`:``}">${n}</th>`).join(``)}</tr></thead><tbody>
${r.map((e,t)=>{let n=e.adPctRevenue||0;return`<tr style="border-bottom:1px solid #111827;${t===0?`background:rgba(74,222,128,0.03);`:``}">
<td class="u-p-6-8 u-nw">
<span style="font-weight:700;color:${t===0?`#4ade80`:`#e5e7eb`};">${t===0?`🥇 `:``}${e.companyName||`Unknown`}</span>
<div class="u-fs10 u-t4">${e.typeName||``}</div>
</td>
<td class="u-ta-center u-p-6-4 u-gold">${e.stars||0}</td>
<td class="u-r u-p-6-4 u-mono u-t2 u-fs11">${i(e.daily||0)}</td>
${u(`font-weight:700;color:${s(e.netProfit||0)};font-size:11px;`,i(e.netProfit||0))}
<td class="u-r u-p-6-4 u-mono u-b7 u-info u-fs11">${i((e.netProfit||0)*(l(e.companyId)/100))}</td>
<td class="u-r u-p-6-4 u-mono u-t3 u-fs11">${i(e.adBudget||0)}</td>
${u(`color:${n>50?`#ef4444`:n>25?`#f59e0b`:`#4ade80`};font-size:11px;font-weight:700;`,n+`%`)}
${u(`font-weight:700;color:${o(e.avgEE||0)};font-size:12px;`,(e.totalEE||0).toLocaleString(`en-US`))}
${u(`font-weight:700;color:${o(e.avgEE||0)};font-size:12px;`,e.avgEE||0)}
<td class="u-r u-p-6-4 u-mono u-info u-fs11">${e.revenuePerEE?`$`+e.revenuePerEE.toLocaleString(`en-US`):`—`}</td>
${d(e.popularity)}${d(e.efficiency)}${d(e.environment)}
<td class="u-ta-center u-p-6-4 u-t3">${e.trainsAvailable||0}</td>
</tr>`}).join(``)}</tbody></table></div>`,p=r.reduce((e,t)=>e+(t.netProfit||0),0);f+=`<div class="u-gap-10 u-fw-wrap u-mb-12" style="display:flex;">
<div class="u-f-1 u-minw-160 u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-6 u-p-10-14">
<div class="u-fs10 u-t3 u-tt-uppercase u-ls-0_06em u-b7">Total Revenue/day (${r.length} compan${r.length===1?`y`:`ies`})</div>
<div class="u-mono u-fs18 u-b8 u-t2 u-mt-2">${i(r.reduce((e,t)=>e+(t.daily||0),0))}</div>
</div>
<div class="u-f-1 u-minw-160 u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-6 u-p-10-14">
<div class="u-fs10 u-t3 u-tt-uppercase u-ls-0_06em u-b7">Total Net Profit/day</div>
<div style="font-family:'JetBrains Mono',monospace;font-size:18px;font-weight:800;color:${s(p)};margin-top:2px;">${i(p)}</div>
</div>
</div>`;let m=e=>new Date(Date.now()-e*864e5).toISOString().slice(0,10),h=m(7),g=m(30),_=0,v=0,y=0;for(let e of r)(await Q.getSnapshots(e.companyId,null)).forEach(t=>{let n=(t.netProfit||0)*(l(e.companyId)/100);y+=n,t.date>=g&&(v+=n),t.date>=h&&(_+=n)});if(X._currentTab!==`proxy_table`)return;f+=`<div class="u-bg-0a0e14 u-bd-1-solid-rgba-96-165-250-0_25 u-rad-6 u-p-12-14 u-mb-16">
<div class="u-ai-center u-gap-8 u-mb-10 u-fw-wrap" style="display:flex;">
<span class="u-fs11 u-b7 u-info u-tt-uppercase u-ls-0_06em">Your Cut</span>
<span class="u-fs11 u-t4">from the selected companies, with each company's own cut % (set in Overview)</span>
</div>
<div class="u-gap-10 u-fw-wrap" style="display:flex;">${[[`Last 7 days`,_],[`Last 30 days`,v],[`All-time`,y]].map(([e,t])=>`
<div class="u-f-1 u-minw-120">
<div class="u-fs10 u-t3">${e}</div>
<div style="font-family:'JetBrains Mono',monospace;font-weight:800;font-size:15px;color:${s(t)};">${i(t)}</div>
</div>`).join(``)}
</div>
<div class="u-fs10 u-t5 u-mt-8">Sum of each selected company's daily net-profit snapshots × its cut %. Only days with a saved snapshot count — keep Auto-Refresh running for accurate totals.</div>
</div>`;let b=[...new Set(r.flatMap(e=>Object.keys(e.roleEE||{})))].sort();if(b.length){let e={};b.forEach(t=>{let n=r.map(e=>(e.roleEE||{})[t]?.avgEE||0).filter(e=>e>0);e[t]=n.length>1?Math.max(...n):null}),f+=`<div class="tcm-section-label">Role EE Breakdown — Why A Outperforms B</div>
<div class="tcm-notice u-fs11">
Average EE per employee in each role, grouped by company. Tap a company to expand it. Lower numbers
mean that role is undertrained or the employee is in the wrong position — the fastest way to spot
where a "better stats" company is actually leaving EE on the table.
</div>
<div class="u-gap-12 u-mb-8" style="display:flex;">
<a href="#" id="tcm-role-expand-all" class="u-fs11 u-info u-tdec-none">▼ Expand All</a>
<a href="#" id="tcm-role-collapse-all" class="u-fs11 u-info u-tdec-none">▲ Collapse All</a>
</div>`,r.forEach((t,n)=>{let r=Object.entries(t.roleEE||{}).filter(([,e])=>e&&e.count).sort(([,e],[,t])=>t.avgEE-e.avgEE);if(!r.length)return;let i=Math.round(r.reduce((e,[,t])=>e+t.avgEE,0)/r.length);f+=`<details class="tcm-role-co u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-6 u-mb-6 u-ov-hidden" ${n===0?`open`:``}>
<summary class="u-cur-pointer u-p-8-12 u-jc-space-between u-ai-center u-fs12" style="display:flex;">
<span class="u-t1 u-b7">${t.companyName||`Company`} <span class="u-t4 u-b4 u-fs10">(${t.stars||0}★)</span></span>
<span style="font-family:'JetBrains Mono',monospace;font-weight:700;color:${o(i)};">avg ${i}</span>
</summary>
<div class="u-p-2-12-8 u-bdt-1-solid-1f2937">
${r.map(([t,n])=>`<div class="u-jc-space-between u-ai-center u-p-4-0 u-bdb-1-solid-111827" style="display:flex;">
<span class="u-t2 u-fs12">${t} <span class="u-t3 u-fs12 u-b6">×${n.count}</span></span>
<span style="font-family:'JetBrains Mono',monospace;font-weight:700;color:${o(n.avgEE)};font-size:12px;">${n.avgEE}${e[t]!==null&&n.avgEE===e[t]?` ★`:``}</span>
</div>`).join(``)}
</div>
</details>`}),f+=`<div class="u-fs10 u-t4 u-mt-4">
<span class="u-ok">green ≥100</span> · <span class="u-warn">amber ≥50</span> ·
<span class="u-bad">red &lt;50</span> · ★ = best of all companies in that role
</div>`}let x=(e,t)=>`<button id="${e}" class="u-bg-none u-bd-1-solid-374151 u-t3 u-rad-3 u-p-3-8 u-cur-pointer u-fs11 u-ff-inter-sans-serif">${t}</button>`;e.innerHTML=`<div class="u-bg-0a0e14 u-bd-1-solid-rgba-74-222-128-0_2 u-rad-6 u-p-10-14 u-mb-12">
<div class="u-fs11 u-b7 u-t4 u-tt-uppercase u-ls-0_06em u-mb-8">Select Companies to Compare</div>
<div class="u-fw-wrap u-gap-6 u-ai-center" style="display:flex;">
${t.map(e=>{let t=n.has(e.companyId);return`<label style="display:flex;align-items:center;gap:5px;cursor:pointer;background:${t?`rgba(74,222,128,0.1)`:`transparent`};border:1px solid ${t?`rgba(74,222,128,0.4)`:`#374151`};border-radius:4px;padding:4px 10px;font-size:12px;font-weight:600;color:${t?`#4ade80`:`#9ca3af`};">
<input type="checkbox" class="tcm-pxc-co-chk u-acc-4ade80 u-w-13 u-h-13 u-cur-pointer" data-id="${e.companyId}" ${t?`checked`:``}/>
${e.companyName||e.companyId}
<button type="button" class="tcm-pxc-co-del" data-id="${e.companyId}" data-name="${E.esc(e.companyName||e.companyId)}" title="Remove this company and all its saved data" style="background:none;border:none;color:#6b7280;cursor:pointer;font-size:12px;padding:0 0 0 4px;line-height:1;">✕</button>
</label>`}).join(``)}
${x(`tcm-pxc-sel-all`,`All`)}
${x(`tcm-pxc-sel-none`,`None`)}
</div>
</div>`+f;let S=()=>X._renderTab(`proxy_table`),C=t=>n=>{n.preventDefault(),e.querySelectorAll(`details.tcm-role-co`).forEach(e=>{e.open=t})};document.getElementById(`tcm-role-expand-all`)?.addEventListener(`click`,C(!0)),document.getElementById(`tcm-role-collapse-all`)?.addEventListener(`click`,C(!1)),e.querySelectorAll(`.tcm-pxc-co-chk`).forEach(e=>e.addEventListener(`change`,()=>{n[e.checked?`add`:`delete`](e.dataset.id),
S()})),e.querySelector(`#tcm-pxc-sel-all`)?.addEventListener(`click`,()=>{t.forEach(e=>n.add(e.companyId)),S()}),e.querySelectorAll(`.tcm-pxc-co-del`).forEach(e=>e.addEventListener(`click`,async t=>{t.preventDefault(),t.stopPropagation(),confirm(`Remove ${e.dataset.name} from Multi-Co? Its API key and all its saved history are deleted.`)&&(await Q.removeCompany(e.dataset.id).catch(e=>console.error(`[TCM Proxy] remove failed:`,
e)),n.delete(e.dataset.id),X._proxySnapCache=X._proxyMetaCache=X._proxyEEPerfSnapCache=null,S())})),e.querySelector(`#tcm-pxc-sel-none`)?.addEventListener(`click`,()=>{n.clear(),S()})}catch(t){e.innerHTML=`<div class="tcm-rec high"><div class="rec-title">⚠ Error loading comparison: ${t.message}</div></div>`}},50),`<div class="tcm-loading"><span class="tcm-spin"></span>Loading comparison data…</div>`}
,_pxTrack(e,t,n){return X[t]?(X[n]||(X[n]=new Set([...X[t]])),e.forEach(e=>{e&&!X[n].has(e)&&(X[n].add(e),X[t].add(e))}),X[t]):(X[t]=new Set(e),X[n]=new Set(e),X[t])},_tabProxyCompare(){let e=document.getElementById(`tcm-body`);return setTimeout(async()=>{if(e&&document.body.contains(e))try{let t=X._proxySnapCache||await Q.getAllLatestSnapshots();if(X._proxySnapCache=t,X._currentTab!==`proxy_compare`)return;
if(!t.length){e.innerHTML=`<div class="tcm-pl"><div class="tcm-pl-top"><div class="tcm-pl-ans"><b>No companies yet</b></div>
<p>Add the API key of each company you manage, then press ↺ Refresh All Companies. What you made and one card per company show here.</p>
<div class="tcm-pl-ctl"><button type="button" class="tcm-mc-btn" id="tcm-mc-keys">Open API Keys</button></div></div></div>`,e.querySelector(`#tcm-mc-keys`)?.addEventListener(`click`,()=>document.querySelector(`#tcm-sub-tabs .tcm-tab[data-tab="proxy_keys"]`)?.click());return}let n=[...t].sort((e,t)=>(t.netProfit||0)-(e.netProfit||0));n.some(e=>e.companyId===X._mcCo)||(X._mcCo=n[0].companyId);let r=I.getSettings(),
i=X._mcRange||`30`,{from:a,to:o}=je(i,F(Date.now()),X._mcStart||``,X._mcEnd||``),s=Ne(r,X._mcCo),c=Me(await Q.getSnapshots(X._mcCo,null),a,o,s);if(X._currentTab!==`proxy_compare`)return;let l=n.reduce((e,t)=>e+(t.netProfit||0),0),u=n.reduce((e,t)=>e+(t.netProfit||0)*Ne(r,t.companyId)/100,0);e.innerHTML=`<div class="tcm-pl">${Le({cos:n.map(e=>({id:e.companyId,name:e.companyName||e.companyId})),id:X._mcCo,
range:i,start:X._mcStart||``,end:X._mcEnd||``,pct:s,e:c})}
<div class="tcm-pl-sub tcm-mc-gap">Latest day · ${n.length} compan${n.length===1?`y`:`ies`} · net <span class="${l>=0?`up`:`down`}">${d(l)}</span> · your cut <span class="${u>=0?`up`:`down`}">${d(u)}</span></div>
${n.map((e,t)=>Be(e,Ne(r,e.companyId),t===0&&n.length>1)).join(``)}</div>`;let f=()=>X._renderTab(`proxy_compare`),p=e=>{I.saveSettings(e),f()};e.querySelector(`#tcm-mc-co`)?.addEventListener(`change`,e=>{X._mcCo=e.target.value,f()}),e.querySelectorAll(`[data-mc-range]`).forEach(e=>e.addEventListener(`click`,()=>{X._mcRange=e.dataset.mcRange,f()})),e.querySelector(`#tcm-mc-start`)?.addEventListener(`change`,
e=>{X._mcStart=e.target.value,f()}),e.querySelector(`#tcm-mc-end`)?.addEventListener(`change`,e=>{X._mcEnd=e.target.value,f()}),e.querySelector(`#tcm-mc-pct`)?.addEventListener(`change`,e=>p(Pe(I.getSettings(),X._mcCo,e.target.value))),e.querySelector(`#tcm-mc-all-btn`)?.addEventListener(`click`,()=>p(Pe(I.getSettings(),null,e.querySelector(`#tcm-mc-all`)?.value,n.map(e=>e.companyId)))),e.querySelectorAll(`.tcm-px-co-del`).forEach(e=>e.addEventListener(`click`,
async t=>{t.preventDefault(),t.stopPropagation(),confirm(`Remove ${e.dataset.name} from Multi-Co? Its API key and all its saved history are deleted.`)&&(await Q.removeCompany(e.dataset.id).catch(e=>console.error(`[TCM Proxy] remove failed:`,e)),X._proxySnapCache=X._proxyMetaCache=X._proxyEEPerfSnapCache=null,f())}))}catch(t){e.innerHTML=`<div class="tcm-rec high"><div class="rec-title">⚠ Error loading Overview: ${t.message}</div></div>`}
},50),`<div class="tcm-loading"><span class="tcm-spin"></span>Loading Overview…</div>`},_tabProxyHistory(){let e=document.getElementById(`tcm-body`);return setTimeout(async()=>{if(e&&document.body.contains(e))try{let t=X._proxyMetaCache||await Q.getAllCompanyMeta();if(X._proxyMetaCache=t,!t.length){e.innerHTML=`<div class="tcm-section-label">History</div>
<div class="tcm-notice">No data yet. Go to <strong>API Keys</strong> and click
<strong>↺ Refresh All Companies</strong>.</div>`;return}let n=X._pxTrack(t.map(e=>e.companyId),`_proxyHistorySelIds`,`_proxyHistoryKnown`),r=new Date(Date.now()-2592e6).toISOString().slice(0,10),i=[`#4ade80`,`#60a5fa`,`#f59e0b`,`#a78bfa`,`#f87171`,`#34d399`,`#fb923c`],a=t.filter(e=>n.has(e.companyId)),o={};for(let e of a)o[e.companyId]=await Q.getSnapshots(e.companyId,r);let s=X._proxyHistorySelId||t[0]?.companyId||``,
c=o[s]||await Q.getSnapshots(s,r),l=e=>e.companyName||e.companyId,u=`<div class="tcm-section-label">Company History (Last 30 Days)</div><div class="u-bg-0a0e14 u-bd-1-solid-rgba-74-222-128-0_2 u-rad-6 u-p-10-14 u-mb-10">
<div class="u-fs11 u-b7 u-t4 u-tt-uppercase u-ls-0_06em u-mb-8">Graph: Toggle Companies</div>
<div class="u-fw-wrap u-gap-6 u-ai-center" style="display:flex;">
${t.map((e,t)=>{let r=n.has(e.companyId),a=i[t%i.length];return`<label style="display:flex;align-items:center;gap:5px;cursor:pointer;background:${r?`rgba(74,222,128,0.08)`:`transparent`};border:1px solid ${r?a+`88`:`#374151`};border-radius:4px;padding:4px 10px;font-size:12px;font-weight:600;color:${r?a:`#9ca3af`};">
<input type="checkbox" class="tcm-pxh-co-chk" data-id="${e.companyId}" ${r?`checked`:``} style="accent-color:${a};width:13px;height:13px;cursor:pointer;"/>
${l(e)}
</label>`}).join(``)}
</div>
</div>`,f=Object.values(o).flatMap(e=>e.map(e=>e.netProfit||0));if(f.length>0){let e=Math.max(...f,0),t=Math.min(...f,0),n=e-t||1,r=[...new Set(Object.values(o).flatMap(e=>e.map(e=>e.date)))].sort(),s=Math.max(1,r.length-1),c=e=>44+r.indexOf(e)/s*328,d=e=>86-(e-t)/n*78,p=``,m=``;a.forEach((e,t)=>{let n=o[e.companyId]||[];if(!n.length)return;let r=i[t%i.length];n.length>1&&(p+=`<polyline points="${n.map(e=>`${c(e.date).toFixed(1)},${d(e.netProfit||0).toFixed(1)}`).join(` `)}" fill="none" stroke="${r}" stroke-width="1.8" opacity="0.85"/>`);
let a=n[n.length-1];n.forEach(t=>{let n=c(t.date).toFixed(1),i=d(t.netProfit||0).toFixed(1),o=t===a,s=encodeURIComponent(`${t.date}|${l(e)}|${K.fmtCash(t.netProfit||0)}|${r}`);p+=`<g class="tcm-pxh-dot" data-tip="${s}" style="cursor:pointer;"><circle cx="${n}" cy="${i}" r="9" fill="transparent"/><circle cx="${n}" cy="${i}" r="${o?4:2.5}" fill="${r}" ${o?`stroke="#0d1117" stroke-width="1.5"`:``}/></g>`}
),m+=`<span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;color:${r};font-weight:600;"><span style="display:inline-block;width:14px;height:3px;background:${r};border-radius:2px;"></span>${l(e)}</span>`});let h=[e,0,t].map(e=>{let t=d(e).toFixed(1);return`<text x="${41 .toFixed(1)}" y="${t}" class="tcm-chart-label" text-anchor="end" dominant-baseline="middle">${K.fmtNum(e)}</text><line x1="44" y1="${t}" x2="${372 .toFixed(1)}" y2="${t}" stroke="${e===0?`#374151`:`#1f2937`}" stroke-width="${e===0?1:.5}" stroke-dasharray="${e===0?`3,3`:`none`}"/>`}
).join(``),g=r.map((e,t)=>{if(t!==0&&t!==r.length-1&&t%Math.ceil(r.length/6)!==0)return``;let n=new Date(e+`T00:00:00Z`);return`<text x="${(44+t/s*328).toFixed(1)}" y="${100 .toFixed(1)}" class="tcm-chart-label" text-anchor="middle">${n.getUTCMonth()+1}/${n.getUTCDate()}</text>`}).join(``);u+=`<div class="tcm-chart-wrap u-mb-12 u-pos-relative">
<svg viewBox="0 0 380 110" class="tcm-chart-svg" style="height:110px;">
${h}<line x1="44" y1="8" x2="44" y2="86" stroke="#374151" stroke-width="1"/>
${p}${g}
</svg>
<div id="tcm-pxh-tooltip" class="u-pos-absolute u-bg-111827 u-bd-1-solid-374151 u-rad-5 u-p-5-10 u-fs12 u-mono u-pe-none u-nw u-z-20 u-sh-0-3-10-rgba-0-0-0-0_6" style="display:none;"></div>
<div class="u-gap-10 u-fw-wrap u-mt-5" style="display:flex;">${m}</div>
</div>`}if(u+=`<div class="u-ai-center u-gap-8 u-m-8-0 u-fw-wrap" style="display:flex;">
<span class="u-fs11 u-t4 u-b7">Detail table:</span>
<select id="proxy-hist-sel" class="tcm-input u-minw-160">${t.map(e=>`<option value="${e.companyId}" ${e.companyId===s?`selected`:``}>${l(e)}</option>`).join(``)}</select>
</div>`,!c.length)u+=`<div class="tcm-notice">No history for this company yet. Refresh to start collecting.</div>`;else{let e=` style="grid-template-columns:minmax(0,1.1fr) repeat(3,minmax(0,1fr)) 44px 70px"`;u+=`<div class="tcm-pl"><div class="tcm-pl-pos tcm-mc-hist"><div class="tcm-pl-row tcm-pl-th"${e}><span>Date</span><span>Income</span><span>Net</span><span>Ads</span><span>EE</span><span>Pop/Eff/Env</span></div>
${[...c].reverse().map(t=>{let n=t.netProfit||0,r=t.avgEE||0;return`<div class="tcm-pl-row"${e}><span>${t.date}</span><span class="dim">${d(t.daily||0)}</span><span class="${n>=0?`up`:`down`}">${d(n)}</span><span class="dim">${d(t.adBudget||0)}</span><span class="${r>=100?`up`:r>=50?`warn`:`down`}">${r}</span><span class="dim">${t.popularity||0}/${t.efficiency||0}/${t.environment||0}</span></div>`}
).join(``)}</div></div>`}e.innerHTML=u;let p=document.getElementById(`tcm-pxh-tooltip`);p&&e.querySelectorAll(`.tcm-pxh-dot`).forEach(e=>{e.addEventListener(`mouseenter`,()=>{let[t,n,r,i]=decodeURIComponent(e.dataset.tip||``).split(`|`);p.innerHTML=`<span class="u-t3">${t}</span>&nbsp;&nbsp;<span style="color:${i};font-weight:700;">${n}</span>&nbsp;&nbsp;<span style="color:${i};font-weight:700;">${r}</span>`,
p.style.display=`block`}),e.addEventListener(`mousemove`,e=>{let t=p.parentElement?.getBoundingClientRect();if(!t)return;let n=p.offsetWidth||220;p.style.left=Math.max(4,Math.min(e.clientX-t.left+14,t.width-n-4))+`px`,p.style.top=Math.max(4,e.clientY-t.top-38)+`px`}),e.addEventListener(`mouseleave`,()=>{p.style.display=`none`})}),document.getElementById(`proxy-hist-sel`)?.addEventListener(`change`,
e=>{X._proxyHistorySelId=e.target.value,X._renderTab(`proxy_history`)}),e.querySelectorAll(`.tcm-pxh-co-chk`).forEach(e=>e.addEventListener(`change`,()=>{n[e.checked?`add`:`delete`](e.dataset.id),X._renderTab(`proxy_history`)}))}catch(t){e.innerHTML=`<div class="tcm-rec high"><div class="rec-title">⚠ Error: ${t.message}</div></div>`}},50),`<div class="tcm-loading"><span class="tcm-spin"></span>Loading history…</div>`}
,_tabProxyEEPerformance(){let e=document.getElementById(`tcm-body`);return setTimeout(async()=>{if(e&&document.body.contains(e))try{let t=X._proxyEEPerfSnapCache||await Q.getAllLatestSnapshots();if(X._proxyEEPerfSnapCache=t,!t.length){e.innerHTML=`<div class="tcm-section-label">EE Performance</div>
<div class="tcm-notice">No data yet. Go to <strong>API Keys</strong> and click
<strong>↺ Refresh All Companies</strong>.</div>`;return}X._proxyEEPerfSelId&&t.some(e=>e.companyId===X._proxyEEPerfSelId)||(X._proxyEEPerfSelId=t[0].companyId);let n=X._proxyEEPerfSelId,r=t.find(e=>e.companyId===n),i=`<div class="tcm-section-label">EE Performance — Multi-Co</div>
<div class="tcm-notice u-fs11">
The same EE breakdown as your own company's Optimizer tab, computed for whichever Multi-Co
company you select below. Uses the last saved snapshot for that company — go to
<strong>API Keys</strong> and click <strong>↺ Refresh All Companies</strong> for the latest data.
</div>
<div class="u-mb-10">
<select id="tcm-eeperf-co-sel" class="tcm-input u-w-100p u-bs-border-box">${t.map(e=>`<option value="${e.companyId}" ${e.companyId===n?`selected`:``}>${e.companyName||e.companyId}</option>`).join(``)}</select>
</div>`,a=null,o=null;r?r.employees?r.typeName?(a={employees:r.employees,typeName:r.typeName,directorId:r.directorId},o=`proxy_eerank_pos_${r.companyId}`,i+=X._tabEEPerformance(a,o)):i+=`<div class="tcm-notice">Unrecognised company type — cannot compute EE performance for this company.</div>`:i+=`<div class="tcm-notice">No employee data stored yet for this company — click
<strong>↺ Refresh All Companies</strong> on the API Keys tab, then come back here.</div>`:i+=`<div class="tcm-notice">Company not found — pick another from the list above.</div>`,e.innerHTML=i,document.getElementById(`tcm-eeperf-co-sel`)?.addEventListener(`change`,e=>{X._proxyEEPerfSelId=e.target.value,X._renderTab(`proxy_ee_perf`)}),a&&X._attachProxyEEPerfHandlers(a,o,r)}catch(t){e.innerHTML=`<div class="tcm-rec high"><div class="rec-title">⚠ Error loading EE performance: ${t.message}</div></div>`}
},50),`<div class="tcm-loading"><span class="tcm-spin"></span>Loading EE performance…</div>`},_csvSlug(e){return e?(e.companyName||e.companyId||`company`).toString().replace(/[^a-z0-9]+/gi,`_`).toLowerCase()+`_`:``},_attachProxyEEPerfHandlers(e,t,n){document.getElementById(`tcm-eeperf-export-btn`)?.addEventListener(`click`,()=>{let{employees:t,directorId:r}=e,i=[[`Employee`,`Position`,`WS EE`,`Merits`,`Settled-In`,`Management`,`Total (ex-Addiction)`,`Addiction`,`Total (incl-Addiction)`]];
Object.entries(t||{}).filter(([e,t])=>t.position!==`Director`&&String(e)!==String(r||``)).map(([e,t])=>{let n=t.effectiveness?.working_stats||0,r=t.effectiveness?.merits||0,i=t.effectiveness?.settled_in||0,a=t.effectiveness?.management||0,o=t.effectiveness?.addiction||0;return{name:t.name,position:t.position,wsEE:n,merits:r,settled:i,mgmt:a,totalEx:n+r+i+a,addiction:o,totalIncl:t.effectiveness?.total||0}
}).sort((e,t)=>t.totalEx-e.totalEx).forEach(e=>i.push([e.name,e.position,e.wsEE,e.merits,e.settled,e.mgmt,e.totalEx,e.addiction,e.totalIncl])),me(i,`tcm_ee_performance_${this._csvSlug(n)}${new Date().toISOString().slice(0,10)}.csv`)}),document.getElementById(`tcm-eerank-pos`)?.addEventListener(`change`,()=>{let n=document.getElementById(`tcm-eerank-pos`)?.value||``;I.set(t,n);let r=document.getElementById(`tcm-eerank-results`);
r&&(r.innerHTML=n?X._buildPosRankingHTML(n,e):`<div class="u-t4 u-fs12">Select a position above to see the ranking.</div>`)}),document.getElementById(`tcm-eerank-export-btn`)?.addEventListener(`click`,()=>{let r=document.getElementById(`tcm-eerank-pos`)?.value||I.get(t,``);if(!r){alert(`Select a position first.`);return}let{employees:i,typeName:a,directorId:o}=e,s=(Y.positions(a)||{})[r];if(!s){alert(`Position data not found.`);
return}let c={man:`manual_labor`,int:`intelligence`,end:`endurance`},l={man:`MAN`,int:`INT`,end:`END`},u=[[`#`,`Employee`,`Current Position`,`Total EE (ex-Addiction)`,`${l[s.primary]}`,`${l[s.secondary]}`,`WS EE`,`Merits`,`Settled-In`,`Management`]];Object.entries(i||{}).filter(([e,t])=>t.position!==`Director`&&String(e)!==String(o||``)).map(([e,t])=>{let n=t[c[s.primary]]||0,r=t[c[s.secondary]]||0,
i=K.totalEff(n,s.priReq,r,s.secReq),a=t.effectiveness?.merits||0,o=t.effectiveness?.settled_in||0,l=t.effectiveness?.management||0;return{name:t.name,position:t.position,pri:n,sec:r,wsEE:i,merits:a,settled:o,mgmt:l,rankEE:i+a+o+l}}).sort((e,t)=>t.rankEE-e.rankEE).forEach((e,t)=>u.push([t+1,e.name,e.position,e.rankEE,e.pri,e.sec,e.wsEE,e.merits,e.settled,e.mgmt])),me(u,`tcm_pos_ranking_${this._csvSlug(n)}${r.replace(/\s+/g,`_`)}_${new Date().toISOString().slice(0,
10)}.csv`)})},_attachProxyHandlers(e,t){t===`proxy_keys`&&(document.getElementById(`proxy-copy-key-link`)?.addEventListener(`click`,e=>{let t=e.currentTarget,n=`https://www.torn.com/preferences.php#tab=api?step=addNewKey&company=profile,employees,detailed,stock&sensitiveData=1&title=SCM%20MultiCo`;(navigator.clipboard?.writeText(n)??Promise.reject()).then(()=>{t.textContent=`✓ Copied`,setTimeout(()=>{
t.textContent=`📋 Copy Link`},1500)}).catch(()=>{prompt(`Copy this link and send it to your director:`,n)})}),document.getElementById(`proxy-add-key-btn`)?.addEventListener(`click`,()=>{let e=I.getProxyKeys();e.push({id:`pk_`+Date.now(),label:``,apiKey:``,active:!0}),I.saveProxyKeys(e),X._renderTab(`proxy_keys`)}),document.querySelectorAll(`.proxy-key-label, .proxy-key-val`).forEach(e=>{e.addEventListener(`blur`,
()=>{let t=parseInt(e.dataset.idx),n=I.getProxyKeys(),r=document.querySelector(`.proxy-key-label[data-idx="${t}"]`),i=document.querySelector(`.proxy-key-val[data-idx="${t}"]`);n[t]&&(n[t].label=r?.value||``,n[t].apiKey=i?.value||``,I.saveProxyKeys(n))})}),document.querySelectorAll(`.proxy-save-key`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.idx),n=I.getProxyKeys(),r=document.querySelector(`.proxy-key-label[data-idx="${t}"]`),
i=document.querySelector(`.proxy-key-val[data-idx="${t}"]`);n[t]&&(n[t].label=r?.value||``,n[t].apiKey=i?.value||``,I.saveProxyKeys(n),e.textContent=`✓ Saved`,setTimeout(()=>{e.textContent=`Save`},1500))})}),document.querySelectorAll(`.proxy-del-key`).forEach(e=>{e.addEventListener(`click`,()=>{if(!confirm(`Remove this API key and delete its stored company data?`))return;let t=parseInt(e.dataset.idx),
n=I.getProxyKeys(),r=n.splice(t,1)[0];I.saveProxyKeys(n),r?.id&&I.dropProxyKey(r.id),X._proxySnapCache=X._proxyMetaCache=X._proxyEEPerfSnapCache=null,Q.removeKeyCompanies().catch(()=>{}).finally(()=>{X._proxySnapCache=X._proxyMetaCache=X._proxyEEPerfSnapCache=null,X._renderTab(`proxy_keys`)})})}),document.getElementById(`proxy-refresh-all-btn`)?.addEventListener(`click`,async()=>{I.getProxyKeys().filter(e=>e.apiKey).length?await $.refreshProxyCompanies(!1):alert(`Add at least one API key first.`)}
),document.getElementById(`proxy-clear-db-btn`)?.addEventListener(`click`,async()=>{if(!confirm(`Delete ALL proxy history from IndexedDB? This cannot be undone.`))return;let e=await Q.getAllCompanyMeta().catch(()=>[]);for(let t of e)await Q.deleteCompanyData(t.companyId).catch(()=>{});I.saveProxyLastFetch({}),X._renderTab(`proxy_keys`)}))},_tabOverview(e){let{profile:t,employees:n,typeName:r,detailed:i,
todayNews:a,snapshot:o}=e,s=t?.rating||t?.stars||0,c=e=>typeof e==`number`?e>=50?`green`:e>=25?`amber`:`red`:``,l=i?.popularity??`?`,u=i?.efficiency??`?`,d=i?.environment??`?`,f=i?.trains_available??`?`,p=o?.daily||t?.daily_income||0,m=o?.salaries||0,h=o?.adBudget||0,g=o?.dailyStockCost||0,_=o?.netProfit??p-m-h-g,v=le.getTrend(),y=K.fmtCash,b=e=>e.weekly_income||(e.daily_income||0)*7,x=` <span class="k-fs10 k-t4">est.</span>`;
return[this._ovSheetBar(),this._ovHeading(e,s),de.overviewHtml(e),E.card(E.row(`Employees`,`${t?.employees_hired||0} / ${t?.employees_capacity||0}`)+E.row(`Popularity`,l+`%`,c(l))+E.row(`Efficiency`,u+`%`,c(u))+E.row(`Environment`,d+`%`,c(d))+E.row(`Trains available`,f,f>0?`green`:`red`)+this._ovLastTrains(n)),E.label(`Financials`),E.card(E.row(`Daily Income`,y(p))+E.row(`Weekly Income`,y(t?.weekly_income||0))+E.row(`Est. Weekly Income`,
y(p*7)+x,``,`Daily income × 7 — an estimate, not the API's actual weekly figure`)+E.row(`Salaries`,`−`+y(m),`red`)+E.row(`Ad Budget`,`−`+y(h),`red`)+(g>0?E.row(`Est. Stock Cost`,`−`+y(g)+x,`red`,`Estimated: units sold/day × wholesale price`):``)+E.row(`<strong>Daily Net</strong>`,(_>=0?`+`:``)+y(_),`k-fs14 k-b7 `+(_>=0?`k-ok`:`k-bad`))+E.row(`Revenue trend`,v?`${parseFloat(v.pct)>=0?`↑`:`↓`} ${Math.abs(v.pct)}% vs prev 7d`:`Insufficient data`,
v&&parseFloat(v.pct)>=0?`k-ok`:`k-bad`)+this._ovStockLine(e)),this._ovRanking(e,s,b),E.label(`Employees`),E.card(this._ovEmployees(e)||`<div class="k-t3">No employees.</div>`)].join(``)},_ovSheetBar(){let e=L.getCfg();if(!e.webAppUrl)return``;let t=e.lastSync?new Date(e.lastSync).toLocaleTimeString():``;return`<div class="k-chips u-ai-center u-p-4-0-8">
${e.sheetUrl?`<a href="${e.sheetUrl}" target="_blank" rel="noopener" class="k-link ok">📊 Open Sheet ↗</a>`:``}
<button id="tcm-overview-sync-btn" class="k-link info">↑ Sync Now</button>
${t?`<span class="k-fs10 ${e.lastSyncOk===!1?`k-warn`:`k-t5`}">${e.lastSyncOk===!1?`⚠ failed · `:` `}${t}</span>`:``}
</div>`},_ovHeading(e,t){let{profile:n,typeName:r,snapshot:i}=e,a=Array.from({length:10},(e,n)=>`<span class="${n<t?`k-gold`:`k-t6`}">★</span>`).join(``),o=``,s=I.getRankingCache();if(s&&Number(s.typeInt)===Number(e.typeInt)&&s.companies?.length>1){let e=String(n?.ID||n?.id||``),t=n?.weekly_income||(i?.daily||0)*7,a=e&&s.companies.some(t=>String(t.id)===e)?s.companies.filter(t=>String(t.id)!==e):s.companies,
c=s.companies.length,l=a.filter(e=>(e.weekly_income||(e.daily_income||0)*7)>t).length+1;if(a.some(e=>(e.weekly_income||e.daily_income||0)>0)&&l<=c){let e=Math.round(l/c*100);o=`<span class="k-fs11 k-b7 ${e<=20?`k-ok`:e<=50?`k-warn`:`k-bad`}" title="Income rank vs all ${c} ${r} companies">#${l}/${c}</span>`}}return`<div class="k-head"><span class="nm">${n?.name||`Company`}</span><span class="k-fs11 k-t6">—</span>
<span class="k-fs12 k-t3">${r||`?`}</span><span class="st">${a}</span><span class="k-fs10 k-t4">${t}/10</span>${o}</div>`},_ovLastTrains(e){let t=I.trainsByDate(I.getTrainedLog()),n=Object.keys(t);if(!n.length)return E.line(`No recent trains recorded yet.`);let r=n.reduce((e,t)=>t>e?t:e,``),i={};for(let n of t[r]){let t=n.name||e[n.empId]?.name||n.empId;i[t]=(i[t]||0)+1}let a=I.trainToday(),o=I.shiftDate(a,
-1),s=r===a?`Today`:r===o?`Yesterday`:r;return E.line(`${s}: ${Object.entries(i).map(([e,t])=>t>1?`${e} ×${t}`:e).join(`, `)}`,`k-b6 `+(r===a?`k-ok`:`k-t3`))},_ovStockLine(e){let t=p.STOCK_PRICES[e.typeName];if(t===void 0||Object.keys(t).length>0)return``;let[n,r]=I.getStockPerf().filter(t=>t.typeId===Number(e.typeInt)&&t.date<=K.lastClosedDate()).sort((e,t)=>t.date.localeCompare(e.date));if(!n)return``;
let i=0,a=r?0:null;for(let[e,t]of Object.entries(n.products||{})){i+=t.sold_amount||0;let n=r?.products?.[e];a!==null&&n&&(a+=(t.in_stock||0)-(n.in_stock||0)+(t.sold_amount||0))}let o=e=>Number(e).toLocaleString(`en-US`);return E.row(`Stock Sold (${n.date})`,o(i))+E.row(`Stock Created (${n.date})`,a===null?`—`:o(a))},_ovRanking(e,t,n){let{profile:r,snapshot:i,typeName:a}=e,o=K.fmtCash,s=I.getRankingCache(),
c=E.label(`Company Ranking`),l=r?.weekly_income||(i?.daily||r?.daily_income||0)*7,u=s&&Number(s.typeInt)===Number(e.typeInt)&&s.companies?.length&&(s._v||0)>=4?s.companies:null;if(!u){let e=I.get(`ranking_fetch_error`,null);return c+(e?`<div class="u-bg-1a0d0d u-bd-1-solid-7f1d1d u-rad-5 u-p-10-14 u-mb-10 u-fs12 u-c-fca5a5">
⚠ Ranking fetch failed${e.code==null?``:` (code ${e.code})`}: ${e.msg||`unknown error`} <span class="k-t4">— will retry next refresh</span></div>`:`<div class="u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-5 u-p-10-14 u-mb-10 u-fs12 u-t4"><span class="tcm-spin"></span> Fetching ranking data…</div>`)}let d=String(r?.ID||r?.id||``),f=e=>u.filter(t=>(t.rating||0)===e),p=e=>[...e].sort((e,t)=>n(t)-n(e)),m=f(t);
d&&!m.some(e=>String(e.id)===d)&&(m=m.concat([{id:d,name:r?.name||`Your company`,rating:t,daily_income:i?.daily||r?.daily_income||0,weekly_income:l}]));let h=p(m);if(!h.length)return c+E.card(E.line(`No ${t}★ ${a||`company`} data available yet — this will appear once the ranking cache refreshes.`));let g=m.filter(e=>String(e.id)!==d).filter(e=>n(e)>l).length+1,_=Math.round(g/h.length*100),v=t<10?p(f(t+1)):[],
y=v.length?v[Math.min(v.length-1,Math.max(0,v.length-g))]:null,b=e=>(e||``).replace(/&#(\d+);/g,(e,t)=>String.fromCharCode(t)).replace(/&amp;/g,`&`).replace(/&#039;/g,`'`),x=g===1?`lowest`:`#${g} from the bottom`,S;if(t>=10)S=E.line(`✓ Maximum star rating (10★)`,`sm k-ok`);else if(!v.length)S=E.line(`No ${t+1}★ data yet — will appear after ranking refreshes.`);else{let e=h.length>=5&&g>5?n(h[4]):0,
i=e>0&&n(y)<e,a=Math.round(i?e:n(y)),s=a-l,c=b((i?h[4]:y).name||`?`),u=I.trainToday(),d=I.nextResetAt()+(Date.parse(I.companyWeek(u))+5184e5-Date.parse(u)),f=Math.max(0,Math.round((d-Date.now())/36e5)),p=`about `+(f>=24?`${Math.floor(f/24)}d ${f%24}h`:`${f}h`),m=i?`Why: you are #${g} of ${h.length} among ${t}★, so you line up with the ${x} ${t+1}★ company (${b(y.name||`?`)}, ${o(n(y))}/week). The #5 ${t}★ company earns more, so SCM aims for that to be safe.`:`Why: you are #${g} of ${h.length} among ${t}★, so you line up with the ${x} ${t+1}★ company. Earning more than it should be enough to rank up.`;
S=E.row(`Target for ${t+1}★: ${c} <span class="k-fs10 k-t4">(estimate)</span>`,o(a)+`/week`,`k-b7 k-t1`)+E.line(m,`xs k-t4`)+E.row(r?.weekly_income?`Your weekly income`:`Your weekly income (est.)`,o(l)+(s<=0?` · ✓ ${o(-s)} ahead`:` · ${o(s)} short`),`k-b7 `+(s<=0?`k-ok`:`k-bad`))+E.line(`Judged <strong>Sunday 18:00–18:15 TCT</strong> (${p})`,`xs k-t3`)}let C=``,w=``,T=(e,t)=>{if(e.length<=5)return``;
let r=e[4],i=n(r)-l;return E.row(`Top 5 of ${t}★: #5 is ${b(r.name||`?`)} · ${o(n(r))}/week`,i>0?o(i)+`/week more needed`:`✓ Ahead by `+o(-i),i>0?`amber`:`green`)};if(C+=T(h,t)+(v.length?T(v,t+1):``),v.length){let n=v.filter(e=>(e.days_old||0)>0);if(n.length){let i=n.reduce((e,t)=>t.days_old<e.days_old?t:e),a=r?.days_old||e?.detailed?.days_old||null,o=a===null?null:i.days_old-a,s=E.row(`Youngest ${t+1}★ company`,`${b(i.name||`?`)} · <strong>${i.days_old} days</strong> (${(i.days_old/30.44).toFixed(1)} months)`+(o===null?``:o<=0?`<span class="k-ok"> · ✓ your company is old enough</span>`:`<span class="k-warn"> · you need ${o} more day${o===1?``:`s`}</span>`),`k-info k-fs11`);
o>0?w=s:C+=s}else C+=E.row(`Youngest ${t+1}★ company`,`Age data not in API response — check console for raw keys`,`k-t5 k-fs11`)}return c+E.card(E.row(`Your rank among ${t}★ companies`,`#${g} / ${h.length}`,`k-fs15 k-b8 `+(_<=15?`k-ok`:_<=40?`k-warn`:`k-bad`))+S+w+(C?`<details class="u-mt-5"><summary class="u-fs11 u-t3" style="cursor:pointer;">More: top 5 targets, age</summary>`+C+`</details>`:``)+`<div class="k-note rule">Estimate only: Torn does not publish how it ranks companies up, so use these targets as a guide. All values are weekly.</div>`)}
,_ovEmployees(e){let t=I.getTodayTrained(),n=Object.entries(e.employees||{}).filter(([t,n])=>n.position!==`Director`&&String(t)!==String(e.directorId||``)).map(([n,r])=>{let i=r.effectiveness||{},a=i.working_stats||0,o=i.merits||0,s=i.settled_in||0,c=i.management||0,l=i.director_education||0,u=i.addiction||0;return{id:n,emp:r,ws:a,merits:o,settled:s,mgmt:c,dirEd:l,add:u,total:i.total||a+o+s+c+l+u,trained:!!(e.todayNews?.find(e=>e.empId===n)||t.find(e=>e.empId===n&&e.ts)),
days:K.daysSince(r.last_action?.timestamp),status:r.last_action?.status||`Offline`}}).sort((e,t)=>t.total-e.total);if(!n.length)return``;let r=n.filter(e=>e.total>0),i=r.length?r.reduce((e,t)=>e+t.total,0)/r.length:0,a=e=>e.total<=0?`none`:e.total>=i+4?`strong`:e.total<=i-6?`weak`:`ok`,o=e=>e===1/0?`—`:e<1/24?Math.max(1,Math.round(e*1440))+`m`:e<1?Math.round(e*24)+`h`:Math.round(e)+`d`,s=e=>e<=-10?`k-bad`:e<=-5?`k-warn`:`k-t3`,
c=n.filter(e=>e.add<=-5),l=n.filter(e=>e.days>=1).sort((e,t)=>t.days-e.days),u=n.filter(e=>a(e)===`weak`),d=n.filter(e=>a(e)===`strong`),f=n.filter(e=>e.trained).length,p=(e,t,n,r)=>n.length?`<div class="k-names"><b class="${t}">${e}:</b> ${n.map(r).join(`, `)}</div>`:``,m=(e,t,n)=>`<div><div class="k-cap">${e}</div><div class="k-stat${n?` big`:``}">${t}</div></div>`,h=(e,t,n)=>`<div><span class="k">${e}</span><span class="k-b6 ${n}">${t}</span></div>`,
g=e=>e>0?`k-info`:`k-t5`,_=e=>{let t=[[`MAN`,e.manual_labor],[`INT`,e.intelligence],[`END`,e.endurance]].map(([e,t])=>[e,Number(t)||0]),n=t.map(e=>e[1]).sort((e,t)=>t-e)[1];return t.map(([e,t])=>`<div><span class="k">${e}</span><span class="${t>=n?`tcm-st-hi`:`tcm-st-lo`}">${K.fmtNum(t)}</span></div>`).join(``)},v=X._ovOpen||=new Set,y=n.map(e=>{let t=a(e),n=t===`strong`?`k-ok`:t===`weak`?`k-bad`:t===`none`?`k-t4`:`k-t1`,
r=e.total>0?Math.round(e.total-i):null,c=e.add<=-10||e.days>=2?` f-bad`:e.add<=-5||e.days>=1?` f-warn`:t===`strong`?` f-ok`:``,l={"k-ok":`#4ade80`,"k-bad":`#ef4444`,"k-t4":`#6b7280`,"k-t1":`#e5e7eb`}[n];return`<details class="tcm-ov-emp${c}" data-emp="${E.esc(e.id)}"${v.has(String(e.id))?` open`:``}>
<summary class="k-eg"><div class="k-min0"><div class="k-en k-ell">${E.esc(e.emp.name)}${e.trained?` <span class="k-ok k-fs10">✓</span>`:``}<span class="tcm-ov-chev">›</span></div><div class="k-ep k-ell">${E.esc(e.emp.position)}</div></div>
<div class="k-r"><div class="k-ee ${n}">${e.total}</div><div class="k-bar"><i style="width:${Math.min(100,e.total/150*100)}%;background:${l};"></i></div></div>
<div class="k-cell ${r===null||r===0?`k-t4`:r>0?`k-ok`:`k-bad`}" title="EE vs the company average (${Math.round(i)})">${r===null?`—`:r>0?`+`+r:r}</div>
<div class="k-cell ${s(e.add)} ${e.add<=-5?`k-b7`:`k-b4`}" title="Addiction: EE lost to drug use">${e.add?(e.add<=-10?`💊`:``)+e.add:`·`}</div>
<div class="k-r k-fs11 k-nw ${e.days>=2?`k-bad`:e.days>=1?`k-warn`:`k-t3`}"><span class="${e.status===`Online`?`k-ok`:e.status===`Idle`?`k-warn`:`k-t5`}">●</span> ${o(e.days)}</div></summary>
<div class="tcm-ov-det">${h(`WS`,e.ws,`k-t2`)}${h(`Merit`,`+`+e.merits,g(e.merits))}${h(`Settled`,`+`+e.settled,g(e.settled))}
${h(`Manager`,`+`+e.mgmt,g(e.mgmt))}${h(`Director`,`+`+e.dirEd,g(e.dirEd))}${h(`Addiction`,e.add,e.add?s(e.add):`k-t5`)}${_(e.emp)}
${r===null?``:h(`vs avg`,(r>0?`+`+r:r)+` (company avg `+Math.round(i)+`)`,r>0?`k-ok`:r<0?`k-bad`:`k-t4`)}</div>
</details>`}).join(``);return`<div class="k-stats">${m(`Total EE`,K.fmtNum(n.reduce((e,t)=>e+t.total,0)),!0)}${m(`Avg`,Math.round(i))}${m(`Staff`,n.length)}</div>
<div class="k-chips">${E.chip(`▲ `+d.length+` strong`,`ok`)}${E.chip(`▼ `+u.length+` weak`,u.length?`bad`:`t4`)}${E.chip(`💊 `+c.length+` addicted`,c.length?`bad`:`t4`)}${E.chip(`💤 `+l.length+` inactive`,l.length?`warn`:`t4`)}${E.chip(`✓ `+f+` trained today`,`info`)}</div>
${p(`💊 Addicted`,`k-bad`,c.sort((e,t)=>e.add-t.add),e=>`<span class="${e.add<=-10?`k-bad`:`k-warn`}">${E.esc(e.emp.name)} ${e.add}</span>`)}
${p(`💤 Inactive`,`k-warn`,l,e=>`<span class="${e.days>=2?`k-bad`:`k-warn`}">${E.esc(e.emp.name)} ${o(e.days)}</span>`)}
${p(`▼ Weak`,`k-bad`,u,e=>`${E.esc(e.emp.name)} ${e.total}`)}
<div class="k-eg hd"><div>Employee</div><div class="k-r">EE</div><div class="k-r">±avg</div><div class="k-r">Add</div><div class="k-r">Seen</div></div>
${y}
<div class="k-note">▲/▼ = 4+ above / 6+ below the company average EE · ± vs average · 💊 addiction (−5 or worse is flagged) · ● last action (1d+ amber, 2d+ red) · ✓ trained today · tap an employee for the parts of their EE (WS, Merit, Settled, Manager bonus, Director's education, Addiction) and their MAN / INT / END working stats (the two highest are bright, the lowest is dimmed: that's the one to train)</div>`}
,_attachFinanceHandlers(e){this._attachTrainSalesHandlers(this.state);let t=e=>document.getElementById(e),n=()=>this._renderTab(`finance`),r=(t,n,r)=>e.querySelectorAll(t).forEach(e=>e.addEventListener(n,t=>r(e,t))),i=e=>{let t=Z.loadCfg();e(t),Z.saveCfg(t)},a=e=>{e&&(e.textContent=`✓ Saved`,setTimeout(()=>{e.textContent=`Save`},1500))},o=t(`tcm-np-tooltip`);o&&(r(`.tcm-chart-dot`,`mouseenter`,e=>{
let[t,n,r]=decodeURIComponent(e.dataset.tip||``).split(`|`);o.innerHTML=`<span class="u-t3">${t}</span>&nbsp;&nbsp;<span style="color:${r};font-weight:700;">${n}</span>`,o.style.display=`block`}),r(`.tcm-chart-dot`,`mousemove`,(e,t)=>{let n=o.parentElement;if(!n)return;let r=n.getBoundingClientRect();o.style.left=Math.min(t.clientX-r.left+14,n.offsetWidth-170)+`px`,o.style.top=Math.max(4,t.clientY-r.top-38)+`px`}
),r(`.tcm-chart-dot`,`mouseleave`,()=>{o.style.display=`none`})),r(`.tcm-fin-sub`,`click`,e=>{X._financeSubTab=e.dataset.sub,n()}),r(`.tcm-fin-range`,`click`,e=>{X._financeRange=e.dataset.range,e.dataset.range===`custom`&&!X._financeCustomStart&&(X._financeCustomStart=I.shiftDate(I.closedDay(),-6),X._financeCustomEnd=I.closedDay()),n()}),t(`tcm-fin-custom-start`)?.addEventListener(`change`,e=>{X._financeCustomStart=e.target.value,
n()}),t(`tcm-fin-custom-end`)?.addEventListener(`change`,e=>{X._financeCustomEnd=e.target.value,n()}),t(`tc-reload`)?.addEventListener(`click`,()=>{if(Z.loadCfg().manualOnly)return;let e=I.getApiKey();e?(X._taxDataLoading=!0,X._taxData=null,n(),Z.fetchLogs(e).then(e=>{X._taxData=e}).catch(()=>{}).then(()=>{X._taxDataLoading=!1,n()})):alert(`No API key set.`)}),t(`tc-export`)?.addEventListener(`click`,
()=>{let e=X.state?.employees||{},t=Z.loadCfg();Z.exportCSV(e,X._taxData?Z.processPayments(X._taxData,e,t):{},t)}),t(`tc-config-toggle`)?.addEventListener(`click`,()=>{let e=t(`tc-config-panel`);if(!e)return;if(e.style.display===`block`){e.style.display=`none`;return}e.innerHTML=Z.configPanelHTML(X.state?.employees||{},Z.loadCfg()),e.style.display=`block`,e._tcmBound||(e._tcmBound=!0,e.addEventListener(`input`,
e=>{e.target.classList.contains(`tc-amount`)&&E.commas(e.target)})),e.querySelectorAll(`.tc-exempt`).forEach(e=>e.addEventListener(`change`,()=>{e.closest(`tr`).querySelectorAll(`.tc-type,.tc-amount,.tc-period`).forEach(t=>{t.disabled=e.checked})}));let r={weekly:7,monthly:30.4375,quarterly:91.3125,none:0};e.querySelectorAll(`.tc-period`).forEach(t=>{t._prevPeriod=t.value,t.addEventListener(`change`,
()=>{let n=e.querySelector(`.tc-amount[data-id="${t.dataset.id}"]`);if(!n||!t._prevPeriod||t._prevPeriod===t.value)return;let i=parseInt((n.value||``).replace(/,/g,``))||0,a=r[t._prevPeriod]||7,o=r[t.value]||7;i&&(n.value=Math.round(o/a*i).toLocaleString(`en-US`)),t._prevPeriod=t.value})}),t(`tc-save-cfg`)?.addEventListener(`click`,()=>{i(n=>{let r=e=>n.employees[e]||(n.employees[e]={});e.querySelectorAll(`.tc-exempt`).forEach(e=>{
r(e.dataset.id).exempt=e.checked}),e.querySelectorAll(`.tc-type`).forEach(e=>{r(e.dataset.id).type=e.value}),e.querySelectorAll(`.tc-amount`).forEach(e=>{r(e.dataset.id).amount=parseInt((e.value||``).replace(/,/g,``))||1e7}),e.querySelectorAll(`.tc-period`).forEach(e=>{r(e.dataset.id).period=e.value}),e.querySelectorAll(`.tc-since`).forEach(e=>{r(e.dataset.id).paymentSince=e.value||null}),n.settings=n.settings||{
},t(`tc-quarter-start`)&&(n.settings.quarterStartMonth=parseInt(t(`tc-quarter-start`).value)||0),t(`tc-week-start`)&&(n.settings.weekStartDay=parseInt(t(`tc-week-start`).value))}),X._taxData=null,e.style.display=`none`,n()})}),t(`tc-periods-show-top`)?.addEventListener(`change`,e=>{i(t=>{t.settings=t.settings||{},t.settings.periodsToShow=Math.max(1,Math.min(24,parseInt(e.target.value)||2))}),n()}),
t(`tc-sort-toggle`)?.addEventListener(`click`,()=>{X._taxSortOrder=(X._taxSortOrder||I.get(`tax_sort_order`,`unpaid_first`))===`unpaid_first`?`paid_first`:`unpaid_first`,I.set(`tax_sort_order`,X._taxSortOrder),n()}),t(`tc-manual-only-toggle`)?.addEventListener(`click`,()=>{i(e=>{e.manualOnly=!e.manualOnly,e.manualOnly&&(X._taxData=null)}),n()}),t(`tc-save-settings`)?.addEventListener(`click`,()=>{i(e=>{
e.settings=e.settings||{},e.settings.periodsToShow=parseInt(t(`tc-periods-show`)?.value)||8,e.settings.reminder=t(`tc-reminder-tmpl`)?.value||e.settings.reminder}),n()}),r(`.tc-remind`,`click`,(e,t)=>{t.preventDefault();let n=decodeURIComponent(e.dataset.msg);try{navigator.clipboard.writeText(n).catch(()=>{let e=document.createElement(`textarea`);e.value=n,e.style.position=`fixed`,e.style.opacity=`0`,
document.body.appendChild(e),e.focus(),e.select(),document.execCommand(`copy`),document.body.removeChild(e)})}catch{}window.open(`https://www.torn.com/messages.php#/p=compose&XID=${e.dataset.xid}`,`_blank`);let r=e.textContent;e.textContent=`✓ Copied! Paste in message`,e.style.color=`#4ade80`,setTimeout(()=>{e.textContent=r,e.style.color=``},3e3)}),r(`.tc-edit-payment`,`click`,e=>this._taxPaymentEditor(e.dataset.id)),
r(`.tc-track-since-inline`,`change`,e=>{i(t=>{(t.employees[e.dataset.id]||(t.employees[e.dataset.id]={})).paymentSince=e.value||null}),setTimeout(n,300)}),r(`.tc-period-toggle`,`click`,e=>{let{id:t,period:r,action:a}=e.dataset;i(e=>{for(let[n,i]of Object.entries({owe:`markedOwed`,pay:`markedPaid`,pause:`markedPaused`})){let o=(e[i]=e[i]||{})[t]=e[i][t]||{};n===a?o[r]=!0:delete o[r]}}),n()}),r(`.tcm-paid-delete`,`click`,
e=>{confirm(`Remove this paid contract record from Finance?`)&&(I.set(`paid_contracts`,I.getPaidContracts().filter(t=>t.id!==e.dataset.id)),I.saveTrainSales(I.getTrainSales().filter(t=>t.id!==e.dataset.id)),n())}),t(`tcm-contracts-in-net`)?.addEventListener(`change`,e=>{let t=I.getSettings();t.contractsInNet=e.target.checked,I.saveSettings(t),n()}),t(`tcm-remove-all-contracts`)?.addEventListener(`click`,
()=>{confirm(`Remove all paid contract records from Finance? This cannot be undone.`)&&(I.set(`paid_contracts`,[]),n())}),t(`tcm-merit-rate`)?.addEventListener(`input`,e=>E.commas(e.target,`en-US`)),t(`tcm-merit-rate-save`)?.addEventListener(`click`,e=>{I.set(`merit_salary_rate`,parseInt((t(`tcm-merit-rate`)?.value||``).replace(/,/g,``))||0),a(e.target),n()}),t(`tcm-max-salary`)?.addEventListener(`input`,
e=>E.commas(e.target,`en-US`)),t(`tcm-max-salary-save`)?.addEventListener(`click`,e=>{I.set(`max_salary`,parseInt((t(`tcm-max-salary`)?.value||``).replace(/[^0-9]/g,``))||0),a(e.target),n()}),t(`tcm-global-mult-save`)?.addEventListener(`click`,e=>{I.set(`global_wage_mult`,Math.round((parseFloat(t(`tcm-global-mult`)?.value||`1`)||1)*100)/100),a(e.target),n()}),r(`.tcm-wage-mult`,`change`,e=>{let t=parseFloat(e.value);
!e.dataset.emp||isNaN(t)||t<0||(I.saveWageMultipliers({...I.getWageMultipliers(),[e.dataset.emp]:Math.round(t*100)/100}),n())}),r(`.tcm-wage-hide`,`click`,e=>{let t=I.getWageExcluded();e.dataset.emp&&(t.includes(e.dataset.emp)||t.push(e.dataset.emp),I.saveWageExcluded(t),n())}),r(`.tcm-wage-restore`,`click`,e=>{e.dataset.emp&&(I.saveWageExcluded(I.getWageExcluded().filter(t=>t!==e.dataset.emp)),n())}
),t(`tcm-wage-show-hidden`)?.addEventListener(`click`,()=>{I.saveWageExcluded([]),n()})},_taxPaymentEditor(e){let t=document.getElementById(`tc-editor-row-${e}`);if(t){t.remove();return}let n=Z.loadCfg(),r=(n.employees||{})[e]||{},i=(X.state?.employees||{})[e]?.name||e,a=Number(r.amount)||0,o=r.period||`week`,s=r.type===`item`,c=e=>`$`+Math.round(e).toLocaleString(),l=!n.manualOnly&&X._taxData?Z.processPayments(X._taxData,
X.state?.employees||{},n):{},u=Object.values(l[e]||{}).flatMap(e=>(e.entries||[]).filter(e=>!e.manual&&e.amount>0&&e.type===(r.type||`money`))).map(e=>({date:new Date((e.ts||0)*1e3).toISOString().slice(0,10),amount:e.amount,ts:e.ts||0,key:e.logId||String(e.ts||0)})).sort((e,t)=>t.ts-e.ts),d=(n.excludedPayments||{})[e]||[],f=u.length?`<div class="u-mb-10 u-p-8 u-bg-0a0e14 u-rad-4 u-bd-1-solid-1f2937">
<div class="u-ai-center u-jc-space-between u-mb-5 u-fw-wrap u-gap-4" style="display:flex;">
<div class="u-fs10 u-b7 u-t4 u-tt-uppercase u-ls-0_06em">API Payments <span class="u-b4 u-tt-none u-t5">(uncheck to exclude from coverage)</span></div>
<div class="u-gap-4" style="display:flex;"><button class="tcm-btn u-fs10 u-p-2-7" data-all="1">✓ Include All</button><button class="tcm-btn red u-fs10 u-p-2-7" data-all="0">✕ Exclude All</button></div>
</div>
${u.map(e=>{let t=d.includes(e.key),n=t?`opacity:0.4;text-decoration:line-through;`:``;return`<div class="u-gap-8 u-p-3-0 u-fs11 u-mono u-ai-center" style="display:flex;">
<input type="checkbox" class="tc-excl-api-payment u-acc-4ade80 u-w-12 u-h-12" data-key="${e.key}" ${t?``:`checked`} style="flex-shrink:0;">
<span class="u-t5" style="min-width:84px;${n}">${e.date}</span>
<span class="u-t2 u-b6" style="${n}">${s?`${e.amount} Xan`:`$${Number(e.amount).toLocaleString()}`}</span>
${t?`<span class="u-warn u-fs10 u-ml-4">excluded</span>`:``}
</div>`}).join(``)}
</div>`:`<div class="u-fs11 u-t5 u-mb-8 u-p-5-8 u-bg-0a0e14 u-rad-3">No API payments detected${n.manualOnly?` (Manual Only mode is ON)`:` — click Reload Payments first`}</div>`,p=(e,t,n)=>`<div class="tc-mp-entry u-gap-6 u-ai-center u-mb-5 u-fw-wrap" style="display:flex;">
<input type="date" class="tc-mp-date u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-3-6 u-fs11" value="${e}">
<input type="text" class="tc-mp-amount u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-3-6 u-fs11 u-w-150" value="${t?Number(t).toLocaleString():``}" placeholder="e.g. 96,000,000">
<input type="text" class="tc-mp-note u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-3-6 u-fs11 u-w-120" value="${E.esc(n)}" placeholder="Note (optional)">
<button class="tcm-btn red tc-mp-del u-fs10 u-p-2-7">✕</button>
</div>`,m=()=>new Date().toISOString().slice(0,10),h=(n.manualPayments||{})[e]||[],g=o===`week`?` &nbsp;·&nbsp; <span class="u-info">≈${c(a*4.348)}/mo</span> &nbsp;·&nbsp; <span class="u-vio">≈${c(a*13.044)}/qtr</span>`:o===`monthly`?` &nbsp;·&nbsp; <span class="u-warn">≈${c(a/4.348)}/wk</span> &nbsp;·&nbsp; <span class="u-vio">≈${c(a*3)}/qtr</span>`:``;document.getElementById(`tc-card-`+e)?.insertAdjacentHTML(`afterend`,`
<div id="tc-editor-row-${e}" class="u-bg-111827 u-bd-1-solid-374151 u-rad-6 u-p-14 u-m-4-0-10">
<div class="u-jc-space-between u-ai-center u-mb-8" style="display:flex;">
<strong class="u-t1 u-fs13">💳 Manual Payments — ${E.esc(i)}</strong>
<span class="u-t4 u-fs11">Tax: $${a.toLocaleString()} / ${o}${g}</span>
</div>
${f}
<div class="u-fs10 u-b7 u-t3 u-tt-uppercase u-ls-0_06em u-mb-5">Manual Payments (editable)</div>
<div class="tc-mp-list">${h.length?h.map(e=>p(e.date,e.amount,e.note||``)).join(``):p(m(),``,``)}</div>
<div class="u-mt-8 u-gap-6 u-fw-wrap" style="display:flex;">
<button class="tcm-btn green" data-mp="add">+ Add Row</button>
<button class="tcm-btn" data-mp="save">✓ Save</button>
<button class="tcm-btn" data-mp="cancel">Cancel</button>
</div>
<div class="tc-mp-calc u-mt-10 u-fs12 u-t3 u-bg-0d1117 u-rad-4 u-p-8 u-minh-20"></div>
</div>`);let _=document.getElementById(`tc-editor-row-${e}`);if(!_)return;let v=_.querySelector(`.tc-mp-list`),y=()=>[..._.querySelectorAll(`.tc-excl-api-payment:not(:checked)`)].map(e=>e.dataset.key),b=()=>[...v.querySelectorAll(`.tc-mp-entry`)].map(e=>({date:e.querySelector(`.tc-mp-date`)?.value,amount:Number((e.querySelector(`.tc-mp-amount`)?.value||``).replace(/,/g,``))||0,note:e.querySelector(`.tc-mp-note`)?.value||``}
)),x=()=>{let e=b(),t=e.reduce((e,t)=>e+t.amount,0),n=e.reduce((e,t)=>t.date&&(!e||t.date>e)?t.date:e,null),r=_.querySelector(`.tc-mp-calc`);if(!t||!a||!n){r.textContent=`Enter a date and amount above to see coverage calculation.`;return}let i=t/a,c=new Date(new Date(n).getTime()+i*(o===`monthly`?30.4375:7)*864e5),l=Math.floor((c-Date.now())/864e5),u=l<0?`u-red2`:l<14?`u-warn`:`u-ok`;r.innerHTML=`<span class="u-t1">${s?`${t} Xan`:`$${(t/1e6).toFixed(2)}M`}</span><span class="u-t4"> ÷ </span>
<span class="u-t1">${s?`${a} Xan/${o}`:`$${(a/1e6).toFixed(1)}M/${o}`}</span><span class="u-t4"> = </span>
<span class="u-t1">${i.toFixed(1)} ${o}s covered</span><span class="u-t4"> → </span>
<span class="${u} u-b7">${l<0?`Expired ${Math.abs(l)} days ago`:`Paid until ${c.toLocaleDateString(`en-US`,{month:`short`,day:`numeric`,year:`numeric`})} (${l} days left)`}</span>`},S=()=>{let t=Z.loadCfg();(t.excludedPayments=t.excludedPayments||{})[e]=y(),Z.saveCfg(t)};_.querySelectorAll(`[data-all]`).forEach(e=>e.addEventListener(`click`,()=>{_.querySelectorAll(`.tc-excl-api-payment`).forEach(t=>{
t.checked=e.dataset.all===`1`}),S()})),v.addEventListener(`input`,e=>{e.target.classList.contains(`tc-mp-amount`)&&E.commas(e.target),x()}),_.addEventListener(`click`,t=>{if(t.target.classList.contains(`tc-mp-del`)){t.target.closest(`.tc-mp-entry`).remove(),x();return}let n=t.target.dataset?.mp;if(n===`add`&&(v.insertAdjacentHTML(`beforeend`,p(m(),``,``)),x()),n===`cancel`&&_.remove(),n===`save`){let t=Z.loadCfg();
(t.manualPayments=t.manualPayments||{})[e]=b().filter(e=>e.date&&e.amount>0),(t.excludedPayments=t.excludedPayments||{})[e]=y(),Z.saveCfg(t),_.remove(),X._renderTab(`finance`)}}),x()},_contractProgress(e,t){let n=new Set,r=Math.max(0,(t[e.buyerEmpId]||[]).filter(t=>t.ts&&t.date>=(e.startDate||``)).filter(e=>{let t=e._logId||e.ts;return!n.has(t)&&(n.add(t),!0)}).length+(e.doneAdjust||0)),i=e.pricePerTrain||0,
a=e.prepaidAmount||0,o=e.payStatus||`unpaid`;return{done:r,earned:o===`full`?(e.totalTrains||0)*i:o===`partial`&&a>0&&i>0?a+Math.max(0,r-Math.floor(a/i))*i:r*i}},_tabGraphs(e){let t=Number(e.typeInt),n=I.closedDay(),r=I.getStockPerf();if(t){let e=(X._rrpPerf=X._rrpPerf||{})[t];(!e||Date.now()-e.ts>36e5)&&(X._rrpPerf[t]={ts:Date.now(),rows:e?.rows||I.getStockPerf()},Q.getStockPerfRange(t,null).then(e=>{
X._rrpPerf[t]={ts:Date.now(),rows:e},X._currentTab===`graphs`&&X._renderTab(`graphs`)}).catch(()=>{})),r=[...X._rrpPerf[t].rows,...I.getStockPerf()].filter(e=>Number(e.typeId)===t)}let i=I.getSettings(),a=Object.fromEntries(Object.entries(I.trainsByDate(I.getTrainedLog())).map(([e,t])=>[e,t.length])),o=p.STOCK_PRICES[e.typeName];return xe(i.graphPicks||ae,i.graphRange??30,I.trainToday(),{service:!!o&&Object.keys(o).length===0,
snaps:I.getSnapshots(),perfRows:r.filter(e=>e.date<=n),trains:a,missed:I.get(`missed_trains`,{}),soldPrice:e=>K.soldPrice(e)},i.graphCombos||[],X._grBuild||null,X._grZoom||null)},_tabFinance(e){let t=le.getRecentSnapshots(30);if(!t.length)return E.label(`Finance History`)+`<div class="tcm-notice">No data yet. Refresh the page once to record today's snapshot.</div>`;let n=new Date,r=K.fmtCash,i=I.closedDay(),
a=I.shiftDate(i,-1),o=e=>(e>=0?`+`:``)+r(e),s=e=>e>=0?`k-ok`:`k-bad`,c=e?.typeName===`Lingerie Store`||e?.typeId===32,l=X._financeSubTab||`overview`,u=(e,t)=>`<button class="tcm-fin-sub ${l===e?`active`:``}" data-sub="${e}" style="${this._finPill(l===e,`5px 10px`,12)}">${t}</button>`,d=`<div class="u-gap-4 u-mb-10 u-pb-8 u-bdb-1-solid-1f2937 u-fw-wrap" style="display:flex;">${u(`overview`,`📊 Finance Overview`)}${u(`ads`,`📢 Ad Budget`)}${u(`wages`,`💰 Wage Advisor`)}${c?u(`tax`,`💸 Tax Collection`):``}</div>`;
if(c&&l===`tax`)return d+this._finTax();if(l===`wages`)return d+this._finWages(e);if(l===`ads`)return d+this._finAdHelper(e);let f=X._financeRange||`30`,p=le.getSnapshotsForRange(f),m=t.find(e=>e.date===a),h=e.snapshot?{...e.snapshot,date:i}:t.find(e=>e.date===i),g=(e,t)=>e?E.row(t+` Gross`,r(e.daily))+E.row(t+` Net`,o(e.netProfit),s(e.netProfit)):E.row(t,`No data`,`u-t4`),_=``;if(h&&m){let e=h.daily-m.daily,
t=h.netProfit-m.netProfit,n=(e,t)=>t===0?``:` (${e>=0?`↑`:`↓`} ${Math.abs(parseFloat((e/Math.abs(t)*100).toFixed(1)))}%)`;_=e||t?E.row(`Gross change`,o(e)+n(e,m.daily),s(e))+E.row(`Net change`,o(t)+n(t,m.netProfit),s(t)):`<div class="u-t4 u-fs12 u-p-4-0">No change yet — figures update after the daily reset.</div>`}let v=i.slice(0,7),y=t.filter(e=>e.date.startsWith(v)),b=y.reduce((e,t)=>e+(t.netProfit||0),
0),x=t.slice(-7),S=x.length?x.reduce((e,t)=>e+(t.netProfit||0),0)/x.length:null,C=new Date(Date.UTC(+i.slice(0,4),+i.slice(5,7),0)).getUTCDate()-+i.slice(8,10),w=S===null?null:b+C*S,T=I.getSettings().contractsInNet!==!1,D=I.getTrainedLog(),O=I.getTrainSales().filter(e=>!e.deleted).map(e=>({...e,...this._contractProgress(e,D)})),k=T?I.getPaidContracts().filter(e=>e.paidAt?.startsWith(v)).reduce((e,t)=>e+(t.totalEarned||0),
0)+O.filter(e=>e.active!==!1).reduce((e,t)=>e+t.earned,0):0,A=b+k,j=w===null?null:w+k,M={7:`Last 7 Days`,30:`Last 30 Days`,90:`Last 3 Months`,all:`All-Time`,custom:`Custom Range`},N=[[`7`,`7d`],[`30`,`30d`],[`90`,`3mo`],[`all`,`All`],[`custom`,`Custom`]].map(([e,t])=>`<button class="tcm-fin-range" data-range="${e}" style="${this._finPill(f===e,`3px 8px`,11)}">${t}</button>`).join(``),P=(e,t)=>`<input type="date" id="${e}" value="${t||``}" class="u-bg-1f2937 u-bd-1-solid-374151 u-t1 u-rad-4 u-p-3-6 u-fs11">`,
F=f===`custom`?`<div class="u-ai-center u-gap-6 u-mt-6 u-fw-wrap" style="display:flex;">${P(`tcm-fin-custom-start`,X._financeCustomStart)}<span class="u-t4 u-fs11">to</span>${P(`tcm-fin-custom-end`,X._financeCustomEnd)}</div>`:``,L=E.card(`<div class="u-fs12 u-t4">No snapshots in this range yet.</div>`);if(p.length){let e=p.reduce((e,t)=>e+(t.netProfit||0),0),t=p.reduce((e,t)=>e+(t.daily||0),0),n=Math.round(e/p.length);
L=E.card(E.row(`Total Net Profit`,o(e),s(e)+` k-b8`)+E.row(`Total Gross Revenue`,r(t))+E.row(`Days Tracked`,p.length)+E.row(`Avg Daily Net`,(n>=0?`+`:``)+r(Math.abs(n)),s(n))+`<div class="u-fs10 u-t4 u-p-3-0">${p[0].date} → ${p[p.length-1].date} · includes all imported snapshots</div>`)}return d+this._finContracts(e,O,T)+`
<div class="tcm-section-label u-ai-center u-jc-space-between u-gap-8 u-fw-wrap" style="display:flex;">
<span>${M[f]||`Last 30 Days`} Total</span><div class="u-gap-4 u-fw-wrap" style="display:flex;">${N}</div>
</div>${F}${L}`+E.label(`Today vs Yesterday`)+E.card(g(h,`Today`)+g(m,`Yesterday`)+(_||`<div class="u-t4 u-fs12 u-p-4-0">Need both today and yesterday data to show change.</div>`))+E.label(`This Month`)+E.card(E.row(`Month net so far${T?` <span class="u-fs10 u-ok">(+contracts)</span>`:``}`,`${o(A)} <span class="u-t4 u-fs10">(${y.length}d)</span>`,s(A))+(T&&k>0?`<div class="tcm-row"><span class="lbl u-t4 u-fs11">↳ incl. ${r(k)} contract income</span><span class="val u-t4 u-fs11">${o(b)} ex-contracts</span></div>`:``)+(j===null?``:E.row(`Projected month-end`,`${o(j)} <span class="u-t4 u-fs10">(${C}d left)</span>`,
s(j),C+`d remaining`)))+E.label(`Net Profit — Last ${p.length} Days`)+this._finChart(p,i)+`<div class="tcm-notice u-fs10">One snapshot per page load, stored locally. Pasted data appears below.</div>`+this._finAdSpend(t,n)+this._finPaidContracts(T)+this._finMonths()},_finPill(e,t,n){return`background:${e?`rgba(74,222,128,0.15)`:`#1f2937`};border:1px solid ${e?`rgba(74,222,128,0.4)`:`#374151`};color:${e?`#4ade80`:`#9ca3af`};border-radius:4px;padding:${t};cursor:pointer;font-size:${n}px;font-weight:600;`}
,_finChart(e,t){let n=e.map(e=>e.netProfit||0),r=Math.min(0,...n),i=Math.max(0,...n),a=i-r||1,o=t=>42+t/Math.max(e.length-1,1)*330,s=e=>86-(e-r)/a*76,c=e.map((e,n)=>{let r=o(n).toFixed(1),i=s(e.netProfit||0).toFixed(1),a=(e.netProfit||0)>=0?`#4ade80`:`#ef4444`,c=e.date===t;return`<g class="tcm-chart-dot" data-tip="${encodeURIComponent(`${e.date}|${K.fmtCash(e.netProfit||0)}|${a}`)}" style="cursor:pointer;">
<circle cx="${r}" cy="${i}" r="9" fill="transparent"/><circle cx="${r}" cy="${i}" r="${c?4:2.5}" fill="${a}" ${c?`stroke="#f3f4f6" stroke-width="1.5"`:``}/></g>`}).join(``),l=e.map((t,n)=>{let r=new Date(t.date+`T00:00:00Z`);return n===0||r.getUTCDate()===1||e.length<=7||n===e.length-1?`<text x="${o(n).toFixed(1)}" y="${100 .toFixed(1)}" class="tcm-chart-label" text-anchor="middle">${r.getUTCMonth()+1}/${r.getUTCDate()}</text>`:``}
).join(``);return`<div class="tcm-chart-wrap">
<svg viewBox="0 0 380 110" class="tcm-chart-svg" style="height:110px;">${[[i,10],[0,s(0)],[r,86]].map(([e,t])=>`<text x="${39 .toFixed(1)}" y="${t.toFixed(1)}" class="tcm-chart-label" text-anchor="end" dominant-baseline="middle">${K.fmtNum(e)}</text><line x1="42" y1="${t.toFixed(1)}" x2="${372 .toFixed(1)}" y2="${t.toFixed(1)}" stroke="${e===0?`#374151`:`#1f2937`}" stroke-width="${e===0?1:.5}" stroke-dasharray="${e===0?`3,3`:`none`}"/>`).join(``)}<line x1="42" y1="10" x2="42" y2="86" stroke="#374151" stroke-width="1"/>${e.length>1?`<polyline points="${e.map((e,
t)=>`${o(t).toFixed(1)},${s(e.netProfit||0).toFixed(1)}`).join(` `)}" fill="none" stroke="${n.every(e=>e<0)?`#ef4444`:n.every(e=>e>=0)?`#4ade80`:`#f59e0b`}" stroke-width="2" stroke-linejoin="round" opacity="0.8"/>`:``}${c}${l}</svg>
<div id="tcm-np-tooltip" class="u-pos-absolute u-bg-111827 u-bd-1-solid-374151 u-rad-5 u-p-5-10 u-fs12 u-mono u-pe-none u-nw u-z-20 u-sh-0-3-10-rgba-0-0-0-0_6" style="display:none;"></div>
<div class="u-fs10 u-t4 u-mt-4">Hover dots for exact values · highlighted dot = today</div>
</div>`},_finContracts(e,t,n){let r=t.filter(e=>e.active!==!1&&e.done<(e.totalTrains||0)),i=r.reduce((e,t)=>e+Math.max(0,(t.totalTrains||0)-t.done)*(t.pricePerTrain||0),0),a=(e,t)=>`<span class="u-fs10 ${e} u-rad-3 u-p-1-5 u-nw">${t}</span>`,o=t.map(t=>{let n=t.totalTrains||0,r=Math.max(0,n-t.done),i=t.done>=n,o=t.active!==!1,s=i?`#4ade80`:o?`#60a5fa`:`#6b7280`,c=n>0?Math.min(100,Math.round(t.done/n*100)):100,
l=i?`✓ ${t.done}/${n}`:o?`${t.done}/${n} · ${r} left`:`Closed (${t.done}/${n})`,u=t.payStatus===`full`?a(`u-bg-rgba-74-222-128-0_12 u-bd-1-solid-rgba-74-222-128-0_3 u-ok`,`💰 Paid in full`):t.payStatus===`partial`&&(t.prepaidAmount||0)>0?a(`u-bg-rgba-245-158-11-0_1 u-bd-1-solid-rgba-245-158-11-0_3 u-warn`,`⊙ Partial ${K.fmtCash(t.prepaidAmount)}`):a(`u-bg-rgba-96-165-250-0_08 u-bd-1-solid-rgba-96-165-250-0_25 u-info`,`⊘ Unpaid`);
return`<div id="tcm-fin-row-${t.id}" class="u-jc-space-between u-ai-center u-p-6-0 u-bdb-1-solid-rgba-96-165-250-0_12 u-gap-6 u-fw-wrap" style="display:flex;">
<div class="u-ai-center u-gap-8 u-min0 u-f-1" style="display:flex;">
<span style="font-size:13px;color:${s};font-weight:700;white-space:nowrap;">${e.employees?.[t.buyerEmpId]?.name||t.buyerName||t.buyerEmpId}</span>${t.dailyReservation>0?` <span class="u-fs10 u-warn u-bg-rgba-245-158-11-0_12 u-bd-1-solid-rgba-245-158-11-0_3 u-rad-2 u-p-1-4">×${t.dailyReservation}/day</span>`:``}
<div class="u-f-1 u-h-4 u-bg-1f2937 u-rad-2 u-minw-30 u-maxw-80"><div style="width:${c}%;height:100%;background:${s};border-radius:2px;"></div></div>
<span style="font-size:11px;color:${s};white-space:nowrap;">${l}</span>
</div>
<div class="u-fd-column u-ai-flex-end u-gap-3" style="display:flex;">${u}
<div class="u-ai-center u-gap-6" style="display:flex;"><span class="u-mono u-fs13 u-ok u-b7 u-nw">${K.fmtCash(t.earned)}</span>
<button class="tcm-fin-contract-edit u-bg-none u-bd-1-solid-374151 u-t3 u-rad-3 u-p-1-6 u-cur-pointer u-fs11 u-lh-1_5" data-id="${t.id}" title="Edit contract">✎</button></div>
</div>
</div>`}).join(``),s=(e,t,n)=>`<div><div class="u-fs10 u-t4 u-tt-uppercase u-ls-0_06em u-mb-2">${e}</div><div class="u-fs16 u-b8 ${n} u-mono">${K.fmtCash(t)}</div></div>`;return`<div class="u-bg-rgba-96-165-250-0_07 u-bd-2-solid-rgba-96-165-250-0_4 u-rad-8 u-p-12-14 u-mb-14">
<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:${t.length?`10px`:`6px`};">
<div><div class="u-fs13 u-b8 u-info u-tt-uppercase u-ls-0_06em">📋 Train Contracts</div><div class="u-fs11 u-t3 u-mt-1">${r.length} active · ${t.length} total</div></div>
<label style="display:flex;align-items:center;gap:6px;cursor:pointer;background:${n?`rgba(74,222,128,0.12)`:`rgba(96,165,250,0.08)`};border:1px solid ${n?`rgba(74,222,128,0.4)`:`rgba(96,165,250,0.3)`};border-radius:6px;padding:6px 12px;">
<input type="checkbox" id="tcm-contracts-in-net" ${n?`checked`:``} class="u-acc-4ade80 u-w-15 u-h-15" />${this._finNetText(n,`Add to Net Profit`)}</label>
</div>
${t.length?`<div>${o}</div><div class="u-gap-20 u-fw-wrap u-pt-8 u-bdt-1-solid-rgba-96-165-250-0_15 u-mt-6" style="display:flex;">${s(`Total Earned`,t.reduce((e,t)=>e+t.earned,0),`u-ok`)}${i>0?s(`Pending`,i,`u-warn`):``}</div>`:`<div class="u-fs12 u-t4">No contracts yet — add one in <strong class="u-t3">Trains → Train Sales</strong>.</div>`}
</div>`},_finNetText(e,t){return`<span style="font-size:12px;font-weight:700;color:${e?`#4ade80`:`#9ca3af`};">${t}</span>`},_finAdSpend(e,t){let n=e.filter(e=>e.date>=I.closedDay().slice(0,8)+`01`);if(!n.length)return``;let r=e=>n.reduce((t,n)=>t+(n[e]||0),0),i=r(`adBudget`),a=r(`daily`),o=r(`netProfit`),s=a>0?(i/a*100).toFixed(1):null,c=i>0?a/i:null;return`<div class="tcm-section-label u-mt-8">Ad Spend Analysis</div>`+E.card(`<div class="u-fs11 u-b7 u-t4 u-tt-uppercase u-ls-0_08em u-p-4-0-6">This Month (${n.length}d)</div>`+E.row(`Gross Revenue`,
K.fmtCash(a))+E.row(`Ad Spend`,`−${K.fmtCash(i)}`,`red`)+E.row(`Net Profit`,K.fmtCash(o),o>=0?`green`:`red`)+(s?E.row(`Ad % of Revenue`,`${s}%`,parseFloat(s)>50?`red`:parseFloat(s)>25?`amber`:`green`):``)+(c===null?``:E.row(`Revenue per $1 ad`,`$${c.toFixed(2)}`,c>=1?`green`:`red`)))},_finAdHelper(e){let t=Number(e.typeInt),n=E.label(`Best ad budget`)+`<div class="tcm-notice">Not enough days yet. SCM needs a few days of Stock › Performance with different ad budgets to compare.</div>`;
if(!t)return n;let r=(X._rrpPerf=X._rrpPerf||{})[t];(!r||Date.now()-r.ts>36e5)&&(X._rrpPerf[t]={ts:Date.now(),rows:r?.rows||I.getStockPerf()},Q.getStockPerfRange(t,null).then(e=>{X._rrpPerf[t]={ts:Date.now(),rows:e},X._currentTab===`finance`&&X._renderTab(`finance`)}).catch(()=>{}));let i={...Object.fromEntries(I.getSnapshots().filter(e=>e?.date&&e.adBudget!=null).map(e=>[e.date,e.adBudget])),...I.get(`ad_days`,
{})},{levels:a,noAd:o}=s([...I.getStockPerf(),...X._rrpPerf[t].rows].filter(e=>Number(e.typeId)===t&&e.date<=I.closedDay()),i,K.soldPrice);if(!a.length)return n;let f=c(a),p=l(a,f),m=e=>`${e} day${e===1?``:`s`}`,h;f?(h=`<div class="tcm-ad-ans"><span>Spend about</span><b>${d(f.ad)}</b><span>a day on ads</span></div>
<p>On the ${m(f.days)} you spent about ${d(f.ad)}, you kept <strong>${d(f.net)} a day</strong> after paying for the ads. That is more than any other budget you have tried.</p>`,p&&(h+=`<p class="tcm-ad-warn">${d(p.ad)} kept a bit more (${d(p.net)}), but only on ${m(p.days)}. Try it for ${u(p)} more day${u(p)===1?``:`s`} to see if it holds up.</p>`)):h=`<div class="tcm-ad-ans"><span>Not enough to compare yet</span></div>
<p>${a.length===1?`You have only run about ${d(a[0].ad)} a day. Try another budget for 3+ days and SCM can compare them.`:`Each budget needs 3+ days before SCM picks the best one.`}</p>`;let g=a.map(e=>`<tr${e===f?` class="best"`:e.days<3?` class="few"`:``}>
<td>${d(e.ad)}${e===f?`<em>Best</em>`:``}</td>
<td>${e.days}${e.days<3?`<small>too few</small>`:``}</td>
<td title="Profit from sales ${d(e.sales)} minus ads ${d(e.ad)}">${d(e.net)}</td></tr>`).join(``),_=`<div class="tcm-ad">${h}
<table class="tcm-ad-tbl"><thead><tr><th>Ads a day</th><th>Days tried</th><th>Kept a day after ads</th></tr></thead><tbody>${g}</tbody></table>
<details class="tcm-ad-how"><summary>How SCM works this out</summary><ol>
<li>It takes every past day from Stock › Performance${o?` (${m(o)} had no ad budget saved, so SCM cannot place them)`:``}. Price changes and sell-outs also move profit, so keep that in mind when comparing.</li>
<li>It groups those days by how much you spent on ads.</li>
<li>For each budget it averages the profit from sales (units sold × price minus cost) and takes away the ad cost. That is "Kept a day after ads".</li>
<li>The budget that kept the most, tried for 3 days or more, is the best. Popularity can take a day or two to react, so give each budget a few days.</li>
</ol></details></div>`;return E.label(`Best ad budget`)+E.card(_)},_finPaidContracts(e){let t=I.getPaidContracts();if(!t.length)return``;let n=t.slice().sort((e,t)=>(t.paidAt||``).localeCompare(e.paidAt||``)).slice(0,10);return`<div class="tcm-section-label u-mt-8">Contract Income</div>`+E.card(E.row(`Total earned from contracts`,K.fmtCash(t.reduce((e,t)=>e+(t.totalEarned||0),0)),`green`)+`<div class="tcm-row"><span class="lbl">Include in Net Profit</span><label class="u-ai-center u-gap-6 u-cur-pointer" style="display:flex;"><input type="checkbox" id="tcm-contracts-in-net" ${e?`checked`:``} class="u-acc-4ade80 u-w-14 u-h-14" />${this._finNetText(e,
e?`✓ Included in net profit`:`Not included in net`)}</label></div>
<div class="u-jc-space-between u-ai-center u-mt-8 u-mb-6" style="display:flex;"><span class="u-fs11 u-t4 u-tt-uppercase u-ls-0_08em">Recent Contracts</span>
<button id="tcm-remove-all-contracts" class="u-bg-rgba-239-68-68-0_08 u-bd-1-solid-rgba-239-68-68-0_25 u-bad u-rad-3 u-p-1-8 u-cur-pointer u-fs11">✕ Remove All</button></div>`+n.map(e=>`<div class="u-jc-space-between u-ai-center u-p-4-0 u-bdb-1-solid-1f2937 u-gap-6" style="display:flex;">
<span class="u-fs12 u-t1 u-b6 u-f-1">${e.buyerName}</span><span class="u-fs12 u-ok u-mono">${K.fmtCash(e.totalEarned||0)}</span><span class="u-fs11 u-t4">${e.paidAt||`—`}</span>
<button class="tcm-paid-delete u-bg-none u-bd-1-solid-rgba-239-68-68-0_3 u-bad u-rad-3 u-p-1-6 u-cur-pointer u-fs11" data-id="${e.id}" style="flex-shrink:0;">✕</button></div>`).join(``))},_finMonths(){let e={};for(let t of I.getSnapshots()){let n=e[t.date.slice(0,7)]||(e[t.date.slice(0,7)]={days:0,gross:0,net:0,ad:0});n.days++,n.gross+=t.daily||0,n.net+=t.netProfit||0,n.ad+=t.adBudget||0}let t=Object.entries(e).sort(([e],
[t])=>t.localeCompare(e)).slice(0,24);if(t.length<2)return``;let n=(e,t=`u-r u-p-4`)=>`<th class="${t} u-t3 u-fs10 u-bdb-1-solid-1f2937">${e}</th>`;return`<div class="tcm-section-label u-mt-8">All-Time Monthly Breakdown</div>
<div class="tcm-card"><div class="tcm-card-body u-p-8-10"><div class="u-ovx-auto"><table class="u-w-100p u-bc-collapse u-fs12">
<thead><tr>${n(`Month`,`u-ta-left u-p-4-8-4-0`)}${n(`Days`)}${n(`Gross`)}${n(`Net`)}${n(`Ad`)}</tr></thead><tbody>
${t.map(([e,t])=>{let[n,r]=e.split(`-`);return`<tr class="u-bdb-1-solid-111827"><td class="u-p-5-8-5-0 u-t1 u-b6">${new Date(+n,r-1).toLocaleString(`default`,{month:`short`,year:`numeric`})}</td>
<td class="u-r u-p-5-4 u-t4">${t.days}</td><td class="u-r u-p-5-4 u-mono u-t2">${K.fmtCash(t.gross)}</td>
<td style="text-align:right;padding:5px 4px;font-family:'JetBrains Mono',monospace;font-weight:700;color:${t.net>=0?`#4ade80`:`#ef4444`};">${t.net>=0?`+`:``}${K.fmtCash(t.net)}</td><td class="u-r u-p-5-4 u-mono u-t3">${K.fmtCash(t.ad)}</td></tr>`}).join(``)}
</tbody></table></div><div class="u-fs10 u-t5 u-mt-4">Includes all stored snapshots — shows imported historical data.</div></div></div>`},_finWages(t){let n=t?.employees||{},r=I.getWageMultipliers(),i=I.getWageExcluded(),a=I.get(`merit_salary_rate`,0),o=parseFloat(I.get(`global_wage_mult`,1))||1,s=e=>typeof e==`number`&&isFinite(e)?Math.round(e).toLocaleString(`en-US`):`?`,c=e=>`$`+s(e),l=Object.entries(n).filter(([e,
t])=>t.position!==`Director`&&!i.includes(e)).map(([t,n])=>{let i={MAN:n.manual_labor||0,INT:n.intelligence||0,END:n.endurance||0},a=Math.max(i.MAN,i.INT,i.END),s=r[t]!==void 0&&r[t]!==null?Number(r[t]):o,c=n.effectiveness?.merits||0,l=c*I.empMeritRate(t),u=e(a*s+l,I.getMaxSalary()),d=typeof n.wage==`number`&&n.wage>=0?n.wage:null;return{id:t,e:n,st:i,top:a,topKey:a>0?Object.keys(i).find(e=>i[e]===a):null,
mult:s,merits:c,bonus:l,rec:u,cur:d}}),u=e=>`<div class="u-b7 u-t1 u-fs13">${e.e.name||e.id}</div><div class="u-fs11 u-t4">${e.e.position||`—`}</div>`,d=l.map(e=>{if(!e.top)return E.card(`<div class="u-jc-space-between u-ai-center u-fw-wrap u-gap-6" style="display:flex;"><div>${u(e)}</div><div class="u-fs11 u-t4 u-fst-italic">No stat data — cannot calculate</div></div>`).replace(`class="tcm-card"`,`class="tcm-card u-mb-8"`);
let[t,n]=e.cur===null?[`— No wage data`,`#6b7280`]:e.cur>e.rec*1.2?[`⬆ Overpaid`,`#ef4444`]:e.cur<e.rec*.9?[`⬇ Underpaid`,`#f59e0b`]:[`✓ Optimal`,`#4ade80`];return E.card(`<div class="u-jc-space-between u-ai-flex-start u-fw-wrap u-gap-8" style="display:flex;">
<div class="u-f-1 u-minw-130">${u(e)}
<div class="u-fs11 u-t3 u-mt-3">Top stat: <span class="u-t1 u-b6">${e.topKey} ${s(e.top)}</span> <span class="u-t5 u-ml-4">MAN:${s(e.st.MAN)} INT:${s(e.st.INT)} END:${s(e.st.END)}</span>
${e.merits>0&&a>0?`<span class="u-info u-ml-4">· Merits:${e.merits} EE → +${c(e.bonus)}</span>`:e.merits>0?`<span class="u-t5 u-ml-4">· Merits:${e.merits} EE (set rate below)</span>`:``}</div>
</div>
<div class="u-fd-column u-ai-flex-end u-gap-5 u-r" style="display:flex;">
<div class="u-fs11 u-t3 u-ai-center u-gap-5" style="display:flex;"><span>Multiplier:</span>
<input type="number" class="tcm-wage-mult u-bg-0d1117 u-bd-1-solid-374151 u-rad-3 u-t1 u-p-2-5 u-fs12 u-w-64 u-ol-none u-ta-center" data-emp="${e.id}" value="${e.mult}" min="0" step="0.1" /></div>
<div class="u-fs12 u-t3">Recommended: <span class="u-ok u-b6 u-mono">${c(e.rec)}</span></div>
<div class="u-fs12 u-t3">Current wage: <span style="color:${n};font-weight:700;font-family:'JetBrains Mono',monospace;">${e.cur===null?`—`:c(e.cur)}</span></div>
<div style="font-size:12px;font-weight:700;color:${n};">${t}</div>
<button class="tcm-wage-hide u-mt-4 u-bg-none u-bd-1-solid-374151 u-t5 u-rad-3 u-p-1-7 u-cur-pointer u-fs10 u-as-flex-end" data-emp="${e.id}">Hide</button>
</div></div>`).replace(`class="tcm-card"`,`class="tcm-card u-mb-8"`)}).join(``),f=l.filter(e=>e.top),p=f.reduce((e,t)=>e+t.rec,0),m=f.reduce((e,t)=>e+(t.cur||0),0),h=p-m,g=e=>`$`+Math.round(Math.abs(e)).toLocaleString(`en-US`),_=f.length?`<div class="u-p-10-14 u-bg-rgba-96-165-250-0_06 u-bd-1-solid-rgba-96-165-250-0_25 u-rad-6 u-mb-10">
<div class="u-fs11 u-b7 u-t4 u-tt-uppercase u-ls-0_06em u-mb-8">Wage Totals (${f.length} employees)</div>`+E.row(`Total Current Wages`,g(m))+E.row(`Total Recommended (×${o.toFixed(2)} global)`,g(p))+E.row(`Difference`,`${h>=0?`+`:`−`}${g(h)} ${h>0?`(costs more)`:h<0?`(saves money)`:`(no change)`}`,h>0?`k-warn`:h<0?`k-ok`:`k-t3`)+`</div>`:``,v=(e,t,n,r)=>`<div class="u-ai-center u-gap-10 u-p-8-12 u-bg-111827 u-bd-1-solid-1f2937 u-rad-5 u-mb-10 u-fw-wrap" style="display:flex;">
<span class="u-fs12 u-t3 u-b7">${e}</span>${t}<span class="u-fs11 u-t4">${n}</span><button id="${r}" class="tcm-btn green u-fs11 u-p-3-10">Save</button></div>`,y=i.length?`<div class="u-mt-10 u-p-8-10 u-bg-111827 u-bd-1-solid-1f2937 u-rad-6">
<div class="u-jc-space-between u-ai-center u-mb-4" style="display:flex;"><span class="u-fs12 u-t4">${i.length} hidden employee${i.length===1?``:`s`}</span>
<button id="tcm-wage-show-hidden" class="u-bg-rgba-74-222-128-0_08 u-bd-1-solid-rgba-74-222-128-0_2 u-ok u-rad-3 u-p-2-8 u-cur-pointer u-fs11 u-b6">Restore All</button></div>
${i.filter(e=>n[e]).map(e=>`<div class="u-jc-space-between u-ai-center u-p-4-0 u-bdt-1-solid-1f2937" style="display:flex;">
<span class="u-fs12 u-t3">${n[e].name||e} <span class="u-t5 u-fs11">(${n[e].position||`—`})</span></span>
<button class="tcm-wage-restore" data-emp="${e}" style="background:none;border:1px solid #374151;color:#9ca3af;border-radius:3px;padding:1px 7px;cursor:pointer;font-size:11px;">Restore</button></div>`).join(``)}
</div>`:``;return`<div class="tcm-section-label">Wage Advisor</div>
<div class="tcm-notice u-fs11">Recommended wage = <strong class="u-t1">highest stat × multiplier + (merits EE × merit rate)</strong>.
Merits are read from the API automatically and update with each refresh.
<span class="u-ok">✓ Optimal</span> = within −10%/+20% · <span class="u-warn">⬇ Underpaid</span> · <span class="u-bad">⬆ Overpaid</span></div>`+v(`Merit EE Rate:`,`<input type="text" inputmode="numeric" id="tcm-merit-rate" value="${Number(a||0).toLocaleString(`en-US`)}" class="u-bg-0d1117 u-bd-1-solid-374151 u-rad-3 u-t1 u-p-4-8 u-fs12 u-w-120">`,`$ added per 1 merit EE point`,`tcm-merit-rate-save`)+v(`Global Multiplier:`,`<input type="number" id="tcm-global-mult" min="0" step="0.1" value="${o.toFixed(2)}" class="u-bg-0d1117 u-bd-1-solid-374151 u-rad-3 u-t1 u-p-4-8 u-fs12 u-w-80">`,`default for employees without an individual override`,`tcm-global-mult-save`)+v(`Max salary:`,`<input type="text" inputmode="numeric" id="tcm-max-salary" placeholder="none" value="${I.getMaxSalary()?I.getMaxSalary().toLocaleString(`en-US`):``}" class="u-bg-0d1117 u-bd-1-solid-374151 u-rad-3 u-t1 u-p-4-8 u-fs12 u-w-120">`,`stats-based salaries above this are set to it (blank = no cap; custom salaries are not capped)`,`tcm-max-salary-save`)+_+(d||`<div class="tcm-notice">No employee data yet. Refresh to load employees.</div>`)+y}
,_finTax(){let e=X.state?.employees||{},t=Z.loadCfg();Object.keys(e).forEach(e=>{t.employees[e]||(t.employees[e]={type:`money`,amount:1e7,period:`weekly`,exempt:!1})}),Object.keys(t.employees).forEach(n=>{e[n]||delete t.employees[n]}),Z.saveCfg(t);let n=t.manualOnly||!1;if(X._taxDataLoading)return`<div class="tcm-loading"><span class="tcm-spin"></span> Fetching payment logs…</div>`;if(!n&&!X._taxData)return`<div class="tcm-notice">Click "Reload Payments" to fetch payment history from Torn.</div><button class="tcm-btn green u-mt-8" id="tc-reload">↺ Load Payments</button>`;
try{let r=Z.mergeManualPayments(!n&&X._taxData?Z.processPayments(X._taxData,e,t):{},t),i=X._taxData?._fetchStatus||{};return(!n&&X._taxData&&!((X._taxData?._fetchCount??0)>0)?`<div class="tcm-warn-box u-mb-8">
⚠ No payment logs found from Torn API (money status: <code>${i.money||`?`}</code>, item status: <code>${i.item||`?`}</code>).
${String(i.money).includes(`api_error:16`)?`Your API key cannot read payment logs. Create a new key with the link in Settings, then press Reload Payments.`:`This is normal if no one has paid yet.`}
You can still log payments manually using the <strong>✎ Payments</strong> button on each employee card, or enable <strong>Manual Only</strong> mode.</div>`:``)+Z.renderHTML(e,r,t)}catch(e){return console.error(`[TCM] Tax Collection render error:`,e),`<div class="tcm-rec high"><div class="rec-title">⚠ Render error — ${e.message}</div><div class="rec-body">Open browser console (F12) for details. Try reloading the Finance tab.</div></div>`}
},_tabRecommendations(e){let t=se.analysis(e),n=t.data?.recs||[];e.snapshot?.daily||e.profile?.daily_income;let r=I.getSettings(),i=Math.abs(r.addictionThreshold??5),a=I.get(`addiction_notif_enabled`,!0),o=`
<div class="u-ai-center u-gap-8 u-p-6-10 u-mb-6 u-bg-111827 u-bd-1-solid-1f2937 u-rad-4 u-fw-wrap" style="display:flex;">
<span class="u-fs11 u-t3" style="flex-shrink:0;">Addiction warning threshold ≤ −</span>
<input id="tcm-advice-addiction-input" type="number" min="1" max="50" value="${i}"
class="u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-3 u-t1 u-p-3-6 u-fs12 u-w-50 u-ol-none" />
<span class="u-fs11 u-t4">EE</span>
<button id="tcm-advice-thresh-save"
class="u-bg-rgba-74-222-128-0_08 u-bd-1-solid-rgba-74-222-128-0_2 u-ok u-rad-3 u-p-2-8 u-cur-pointer u-fs11 u-b6">Save</button>
</div>
<div class="u-ai-center u-gap-8 u-p-6-10 u-mb-8 u-bg-111827 u-bd-1-solid-1f2937 u-rad-4 u-fw-wrap" style="display:flex;">
<span class="u-fs11 u-t3 u-b7" style="flex-shrink:0;">Inactivity thresholds</span>
<input id="tcm-inactive-warn-input" type="number" min="1" max="30" value="${I.getSettings().inactiveThreshold??p.INACTIVE_WARN_DAYS}"
class="u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-3 u-t1 u-p-3-6 u-fs12 u-w-46 u-ol-none" />
<span class="u-fs11 u-t4">d = warn</span>
<input id="tcm-inactive-replace-input" type="number" min="1" max="30" value="${I.getSettings().inactiveReplaceThreshold??p.INACTIVE_REPLACE_DAYS}"
class="u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-3 u-t1 u-p-3-6 u-fs12 u-w-46 u-ol-none" />
<span class="u-fs11 u-t4">d = replace</span>
<button id="tcm-inactive-thresh-save"
class="u-bg-rgba-74-222-128-0_08 u-bd-1-solid-rgba-74-222-128-0_2 u-ok u-rad-3 u-p-2-8 u-cur-pointer u-fs11 u-b6">Save</button>
</div>
<div class="u-ai-center u-gap-8 u-p-5-10 u-mb-10 u-bg-111827 u-bd-1-solid-1f2937 u-rad-4 u-fw-wrap" style="display:flex;">
<span class="u-fs11 u-t3" style="flex-shrink:0;">Addiction browser notifications</span>
<button id="tcm-advice-notif-toggle" style="background:${a?`rgba(74,222,128,0.15)`:`rgba(239,68,68,0.08)`};border:1px solid ${a?`rgba(74,222,128,0.4)`:`rgba(239,68,68,0.3)`};color:${a?`#4ade80`:`#f87171`};border-radius:3px;padding:2px 10px;cursor:pointer;font-size:11px;font-weight:700;">${a?`✓ ON`:`✕ OFF`}</button>
<span class="u-fs11 u-t4">Post-18:15 TCT daily notification for addicted employees</span>
</div>`;if(!t.data)o+=J.waitHtml(t).replace(`Building the plan`,`Working out recommendations`).replace(`build the plan`,`work out recommendations`);else if(!n.length)o+=`<div class="tcm-notice">✓ No urgent recommendations at this time.</div>`;else{let e=I.get(`rec_snooze`,{}),t=I.get(`rec_dismissed`,{}),r=Date.now(),i=I.getSettings().showSnoozed||!1,a=0;n.forEach(n=>{let s=(n.empId||`global`)+`_`+(n.title||``).replace(/\s+/g,`_`).slice(0,
40);if(t[s])return;let c=e[s]&&e[s]>r;if(c&&!i){a++;return}let l=`
<div class="tcm-rec-snooze-menu u-gap-4 u-fw-wrap u-mt-6" style="display:none;">
<button class="tcm-rec-snooze-opt u-bg-1f2937 u-bd-1-solid-374151 u-t3 u-rad-3 u-p-2-8 u-cur-pointer u-fs11" data-key="${s}" data-days="1"
>1 day</button>
<button class="tcm-rec-snooze-opt u-bg-1f2937 u-bd-1-solid-374151 u-t3 u-rad-3 u-p-2-8 u-cur-pointer u-fs11" data-key="${s}" data-days="3"
>3 days</button>
<button class="tcm-rec-snooze-opt u-bg-1f2937 u-bd-1-solid-374151 u-t3 u-rad-3 u-p-2-8 u-cur-pointer u-fs11" data-key="${s}" data-days="7"
>7 days</button>
<button class="tcm-rec-snooze-opt u-bg-rgba-239-68-68-0_1 u-bd-1-solid-rgba-239-68-68-0_3 u-bad u-rad-3 u-p-2-8 u-cur-pointer u-fs11" data-key="${s}" data-days="-1"
>Dismiss</button>
</div>`;o+=`<div class="tcm-rec ${n.level}" style="${c&&!i?`opacity:0.5;`:``}">
<div class="u-jc-space-between u-ai-flex-start" style="display:flex;">
<div class="rec-title u-f-1">${n.title}</div>
<button class="tcm-rec-snooze-btn u-bg-none u-bd-1-solid-374151 u-t4 u-rad-3 u-p-1-6 u-cur-pointer u-fs11 u-ml-8"
style="flex-shrink:0;">✕</button>
</div>
<div class="rec-body">${n.reason}</div>
<div class="rec-meta">
<span class="tcm-badge ${n.level}">${n.level}</span>
</div>
${l}
</div>`}),a>0&&(o+=`<div class="u-ta-center u-p-8 u-fs12 u-t4">
${a} recommendation${a>1?`s`:``} hidden ·
<a href="#" id="tcm-show-snoozed" class="u-info">Show all</a>
</div>`);let s=Object.keys(t);s.length>0&&(o+=`<div class="u-ta-center u-p-4-8-8 u-fs11 u-t5">
${s.length} dismissed · <a href="#" id="tcm-clear-dismissed" class="u-info">Restore all</a>
</div>`)}return o},_attachRecHandlers(){document.getElementById(`tcm-inactive-thresh-save`)?.addEventListener(`click`,()=>{let e=I.getSettings();e.inactiveThreshold=Math.max(1,parseInt(document.getElementById(`tcm-inactive-warn-input`)?.value||`3`)||3),e.inactiveReplaceThreshold=Math.max(1,parseInt(document.getElementById(`tcm-inactive-replace-input`)?.value||`7`)||7),I.saveSettings(e);let t=document.getElementById(`tcm-inactive-thresh-save`);
t&&(t.textContent=`✓`,setTimeout(()=>{t.textContent=`Save`},1500)),this._renderTab(`recs`)}),document.getElementById(`tcm-advice-thresh-save`)?.addEventListener(`click`,()=>{let e=I.getSettings();e.addictionThreshold=Math.max(1,parseInt(document.getElementById(`tcm-advice-addiction-input`)?.value||`5`)||5),I.saveSettings(e);let t=document.getElementById(`tcm-advice-thresh-save`);t&&(t.textContent=`✓`,
setTimeout(()=>{t.textContent=`Save`},1500)),this._renderTab(`recs`)}),document.getElementById(`tcm-advice-notif-toggle`)?.addEventListener(`click`,()=>{let e=I.get(`addiction_notif_enabled`,!0);I.set(`addiction_notif_enabled`,!e),this._renderTab(`recs`)});let e=I.get(`rec_snooze`,{});document.querySelectorAll(`.tcm-rec-snooze-btn`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.closest(`.tcm-rec`).querySelector(`.tcm-rec-snooze-menu`);
t&&(t.style.display=t.style.display===`none`?`flex`:`none`)})}),document.querySelectorAll(`.tcm-rec-snooze-opt`).forEach(t=>{t.addEventListener(`click`,()=>{let n=t.dataset.key,r=parseInt(t.dataset.days);if(r===-1){let t=I.get(`rec_dismissed`,{});t[n]=!0,I.set(`rec_dismissed`,t),delete e[n],I.set(`rec_snooze`,e)}else if(r===0)delete e[n],I.set(`rec_snooze`,e);else{e[n]=Date.now()+r*864e5,I.set(`rec_snooze`,
e);let t=I.getSettings();t.showSnoozed=!1,I.saveSettings(t)}this._renderTab(`recs`)})}),document.getElementById(`tcm-show-snoozed`)?.addEventListener(`click`,e=>{e.preventDefault();let t=I.getSettings();t.showSnoozed=!t.showSnoozed,I.saveSettings(t),this._renderTab(`recs`)}),document.getElementById(`tcm-clear-dismissed`)?.addEventListener(`click`,e=>{e.preventDefault(),I.set(`rec_dismissed`,{}),this._renderTab(`recs`)}
)},_tabRotation(e){let{employees:t,typeName:n,todayNews:r,profile:i,directorId:a,detailed:o}=e,s=i?.rating||0,c=I.getSettings(),l=c.rotationMode||`priority`,u=c.trainView||`week`,d=c.trainFilter||`week`,{bonus:f,total:p}=this._trainBudget(e),m=e.detailed?.trains_available??null,h=I.tornDayStart(),g=I.getTrainedLog(),_=I.trainToday(),v=(e,t)=>{let n=new Set;return(e||[]).filter(e=>{let r=e._logId||e.ts;
return!t(e)||n.has(r)?!1:(n.add(r),!0)}).length},y=Object.values(g).reduce((e,t)=>e+v(t,e=>e.ts&&e.ts>=h),0),b=m===null?p:Math.max(p,m+y),x=e=>t[e].days_in_company==null||t[e].days_in_company>=(I.getSettings().settlingInDays??3),S=I.runningSales().filter(e=>e.active!==!1&&(e.dailyReservation||0)>0).map(e=>{let t=(g[e.buyerEmpId]||[]).filter(e=>e.ts&&e.ts>=h).length,n=e.dailyReservation||0;return{empId:e.buyerEmpId,
name:e.buyerName,reserved:n,todayCount:t,done:t>=n}}).filter(e=>t[e.empId]&&x(e.empId)),C=S.reduce((e,t)=>e+t.reserved,0),w=Math.max(0,p-C),T=Math.max(0,b-C),D=m===null?T:Math.max(0,m-S.reduce((e,t)=>e+Math.max(0,t.reserved-t.todayCount),0)),O=T===0&&C>0,A=I.trainExclSet(t),j=Object.keys(t||{}).filter(e=>t[e].position!==`Director`&&String(e)!==String(a||``)&&!A.has(e)&&x(e)),M=j.length;c.dailyOverrides;
let N=(e,t)=>`<div class="tcm-mode-toggle u-mb-10">${e.map(([e,n,r,i=``])=>`
<button type="button" class="${t===e?`active`:``}" id="${n}"${i}>${r}</button>`).join(``)}
</div>`,P=N([[`week`,`tcm-view-week`,`This Week`],[`calendar`,`tcm-view-calendar`,`📅 Calendar`],[`history`,`tcm-view-history`,`History`],[`schedule`,`tcm-view-schedule`,`Manual Schedule`]],u),F=[];O?F.push(`All ${p} trains are reserved for contract buyers today, so none are left for the rotation.`):b===0&&F.push(`No trains today. Your company is ${s}★ (base: ${Math.min(20,s)} trains a day); trains start at 1★.`);
let L=I.get(`missed_trains`,{}),R=I.companyWeek(_),z=Object.entries(L).filter(([,e])=>e>0).sort((e,t)=>t[0].localeCompare(e[0])),B=z.filter(([e])=>e>=R).reduce((e,[,t])=>e+t,0),ee=z.reduce((e,[,t])=>e+t,0),V=m===null?0:k(m,p);if(V>0&&F.push(`You have ${m} trains, +${p} at the reset = ${V} will be lost (max 20). Use ${V} train${V>1?`s`:``} today.`),P+=`<div class="tcm-pl"><div class="tcm-pl-top u-mb-10">
<div class="tcm-pl-ans"><b>${b}</b><span>trains today</span></div>
<p>${m===null?``:`<strong class="${m>0?`up`:`warn`}">${m}</strong> left in Torn now · `}${p} a day base${b>p?` · <span class="warn">+${b-p} stacked</span>`:``} · ${M} employees</p>
${F.map(e=>`<p class="tcm-pl-warn">${e}</p>`).join(``)}
<details class="tcm-pl-miss" id="tcm-missed-trains"><summary>Trains lost to the 20 cap: <strong class="${B?`warn`:`up`}">${B}</strong> this week · ${ee} total</summary>`+(z.length?z.slice(0,30).map(([e,t])=>`<div>${e} reset: ${t} lost</div>`).join(``):`<div>None lost so far.</div>`)+`</details></div></div>`,u===`week`){P+=N([[`priority`,`tcm-mode-priority`,`Priority (1-5★)`],[`rotational`,`tcm-mode-rotational`,`Rotational (6-10★)`],
[`contract_rotational`,`tcm-mode-contract-rot`,`Contracts`,` style="color:${l===`contract_rotational`?`#f59e0b`:``};"`]],l);let i=c.templateModeEnabled||!1;if(i)P+=`<div class="tcm-notice u-fs12 u-bdc-rgba-74-222-128-0_4 u-bg-rgba-74-222-128-0_05">
<strong class="u-ok">✓ Manual Mode active</strong> — today's plan is recalculated live from each employee's weekly target plus everyone else's rotation debt. Go to <strong>Manual Schedule</strong> to set weekly targets.
</div>`;else{if(P+=`<div class="tcm-notice u-fs12">${{priority:`<strong>Priority:</strong> Trains whoever is closest to their next EE tier.`,contract_rotational:`<strong>Contract+Rotational:</strong> Contract buyers get reserved trains first; remaining budget rotates fairly.`}[l]||`<strong>Rotational:</strong> Debt-based fairness — whoever is most behind gets priority.`}</div>`,l===`rotational`||l===`contract_rotational`){
let e=c.concentratedRotation||!1;P+=`<div class="u-ai-center u-gap-8 u-mb-8 u-p-7-12 u-bg-111827 u-bd-1-solid-1f2937 u-rad-4 u-fw-wrap" style="display:flex;">
<label class="u-ai-center u-gap-6 u-cur-pointer" style="display:flex;">
<input type="checkbox" id="tcm-concentrated-toggle" ${e?`checked`:``} class="u-acc-4ade80 u-w-14 u-h-14" />
<span style="font-size:12px;font-weight:700;color:${e?`#4ade80`:`#9ca3af`};">Concentrated Mode ${e?`ON`:`OFF`}</span>
</label>
<span class="u-fs11 u-t4">${l===`contract_rotational`?`Non-contract trains all go to one employee per day, then the queue moves on`:`All trains go to one employee per day, then the queue moves on`} — instead of splitting the day across everyone.</span>
</div>`;let n=e?I.getConcentratedForecast(t,a,w,7):[];n.length&&(P+=`<div class="u-fs11 u-t3 u-mb-8 u-p-6-10 u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-4">
<span class="u-info u-b7">Upcoming order (est.):</span> ${n.map((e,t)=>t===0?`${e.name} (today)`:e.name).join(` → `)}
<div class="u-t5 u-mt-2">Estimate only — recalculates from real results each day, so it'll shift if things don't land exactly as projected.</div>
</div>`)}if(l===`contract_rotational`){let e=I.getTrainSales().filter(e=>e.active!==!1&&!e.deleted);e.length?P+=`<div class="u-bg-rgba-245-158-11-0_06 u-bd-1-solid-rgba-245-158-11-0_25 u-rad-5 u-p-9-12 u-mb-8">
<div class="u-fs11 u-b7 u-warn u-tt-uppercase u-ls-0_06em u-mb-7">Contract Status</div>
${e.map(e=>{let n=e.dailyReservation||0,r=(g[e.buyerEmpId]||[]).filter(e=>e.date===_&&e.ts).length;return`<div class="u-jc-space-between u-ai-center u-p-3-0 u-bdb-1-solid-rgba-245-158-11-0_1" style="display:flex;">
<span class="u-fs12 u-t1 u-b6">${t[e.buyerEmpId]?.name||e.buyerName}</span>
${n>0?`<span style="font-size:11px;color:${r>=n?`#4ade80`:`#f59e0b`};">${r}/${n} trains today</span>`:`<span class="u-fs11 u-bad">⚠ Daily trains = 0 — edit in Train Sales</span>`}
</div>`}).join(``)}
</div>`:P+=`<div class="tcm-warn-box">⚠ No active contracts. Create one in <strong>Trains → Train Sales</strong>, then set a <strong>Daily trains</strong> reservation on it.</div>`}}let o=P.length;P+=`<div class="u-fs11 u-t4 u-mb-8">API auto-detects trains every 60s. Use ✓ Mark only if the counter hasn't updated yet.</div>`,P+=`<div class="u-p-6-10 u-mb-10 u-bg-111827 u-bd-1-solid-1f2937 u-rad-5 u-ai-center u-gap-8 u-fw-wrap" style="display:flex;">
<span class="u-fs11 u-t4 u-b7 u-tt-uppercase u-ls-0_05em">Debt cycle start:</span>
<input type="date" id="tcm-rot-start-date" value="${I.getRotation().startDate||_}" max="${_}" class="u-bg-0d1117 u-bd-1-solid-374151 u-rad-4 u-t1 u-p-3-8 u-fs12 u-ol-none" />
<button class="tcm-btn green u-fs11 u-p-3-10" id="tcm-rot-start-save">Set</button>
<span class="u-fs11 u-t5 u-f-1">Move back to include older trains; forward to ignore them.</span>
</div>`;let s=I.nextResetAt(),u=Math.round((s-Date.now())/6e4),d=e.detailed?.trains_available??0;if(u>0&&u<=120&&d>0){let e=Math.floor(u/60),t=u%60;P+=`<div class="tcm-warn-box">⚠ <strong>${d} train${d===1?``:`s`} unused</strong> — daily reset in about ${e>0?`${e}h ${t}m`:`${t}m`} (about ${new Date(s).toISOString().slice(11,16)} TCT). Use them or lose them!</div>`}let f=m,y=new Set((r||[]).map(e=>e.empId)),
b,k,M;if(i){k=I.getRotation();let n=I.computeTodayPlan(t,e.directorId,D);M=Object.keys(n.planned).map(e=>{let r=n.planned[e]||0,i=t[e],a=(g[e]||[]).filter(e=>e.date===_&&e.ts).length;return{empId:e,name:i?.name||e,planned:r,logged:a,done:r>0&&a>=r,scheduled:r>0,isNext:!1,wsEff:i?.effectiveness?.working_stats||0,totalEff:i?.effectiveness?.total||i?.effectiveness?.working_stats||0,isFixed:n.fixedIds.includes(e),
debt:0}}).filter(e=>e.scheduled).sort((e,t)=>t.planned-e.planned);let r=M.find(e=>!e.done);r&&(r.isNext=!0),b={today:M,queue:k,active:[],stats:{}};let i=M.filter(e=>e.isFixed&&e.logged>e.planned);i.length&&(P+=`<div class="tcm-warn-box">⚠ ${i.map(e=>`<strong>${e.name}</strong> received ${e.logged-e.planned} extra train${e.logged-e.planned===1?``:`s`} today`).join(`, `)} — tomorrow's catch-up amount is reduced automatically to keep their weekly target on track.</div>`)}
else b=I.getTrainQueue(t,D,l,e.directorId,r,n),k=b.queue,M=b.today,I.saveRotation(k);let F=M.filter(e=>!A.has(e.empId)),L=F.filter(e=>e.scheduled),R=L.reduce((e,t)=>e+t.logged,0),z=L.reduce((e,t)=>e+t.planned,0),B=L.length>0&&L.every(e=>e.done),ee=L.find(e=>!e.done),V=L.filter(e=>!e.done),te=j.filter(e=>{let t=Math.max(0,...(g[e]||[]).filter(e=>e.ts).map(e=>e.ts));return!t||(Date.now()-t)/864e5>=2}
).map(e=>t[e]?.name).filter(Boolean),ne=`grid-template-columns:132px minmax(0,1fr);`;(V.length||te.length)&&(P+=`<div class="tcm-pl"><div class="tcm-pl-pos u-mb-10">${V.length?`<div class="tcm-pl-row tcm-pl-first" style="${ne}"><span class="up">Still to train today</span><span>${V.map(e=>`<b class="tcm-pl-nm">${e.name}</b> <span class="up">×${e.planned-e.logged}</span>`).join(` &nbsp;·&nbsp; `)}</span></div>`:``}${te.length?`<div class="tcm-pl-row${V.length?``:` tcm-pl-first`}" style="${ne}"><span class="warn">Not trained in 2+ days</span><span class="dim">${te.join(`, `)}</span></div>`:``}</div></div>`);
let H=(e,t,n,r,i,a,o,s)=>`<div class="tcm-next" style="--c:${e.replace(/-/g,`,`)};">
<div class="tcm-next-k">${t}</div>
<div class="tcm-next-m">
<div class="u-min0">
<div class="tcm-next-n ${n}">${r}</div>
<div class="tcm-next-s">${i}</div>
</div>
<div class="u-r">
<div class="tcm-next-c">${a}×</div>
<div class="tcm-next-s">${o} done</div>
</div>
</div>
${f===null?``:s}
</div>`,U=S.find(e=>!e.done);if(O&&U)P+=H(`245-158-11`,`Train next (contract buyer)`,`u-warn`,U.name,`Reserved ${U.reserved} trains/day · contract buyer`,U.reserved-U.todayCount,`${U.todayCount}/${U.reserved}`,`<div class="tcm-next-f">${f} trains available in Torn right now</div>`);else if(B||!L.length&&!U)P+=`<div class="u-bg-rgba-74-222-128-0_08 u-bd-1-solid-rgba-74-222-128-0_3 u-rad-6 u-p-14-16 u-mb-12 u-ta-center">
<div class="u-fs18 u-b8 u-ok">✓ All trains done for today!</div>
<div class="u-fs12 u-t4 u-mt-4">${f===null?``:`${f} trains still available in Torn`}</div>
</div>`;else if(ee){let e=t[ee.empId],r=e&&q.resolve(e.position,Y.positions(n)),i=``;if(r){let t=t=>e[{man:`manual_labor`,int:`intelligence`,end:`endurance`}[t]]||0,n=e.effectiveness?.working_stats||0,a=r.data,o=K.trainsToNextTier(n,t(a.primary),a.priReq,t(a.secondary),a.secReq,e.effectiveness?.total||n,a.priGain,a.secGain);i=o?` · ${o.trains} trains to T${o.targetTier}`:` · max tier`}P+=H(`74-222-128`,`Train next`,`u-ok`,
ee.name,`${ee.totalEff} EE${i}`,ee.planned-ee.logged,`${ee.logged}/${ee.planned}`,`<div class="tcm-next-f${f===0?` up`:``}">${f} trains available in Torn right now</div>`)}let re=(e,t,n)=>`<button class="tcm-mark-btn ${n?`u-mt-4 `:``}u-bg-rgba-74-222-128-0_08 u-bd-1-solid-rgba-74-222-128-0_2 u-ok u-rad-3 u-p-2-6 u-cur-pointer u-fs11${n?``:` u-mr-3`}" data-id="${e}" data-name="${t}"${n?` style="display:block;"`:``}>${n?`✓ Mark`:`✓`}</button>`,
W=e=>`<button class="tcm-exclude-btn u-bg-rgba-239-68-68-0_08 u-bd-1-solid-rgba-239-68-68-0_2 u-bad u-rad-3 u-p-2-6 u-cur-pointer u-fs11" data-id="${e}" title="Exclude">✕</button>`,G=e=>e?`#4ade80`:`#f59e0b`;S.length>0&&(P+=`<div class="u-mb-10">
<div class="u-fs11 u-warn u-tt-uppercase u-ls-0_08em u-mb-6 u-b7">Train sale buyers (reserved)</div>
${S.map(e=>`
<div class="u-jc-space-between u-ai-center u-p-6-10 u-mb-4 u-bg-rgba-245-158-11-0_05 u-bd-1-solid-rgba-245-158-11-0_2 u-rad-4" style="display:flex;">
<div>
<span class="u-fs13 u-warn u-b7">${e.done?`✓ `:`▶ `}${e.name}</span>
<div class="u-fs11 u-t4 u-mt-2">Reserved ${e.reserved} trains/day</div>
</div>
<div class="u-r">
<span style="font-family:'JetBrains Mono',monospace;font-size:14px;font-weight:700;color:${G(e.done)};">${e.todayCount}/${e.reserved}</span>
${e.done?``:re(e.empId,e.name,!0)}
</div>
</div>`).join(``)}
<div class="u-fs11 u-t4 u-p-4-0">${C} trains reserved for buyers · ${w} remaining for rotation</div>
</div>`);let ie=L.filter(e=>e.done);ie.length>0&&(P+=`<div class="u-mb-10">
<div class="u-fs11 u-t4 u-tt-uppercase u-ls-0_08em u-mb-6">Trained today</div>
${ie.map(e=>`
<div class="u-jc-space-between u-ai-center u-p-4-0" style="display:flex;">
<span class="u-fs13 u-ok u-b6">✓ ${e.name}</span>
<span class="u-mono u-fs13 u-ok">${e.logged}× trained</span>
</div>`).join(``)}
</div>`);let ae=(e,t,n,r,i,a,o,s)=>`<div class="tcm-queue-item ${e}"${t}>
<div class="u-f-1 u-min0">
<div class="q-name"${n}>${r}</div>
<div class="q-meta">${i}</div>
</div>
<div class="u-ai-center u-gap-4" style="display:flex;flex-shrink:0;">
<span style="font-family:'JetBrains Mono',monospace;font-size:13px;min-width:40px;text-align:center;color:${o};font-weight:700;">${a}</span>
${s}
</div>
</div>`;(L.length>0||S.length>0)&&(P+=`<div class="u-fs11 u-t4 u-tt-uppercase u-ls-0_08em u-mb-6">Today's full schedule</div>`,S.forEach(e=>{P+=ae(e.done?`trained-today`:`current`,` style="border-color:rgba(245,158,11,${e.done?`0.1`:`0.4`});"`,` style="color:${G(e.done)};"`,`${e.done?`✓ `:`▶ `}${e.name} <span class="tcm-badge u-bg-rgba-245-158-11-0_15 u-warn u-bd-1-solid-rgba-245-158-11-0_3 u-ml-4">CONTRACT</span>`,`Reserved ${e.reserved} trains/day`,`${e.todayCount}/${e.reserved}`,
G(e.done),e.done?``:re(e.empId,e.name))}),L.forEach(e=>{let t=y.has(e.empId),n=k.joinDates?.[e.empId],r=n?Math.floor((Date.now()-new Date(n+`T00:00:00Z`).getTime())/864e5):null,i=r!==null&&r<=30?`<span class="tcm-badge u-bg-rgba-167-139-250-0_15 u-vio u-bd-1-solid-rgba-167-139-250-0_3 u-ml-4" title="Joined rotation ${r}d ago — started at the team average train count, not at 0">NEW ${r}d</span>`:``;
P+=ae(e.done?`trained-today`:e.isNext?`current`:``,``,``,`${e.isNext&&!e.done?`▶ `:``}${e.name} ${i} ${t?`<span class="tcm-badge green u-ml-4">✓ API</span>`:``} ${!t&&e.done?`<span class="tcm-badge green u-ml-4">✓</span>`:``}`,`${e.totalEff} EE`,`${e.logged}/${e.planned}`,e.done?`#4ade80`:`#f3f4f6`,`${e.done?``:re(e.empId,e.name)} ${W(e.empId)}`)}));let oe=F.filter(e=>!e.scheduled);oe.length>0&&(P+=`<div class="u-fs11 u-t4 u-m-10-0-6 u-tt-uppercase u-ls-0_08em u-b7">Not scheduled today</div>`,
oe.forEach(e=>{P+=`<div class="tcm-queue-item u-op-0_6 u-p-5-8">
<div class="u-f-1 u-min0">
<div class="q-name u-fs13">${e.name}${e.inSettling?`<span class="tcm-badge u-bg-rgba-167-139-250-0_15 u-vio u-bd-1-solid-rgba-167-139-250-0_3 u-ml-4 u-fs9">SETTLING</span>`:``}</div>
<div class="q-meta">${e.totalEff} EE</div>
</div>
${e.done?``:re(e.empId,e.name)} ${W(e.empId)}
</div>`}));let J=k.excluded.filter(e=>t[e]);J.length&&(P+=`<div class="u-fs11 u-t4 u-m-10-0-6 u-tt-uppercase u-ls-0_08em u-b7">Excluded from rotation</div>`,J.forEach(e=>{P+=`<div class="tcm-queue-item trained-today u-op-0_5 u-p-5-8">
<span class="q-name u-t4 u-tdec-line-through u-f-1 u-fs13">${t[e].name||e}</span>
<button class="tcm-include-btn u-bg-rgba-74-222-128-0_08 u-bd-1-solid-rgba-74-222-128-0_2 u-ok u-rad-3 u-p-2-8 u-cur-pointer u-fs12" data-id="${e}">↩ include</button>
</div>`}));{let e=I.getTrainProfiles(),r=Object.keys(t||{}).filter(e=>t[e].position!==`Director`&&String(e)!==String(a||``)).sort((e,n)=>(t[e].name||``).localeCompare(t[n].name||``)),i=c.trainProfilesOn===!0,o=r.filter(t=>e[t]?.pri).length,s=e=>`<option value="" ${e?``:`selected`}>—</option>`+[`man`,`int`,`end`].map(t=>`<option value="${t}" ${e===t?`selected`:``}>${t.toUpperCase()}</option>`).join(``);
if(P+=`<div style="margin:14px 0 10px;padding:10px 12px;border:1px solid ${i?`rgba(167,139,250,0.6)`:`rgba(167,139,250,0.35)`};border-radius:6px;background:rgba(167,139,250,${i?`0.08`:`0.04`});">
<label class="u-ai-center u-gap-10 u-cur-pointer" style="display:flex;">
<input type="checkbox" id="tcm-tp-on" ${i?`checked`:``} class="u-acc-a78bfa u-w-18 u-h-18 u-cur-pointer" style="flex-shrink:0;" />
<span class="u-f-1">
<span class="u-fs13 u-b8 u-vio" style="display:block;">🎯 Train employees in chosen stats</span>
<span class="u-fs11 u-t3 u-mt-2" style="display:block;">Pick a Primary / Secondary stat per employee. SCM moves them to a matching position before their trains, then puts them back.</span>
</span>
<span style="font-size:11px;font-weight:700;color:${i?`#4ade80`:`#6b7280`};white-space:nowrap;">${i?`ON`:`OFF`}${o?` · ${o} set`:``}</span>
</label>`,i){P+=`<div class="tcm-notice u-fs11 u-mt-8">Works with every train flow on the Employees page: Train Next (Priority, Rotational, Contracts, Manual — including when a Stat is picked next to it) and Quick Train. A profile always beats the Stat picker. Leave Prim on "—" for employees who should train in their current position.</div>`;let i=Y.positions(n)||{};r.forEach(r=>{let a=e[r]||{},o=I.profilePosition(n,
a),c=o&&i[o]?.secondary,l=a.sec&&o&&c!==a.sec;P+=`<div class="tcm-tp-row u-ai-center u-gap-6 u-p-3-0 u-fw-wrap" data-id="${r}" style="display:flex;">
<span class="u-fs12 u-t0 u-f-1 u-minw-90">${t[r].name}</span>
<span class="u-fs10 u-t4">Prim</span>
<select class="tcm-input tcm-tp-pri u-p-2-4 u-fs11 u-w-auto">${s(a.pri)}</select>
<span class="u-fs10 u-t4">Sec</span>
<select class="tcm-input tcm-tp-sec u-p-2-4 u-fs11 u-w-auto" ${a.pri?``:`disabled`}>${s(a.sec)}</select>
<span style="font-size:11px;color:${l?`#f59e0b`:o?`#a78bfa`:`#4b5563`};min-width:90px;">${l?`⚠ No ${a.pri.toUpperCase()} + ${a.sec.toUpperCase()} position here. Closest: ${o} (${a.pri.toUpperCase()} + ${String(c||`?`).toUpperCase()})`:o?`→ `+o:a.pri?`no position`:``}</span>
</div>`}),P+=`<div class="u-gap-6 u-mt-6" style="display:flex;">
<button class="tcm-btn green" id="tcm-tp-save">Save profiles</button>
<button class="tcm-btn" id="tcm-tp-clear">Clear all</button>
</div>`}P+=`</div>`}{let e=Object.keys(t||{}).filter(e=>t[e].position!==`Director`&&String(e)!==String(a||``)).sort((e,n)=>(t[e].name||``).localeCompare(t[n].name||``)),n=e.filter(e=>A.has(e)).length;P+=`<details id="tcm-excl-box" ${this._exclOpen?`open`:``} style="margin:0 0 10px;padding:8px 12px;border:1px solid rgba(239,68,68,0.3);border-radius:6px;background:rgba(239,68,68,0.04);">
<summary class="u-cur-pointer u-fs13 u-b8 u-bad">Exclude employees from trains${n?` · ${n} excluded`:``}</summary>
<div class="u-fs11 u-t3" style="margin:6px 0;">Ticked employees get no trains in any mode or train flow until you untick them.</div>
<label class="u-ai-center u-gap-6 u-p-3-0 u-cur-pointer" style="display:flex;"><input type="checkbox" id="tcm-excl-inactive" ${c.excludeInactive?`checked`:``} /><span class="u-fs12 u-t0">Exclude inactives (inactivity penalty on their EE). Trains they miss are not paid back later.</span></label>
${e.map(e=>`<label class="u-ai-center u-gap-6 u-p-3-0 u-cur-pointer" style="display:flex;"><input type="checkbox" class="tcm-excl-chk" data-id="${e}" ${(I.getRotation().excluded||[]).includes(e)?`checked`:``} /><span class="u-fs12 u-t0">${t[e].name}</span></label>`).join(``)}
</details>`}P+=`<div class="u-jc-space-between u-ai-center u-mt-12 u-gap-6 u-fw-wrap" style="display:flex;">
<span style="font-size:12px;color:${B?`#4ade80`:`#9ca3af`};">${B?`✓ All trains detected for today`:`${R} / ${z} detected · refreshes every 60s`}</span>
<div class="u-gap-4 u-fw-wrap u-ai-center" style="display:flex;">
<a href="https://www.torn.com/companies.php?step=your&type=1#/tab=train&option=employees" target="_blank" class="u-bg-rgba-74-222-128-0_1 u-bd-1-solid-rgba-74-222-128-0_3 u-ok u-rad-4 u-p-4-8 u-fs11 u-b6 u-tdec-none u-tt-uppercase u-ls-0_04em">↗ Train in Torn</a>
<button class="tcm-btn u-fs11 u-p-4-8" id="tcm-reset-rotation-btn" title="Full reset — wipes debt history">↺ Full Reset</button>
</div>
</div>
`;let se=P.length,ce=null;P+=`<div class="tcm-section-label u-mt-16">This Week</div>`;let le=I.trainToday(),ue=new Date(le+`T12:00:00Z`).getUTCDay(),de=ue===0?-6:-(ue-1),X=e=>new Date(Date.parse(le+`T12:00:00Z`)+e*864e5),fe=(e,t,n,r,i,a)=>`<th style="text-align:center;padding:5px 4px;min-width:${e};color:${t};font-size:10px;font-weight:700;text-transform:uppercase;border-bottom:2px solid ${n};${r}">
${i}<br><span class="u-fs9 u-b4 u-t5">${a}</span>
</th>`,pe=(e,t,n=`700`,r=``)=>`<td style="text-align:center;padding:6px 4px;font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:${n};color:${e};${r}">${t}</td>`;if(c.templateModeEnabled){let e=X(de).toISOString().slice(0,10),n=I.getWeeklyTargets(),r=j.filter(e=>(n[e]||0)>0),i=j.filter(e=>(n[e]||0)===0);P+=`<div class="tcm-notice u-fs12 u-bdc-rgba-74-222-128-0_4 u-bg-rgba-74-222-128-0_05">
<strong class="u-ok">✓ Manual Mode active</strong> — Mon–Today shows actual trains given. Remaining days are a <strong>live projection</strong> only — the real plan recalculates fresh every day from each employee's weekly target and everyone's rotation debt, so these numbers shift as the week actually unfolds.
</div>`;let a=[`Mon`,`Tue`,`Wed`,`Thu`,`Fri`,`Sat`,`Sun`].map((e,t)=>{let n=de+t;return{d:e,dateStr:X(n).toISOString().slice(0,10),isToday:n===0,isFuture:n>0}}),o=I.rotationScores(j),s={};j.forEach(t=>{s[t]=I.getEmpAllTimeCount(t,e)});let c={};a.forEach(({dateStr:e,isFuture:t},a)=>{let l=c[e]={};if(!t){j.forEach(t=>{l[t]=v(g[t],t=>t.date===e&&t.ts)});return}j.forEach(e=>{l[e]=0});let u=p,d={};for(r.forEach(e=>{
d[e]=Math.max(0,Math.floor(n[e]/7*(a+1))-s[e])});u>0&&r.some(e=>d[e]>0);){let e=r.filter(e=>d[e]>0).sort((e,t)=>d[t]-d[e])[0];l[e]++,d[e]--,u--,s[e]++,o[e]++}for(;u>0&&i.length;){let e=[...i].sort((e,t)=>o[e]-o[t])[0];l[e]=(l[e]||0)+1,o[e]++,u--}}),P+=`<div class="u-ovx-auto u-mb-16">
<table class="u-w-100p u-bc-collapse u-fs12">
<thead><tr>
<th class="u-ta-left u-p-5-8-5-0 u-t3 u-fs11 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937 u-minw-90">Employee</th>
${a.map(({d:e,dateStr:t,isToday:n,isFuture:r})=>fe(`42px`,n?`#4ade80`:r?`#60a5fa`:`#9ca3af`,n?`#4ade80`:`#1f2937`,``,e,`${new Date(t).toLocaleDateString(`en-US`,{month:`numeric`,day:`numeric`})}${r?` ~`:``}`)).join(``)}
<th class="u-ta-center u-p-5-4 u-t3 u-fs10 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937 u-minw-34">/wk</th>
</tr></thead>
<tbody>
${j.map(e=>{let r=0,i=a.map(({dateStr:t,isFuture:n})=>{let i=c[t][e]||0;return n||(r+=i),pe(i>0?n?`#60a5fa`:`#4ade80`:`#374151`,i||`·`)}).join(``),o=n[e]||0;return`<tr class="u-bdb-1-solid-111827">
<td class="u-p-6-8-6-0 u-t1 u-b6 u-nw u-fs12">${t[e]?.name||e}</td>
${i}
<td class="u-ta-center u-p-6-4 u-mono u-fs12 u-t4">${r}${o?`/${o}`:``}</td>
</tr>`}).join(``)}
</tbody>
</table></div>
<div class="u-fs11 u-t4">Mon–Today = actual trains given · <span class="u-info">~</span> future columns = live projection, recalculated every refresh · Edit targets in <strong>Manual Schedule</strong> tab</div>`}else{let n=I.getRotation(),r=new Set(I.runningSales().filter(e=>e.active!==!1&&!e.includeInRotation).map(e=>e.buyerEmpId)),i=j.filter(e=>!A.has(e)&&!r.has(e)&&x(e)),a=I.rotationScores(i),o=i.map(e=>({
id:e,name:t[e]?.name||e,actual:a[e]||0,expected:0,totalEff:t[e]?.effectiveness?.total||t[e]?.effectiveness?.working_stats||0})),s=I.runningSales().filter(e=>e.active!==!1&&(e.dailyReservation||0)>0&&t[e.buyerEmpId]),c={};s.forEach(e=>{c[e.id]=Math.max(0,e.totalTrains-(g[e.buyerEmpId]||[]).filter(t=>t.date>=e.startDate).length-(e.doneAdjust||0))});let u=Array.from({length:7},()=>{let e={};return s.forEach(t=>{
let n=Math.min(t.dailyReservation||0,c[t.id]||0);e[t.buyerEmpId]=(e[t.buyerEmpId]||0)+n,c[t.id]=Math.max(0,(c[t.id]||0)-n)}),e}),d=o.length;if(!d&&!s.length)P+=`<div class="tcm-notice">No active employees or contracts to simulate.</div>`;else{let r=T,i={};o.forEach(e=>{i[e.id]=a[e.id]||0});let c=[],f={};l===`priority`&&o.forEach(t=>{let n=e.employees[t.id];if(!n){f[t.id]=999;return}let r=n.effectiveness?.working_stats||0,
i=n.effectiveness?.total||r,a=Y.positions(e.typeName),o=a?q.resolve(n.position,a):null;if(o){let e=o.data,a={man:`manual_labor`,int:`intelligence`,end:`endurance`},s=K.trainsToNextTier(r,n[a[e.primary]]||0,e.priReq,n[a[e.secondary]]||0,e.secReq,i,e.priGain,e.secGain);f[t.id]=s?s.trains:999}else{let e=[50,100,150,200].find(e=>e>i);f[t.id]=e?Math.ceil((e-i)/37):999}});let p=I.getTrainedInWindow(h,h+864e5).length;
for(let e=de;e<=de+6;e++){let t=X(e).toISOString().slice(0,10),n=e===0,s=e<0,u={};o.forEach(e=>{u[e.id]=0});let d=n&&m!==null&&(m>0||p>0)?m:r;if(l===`priority`){let e=e=>{let t=(f[e]||999)-((i[e]||0)-(a[e]||0));return t<=0?999:t},r=[...o].sort((t,n)=>e(t.id)-e(n.id)||(f[t.id]||999)-(f[n.id]||999)),s=n&&m!==null?Math.max(0,d):Math.max(0,d-o.reduce((e,n)=>e+v(g[n.id],e=>e.ts&&e.date===t),0)),c=Math.min(s>0?s<5?1:2:0,
r.length),l=c>0?Math.floor(s/c):0,p=c>0?s%c:0;r.forEach((e,t)=>{u[e.id]=t<c?l+ +(t<p):0})}else for(let e=0;e<d;e++)o.sort((e,t)=>(i[e.id]||0)+u[e.id]-(e.expected||0)-((i[t.id]||0)+u[t.id]-(t.expected||0))||(e.totalEff||0)-(t.totalEff||0)),o.length>0&&(u[o[0].id]+=1);let _={};if(n||s)for(let t of I.getTrainedInWindow(h+e*864e5,h+(e+1)*864e5))_[t.empId]=(_[t.empId]||0)+1;s||o.forEach(e=>{i[e.id]+=u[e.id]}
),c.push({dateStr:t,d:e,isToday:n,isPast:s,isFuture:!s&&!n,plannedMap:u,actualCounts:_})}let y=o.map(e=>e.actual),b=y.length?Math.max(0,Math.max(...y)-Math.min(...y)):0,x=Math.max(0,Math.min(100,Math.round(100-b*2)));P+=`<div class="u-jc-space-between u-ai-center u-mb-10" style="display:flex;">
<span class="u-fs12 u-t3">${r} trains/day · ${d} employees</span>
<span style="font-size:13px;font-weight:700;color:${x>=80?`#4ade80`:x>=50?`#f59e0b`:`#ef4444`};">Fairness: ${x}%</span>
</div>`;let S=I.getSettings().settlingInDays??3;P+=`<div class="u-ovx-auto u-mb-16">
<table class="u-w-100p u-bc-collapse u-fs12">
<thead><tr>
<th class="u-ta-left u-p-5-8-5-0 u-t3 u-fs11 u-b7 u-tt-uppercase u-ls-0_06em u-bdb-2-solid-1f2937 u-nw">Employee</th>
${c.map(e=>fe(`40px`,e.isToday?`#4ade80`:`#9ca3af`,e.isToday?`#4ade80`:`#1f2937`,`white-space:nowrap;`,X(e.d).toLocaleDateString(`en-US`,{weekday:`short`}),X(e.d).toLocaleDateString(`en-US`,{month:`numeric`,day:`numeric`}))).join(``)}
</tr></thead>
<tbody>
${s.map(e=>`<tr class="u-bdb-1-solid-111827 u-bg-rgba-245-158-11-0_04">
<td class="u-p-6-8-6-0 u-warn u-b7 u-nw u-fs12">
${t[e.buyerEmpId]?.name||e.buyerName} <span class="u-fs9 u-bg-rgba-245-158-11-0_15 u-warn u-bd-1-solid-rgba-245-158-11-0_3 u-rad-2 u-p-1-4">CONTRACT</span>
</td>
${u.map(t=>{let n=t[e.buyerEmpId]||0;return pe(n>0?`#f59e0b`:`#374151`,n>0?`×`+n:``)}).join(``)}
</tr>`).join(``)}
${[...o].sort((e,t)=>e.name.localeCompare(t.name)).map(e=>`
<tr class="u-bdb-1-solid-111827">
<td class="u-p-6-8-6-0 u-t1 u-b6 u-nw u-fs12">${e.name}</td>
${c.map(t=>{let r=t.plannedMap[e.id]||0,i=t.isToday||t.isPast,a=i&&t.actualCounts[e.id]||0,o=i&&a>0&&(r===0||a>=r),s=i&&a>0&&r>0&&a<r,c=t.isPast&&a===0&&r>0,l=n.joinDates&&n.joinDates[e.id]||n.startDate||_,u=t.isPast&&I.daysSinceStart(l)<=S&&new Date(t.dateStr+`T00:00:00Z`)<new Date(l+`T00:00:00Z`),d=u?`~`:o?a>1?`×${a}`:`✓`:s?`${a}/${r}`:c?`0/${r}`:r>0?`×${r}`:``,f=u?`#4b5563`:o?`#4ade80`:s?`#f59e0b`:c?`#ef4444`:r>0?t.isFuture?`#9ca3af`:`#f3f4f6`:`#374151`,
p=u?`transparent`:o?`rgba(74,222,128,0.08)`:s?`rgba(245,158,11,0.06)`:c?`rgba(239,68,68,0.06)`:r>0&&t.isFuture?`rgba(96,165,250,0.05)`:`transparent`;return pe(f,d,o||a>0||r>0?`700`:`400`,`background:${p};`)}).join(``)}
</tr>`).join(``)}
</tbody>
</table>
</div>`}}ce===null&&(ce=P.length),I.getRotation();let me=new Set(I.runningSales().filter(e=>e.active!==!1&&!e.includeInRotation).map(e=>e.buyerEmpId)),Z=j.filter(e=>!A.has(e)&&!me.has(e)&&x(e));if(Z.length){let e={},n=I.rotationScores(Z,e),r=Z.map(e=>({id:e,name:t[e]?.name||e})),i=r.length>0?r.reduce((e,t)=>e+(n[t.id]||0),0)/r.length:0,a=r.map(t=>({id:t.id,name:t.name,debt:i-(n[t.id]||0),counted:n[t.id]||0,
...e[t.id]||{trained:0,bought:0,start:0}})).sort((e,t)=>t.debt-e.debt),o=Math.round(i);P+=`<div class="tcm-section-label">Training Balance</div>`;let s=l===`rotational`,c=`grid-template-columns:minmax(0,1.5fr) minmax(0,0.75fr) minmax(0,0.75fr) minmax(0,0.75fr) minmax(0,0.8fr) minmax(0,1fr)${s?` 30px`:``};`;P+=`<div class="tcm-pl"><div class="tcm-pl-pos u-mb-10"><div class="tcm-pl-head"><b>Who is owed trains</b><span class="tcm-pl-avg">Owed people train first</span></div>
<div class="tcm-pl-row tcm-pl-th tcm-bal" style="${c}"><span>Employee</span><span title="Trains since they started counting">Trained</span><span title="Trains bought through a train contract do not count">Bought</span><span title="Joined or reset after the cycle start: they began at the average of that day">Start</span><span>Counted</span><span>Status</span>${s?`<span></span>`:``}</div>`,a.forEach(e=>{
let t=Math.round(e.counted),n=t-e.trained+e.bought,r=Math.abs(o-t),i=r>=1&&o>t?`<span class="tcm-pl-fill short">Owed ${r}</span>`:r>=1?`<span class="tcm-pl-fill extra">Ahead ${r}</span>`:`<span class="tcm-pl-fill ok">Even</span>`;P+=`<div class="tcm-pl-row tcm-bal" style="${c}"><span>${E.esc(e.name)}</span>
<span>${e.trained}</span>
<span class="dim">${e.bought?`−`+e.bought:`0`}</span>
<span class="dim">${n>0?`+`+n:`0`}</span>
<span><b>${t}</b></span>
<span>${i}</span>${s?`<span><button class="tcm-reset-debt-btn u-bg-rgba-167-139-250-0_08 u-bd-1-solid-rgba-167-139-250-0_3 u-vio u-rad-3 u-p-1-5 u-cur-pointer u-fs10" data-id="${e.id}" data-name="${E.esc(e.name)}" title="Reset this employee's rotation debt to even">⚖</button></span>`:``}</div>`}),P+=`<p class="tcm-pl-pad u-m-0 u-fs11 dim">Trained − Bought + Start = Counted. Average counted: <b>${o}</b>. Owed means that many trains under the average. <b>Bought</b>: trains from a train contract, they do not count. <b>Start</b>: joined or reset after the cycle start, so they began at the average of that day instead of 0.</p>`,
P+=`</div></div>`}P=P.slice(0,o)+P.slice(se,ce)+P.slice(o,se)+P.slice(ce)}else if(u===`history`){let e=c.historyEmpSel||``,n=Object.entries(t||{}).filter(([e,t])=>t.position!==`Director`&&String(e)!==String(a||``)).map(([e,t])=>`<option value="${e}">${t.name}</option>`).join(``);P+=`<div class="u-bg-0a0e14 u-bd-1-solid-rgba-74-222-128-0_2 u-rad-6 u-p-10-14 u-mb-10">
<div class="u-fs11 u-b7 u-t4 u-tt-uppercase u-ls-0_08em u-mb-8">Backdate a Train</div>
<div class="u-fs11 u-t5 u-mb-7">Manually log a train that was already done but not recorded. Does not trigger a real train — logging only.</div>
<div class="u-gap-8 u-ai-center u-fw-wrap" style="display:flex;">
<select id="tcm-backdate-emp" class="tcm-input u-f-1 u-minw-120"><option value="">— Employee —</option>${n}</select>
<input type="date" id="tcm-backdate-date" class="tcm-input u-w-140" value="${_}" max="${_}" />
<input type="number" id="tcm-backdate-count" class="tcm-input u-w-58 u-ta-center" value="1" min="1" max="10" title="Number of trains to log on this date" />
<button class="tcm-btn green u-fs12 u-p-4-12" id="tcm-backdate-submit">+ Log Train</button>
</div>
<div id="tcm-backdate-feedback" class="u-fs11 u-mt-5 u-minh-16"></div>
</div>`;let r={today:`Today`,yesterday:`Yesterday`,week:`Last 7 days`,month:`Last 30 days`,year:`This Year`,all:`All Time`};P+=`<div class="tcm-filter-bar">${Object.entries({today:`Today`,yesterday:`Yesterday`,week:`Last 7d`,month:`Last 30d`,year:`This Year`,all:`All Time`}).map(([e,t])=>`
<button class="tcm-filter-btn ${d===e?`active`:``}" data-filter="${e}">${t}</button>`).join(``)}
</div>`;let i=c.historyShowFormer!==!1;P+=`<div class="u-ai-center u-gap-8 u-mb-10 u-p-6-10 u-bg-0a0e14 u-bd-1-solid-1f2937 u-rad-5" style="display:flex;">
<label class="u-ai-center u-gap-6 u-cur-pointer u-fs12 u-t1" style="display:flex;">
<input type="checkbox" id="tcm-history-show-former" ${i?`checked`:``} class="u-acc-4ade80 u-w-14 u-h-14" />
Include employees who have left the company
</label>
</div>`;let o=e=>I.shiftDate(_,-e),s={today:_,yesterday:o(1)}[d]||null,l={week:o(7),month:o(30),year:_.slice(0,4)+`-01-01`}[d]||null,u=s?I.getTrainedOnDate(s).map(e=>({empId:e.empId,name:e.name||t[e.empId]?.name||e.empId,isFormer:!t[e.empId],count:1,lastTrained:s,position:e.pos||``})):Object.entries(I.getTrainSummary(l)).map(([e,n])=>({empId:e,name:t[e]?.name||n.name||e,isFormer:!t[e],count:n.count,
lastTrained:n.lastTrained,position:n.lastTrainedPosition||``})).sort((e,t)=>(t.lastTrained||``).localeCompare(e.lastTrained||``));i||(u=u.filter(e=>!e.isFormer));let f=u.reduce((e,t)=>Math.max(e,t.count),1),p=e=>e?` <span class="u-fs10 u-warn u-b7">Former employee</span>`:``,m=`${u.length} employee${u.length===1?``:`s`}`;if(!u.length)P+=`<div class="tcm-notice">No training records for this period. Trains are auto-imported from the API on every refresh.</div>`;
else{let n=[...u].sort((e,t)=>(e.name||``).localeCompare(t.name||``)).map(t=>`<option value="${t.empId}" ${t.empId===e?`selected`:``}>${t.name}${t.isFormer?` — Former employee`:``}</option>`).join(``),i=u.reduce((e,t)=>e+t.count,0);if(P+=`<div class="u-jc-space-between u-ai-center u-mb-6 u-gap-6 u-fw-wrap" style="display:flex;">
<span class="u-fs11 u-t4">${m}</span>
<div class="u-gap-6 u-ai-center u-fw-wrap" style="display:flex;">
<select id="tcm-export-emp-select" class="u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-4 u-t1 u-p-3-6 u-fs11"><option value="">All employees</option>${n}</select>
<button class="tcm-btn u-fs11 u-p-3-8" id="tcm-export-csv">↓ Export Summary</button>
<button class="tcm-btn green u-fs11 u-p-3-8" id="tcm-export-daily-csv">↓ Export Daily</button>
</div>
</div>
<div class="u-ai-center u-gap-10 u-p-8-12 u-mb-8 u-bg-0a0e14 u-bd-1-solid-rgba-74-222-128-0_2 u-rad-5" style="display:flex;">
<span class="u-fs11 u-b7 u-t4 u-tt-uppercase u-ls-0_06em">${r[d]||d}</span>
<span class="u-fs11 u-t5">·</span>
<span class="u-fs22 u-b8 u-ok u-mono">${i}</span>
<span class="u-fs12 u-t3">total train${i===1?``:`s`}</span>
<span class="u-fs11 u-t5">·</span>
<span class="u-fs12 u-t4">${m}</span>
</div>`,e){let n=(g[e]||[]).filter(e=>s?e.date===s:!l||e.date>=l),r={},i={},a={};for(let e of I.uniqTrains(n))r[e.date]=(r[e.date]||0)+1,e.pos&&(e.ts||0)>=(a[e.date]||0)&&(i[e.date]=e.pos,a[e.date]=e.ts||0);let o=Object.entries(r).sort(([e],[t])=>t.localeCompare(e)),c=u.find(t=>t.empId===e),d=c?.name||t[e]?.name||n.find(e=>e.name)?.name||e;P+=`<div class="u-fs13 u-b7 u-ok u-mb-8 u-p-6-10 u-bg-rgba-74-222-128-0_06 u-bd-1-solid-rgba-74-222-128-0_2 u-rad-4">
${d}${p(c?c.isFormer:!t[e])} — ${o.reduce((e,[,t])=>e+t,0)} trains in period</div>`,o.length?P+=`<table class="tcm-train-log"><thead><tr>
<th>Date</th><th class="u-ta-center">Trains</th><th>Train Position</th>
</tr></thead><tbody>${o.map(([e,t])=>`<tr><td>${e}</td><td class="u-ta-center"><span class="${t>=3?`count-high`:t>=2?`count-mid`:`count-low`}">${t}</span></td><td>${i[e]||`—`}</td></tr>`).join(``)}</tbody></table>`:P+=`<div class="tcm-notice">No training records for this employee in the selected period.</div>`}else{P+=`<table class="tcm-train-log"><thead><tr>
<th>Employee</th><th>Trains</th><th>Last Trained</th><th>Last Trained Position</th>
</tr></thead><tbody>${u.map(e=>{let t=e.count/f;return`<tr><td>${e.name}${p(e.isFormer)}</td><td><span class="${t>=.7?`count-high`:t>=.3?`count-mid`:`count-low`}">${e.count}</span></td><td>${e.lastTrained||`—`}</td><td>${e.position||`—`}</td></tr>`}).join(``)}</tbody></table>`;let e=new Set(u.map(e=>e.empId)),n=j.filter(t=>!e.has(t)).map(e=>t[e]?.name||e);n.length&&d!==`today`&&(P+=`<div class="tcm-warn-box u-mt-8">Not trained in period: <strong>${n.join(`, `)}</strong></div>`)}
}}if(u===`calendar`){let e=g,n=new Date(I.trainToday()+`T12:00:00`),r=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`,i=r(n),a=c.calendarSelectedDay||``,o=new Date(n);o.setDate(n.getDate()+1-(n.getDay()||7));let s=o.toISOString().slice(0,10),l=i.slice(0,8)+`01`,u=0,d=0,f=0,p={};for(let[n,r]of Object.entries(I.trainsByDate(e)))p[n]=r.map(e=>({
empId:e.empId,name:e.name||t[e.empId]?.name||e.empId,ts:e.ts})),f+=r.length,n>=s&&(u+=r.length),n>=l&&(d+=r.length);let m={};if(c.templateModeEnabled&&w>0)for(let e=1;e<=14;e++){let t=new Date(n);t.setDate(n.getDate()+e),m[t.toISOString().slice(0,10)]=w}let h=Object.values(e).flatMap(e=>e.filter(e=>e.ts).map(e=>e.date)).filter(Boolean).reduce((e,t)=>t<e?t:e,i),_=Math.min(12,Math.max(1,Math.ceil((new Date(i)-new Date(h))/6048e5)+1)),
v=Math.min(_,c.calendarWeeksBack||5),y=v*7,b=Array.from({length:_},(e,t)=>t+1).map(e=>`<option value="${e}" ${e===v?`selected`:``}>${e} week${e>1?`s`:``}</option>`).join(``),x=I.getTrainLogSyncError();x&&(P+=`<div class="tcm-warn-box u-mb-10">⚠ Training log sync failed: ${x} — trains will be missing from this calendar until this is resolved.</div>`),P+=`
<div class="u-gtc-repeat-4-1fr u-gap-6 u-mb-12" style="display:grid;">${[[`This Week`,`u-ok`,u],[`This Month`,`u-ok`,d],[`All Time`,`u-t0`,f],[`Employees`,`u-t0`,j.length]].map(([e,t,n])=>`
<div class="u-bg-111827 u-bd-1-solid-1f2937 u-rad-5 u-p-8 u-ta-center">
<div class="u-fs9 u-t4 u-tt-uppercase u-ls-0_06em u-mb-3">${e}</div>
<div class="u-fs20 u-b8 ${t} u-mono">${n}</div>
</div>`).join(``)}
</div>`,P+=`
<div class="u-jc-space-between u-ai-center u-mb-8 u-fw-wrap u-gap-6" style="display:flex;">
<div class="u-ai-center u-gap-8" style="display:flex;">
<span class="u-fs10 u-b7 u-t4 u-tt-uppercase u-ls-0_06em">LAST ${v} WEEK${v>1?`S`:``} · NEXT 2 WEEKS</span>
<select id="tcm-cal-weeks" class="u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-2-5 u-fs10">${b}</select>
</div>
<div class="u-gap-10 u-fs10 u-t3" style="display:flex;">
<span><span class="u-w-10 u-h-10 u-bg-4ade80 u-rad-2 u-mr-3 u-va-middle" style="display:inline-block;"></span>LOGGED</span>
<span><span class="u-w-10 u-h-10 u-bd-1-solid-60a5fa u-rad-2 u-mr-3 u-va-middle" style="display:inline-block;"></span>SCHEDULED</span>
</div>
</div>`,P+=`<div class="u-gtc-repeat-7-1fr u-gap-2 u-mb-10" style="display:grid;">${[`SUN`,`MON`,`TUE`,`WED`,`THU`,`FRI`,`SAT`].map(e=>`<div class="u-ta-center u-p-3-1 u-fs9 u-b7 u-t4 u-tt-uppercase">${e}</div>`).join(``)}`;let S=new Date(n);S.setDate(n.getDate()-y),S.setDate(S.getDate()-S.getDay());let C=new Date(n);for(C.setDate(n.getDate()+14),C.setDate(C.getDate()+(6-C.getDay()));S<=C;S.setDate(S.getDate()+1)){
let e=r(S),t=e===i,n=(p[e]||[]).length,o=e>i&&m[e]||0,s=`transparent`,c=`1px solid transparent`,l=`#374151`;n>0?(s=`rgba(74,222,128,0.18)`,c=`1px solid rgba(74,222,128,0.5)`,l=`#4ade80`):o>0&&(c=`1px solid rgba(96,165,250,0.55)`,l=`#60a5fa`),t&&(c=`2px solid #4ade80`,l=`#4ade80`),e===a&&(s=`rgba(74,222,128,0.25)`,c=`2px solid #4ade80`),P+=`<div class="tcm-cal-day" data-date="${e}"
style="cursor:pointer;text-align:center;padding:4px 1px;border-radius:4px;
background:${s};border:${c};min-height:36px;
display:flex;flex-direction:column;align-items:center;justify-content:center;
transition:background 0.1s;">
<div style="font-size:10px;color:${l};font-weight:${t?`800`:`400`};">${S.getDate()}</div>
${n>0?`<div style="font-size:12px;font-weight:800;color:#4ade80;font-family:'JetBrains Mono',monospace;line-height:1;">${n}</div>`:o>0?`<div class="u-fs10 u-info u-mono u-lh-1">×${o}</div>`:``}
</div>`}if(P+=`</div>`,a){let e=p[a]||[],n=m[a]||0,r=new Date(a+`T00:00:00Z`).toLocaleDateString(`en-US`,{weekday:`long`,month:`long`,day:`numeric`,year:`numeric`,timeZone:`UTC`});if(P+=`<div class="u-bg-111827 u-bd-1-solid-1f2937 u-rad-6 u-p-12 u-mb-10">
<div class="u-jc-space-between u-ai-center u-mb-10" style="display:flex;">
<strong class="u-ok u-fs13">${r}</strong>
<button id="tcm-cal-close" class="tcm-btn u-fs11 u-p-2-8">✕</button>
</div>`,a<=i){if(e.length>0){let n={},r=I.shiftDate(a,-1),i=e=>+e.slice(8,10)+`/`+ +e.slice(5,7);e.forEach(e=>{n[e.empId]||(n[e.empId]={name:e.name||t[e.empId]?.name||e.empId,cnt:0,moved:0}),n[e.empId].cnt++,new Date(e.ts).toISOString().slice(0,10)<a&&n[e.empId].moved++}),P+=`<div class="u-fs11 u-t3 u-mb-6">${e.length} train${e.length===1?``:`s`} logged${I.resetAt(r).src===`fallback`?` <span class="u-fs10 u-t3 u-bd-1-solid-374151 u-rad-3 u-p-1-7">reset not seen, 18:00 used</span>`:``}</div>`,
Object.entries(n).forEach(([e,t])=>{P+=`<div class="u-jc-space-between u-ai-center u-p-4-0 u-bdb-1-solid-1f2937" style="display:flex;">
<span class="u-fs13 u-t1 u-b6">✓ ${t.name}${t.moved?` <span class="u-fs10 u-warn u-bd-1-solid-rgba-245-158-11-0_3 u-rad-3 u-p-1-7" title="Done after the ${i(r)} reset, so it counts for ${i(a)}">↪ ${t.moved>1?t.moved+` `:``}after reset</span>`:``}</span>
<span class="u-ai-center u-gap-6" style="display:flex;">
<span class="u-mono u-fs13 u-ok u-b7">×${t.cnt}</span>
<button class="tcm-cal-remove-train u-bg-rgba-239-68-68-0_1 u-bd-1-solid-rgba-239-68-68-0_3 u-bad u-rad-3 u-p-1-7 u-cur-pointer u-fs11" data-empid="${e}" data-date="${a}" data-count="${t.cnt}">✕ Remove</button>
</span>
</div>`})}else P+=`<div class="u-fs12 u-t4 u-mb-6">No trains logged on this day.</div>`;P+=`<div class="u-mt-10 u-pt-8 u-bdt-1-solid-1f2937">
<div class="u-fs10 u-b7 u-t4 u-tt-uppercase u-ls-0_06em u-mb-6">+ Add Entry</div>
<div class="u-gap-6 u-ai-center u-fw-wrap" style="display:flex;">
<select id="tcm-cal-add-emp" class="tcm-input u-f-1 u-minw-120 u-fs12"><option value="">— Employee —</option>${j.map(e=>`<option value="${e}">${t[e]?.name||e}</option>`).join(``)}</select>
<input type="number" id="tcm-cal-add-count" value="1" min="1" max="10" class="tcm-input u-w-52 u-fs12 u-ta-center" title="Number of trains" />
<button id="tcm-cal-add-btn" class="tcm-btn green u-fs11 u-p-4-10">+ Add</button>
</div>
<div id="tcm-cal-add-feedback" class="u-fs11 u-mt-4 u-minh-14"></div>
</div>`}else P+=n>0?`<div class="u-fs12 u-info">📅 ${n} train${n===1?``:`s`} scheduled (from Manual Schedule template)</div>`:`<div class="u-fs12 u-t4">No trains scheduled. Set up a schedule in Manual Schedule tab.</div>`;P+=`</div>`}P+=`<div class="u-jc-space-between u-ai-center u-mt-4" style="display:flex;">
<span class="u-fs11 u-t4">Click any day to view or add entries.</span>
<button id="tcm-cal-clear-all" class="tcm-btn red u-fs11 u-p-3-8">Clear All Logs</button>
</div>`}if(u===`schedule`){let n=I.getWeeklyTargets();I.getRotation();let r=I.trainExclSet(t),i=p*7,a=Math.max(0,b-w),o=i+a,s=j.filter(e=>(n[e]||0)===0&&!r.has(e)),l=j.reduce((e,t)=>e+(n[t]||0),0),u=l>i?`#ef4444`:l===i?`#4ade80`:`#f59e0b`,d=I.computeTodayPlan(t,e.directorId,D),f=e=>t[e]?.name||e;if(P+=`
<div class="tcm-notice u-fs11">
Set each employee's <strong>weekly trains target</strong>, or leave at <strong>0</strong> to place them in the <span class="u-warn">auto-rotating pool</span>.
<strong>No grid to manage</strong> — the script recalculates each day's real plan live from these targets plus everyone's rotation debt.
Fixed employees are paced evenly (~${p}/7 per day); pool employees fill the remaining slots by debt order, lowest trains-ever goes first.
Budget: <strong>${o}</strong> trains/week (${p}/day × 7${a>0?` + <span class="u-warn">${a} stacked</span>`:``}).
</div>`,s.length>0){let e=I.rotationScores(s),t=[...s].sort((t,n)=>(e[t]||0)-(e[n]||0));P+=`<div class="u-bg-rgba-245-158-11-0_06 u-bd-1-solid-rgba-245-158-11-0_25 u-rad-5 u-p-7-12 u-mb-8">
<span class="u-warn u-b7">↻ Rotating pool (${s.length}):</span>
<span class="u-t3"> ${s.map(f).join(`, `)}</span>
<span class="u-info"> · Next up (by debt): ${t.slice(0,4).map(f).join(` → `)}${s.length>4?`…`:``}</span>
</div>`}P+=`<div class="u-ai-center u-gap-10 u-mb-12 u-p-8-12 u-bg-111827 u-bd-1-solid-1f2937 u-rad-4 u-fw-wrap" style="display:flex;">
<label class="u-ai-center u-gap-6 u-cur-pointer" style="display:flex;">
<input type="checkbox" id="tcm-tmpl-enabled" ${c.templateModeEnabled?`checked`:``} class="u-acc-4ade80 u-w-14 u-h-14" />
<span style="font-size:13px;font-weight:700;color:${c.templateModeEnabled?`#4ade80`:`#9ca3af`};">Manual Mode ${c.templateModeEnabled?`ON`:`OFF`}</span>
</label>
</div>`,P+=`<div class="u-bg-0a0e14 u-bd-1-solid-1f2937 u-rad-6 u-p-10-14 u-mb-12">
<div class="u-jc-space-between u-ai-center u-mb-6 u-fw-wrap u-gap-4" style="display:flex;">
<span class="u-fs12 u-b7 u-t3">Weekly Budget</span>
<span id="tcm-weekly-total-display" style="font-family:'JetBrains Mono',monospace;font-size:15px;font-weight:800;color:${u};">${l} / ${i}</span>
</div>
<div class="u-h-6 u-bg-1f2937 u-rad-3 u-ov-hidden">
<div id="tcm-weekly-bar" style="height:100%;width:${Math.min(100,Math.round(l/Math.max(1,i)*100))}%;background:${u};border-radius:3px;transition:width 0.2s;"></div>
</div>
<div class="u-fs11 u-t4 u-mt-4">${i-l} remaining for pool rotation · ${p}/day × 7 = ${i} total</div>
</div>`,P+=`<div id="tcm-weekly-emp-list" class="u-mb-10">${j.map(e=>{let t=n[e]||0,r=d.planned[e]||0,a=i>0?Math.min(100,Math.round(t/i*100)):0;return`<div class="u-ai-center u-gap-8 u-mb-7 u-fw-wrap" style="display:flex;">
<span class="u-minw-100 u-maxw-120 u-fs12 u-b6 u-t1 u-nw u-ov-hidden u-tov-ellipsis" title="${f(e)}">${f(e)}</span>
<input type="number" min="0" max="${i}" value="${t}" class="tcm-weekly-input u-w-58 u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-3 u-t1 u-p-4-6 u-fs13 u-ta-center u-mono u-ol-none" data-empid="${e}" />
<span class="u-fs11 u-t4 u-minw-58">${(t/7).toFixed(1)}/day avg${r>0?`<span style="font-size:10px;color:${d.fixedIds.includes(e)?`#4ade80`:`#f59e0b`};margin-left:4px;">▸ ${r} today</span>`:``}</span>
<div class="u-f-1 u-h-5 u-bg-1f2937 u-rad-3 u-minw-40 u-ov-hidden">
<div style="width:${a}%;height:100%;background:#4ade80;border-radius:3px;"></div>
</div>
</div>`}).join(``)}</div>`;let m=I.getManualScheduleLog(),h=Object.keys(m).sort((e,t)=>t.localeCompare(e)),y=h.slice(0,60).map(e=>{let t=m[e]||{};if(Object.values(t).reduce((e,t)=>e+(t||0),0)===0)return null;let n=Object.entries(t).filter(([,e])=>e>0).map(([t,n])=>{let r=v(g[t],t=>t.date===e&&t.ts);return`<span style="display:inline-block;margin:1px 4px 1px 0;font-size:11px;color:${r>=n?`#4ade80`:r>0?`#f59e0b`:e<_?`#ef4444`:`#9ca3af`};">${f(t)}: ${r}/${n}</span>`}
).join(``);return`<tr class="u-bdb-1-solid-111827">
<td style="padding:5px 8px 5px 0;color:${e===_?`#4ade80`:`#e5e7eb`};font-weight:${e===_?`700`:`600`};white-space:nowrap;vertical-align:top;">${e}${e===_?` ◀ today`:``}</td>
<td class="u-p-5-4">${n}</td>
</tr>`}).filter(Boolean).join(``);P+=`<div class="u-gap-6 u-fw-wrap u-mt-4" style="display:flex;">
<button class="tcm-btn green" id="tcm-weekly-apply">💾 Save Targets</button>
<button class="tcm-btn amber" id="tcm-weekly-even">⚖ Distribute Evenly</button>
<button class="tcm-btn" id="tcm-weekly-preview-next">👁 Preview Today's Plan</button>
<button class="tcm-btn" id="tcm-weekly-reset-queue">↺ Reset Rotation</button>
<button class="tcm-btn red" id="tcm-weekly-clear">Clear All</button>
</div>
<div id="tcm-weekly-preview" class="u-mt-12"></div>
<div class="u-fs11 u-t4">Budget: ${b>p?`<span class="u-warn">${b} today</span> / `:``}${p}/day base · ${o}/week total · ${M} employees</div>
${y?`<div class="tcm-section-label u-mt-14">📅 Generated Schedule Log (${Math.min(60,h.length)} days)</div>
<div class="tcm-notice u-fs11">This is the permanent dated record — every day is locked the moment it's actually generated, so this is the real history to verify against, not a guess. <span class="u-ok">Green</span> = met · <span class="u-warn">Amber</span> = partial · <span class="u-bad">Red</span> = missed.</div>
<div class="u-maxh-260 u-ovy-auto u-bd-1-solid-1f2937 u-rad-4">
<table class="u-w-100p u-bc-collapse u-fs12">
<tbody>${y}</tbody>
</table>
</div>`:``}
`}return P},_attachRotationHandlers(e){let t=I.getSettings(),n=I.trainToday(),r=e=>document.getElementById(e),i=(e,t,n)=>r(e)?.addEventListener(t,n),a=(e,t)=>document.querySelectorAll(e).forEach(t),o=()=>this._renderTab(`rotation`),s=e=>{Object.assign(t,e),I.saveSettings(t),o()},c=()=>{let e=r(`tcm-body`)?.scrollTop||0;o(),requestAnimationFrame(()=>{let t=r(`tcm-body`);t&&(t.scrollTop=e)})};if(t.templateModeEnabled&&(t.trainView||`week`)===`schedule`){
let e=I.companyWeek(I.trainToday()),t=I.get(`weekly_schedule_monday`,``);t&&t!==e&&Object.values(I.getWeeklyTargets()).some(e=>(e||0)>0)&&setTimeout(()=>{let e=r(`tcm-weekly-apply`);e&&!e.disabled&&e.click()},400)}let{employees:l,directorId:u}=e,{total:d}=X._trainBudget(e),f=e.detailed?.trains_available??null,p=f!==null&&f>d?f:d,m=d*7+Math.max(0,p-d),h=I.runningSales().filter(e=>e.active!==!1&&(e.dailyReservation||0)>0&&l[e.buyerEmpId]&&(l[e.buyerEmpId].days_in_company==null||l[e.buyerEmpId].days_in_company>=(I.getSettings().settlingInDays??3))),
g=Math.max(0,f===null?p-h.reduce((e,t)=>e+(t.dailyReservation||0),0):f-I.reservedLeft(h)),_=I.trainExclSet(l),v=Object.keys(l||{}).filter(e=>l[e].position!==`Director`&&String(e)!==String(u||``)&&!_.has(e)),y=e=>l[e]?.name||e;i(`tcm-view-week`,`click`,()=>s({trainView:`week`})),i(`tcm-view-calendar`,`click`,()=>s({trainView:`calendar`})),i(`tcm-view-history`,`click`,()=>s({trainView:`history`})),i(`tcm-view-schedule`,`click`,
()=>s({trainView:`schedule`})),i(`tcm-cal-weeks`,`change`,e=>s({calendarWeeksBack:parseInt(e.target.value)||5})),a(`.tcm-cal-day`,e=>e.addEventListener(`click`,()=>s({calendarSelectedDay:t.calendarSelectedDay===e.dataset.date?``:e.dataset.date}))),i(`tcm-cal-close`,`click`,()=>s({calendarSelectedDay:``}));let b=(t,n,i,a,s,c,l)=>{let u=r(a),d=e=>{u&&(u.textContent=e,u.style.color=`#ef4444`)};if(!t)return d(`⚠ Select an employee.`);
if(!n)return d(s);if(n>I.trainToday())return d(`⚠ Cannot log future trains.`);let f=e.employees[t]?.name||t,p=Math.floor(new Date(n+`T12:00:00Z`).getTime()/1e3);for(let n=0;n<i;n++)I.logTrained(t,f,p+n,null,e.employees[t]?.position||``);u&&(u.textContent=c(f),u.style.color=`#4ade80`),setTimeout(o,l)},x=e=>Math.max(1,Math.min(10,parseInt(r(e)?.value||`1`)||1)),S=e=>`train${e===1?``:`s`}`;i(`tcm-cal-add-btn`,`click`,
()=>{let e=x(`tcm-cal-add-count`);b(r(`tcm-cal-add-emp`)?.value,t.calendarSelectedDay,e,`tcm-cal-add-feedback`,`⚠ No date selected.`,t=>`✓ Added ${e} ${S(e)} for ${t}.`,700)}),i(`tcm-backdate-submit`,`click`,()=>{let e=x(`tcm-backdate-count`),t=r(`tcm-backdate-date`)?.value;b(r(`tcm-backdate-emp`)?.value,t,e,`tcm-backdate-feedback`,`⚠ Pick a date.`,n=>`✓ Logged ${e} ${S(e)} for ${n} on ${t}.`,800)}
),i(`tcm-cal-clear-all`,`click`,()=>{confirm(`Clear ALL training logs? This cannot be undone.`)&&(I.set(`trained_log`,{}),I.saveProcessedLogIds([]),s({calendarSelectedDay:``}))}),a(`.tcm-cal-remove-train`,t=>t.addEventListener(`click`,()=>{let n=t.dataset.empid,r=t.dataset.date,i=Math.max(1,parseInt(t.dataset.count||`1`)||1);if(!n||!r)return;let a=e.employees[n]?.name||n,s=prompt(`How many logged trains should be removed for ${a} on ${r}? (${i} logged that day)`,
i);if(s===null)return;let c=Math.max(1,Math.min(i,parseInt(s)||0));confirm(`Remove ${c} logged ${S(c)} for ${a} on ${r}? (e.g. if it was backtracked/cancelled in Torn)`)&&(I.removeTrainedEntry(n,r,c)?o():alert(`No matching train entry found to remove.`))}));let C=()=>{let e=I.getSettings().trainFilter||`week`,t=I.trainToday(),n=e=>I.shiftDate(t,-e);return{cf:e,empSel:r(`tcm-export-emp-select`)?.value||``,
showFormer:I.getSettings().historyShowFormer!==!1,exact:{today:t,yesterday:n(1)}[e]||null,since:{week:n(7),month:n(30),year:t.slice(0,4)+`-01-01`}[e]||null}};i(`tcm-export-daily-csv`,`click`,()=>{let{cf:t,empSel:n,showFormer:r,exact:i,since:a}=C(),o=I.getTrainedLog(),s=t=>e.employees[t]?.name||(o[t]||[]).find(e=>e.name)?.name||t,c=n?[n]:r?Object.keys(o):Object.keys(e.employees).filter(t=>e.employees[t].position!==`Director`&&String(t)!==String(e.directorId||``)),
l={};for(let e of c)for(let t of o[e]||[]){if(i&&t.date!==i||a&&t.date<a)continue;let n=`${e}|${t.date}`;l[n]=(l[n]||0)+1}let u=Object.entries(l).map(([e,t])=>{let[n,r]=e.split(`|`);return{name:s(n),date:r,count:t}}).sort((e,t)=>e.name.localeCompare(t.name)||e.date.localeCompare(t.date));u.length?me([[`Employee`,`Date`,`Trains`],...u.map(e=>[e.name,e.date,e.count])],`tcm_daily_trains_${n?s(n).replace(/\s+/g,`_`):`all`}_${t}.csv`):alert(`No training data for that selection.`)}
),i(`tcm-export-csv`,`click`,()=>{let{cf:t,empSel:n,showFormer:r,exact:i,since:a}=C(),o=e=>(!n||e===n)&&(r||l[e]),s=[[`Employee`,`Trains`,`Last Trained`,`Last Trained Position`]];i?I.getTrainedOnDate(i).filter(e=>o(e.empId)).forEach(e=>s.push([e.name||l[e.empId]?.name||e.empId,1,i,e.pos||``])):Object.entries(I.getTrainSummary(a)).filter(([e])=>o(e)).sort(([,e],[,t])=>(t.lastTrained||``).localeCompare(e.lastTrained||``)).forEach(([,
e])=>s.push([e.name,e.count,e.lastTrained||``,e.lastTrainedPosition||``])),me(s,`tcm_training_${n?(e.employees[n]?.name||n).replace(/\s+/g,`_`):`all`}_${t}.csv`)}),i(`tcm-tmpl-enabled`,`change`,e=>{if(t.templateModeEnabled=e.target.checked,I.saveSettings(t),e.target.checked){let e=I.getScheduleConfig();e.enabled&&(e.enabled=!1,I.saveScheduleConfig(e))}o()});let w=()=>{let e={};return a(`.tcm-weekly-input`,
t=>{e[t.dataset.empid]=Math.max(0,parseInt(t.value)||0)}),e};a(`.tcm-weekly-input`,e=>e.addEventListener(`input`,()=>{let t=Object.values(w()).reduce((e,t)=>e+t,0),n=t>m,i=n?`#ef4444`:t===m?`#4ade80`:`#f59e0b`,a=r(`tcm-weekly-total-display`),o=r(`tcm-weekly-bar`);a&&(a.textContent=`${t} / ${m}`,a.style.color=i),o&&(o.style.width=Math.min(100,Math.round(t/Math.max(1,m)*100))+`%`,o.style.background=i),
e.style.borderColor=n?`#ef4444`:`#1f2937`}));let T=(e,t)=>`<th class="${e} u-t3 u-bdb-1-solid-1f2937 u-fs11">${t}</th>`,E=(t,n,r,i,a,o)=>{let s=I.computeTodayPlan(l,e.directorId,g),c=v.filter(e=>(t[e]||0)===0&&!_.has(e)),u=0,d=v.map(e=>{let t=s.planned[e]||0;return t?(u+=t,i(e,t,s.fixedIds.includes(e))):``}).join(``),f=I.rotationScores(c);return`${n}
<div class="u-ovx-auto"><table class="u-w-100p u-bc-collapse u-fs12">
<thead><tr>${T(`u-ta-left u-p-4-6-4-0`,`Employee`)}${r}</tr></thead><tbody>${d}${a?a(u):``}</tbody></table></div>${c.length?`<div class="u-fs11 u-p-7-10 u-bg-rgba-245-158-11-0_06 u-bd-1-solid-rgba-245-158-11-0_2 u-rad-4 u-mt-6">
<span class="u-warn u-b7">↻ Pool (${c.length}):</span>
<span class="u-t3"> ${c.map(y).join(`, `)}</span><br>
<span class="u-info">Next by debt: ${[...c].sort((e,t)=>(f[e]||0)-(f[t]||0)).slice(0,4).map(y).join(` → `)}${c.length>4?`…`:``}</span>
</div>`:``}<div class="u-fs10 u-t4 u-mt-5">${o}</div>`};i(`tcm-weekly-apply`,`click`,()=>{let e=w(),t=Object.values(e).reduce((e,t)=>e+t,0);if(t>m){alert(`Total fixed weekly trains (${t}) exceeds weekly budget (${m}). Reduce or let the pool absorb the rest.`);return}I.saveWeeklyTargets(e);let i=r(`tcm-weekly-apply`);i&&(i.textContent=`✓ Targets Saved!`,setTimeout(()=>{i.textContent=`💾 Save Targets`}
,2e3));let a=r(`tcm-weekly-preview`);a&&(a.innerHTML=E(e,`<div class="u-fs11 u-b7 u-ok u-mb-6">✓ Today's Live Plan (auto-updates every refresh)</div>`,T(`u-ta-center u-p-4-6`,`Today`)+T(`u-ta-center u-p-4-6`,`Done`)+T(`u-ta-left u-p-4-6`,`Type`),(e,t,r)=>{let i=(I.getTrainedLog()[e]||[]).filter(e=>e.date===n&&e.ts).length,a=i>=t;return`<tr class="u-bdb-1-solid-111827">
<td class="u-p-5-6-5-0 u-t1 u-b6">${y(e)}</td>
<td class="u-ta-center u-p-5-6 u-mono u-b7 u-ok">${t}</td>
<td style="text-align:center;padding:5px 6px;font-family:'JetBrains Mono',monospace;font-weight:700;color:${a?`#4ade80`:`#6b7280`};">${i}${a?` ✓`:``}</td>
<td class="u-p-5-6 u-fs11">${r?`<span class="u-ok">fixed</span>`:`<span class="u-warn">pool</span>`}</td>
</tr>`},null,`No manual generation needed — the plan above recalculates live from targets + debt every API refresh.`))}),i(`tcm-weekly-preview-next`,`click`,()=>{let e=r(`tcm-weekly-preview`);if(!e)return;let t=w();I.saveWeeklyTargets(t),e.innerHTML=E(t,`<div class="u-fs11 u-b7 u-info u-mb-6">👁 Today's Live Plan Preview</div>`,T(`u-ta-center u-p-4-6`,`Trains Today`)+T(`u-ta-left u-p-4-6`,`Type`),(e,
n,r)=>`<tr class="u-bdb-1-solid-111827">
<td class="u-p-5-6-5-0 u-t1 u-b6">${y(e)}</td>
<td class="u-ta-center u-p-5-6 u-mono u-b7 u-info">${n}</td>
<td class="u-p-5-6 u-fs11">${r?`<span class="u-ok">fixed (${t[e]}/wk target)</span>`:`<span class="u-warn">pool (debt rotation)</span>`}</td>
</tr>`,e=>`<tr class="u-bdt-2-solid-1f2937 u-bg-0a0e14">
<td class="u-p-5-6-5-0 u-fs10 u-t4 u-b7 u-tt-uppercase">Total</td>
<td style="text-align:center;padding:5px 6px;font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;color:${e===g?`#60a5fa`:e>g?`#ef4444`:`#9ca3af`};">${e}</td>
<td></td>
</tr>`,`This preview reflects the actual plan that will run today. It recalculates on every API refresh automatically.`)}),i(`tcm-weekly-even`,`click`,()=>{let e=v.length;if(!e)return;let t=m<e?0:Math.floor(m/e),n=m<e?0:m-t*e;a(`.tcm-weekly-input`,(e,r)=>{e.value=t+ +(r<n),e.dispatchEvent(new Event(`input`,{bubbles:!0}))}),setTimeout(()=>{r(`tcm-weekly-apply`)?.click()},150)}),i(`tcm-weekly-reset-queue`,`click`,
()=>{confirm(`Reset rotation queue? All rotating employees will restart from the beginning of the cycle.`)&&(I.saveManualScheduleQueue({queue:[],pointer:0}),o())}),i(`tcm-weekly-clear`,`click`,()=>{confirm(`Clear all weekly targets? Everyone will go into the rotating pool.`)&&(I.saveWeeklyTargets({}),o())});let D=e=>{let t=I.getSettings();Object.assign(t,e),I.saveSettings(t),c()};[[`tcm-mode-priority`,`priority`],
[`tcm-mode-rotational`,`rotational`],[`tcm-mode-contract-rot`,`contract_rotational`]].forEach(([e,t])=>i(e,`click`,e=>{e.preventDefault(),e.stopPropagation(),D({rotationMode:t})})),i(`tcm-concentrated-toggle`,`change`,e=>D({concentratedRotation:e.target.checked})),a(`.tcm-filter-btn`,e=>e.addEventListener(`click`,()=>s({trainFilter:e.dataset.filter}))),i(`tcm-history-show-former`,`change`,e=>s({historyShowFormer:e.target.checked}
)),i(`tcm-export-emp-select`,`change`,e=>s({historyEmpSel:e.target.value})),i(`tcm-reset-rotation-btn`,`click`,()=>{confirm(`Full reset: debt history cleared and cycle restarts from today. Training logs are kept.`)&&(I.resetRotation(Object.keys(e.employees||{}).filter(t=>e.employees[t].position!==`Director`&&String(t)!==String(e.directorId||``))),o())}),i(`tcm-tp-on`,`change`,e=>{let t=I.getSettings();
t.trainProfilesOn=e.target.checked,I.saveSettings(t),o()}),a(`.tcm-tp-pri`,e=>e.addEventListener(`change`,()=>{let t=e.closest(`.tcm-tp-row`)?.querySelector(`.tcm-tp-sec`);t&&(t.disabled=!e.value,e.value&&t.value!==e.value||(t.value=``))})),i(`tcm-tp-save`,`click`,()=>{let e={};a(`.tcm-tp-row`,t=>{let n=t.querySelector(`.tcm-tp-pri`)?.value||``,r=t.querySelector(`.tcm-tp-sec`)?.value||``;n&&(e[t.dataset.id]={
pri:n,sec:r===n?``:r})}),I.saveTrainProfiles(e),o()}),i(`tcm-tp-clear`,`click`,()=>{confirm(`Clear every training stat profile?`)&&(I.saveTrainProfiles({}),o())}),a(`.tcm-reset-debt-btn`,e=>e.addEventListener(`click`,()=>{if(!confirm(`Reset ${e.dataset.name||e.dataset.id}'s rotation debt to balanced?\nFrom today they count as having the team's average number of trains, then catch up evenly with everyone else.`))return;
let t=I.getRotation();(t.resetDates=t.resetDates||{})[e.dataset.id]=I.trainToday(),I.saveRotation(t),o()})),i(`tcm-rot-start-save`,`click`,()=>{let e=r(`tcm-rot-start-date`)?.value;if(!e)return;let t=I.getRotation();t.startDate=e;for(let n of Object.keys(t.joinDates||{}))t.joinDates[n]>e&&(t.joinDates[n]=e);I.saveRotation(t);let n=r(`tcm-rot-start-save`),i=Math.ceil((Date.now()-new Date(e+`T00:00:00Z`).getTime())/864e5)+1;
(async()=>{for(;$._refreshInFlight;)await new Promise(e=>setTimeout(e,500));$._refreshInFlight=!0,n&&(n.disabled=!0,n.textContent=`Fetching trains…`);let t=0,a=null;try{let n=X.state?.employees||{},r={},a={};for(let[e,t]of Object.entries(n))r[e]=t.name,a[e]=t.position;let o=String(X.state?.profile?.ID||X.state?.profile?.id||``);t=I.importUserTrainingLog(await G.getUserTrainingLog(i,500),Object.keys(n),
r,o,a),console.log(`[TCM] Debt cycle start → ${e}: fetched ${i} days of training log, imported ${t} new trains.`)}catch(e){a=e?.msg||e?.message||String(e),console.warn(`[TCM] Debt cycle start: training log fetch failed:`,a)}finally{$._refreshInFlight=!1}o();let s=r(`tcm-rot-start-save`);s&&(s.textContent=a?`⚠ Fetch failed`:`✓ +${t} trains`,setTimeout(()=>{s.textContent=`Set`},3e3)),a&&alert(`Start date saved, but fetching older trains failed: `+a)}
)()}),a(`.tcm-exclude-btn`,e=>e.addEventListener(`click`,()=>{ue.exclude(e.dataset.id),o()})),a(`.tcm-include-btn`,t=>t.addEventListener(`click`,()=>{ue.include(t.dataset.id,Object.keys(e.employees||{})),o()})),a(`.tcm-excl-chk`,t=>t.addEventListener(`change`,()=>{t.checked?ue.exclude(t.dataset.id):ue.include(t.dataset.id,Object.keys(e.employees||{})),o()})),a(`#tcm-excl-box`,e=>e.addEventListener(`toggle`,
()=>{X._exclOpen=e.open})),a(`#tcm-excl-inactive`,e=>e.addEventListener(`change`,()=>{let t=I.getSettings();t.excludeInactive=e.checked,I.saveSettings(t),window.dispatchEvent(new Event(`tcm-settings-changed`)),o()})),a(`.tcm-mark-btn`,t=>t.addEventListener(`click`,()=>{let n=e.detailed?.trains_available??null;if(n!==null&&n<=0){alert(`No trains available in Torn right now — nothing to mark.`);return}
let r=I.trainToday();if(Object.values(I.getTrainedLog()).reduce((e,t)=>e+t.filter(e=>e.date===r&&!e.ts).length,0)>=p){alert(`Daily budget of ${p} train${p===1?``:`s`} already reached. Wait for the API to auto-detect.`);return}let i=t.dataset.id;I.logTrained(i,t.dataset.name,null,null,e.employees[i]?.position||``);let a=t.closest(`.tcm-queue-item`);if(a){let e=a.querySelector(`div[style*="flex-shrink"]`)?.querySelector(`span`);
if(e&&e.textContent.includes(`/`)){let t=e.textContent.split(`/`),n=(parseInt(t[0])||0)+1,r=parseInt(t[1])||0;e.textContent=`${n}/${r}`,n>=r&&(e.style.color=`#4ade80`,a.classList.remove(`current`),a.classList.add(`trained-today`))}t.textContent=`✓`,t.disabled=!0,t.style.opacity=`0.6`}clearTimeout(X._markRenderTimer),X._markRenderTimer=setTimeout(c,1200)})),(t.trainView||`week`)===`schedule`&&r(`tcm-weekly-preview`)?.innerHTML.trim()===``&&Object.values(I.getWeeklyTargets()).some(e=>(e||0)>0)&&setTimeout(()=>{
r(`tcm-weekly-preview-next`)?.click()},50)},_tabOptimizer(e){let{employees:t,typeName:n,directorId:r,typeInt:i}=e,a=I.getSettings().optSubTab||`optimizer`,o=`<div class="tcm-mode-toggle u-mb-12">
<button class="${a===`optimizer`?`active`:``}" id="tcm-opt-sub-optimizer">Optimizer</button>
<button class="${a===`ee_perf`?`active`:``}" id="tcm-opt-sub-eeperf">EE Performance</button>
<button class="${a===`hiring`?`active`:``}" id="tcm-opt-sub-hiring">Hiring</button>
<button class="${a===`role_planner`?`active`:``}" id="tcm-opt-sub-roleplanner">Role Planner</button>
</div>`;if(a===`ee_perf`)return o+this._tabEEPerformance(e);if(a===`hiring`)return o+this._tabHiring(e);if(a===`role_planner`)return o+this._tabRolePlanner(e);let s=Y.positions(n);if(!s)return o+`<div class="tcm-notice">No position data for this company type.</div>`;let c={man:`manual_labor`,int:`intelligence`,end:`endurance`},l=Object.keys(s).sort((e,t)=>s[t].priGain+s[t].secGain-(s[e].priGain+s[e].secGain)),
u=Object.entries(t||{}).filter(([e,t])=>t.position!==`Director`&&String(e)!==String(r||``)).sort((e,t)=>(t[1].effectiveness?.total||0)-(e[1].effectiveness?.total||0)),d=Math.round(p.OPT_MIN_FIT*100),f=I.getSettings(),m=!!f.optUseBenchmark,h=!!f.optAddBonuses,g=I.optBenchChoice(i,f.benchSameSize),_=g.cache,v=!!g.cat,y={};v&&Object.values(_.companyData).forEach(e=>{Object.values(e||{}).forEach(e=>{if(e.position===`Director`)return;
let t=q.normalize(e.position)||e.position;y[t]=(y[t]||0)+1})});let b=v?Object.keys(_.companyData).length:0,x=e=>{if(!v)return null;let t=q.normalize(e)||e;return y[t]===void 0?0:y[t]/b},S=`<div class="tcm-warn-box u-mb-8">
⚠ <strong>These are estimates only.</strong> Torn has never published an official EE formula. Numbers may differ from what the game shows.<br>
WS EE calculated per position using the script's approximation: linear(stat/req) + log2(stat/req) components, capped at ~46.5 each. Constants fitted against real reference data — still not the official Torn formula.
</div>`;if(S+=`<div class="tcm-notice u-fs11">
<div class="u-ai-center u-gap-6 u-fw-wrap" style="display:flex;">
<label style="display:flex;align-items:center;gap:6px;cursor:${v?`pointer`:`default`};${v?``:`opacity:0.5;`}">
<input type="checkbox" id="tcm-opt-use-bench" ${m?`checked`:``} ${v?``:`disabled`}/>
📊 Factor in benchmark position averages${v?` (${b} companies loaded)`:` — load benchmark data on the Benchmark tab first`}
</label>${I.optBenchSelect(g.avail,g.cat,`tcm-opt-bench-cat`)}
</div>
<label class="u-mt-6" style="display:flex;align-items:center;gap:6px;cursor:pointer;">
<input type="checkbox" id="tcm-opt-add-bon" ${h?`checked`:``}/>
➕ Add each person's bonuses (merits, settled in, manager, addiction) to every role, so the numbers match Torn's total EE
</label>
</div>`,S+=`<div class="tcm-notice u-fs11">
<span class="u-ok">◀ current position</span> · <span class="u-vio">★ best available</span> · <span class="u-t4">dim = below ${d}% stat floor</span> · numbers run <span style="color:hsl(130 70% 60%);">green</span> (their best role) to <span style="color:hsl(0 70% 60%);">red</span> (their worst)${h?` · <span class="u-info">bonuses added</span>`:``}${m&&v?` · <span class="u-info">avg = benchmark headcount quota (scaled to your headcount, drives the roster assignment)</span>`:``}
</div>`,!u.length)return o+S+`<div class="tcm-notice">No employees.</div>`;let C={};u.forEach(([e,t])=>{let n=q.resolve(t.position,s);n?.data?.special&&(C[n.data.special]=e)});let w={};u.forEach(([,e])=>{let t=q.resolve(e.position,s)?.key||e.position;s[t]&&(w[t]=(w[t]||0)+1)});let T=v?J.wsAvgByPosition(_.companyData):{},E=m&&v,D=J.plan({empList:u,positions:s,minGain:f.rosterMinGain,wsAvg:v?T:null,quotaMode:E?`bench`:`self`,
selfQuotas:w,benchShare:E?Object.fromEntries(Object.keys(s).map(e=>[e,x(e)||0])):null});if(!D.roster)return o+S+J.waitHtml(D);let O=D.roster;return u.forEach(([e,t])=>{let n=q.resolve(t.position,s)?.key||t.position,r=t.effectiveness?.total||0,i=t.effectiveness?.working_stats||0,a=r-i,o=l.map(r=>{let a=s[r],o=t[c[a.primary]]||0,l=t[c[a.secondary]]||0,u=r===n,d=u&&i?i:K.totalEff(o,a.priReq,l,a.secReq);
return{posName:r,wsEE:d,meetsFloor:o/a.priReq>=p.OPT_MIN_FIT,heldByOther:a.special&&C[a.special]&&C[a.special]!==e,avg:x(r),tier:K.eeTier(d),isCurrent:u}}),u=O.get(e),d=u?u.posName:n,f=o.filter(e=>e.meetsFloor).sort((e,t)=>t.wsEE-e.wsEE),g=f.length?f[0].wsEE:0,_=f.length?f[f.length-1].wsEE:0,y=[...o].sort((e,t)=>t.wsEE-e.wsEE).map(e=>{let t=e.posName===d,n=e.wsEE+(h?a:0),r=e.meetsFloor?`hsl(${g>_?Math.round((e.wsEE-_)/(g-_)*130):130} 70% 60%)`:`#4b5563`,
i=e.isCurrent?`<span class="u-ok">◀ </span>`:t?`<span class="u-vio">★ </span>`:``,o=e.isCurrent?`background:rgba(74,222,128,0.07);border-left:2px solid #4ade80;`:t?`background:rgba(167,139,250,0.08);border-left:2px solid #a78bfa;`:`border-left:2px solid transparent;`,s=m&&v&&e.avg!==null?` <span class="u-fs9 u-info">(avg ${e.avg.toFixed(1)})</span>`:``;return`<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:4px 8px;border-radius:4px;${o}${e.meetsFloor?``:`opacity:0.5;`}">
<span class="u-fs12" style="color:${e.isCurrent||t?`#e5e7eb`:`#9ca3af`};">${i}${e.posName}${e.meetsFloor?``:` [low]`}${s}</span>
<span style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;color:${r};white-space:nowrap;" title="WS ${e.wsEE}${h?` + bonuses `+a:``}">${n}${h&&a?` <span class="u-fs9 u-t4">(${e.wsEE}${a>0?`+`:``}${a})</span>`:``} <span class="u-fs9 u-op-0_7">T${e.tier}</span></span>
</div>`}).join(``);S+=`<div class="tcm-card u-mb-8 u-bdc-2d3d52"><div class="tcm-card-body">
<div class="u-jc-space-between u-ai-baseline u-fw-wrap u-gap-4 u-mb-4" style="display:flex;">
<span class="u-ok u-b7">${t.name}</span>
<span class="u-fs11 u-t3">${n} · API Total: <strong class="u-t1">${r}</strong> · WS: ${i} · Bonuses: <span class="u-info">+${a}</span></span>
</div>
<div class="u-fs11 u-t4 u-mono u-mb-6">
MAN: ${K.fmtNum(t.manual_labor||0)} · INT: ${K.fmtNum(t.intelligence||0)} · END: ${K.fmtNum(t.endurance||0)}
</div>
${y}
</div></div>`}),o+S},_tabProjections(e){let t=se.analysis(e);if(!t.data)return J.waitHtml(t).replace(`Building the plan`,`Working out projections`).replace(`build the plan`,`work out projections`);let n=t.data.projections||[];if(!n.length)return`<div class="tcm-notice">No projection data available.</div>`;let r={"short-term":`green`,"long-term":`amber`,"not-worth-it":`red`},i={"short-term":`Short-term`,
"long-term":`Long-term`,"not-worth-it":`Far off`};return n.map(e=>{let t=e.primary.toUpperCase(),n=e.secondary.toUpperCase(),a=e.crossesTierAt10?`<span class="tcm-badge green">↑ Tier in 10!</span>`:``,o=e.tierInfo?`<span class="tcm-badge amber">${e.tierInfo.trains} trains → T${e.tierInfo.targetTier}</span>`:``,s=[];s.push(`<span class="tcm-stat-chip">WS: ${e.wsEff}</span>`),e.management&&s.push(`<span class="tcm-stat-chip" title="Manager bonus — unconfirmed formula">Mgr: ${e.management>0?`+`:``}${e.management}${e.management>0?` ⚠`:``}</span>`),
e.merits&&s.push(`<span class="tcm-stat-chip">Merits: +${e.merits}</span>`),e.settledIn&&s.push(`<span class="tcm-stat-chip">Settled: +${e.settledIn}</span>`),e.addiction&&s.push(`<span class="tcm-stat-chip u-bad">Addiction: ${e.addiction}</span>`);let c=this._simLast?.[e.empId];return`<div class="tcm-proj">
<div class="proj-name">${e.empName} — ${e.position}</div>
<div class="u-mb-6">
<span class="tcm-stat-chip">${t}: ${K.fmtNum(e.priCurrent)} / ${K.fmtNum(e.priRequired)}</span>
<span class="tcm-stat-chip">${n}: ${K.fmtNum(e.secCurrent)} / ${K.fmtNum(e.secRequired)}</span>
</div>
<div class="tcm-row">
<span class="lbl">Total EE</span>
<span class="val">${e.currentEff} <span class="tcm-badge tier-${e.currentTier}">T${e.currentTier}</span></span>
</div>
<div class="u-m-4-0-8">${s.join(``)}</div>
<div class="tcm-row"><span class="lbl">Trains to meet req.</span><span class="val ${r[e.roiClass]}">${e.totalTrains} — ${i[e.roiClass]} ${o}</span></div>
<div class="tcm-row"><span class="lbl">After 10 trains</span><span class="val">${e.sim10Eff} EE (+${e.wsEEGain} WS) <span class="tcm-badge tier-${e.sim10Tier}">T${e.sim10Tier}</span> ${a}</span></div>
<div class="tcm-sim-row u-mt-8">
<input class="tcm-input tcm-sim-input u-w-60 u-p-4-6" type="number" min="1" max="2000" value="${c?.trains||10}" data-empid="${e.empId}" />
<button class="tcm-btn green tcm-sim-btn" data-empid="${e.empId}">Simulate</button>
<span class="u-fs11 u-t4">trains (max 2,000)</span>
<span class="tcm-sim-result" id="tcm-sim-${e.empId}">${c?.html||``}</span>
</div>
</div>`}).join(``)},_attachSimHandlers(e){document.querySelectorAll(`.tcm-sim-btn`).forEach(t=>{t.addEventListener(`click`,()=>{let n=t.dataset.empid,r=document.querySelector(`.tcm-sim-input[data-empid="${n}"]`);if(!r||!document.getElementById(`tcm-sim-${n}`))return;let i=parseInt(r.value,10);if(isNaN(i)||i<1)return;let a=Math.min(2e3,i);r.value=a;let o=e.employees?.[n];if(!o)return;let s=i>a?`<span class="u-warn u-fs11">Capped at 2,000 trains.</span><br>`:``,
c=e=>{(this._simLast=this._simLast||{})[n]={trains:a,html:e};let t=document.getElementById(`tcm-sim-${n}`);t&&(t.innerHTML=e)};c(s+`…`),se.simulate(o,e.typeName,a).then(e=>{c(e?s+`
<span class="u-fs12 u-t3 u-lh-1_6">
EE: ${e.before} → <strong class="u-ok">${e.after}</strong> (+${e.gain})
${e.crossesTier?`<span class="u-ok"> ↑ Tier!</span>`:``}<br>
${e.priLabel}: ${K.fmtNum(e.priCurrent)} → ${K.fmtNum(e.priAfter)} (+${K.fmtNum(e.priGain)})<br>
${e.secLabel}: ${K.fmtNum(e.secCurrent)} → ${K.fmtNum(e.secAfter)} (+${K.fmtNum(e.secGain)})
</span>`:s+`No data`)},e=>{c(s+`⚠ `+E.esc(e?.msg||`SCM server error`))})})})},_attachOptimizerHandlers(e){let t=e=>document.getElementById(e),n=(e,t)=>document.querySelectorAll(e).forEach(t),r=()=>this._renderTab(`optimize`),i=e=>{I.saveSettings({...I.getSettings(),...e}),r()},a=I.getSettings().optSubTab||`optimizer`;[[`optimizer`,`optimizer`],[`eeperf`,`ee_perf`],[`hiring`,`hiring`],[`roleplanner`,`role_planner`]].forEach(([e,
n])=>t(`tcm-opt-sub-`+e)?.addEventListener(`click`,()=>i({optSubTab:n}))),t(`tcm-opt-use-bench`)?.addEventListener(`change`,e=>i({optUseBenchmark:e.target.checked})),t(`tcm-opt-add-bon`)?.addEventListener(`change`,e=>i({optAddBonuses:e.target.checked})),t(`tcm-opt-bench-cat`)?.addEventListener(`change`,e=>{I.set(`opt_bench_cat`,e.target.value),r()});let o=e=>Object.keys(e).sort((t,n)=>e[n].priGain+e[n].secGain-(e[t].priGain+e[t].secGain)),
s=(e,t,n)=>t.position===`Director`||String(e)===String(n||``);if(a===`role_planner`){let{employees:i,typeName:a,directorId:c}=e,l=Y.positions(a)||{},u=o(l),d=Object.entries(i||{}).filter(([e,t])=>!s(e,t,c)).length,f=()=>I.getRolePlannerConfig(),p=e=>{I.saveRolePlannerConfig(e),r()},m=e=>parseInt(e.dataset.idx),h=(e,t,n)=>{[e.roles[t],e.roles[n]]=[e.roles[n],e.roles[t]],p(e)},g=e=>{let n=t(`tcm-rp-results`);
n&&(n.innerHTML=e)};t(`tcm-rp-add`)?.addEventListener(`click`,()=>{let e=f();(e.roles=e.roles||[]).push({posName:u[0]||``,count:1}),p(e)}),t(`tcm-rp-load-current`)?.addEventListener(`click`,()=>{let e={};Object.entries(i||{}).forEach(([t,n])=>{if(s(t,n,c))return;let r=q.normalize(n.position);(l[r]||l[n.position])&&(e[r]=(e[r]||0)+1)});let t=f();t.roles=Object.entries(e).map(([e,t])=>({posName:e,count:t}
)),p(t)}),n(`.tcm-rp-up`,e=>e.addEventListener(`click`,()=>{let t=m(e);t!==0&&h(f(),t-1,t)})),n(`.tcm-rp-dn`,e=>e.addEventListener(`click`,()=>{let t=m(e),n=f();t<n.roles.length-1&&h(n,t,t+1)})),n(`.tcm-rp-pos`,e=>e.addEventListener(`change`,()=>{let t=f();t.roles[m(e)].posName=e.value,I.saveRolePlannerConfig(t)})),n(`.tcm-rp-count`,e=>e.addEventListener(`change`,()=>{let t=f(),n=Math.max(1,Math.min(d,
parseInt(e.value)||1));t.roles[m(e)].count=n,e.value=n,I.saveRolePlannerConfig(t)})),n(`.tcm-rp-rm`,e=>e.addEventListener(`click`,()=>{let t=f();t.roles.splice(m(e),1),p(t)})),t(`tcm-rp-run`)?.addEventListener(`click`,()=>{let e=f().roles||[];if(!e.length)return g(`<div class="tcm-warn-box">Add at least one role before running.</div>`);n(`.tcm-rp-pos`,t=>{let n=m(t);n<e.length&&(e[n].posName=t.value)}
),n(`.tcm-rp-count`,t=>{let n=m(t);n<e.length&&(e[n].count=Math.max(1,parseInt(t.value)||1))}),g(J.waitHtml({}));let r=Object.fromEntries(Object.entries(i||{}).map(([e,t])=>[e,J._emp(t)]));w.call(`/v1/roster`,{op:`roles`,positions:l,employees:r,roles:e,directorId:c}).then(t=>g(X._renderRolePlannerResults(t.results,e,l,t.unassigned))).catch(e=>{let n=t(`tcm-rp-results`);n&&(n.textContent=`⚠ Could not run the Role Planner on the SCM server: `+(e?.msg||`request failed`))}
)})}if(a===`ee_perf`&&(this._attachProxyEEPerfHandlers(e,`eerank_selected_pos`,null),t(`tcm-eeperf-use-bench`)?.addEventListener(`change`,e=>i({eeUseBenchmark:e.target.checked})),t(`tcm-eeperf-bench-cat`)?.addEventListener(`change`,e=>{I.set(`opt_bench_cat`,e.target.value),r()}),t(`tcm-eeperf-calc-btn`)?.addEventListener(`click`,async e=>{let t=e.currentTarget,n=t.textContent;t.disabled=!0,t.textContent=`⏳ Calculating...`;
try{await $.refresh(!1)}catch(e){console.error(`[TCM] EE recalculate failed:`,e),t.disabled=!1,t.textContent=n}})),a===`hiring`){let n=Y.positions(e.typeName),r=(e,t,n)=>({man:e,int:t,end:n}),i=(e,t)=>{let n=e[t.primary]||0,r=e[t.secondary]||0;return{pri:n,wsEE:K.totalEff(n,t.priReq,r,t.secReq),meetsFloor:n/t.priReq>=p.OPT_MIN_FIT}},a=()=>{let e=e=>parseInt((t(e)?.value||`0`).replace(/,/g,``))||0,a=e(`tcm-hire-man`),
s=e(`tcm-hire-int`),c=e(`tcm-hire-end`),l=t(`tcm-hire-results`);if(!l||!n)return;if(a===0&&s===0&&c===0){l.innerHTML=`<div class="tcm-pl"><p class="tcm-pl-empty">Type working stats above to see their EE in each position.</p></div>`;return}let u=t(`tcm-hire-bonus-chk`)?.checked||!1,d=e=>u&&parseInt(t(e)?.value||`0`)||0,f=d(`tcm-hire-mgmt`)+d(`tcm-hire-settled`),p=`grid-template-columns:minmax(0,1fr) 92px;`,
m=o(n).map(e=>{let t=n[e],{wsEE:o,meetsFloor:l}=i(r(a,s,c),t),d=Math.min(200,o+f),m=K.eeTier(d),h=l?m===3?`#a78bfa`:m===2?`#4ade80`:`#9ca3af`:`#ef4444`,g=u&&d!==o?`<small class="u-info">${o} + ${f} bonus</small>`:``;return`<div class="tcm-pl-row" style="${p}">
<span${l?``:` class="dim"`}>${e}${l?``:` <em class="tcm-pl-tag down">below floor</em>`}
<small class="tcm-pl-req">${t.primary.toUpperCase()} ${K.fmtNum(t.priReq)} · ${t.secondary.toUpperCase()} ${K.fmtNum(t.secReq)} needed · +${t.priGain}/${t.secGain} a train</small></span>
<span style="color:${h};">${d} EE <span class="tcm-pl-tier">T${m}</span>${g}</span>
</div>`}).join(``);l.innerHTML=m?`<div class="tcm-pl"><div class="tcm-pl-pos"><div class="tcm-pl-head"><b>EE in each position</b><span class="tcm-pl-avg"><span class="u-vio">T3 purple</span> · <span class="up">T2 green</span> · T1 grey · <span class="down">red = too weak</span></span></div>
<div class="tcm-pl-row tcm-pl-th" style="${p}"><span>Position</span><span>Their EE</span></div>${m}</div></div>`:`<div class="u-t4 u-p-8">No positions available.</div>`};[`tcm-hire-man`,`tcm-hire-int`,`tcm-hire-end`].forEach(e=>t(e)?.addEventListener(`input`,e=>{E.commas(e.target,`en-US`),a()})),a(),[`tcm-hire-bonus-chk`,`tcm-hire-mgmt`,`tcm-hire-settled`].forEach(e=>{t(e)?.addEventListener(`change`,
a),t(e)?.addEventListener(`input`,a)}),t(`tcm-hire-fetch-apps`)?.addEventListener(`click`,async()=>{let a=t(`tcm-hire-fetch-apps`),o=t(`tcm-hire-apps-results`);if(!a||!o)return;let s=()=>{a.disabled=!1,a.textContent=`↺ Fetch Applicants`};a.disabled=!0,a.textContent=`…Loading`,o.innerHTML=`<span class="tcm-spin"></span> Fetching applicants…`;let c=I.extraCo()?.key||I.getCompanyKey()||I.getApiKey();if(!c)return o.textContent=`⚠ No API key set.`,
s();try{let t=await new Promise((e,t)=>GM_xmlhttpRequest({method:`GET`,url:`${p.API_BASE}/company/?selections=applications&key=${c}`,timeout:1e4,onload(n){try{let r=JSON.parse(n.responseText);r.error?t({code:r.error.code,msg:r.error.error}):e(r)}catch{t(Error(`Could not parse API response`))}},onerror(){t(Error(`Network error`))},ontimeout(){t(Error(`Request timed out`))}})),a=t.applications??t.company_applications,
l=new Set(Object.keys(e.employees||{})),u=(Array.isArray(a)?a.map(e=>[String(e.player?.id??``),e]):Object.entries(a||{})).filter(([e,t])=>!l.has(String(e))&&t.status===`active`);if(!u.length)return o.innerHTML=a==null?`<span class="u-warn">⚠ API returned no applications field. Try refreshing from the top right side of the dashboard and try again!</a></span>`:`<span class="u-t3">No current applicants.</span>`,
s();let d=new Set;Object.values(e.employees||{}).forEach(e=>{e.position!==`Director`&&(d.add(q.normalize(e.position)),d.add(e.position))});let f=new Set(Object.keys(n||{}).filter(e=>!d.has(e)&&!d.has(q.normalize(e)))),m=e=>(n[e]?.priGain||0)+(n[e]?.secGain||0),h=u.map(([e,t])=>{let a=e=>t.player?.stats?.[e]||t.stats?.[e]||t[e]||0,o=a(`manual_labor`),s=a(`intelligence`),c=a(`endurance`),l=-1,u=null,
d=!1,p=n?Object.entries(n).map(([e,t])=>{let{wsEE:n,meetsFloor:a}=i(r(o,s,c),t),p=K.eeTier(n),h=f.has(e),g=t.priGain+t.secGain;if(a&&p>=1){let t=u?m(u):-1;(!u||h&&!d||h===d&&(g>t||g===t&&n>l))&&(l=n,u=e,d=h)}return{posName:e,wsEE:n,meetsFloor:a,tier:p}}).sort((e,t)=>t.wsEE-e.wsEE):[];return{id:e,app:t,_man:o,_int:s,_end:c,bestEE:l,bestPos:u,bestEmpty:d,rows:p}}).sort((e,t)=>t.bestEmpty===e.bestEmpty?t.bestEE-e.bestEE:t.bestEmpty?1:-1),
g=[`#ef4444`,`#f59e0b`,`#4ade80`,`#60a5fa`,`#a78bfa`];o.innerHTML=`<p class="tcm-pl-note u-m-0">${u.length} applicant${u.length===1?``:`s`}, best fit first.</p>`+h.map(({id:e,app:t,_man:n,_int:r,_end:i,bestEE:a,bestPos:o,bestEmpty:s,rows:c})=>{let l=t.player?.id||t.user?.id||t.user_id||t.userID||t.player_id||e,u=t.player?.name||t.user?.name||t.name||`#${l}`,d=a>=100?`#4ade80`:a>=50?`#f59e0b`:`#ef4444`,
f=K.eeTier(a),p=c.map(e=>{let t=e.meetsFloor?g[e.tier]||`#9ca3af`:`#6b7280`;return`<span class="tcm-pl-chip" style="color:${t};background:${t}1f;">${e.posName} <strong>${e.wsEE}</strong>${e.meetsFloor?` T${e.tier}`:` low`}</span>`}).join(``);return`<div class="tcm-pl-co">
<div class="tcm-pl-cohead">
<b><a href="https://www.torn.com/profiles.php?XID=${l}" target="_blank" class="u-ok u-tdec-none">${u}</a></b><span class="dim">[${l}]</span>
${o?`<span style="margin-left:auto;color:${d};font-weight:700;">Best: ${o}${s?` <em class="tcm-pl-tag up">empty slot</em>`:``} · ${a} EE <span class="tcm-badge tier-${f}">T${f}</span></span>`:`<span class="dim" style="margin-left:auto;">No position fits (tier 0 everywhere)</span>`}
</div>
<div class="tcm-pl-note u-mt-4">MAN ${n.toLocaleString()} · INT ${r.toLocaleString()} · END ${i.toLocaleString()}</div>
<div class="tcm-pl-chips">${p}</div>
</div>`}).join(``)}catch(e){o.innerHTML=`<span class="u-bad">⚠ Failed to load applicants: ${e.msg||e.message||JSON.stringify(e)}</span>`}s()})}},_tabRolePlanner(e){let{employees:t,typeName:n,directorId:r}=e,i=Y.positions(n)||{},a=Object.keys(i).sort((e,t)=>i[t].priGain+i[t].secGain-(i[e].priGain+i[e].secGain)),o=I.getRolePlannerConfig(),s=o.mode||`priority`,c=o.roles||[],l=Object.values(t||{}).filter(e=>e.position!==`Director`&&String(Object.keys(t).find(n=>t[n]===e))!==String(r||``)).length,
u=c.reduce((e,t)=>e+(t.count||0),0);return`
<div class="tcm-notice u-fs11">
Define required headcount per role, then click <strong>Run Assignment</strong>.
<br>
<strong class="u-ok">Priority mode</strong> — top employees fill the #1 role first, then remaining employees fill #2, etc.
</div>
<div class="u-jc-space-between u-ai-center u-mb-8 u-fw-wrap u-gap-6" style="display:flex;">
<span class="u-fs12 u-t3">${l} employees &nbsp;·&nbsp; ${u} slots defined</span>
${u>l?`<span class="u-warn u-fs11 u-b7">⚠ ${u-l} more slots than employees — some will be unfilled</span>`:u===l?`<span class="u-ok u-fs11">✓ Slots match employee count</span>`:`<span class="u-t4 u-fs11">${l-u} employees unassigned</span>`}
</div>
<div id="tcm-rp-roles-list" class="u-mb-10">
${c.length===0?`<div class="tcm-notice u-t4 u-fs12 u-ta-center">No roles defined yet. Click <strong>+ Add Role</strong> or <strong>⟳ Load Current</strong>.</div>`:c.map((e,t)=>{let n=e.posName?i[e.posName]:null,r=n?`+${n.priGain} ${n.primary.toUpperCase()} / +${n.secGain} ${n.secondary.toUpperCase()}`:``;return`<div class="tcm-rp-role-row u-gap-6 u-ai-center u-p-7-0 u-bdb-1-solid-1f2937 u-fw-wrap" style="display:flex;">
${s===`priority`?`<div class="u-fd-column u-gap-2" style="display:flex;flex-shrink:0;">
<button class="tcm-rp-up u-bg-rgba-74-222-128-0_08 u-bd-1-solid-rgba-74-222-128-0_2 u-ok u-rad-3 u-p-1-6 u-cur-pointer u-fs11 u-lh-1_4" data-idx="${t}" title="Higher priority">↑</button>
<button class="tcm-rp-dn u-bg-rgba-74-222-128-0_08 u-bd-1-solid-rgba-74-222-128-0_2 u-ok u-rad-3 u-p-1-6 u-cur-pointer u-fs11 u-lh-1_4" data-idx="${t}" title="Lower priority">↓</button>
</div>
<span class="u-fs12 u-b8 u-warn u-minw-26 u-ta-center">#${t+1}</span>`:``}
<select class="tcm-rp-pos u-f-1 u-minw-140 u-bg-0d1117 u-bd-1-solid-374151 u-rad-4 u-t1 u-p-4-6 u-fs12" data-idx="${t}">
${a.map(t=>`<option value="${t}" ${t===e.posName?`selected`:``}>${t}</option>`).join(``)}
</select>
<div class="u-ai-center u-gap-4" style="display:flex;flex-shrink:0;">
<span class="u-fs11 u-t4">Count:</span>
<input type="number" class="tcm-rp-count u-w-52 u-bg-0d1117 u-bd-1-solid-374151 u-rad-4 u-t1 u-p-3-6 u-fs13 u-ta-center u-mono" data-idx="${t}" value="${e.count||1}" min="1" max="${l}"
/>
</div>
<span class="u-fs10 u-t5 u-minw-110">${r}</span>
<button class="tcm-rp-rm u-bg-rgba-239-68-68-0_08 u-bd-1-solid-rgba-239-68-68-0_25 u-bad u-rad-3 u-p-3-8 u-cur-pointer u-fs11" data-idx="${t}" style="flex-shrink:0;">✕</button>
</div>`}).join(``)}
</div>
<div class="u-gap-6 u-fw-wrap u-mb-12" style="display:flex;">
<button class="tcm-btn green" id="tcm-rp-add">+ Add Role</button>
<button class="tcm-btn" id="tcm-rp-load-current">⟳ Load Current Roster</button>
<button class="tcm-btn green u-b8 u-p-5-16 u-ml-auto" id="tcm-rp-run">▶ Run Assignment</button>
</div>
<div id="tcm-rp-results"></div>`},_renderRolePlannerResults(e,t,n,r){let i=[`#ef4444`,`#f59e0b`,`#4ade80`,`#60a5fa`,`#a78bfa`],a=`
<div class="u-bg-0a0e14 u-bd-1-solid-rgba-74-222-128-0_2 u-rad-6 u-p-12-14 u-mb-12">
<div class="u-jc-space-between u-ai-center u-mb-8 u-fw-wrap u-gap-6" style="display:flex;">
<span class="u-fs13 u-b8 u-ok">▲ Priority Assignment Results</span>
<span class="u-mono u-fs14 u-b8 u-ok">Grand Total EE: ${e.reduce((e,t)=>e+t.assignments.reduce((e,t)=>e+t.ee,0),0)}</span>
</div>`;return e.forEach((e,t)=>{n[e.roleName];let r=e.assignments.reduce((e,t)=>e+t.ee,0),o=e.assignments.length?Math.round(r/e.assignments.length):0,s=i[K.eeTier(o)]||`#9ca3af`;a+=`
<div class="u-mb-8 u-p-8-10 u-bg-111827 u-bd-1-solid-1f2937 u-rad-5">
<div class="u-jc-space-between u-ai-center u-mb-6 u-fw-wrap u-gap-4" style="display:flex;">
<span class="u-b7 u-t1 u-fs13"><span class="u-warn">#${t+1}</span> ${e.roleName}</span>
<div class="u-gap-10 u-fs11 u-mono" style="display:flex;">
<span class="u-t3">Total EE: <strong class="u-ok">${r}</strong></span>
<span class="u-t3">Avg EE: <strong style="color:${s};">${o}</strong></span>
${e.unfilledSlots>0?`<span class="u-bad u-b7">⚠ ${e.unfilledSlots} unfilled</span>`:`<span class="u-ok">✓ ${e.assignments.length}/${e.count}</span>`}
</div>
</div>
<div class="u-fw-wrap u-gap-5" style="display:flex;">
${e.assignments.map(e=>{let t=K.eeTier(e.ee),n=i[t]||`#9ca3af`;return`<span style="background:#0d1117;border:1px solid ${n}44;border-radius:4px;padding:3px 8px;font-size:11px;">
<span class="u-t1 u-b6">${e.name}</span>
<span style="color:${n};font-family:'JetBrains Mono',monospace;font-weight:700;margin-left:5px;">${e.ee}</span>
<span class="u-t5 u-fs9 u-ml-2">T${t}</span>
</span>`}).join(``)}
${e.unfilledSlots>0?Array.from({length:e.unfilledSlots},()=>`<span class="u-bg-130808 u-bd-1-dashed-rgba-239-68-68-0_3 u-rad-4 u-p-3-10 u-fs11 u-t5">empty slot</span>`).join(``):``}
</div>
</div>`}),r.length>0&&(a+=`<div class="u-p-8-10 u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-5 u-mt-4">
<div class="u-fs11 u-t4 u-b7 u-tt-uppercase u-ls-0_06em u-mb-5">Unassigned (${r.length})</div>
<div class="u-fw-wrap u-gap-4" style="display:flex;">
${r.map(e=>`<span class="u-bg-111827 u-bd-1-solid-374151 u-rad-3 u-p-2-7 u-fs11 u-t4">${e.name}</span>`).join(``)}
</div>
</div>`),a+=`</div>`,a},_tabHiring(e){let t=Y.positions(e.typeName);return t?(Object.keys(t).sort((e,n)=>t[n].priGain+t[n].secGain-(t[e].priGain+t[e].secGain)),`<div class="tcm-pl">
<div class="tcm-pl-top">
<div class="tcm-pl-sub">Check a candidate</div>
<div class="u-gtc-1fr-1fr-1fr u-gap-8" style="display:grid;">${[[`man`,`Manual labor`],[`int`,`Intelligence`],[`end`,`Endurance`]].map(([e,t])=>`
<label class="tcm-pl-field"><span>${t}</span>
<input id="tcm-hire-${e}" type="text" inputmode="numeric" value="" placeholder="e.g. 50,000" class="u-w-100p u-bs-border-box u-bg-111827 u-bd-1-solid-374151 u-t0 u-p-6-8 u-rad-4 u-fs14 u-mono u-ol-none"></label>`).join(``)}
</div>
<div class="tcm-pl-ctl">
<label class="tcm-pl-chk"><input type="checkbox" id="tcm-hire-bonus-chk" class="u-acc-4ade80 u-w-14 u-h-14" />Add bonuses</label>
<span class="tcm-pl-note">Director's education</span>
<input id="tcm-hire-mgmt" type="number" min="0" value="0" class="u-w-52 u-bg-0d1117 u-bd-1-solid-374151 u-rad-3 u-t1 u-p-3-5 u-fs12 u-ta-center"/>
<span class="tcm-pl-note">Settled-in</span>
<input id="tcm-hire-settled" type="number" min="0" value="0" class="u-w-52 u-bg-0d1117 u-bd-1-solid-374151 u-rad-3 u-t1 u-p-3-5 u-fs12 u-ta-center"/>
</div>
<p>Type their working stats to see their EE in every position. Updates as you type. Estimates only: Torn has never published the EE formula.</p>
</div>
<div id="tcm-hire-results"></div>
<div class="tcm-pl-pos">
<div class="tcm-pl-head"><b>Current applicants</b>
<span class="tcm-pl-avg"><button class="tcm-btn green u-fs11 u-p-3-10" id="tcm-hire-fetch-apps">↺ Fetch Applicants</button>
<a href="https://www.torn.com/companies.php?step=your&type=1#/option=applications" target="_blank" class="u-bg-rgba-96-165-250-0_1 u-bd-1-solid-rgba-96-165-250-0_3 u-info u-rad-4 u-p-3-10 u-fs11 u-b6 u-tdec-none u-nw">↗ Applications in Torn</a></span>
</div>
<div id="tcm-hire-apps-results" class="tcm-pl-pad">Press "Fetch Applicants" to load and rate everyone who applied.</div>
</div></div>
`):`<div class="tcm-notice">No position data for this company type.</div>`},_tabEEPerformance(e,t=`eerank_selected_pos`){let{employees:n,typeName:r,directorId:i,typeInt:a}=e,o=Y.positions(r);if(!o)return`<div class="tcm-notice">No position data for this company type.</div>`;let s={man:`manual_labor`,int:`intelligence`,end:`endurance`},c=Object.keys(o).sort((e,t)=>o[t].priGain+o[t].secGain-(o[e].priGain+o[e].secGain)),
l=Object.entries(n||{}).filter(([e,t])=>t.position!==`Director`&&String(e)!==String(i||``)).sort((e,t)=>(t[1].effectiveness?.total||0)-(e[1].effectiveness?.total||0));if(!l.length)return`<div class="tcm-notice">No employees.</div>`;let u=I.getSettings(),d=!!u.eeUseBenchmark,f=I.optBenchChoice(a,u.benchSameSize),m=f.cache,h=!!f.cat,g={};h&&Object.values(m.companyData).forEach(e=>{Object.values(e||{}
).forEach(e=>{if(e.position===`Director`)return;let t=q.normalize(e.position)||e.position;g[t]=(g[t]||0)+1})});let _=h?Object.keys(m.companyData).length:0,v=e=>{if(!h)return null;let t=q.normalize(e)||e;return g[t]===void 0?0:g[t]/_},y={};l.forEach(([e,t])=>{let n=q.resolve(t.position,o);n?.data?.special&&(y[n.data.special]=e)});let b={};l.forEach(([,e])=>{let t=q.resolve(e.position,o)?.key||e.position;
o[t]&&(b[t]=(b[t]||0)+1)});let x=h?J.wsAvgByPosition(m.companyData):{},S=d&&h,C=J.plan({empList:l,positions:o,minGain:u.rosterMinGain,wsAvg:h?x:null,quotaMode:S?`bench`:`self`,selfQuotas:b,benchShare:S?Object.fromEntries(Object.keys(o).map(e=>[e,v(e)||0])):null});if(!C.roster)return J.waitHtml(C);let w=C.quotas,T=C.roster,E={};c.forEach(e=>{E[e]=0});let D=l.map(([e,t])=>{let n=q.resolve(t.position,
o)?.key||t.position;E.hasOwnProperty(n)&&E[n]++;let r=t.effectiveness?.working_stats||0,i=0,a=!1,l=c.map(r=>{let c=o[r],l=t[s[c.primary]]||0,u=t[s[c.secondary]]||0,d=r===n,f=l/c.priReq>=p.OPT_MIN_FIT,m=K.totalEff(l,c.priReq,u,c.secReq),h=c.special&&y[c.special]&&y[c.special]!==e;return d&&(i=m,a=f),{posName:r,totalEE:m,meetsFloor:f,heldByOther:h,avg:v(r)}}),u=T.get(e),d=u?u.posName:n,f=l.find(e=>e.posName===d),
m=f?f.totalEE:i,h=f?f.avg:null,g=m-i,_=`optimal`;a?d!==n&&(_=g>0?`improve`:`reassigned`):_=`low`;let b=t.effectiveness?.total||0,x=b>0||r>0,S=x?Math.max(0,b-r):0,C=i+S,w=d===n?C:m+S;return{emp:t,currentKey:n,currentEE:i,currentMeetsFloor:a,bestPos:d,bestEE:m,bestAvg:h,gain:g,status:_,prevTotalEE:C,nextTotalEE:w,hasBonusData:x}}),O=D.reduce((e,t)=>e+t.currentEE,0),k=D.length?O/D.length:0,A=c.filter(e=>!E[e]).length,
j=Math.round(p.OPT_MIN_FIT*100),M=D.reduce((e,t)=>e+t.prevTotalEE,0),N=D.reduce((e,t)=>e+t.nextTotalEE,0),P=D.filter(e=>e.hasBonusData).length,F=N-M,L=F>=0?`up`:`down`,R=M>0?Math.round(F/M*100):null,z=D.filter(e=>e.bestPos!==e.currentKey).length,B=D.filter(e=>e.status===`reassigned`),ee=B.reduce((e,t)=>e+Math.min(0,t.gain),0),V=`<div class="u-jc-space-between u-ai-center u-mb-10 u-fw-wrap u-gap-6" style="display:flex;">
<div class="tcm-section-label u-m-0">EE Performance Optimizer</div>
<button class="tcm-btn u-fs11 u-p-3-10" id="tcm-eeperf-export-btn">↓ Export CSV</button>
</div><div class="tcm-pl">`;V+=`<div class="tcm-pl-top">
${z?`<div class="tcm-pl-ans"><b>${z} move${z===1?``:`s`}</b><span>would put everyone in their best-fitting position</span></div>
<p>Total EE${P?` with bonuses`:``} goes from <strong>${K.fmtNum(M)}</strong> to <strong class="${L}">${K.fmtNum(N)}</strong> <span class="${L}">(${F>=0?`+`:``}${K.fmtNum(F)}${R===null?``:`, ${F>=0?`+`:``}${R}%`})</span>.${B.length?` ${B.length} of those move${B.length===1?`s`:``} ${ee<0?`cost ${K.fmtNum(-ee)} EE on ${B.length===1?`that person`:`those people`}`:`keep EE the same`} to fill the position mix.`:``}</p>`:`<div class="tcm-pl-ans"><b>Everyone fits</b><span>no moves would raise EE</span></div>
<p>Total EE${P?` with bonuses`:``}: <strong>${K.fmtNum(M)}</strong>.</p>`}
<p>${D.length} employees · stat EE <strong title="Working-stats part only: no merits, settled-in, management or addiction">${K.fmtNum(O)}</strong> total, <strong>${k.toFixed(1)}</strong> average${A?` · <span class="warn">${A} empty position${A===1?``:`s`}</span>`:``}</p>
<p class="tcm-pl-warn">This aims at EE, not income. "Best position" is where their stats fit best, not what earns you most. Use it as one input and your own judgment before moving anyone.</p>
</div>`,V+=`<div class="tcm-pl-pos"><div class="tcm-pl-head"><b>People per position</b></div><div class="tcm-pl-chips tcm-pl-pad">${c.map(e=>`<span class="tcm-pl-chip${E[e]?` have`:``}">${e} <strong>${E[e]}</strong></span>`).join(``)}</div></div>`,V+=`<div class="tcm-pl-ctl u-mt-12">
<label class="tcm-pl-chk" style="${h?``:`opacity:0.5;cursor:default;`}">
<input type="checkbox" id="tcm-eeperf-use-bench" ${d?`checked`:``} ${h?``:`disabled`}/>
Use benchmark position averages${h?` (${_} companies loaded)`:``}
</label>${h?``:`<span class="tcm-pl-note">Load a benchmark on the Benchmark tab first.</span>`}${I.optBenchSelect(f.avail,f.cat,`tcm-eeperf-bench-cat`)}
</div>`;let te=`grid-template-columns:minmax(0,1.1fr) minmax(0,1.2fr) minmax(0,1.2fr) 56px;`,ne=e=>e.status===`optimal`?`<span class="up">✓</span>`:e.status===`improve`?`<span class="warn">⇄</span>`:e.status===`reassigned`?`<span class="info">↔</span>`:`<span class="down">✗</span>`;V+=`<div class="tcm-pl-pos"><div class="tcm-pl-head"><b>Best position for each employee</b><span class="tcm-pl-avg"><span class="up">✓ best already</span> · <span class="warn">⇄ can improve</span> · <span class="info">↔ moved to fill a gap</span> · <span class="down">✗ weak fit</span></span></div>
<div class="tcm-pl-row tcm-pl-th l3" style="${te}"><span>Employee</span><span>Now</span><span>Best</span><span>Gain</span></div>
${D.map(e=>{let t=e.status===`reassigned`?D.filter(t=>t!==e&&t.bestPos===e.currentKey&&t.currentKey!==t.bestPos):[],n=e.status===`improve`?`<span class="up">+${e.gain}</span>`:e.status===`reassigned`?`<span class="info">${e.gain}</span>`:`<span class="dim">–</span>`;return`<div class="tcm-pl-row l3" style="${te}">
<span title="${e.emp.name}">${ne(e)} ${e.emp.name}</span>
<span class="dim">${e.currentKey} <b class="${e.currentMeetsFloor?`tcm-pl-ee`:`down`}">${e.currentEE}</b></span>
<span class="${e.bestPos===e.currentKey?`dim`:`warn`}">${e.bestPos} <b class="tcm-pl-ee u-vio">${e.bestEE}</b>${d&&h&&e.bestAvg!==null?` <small class="u-info">usual ${e.bestAvg.toFixed(1)}</small>`:``}${t.length?`<small class="tcm-pl-req">makes room for ${t.map(e=>e.emp.name).join(`, `)}</small>`:``}</span>
<span>${n}</span>
</div>`}).join(``)}
</div>`,V+=`<div class="tcm-pl-ctl u-mt-8"><span class="tcm-pl-note">Estimates only. ${j}% of a position's main stat is the minimum fit.</span>
<button class="tcm-btn u-fs12 u-p-6-16 u-bg-2563eb u-bdc-2563eb u-c-fff u-b7 u-ml-auto" id="tcm-eeperf-calc-btn">🔄 Calculate Best Positions</button>
</div></div>`;let H={};D.forEach(e=>{(H[e.bestPos]=H[e.bestPos]||[]).push(e)});let U=c.slice().sort((e,t)=>(H[t]?.length||0)-(H[e]?.length||0));V+=`<div class="tcm-section-label u-mt-14">Final Roster</div>
<div class="tcm-pl"><p class="tcm-pl-note u-m-0">The same plan, grouped by position. The count is filled / wanted, ${d&&h?`from the loaded benchmark`:`from your own current headcount (load a benchmark for real numbers)`}.</p>`,V+=`<div class="u-gtc-repeat-auto-fit-minmax-220-1fr u-gap-8 u-mb-14" style="display:grid;">
${U.map(e=>{let t=(H[e]||[]).sort((e,t)=>t.bestEE-e.bestEE),n=w?w[e]||0:null;return`<div class="tcm-pl-pos u-m-0"><div class="tcm-pl-head"><b>${e}</b><span class="tcm-pl-fill ${n===null?``:t.length<n?`short`:t.length>n?`extra`:`ok`}">${n===null?t.length:`${t.length} of ${n}`}</span></div>
${t.length?t.map(e=>`<div class="tcm-pl-row" style="grid-template-columns:minmax(0,1fr) 44px;"><span>${e.emp.name}${e.bestPos===e.currentKey?``:`<small class="tcm-pl-req ${e.status===`improve`?`warn`:`info`}">from ${e.currentKey}</small>`}</span><span class="u-vio">${e.bestEE}</span></div>`).join(``):`<p class="tcm-pl-none">Empty</p>`}
</div>`}).join(``)}
</div></div>`;let re=c,W=I.get(t,``);return V+=`
<div class="tcm-section-label u-mt-14">Position Ranking</div>
<div class="tcm-notice u-fs11">Select a position to rank all employees by their EE in that role. WS EE is calculated using that position's stat requirements, plus merits, settled-in, and management. Addiction is excluded from all calculations.</div>
<div class="u-gap-8 u-ai-center u-mb-10 u-fw-wrap" style="display:flex;">
<select id="tcm-eerank-pos" class="tcm-input u-f-1 u-minw-160">
<option value="">— Select position —</option>
${re.map(e=>`<option value="${e}" ${e===W?`selected`:``}>${e}</option>`).join(``)}
</select>
<button class="tcm-btn green u-fs11 u-p-3-10" id="tcm-eerank-export-btn">↓ Export CSV</button>
</div>
<div id="tcm-eerank-results">${W?this._buildPosRankingHTML(W,e):`<div class="u-t4 u-fs12">Select a position above to see the ranking.</div>`}</div>`,V},_buildPosRankingHTML(e,t){let{employees:n,typeName:r,directorId:i}=t,a=Y.positions(r);if(!a||!e||!a[e])return`<div class="u-t4 u-fs12">Position not found.</div>`;let o=a[e],s={man:`manual_labor`,int:`intelligence`,end:`endurance`},c={man:`MAN`,int:`INT`,
end:`END`},l=Object.entries(n||{}).filter(([t,n])=>n.position===`Director`||String(t)===String(i||``)?!1:q.normalize(n.position)===e||n.position===e).map(([t,n])=>{let r=n[s[o.primary]]||0,i=n[s[o.secondary]]||0,a=K.totalEff(r,o.priReq,i,o.secReq),c=n.effectiveness?.merits||0,l=n.effectiveness?.settled_in||0,u=n.effectiveness?.management||0,d=a+c+l+u,f=K.eeTier(d),p=q.normalize(n.position)===e||n.position===e;
return{id:t,name:n.name,position:n.position,pri:r,sec:i,wsEE:a,merits:c,settled:l,mgmt:u,rankEE:d,tier:f,isCurrentPos:p}}).sort((e,t)=>t.rankEE-e.rankEE);if(!l.length)return`<div class="u-t4 u-fs12 u-p-8-0">No employees are currently assigned to <strong class="u-t1">${e}</strong>. Only employees in the selected position are shown here.</div>`;let u=l.reduce((e,t)=>e+t.rankEE,0),d=l.length?u/l.length:0;
return`<div class="u-gap-14 u-fw-wrap u-fs11 u-t3 u-mb-6" style="display:flex;">
<span>${l.length} employee${l.length===1?``:`s`} in ${e}</span>
<span>Total EE: <strong class="u-t1">${K.fmtNum(u)}</strong></span>
<span>Avg EE: <strong class="u-t1">${d.toFixed(2)}</strong></span>
</div>
<div class="u-ovx-auto"><table class="u-w-100p u-bc-collapse u-fs12">
<thead><tr class="u-bg-0a0e14">
<th class="u-ta-left u-p-5-8-5-0 u-t3 u-fs10 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937">#</th>
<th class="u-ta-left u-p-5-4 u-t3 u-fs10 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937">Employee</th>
<th class="u-ta-center u-p-5-4 u-t3 u-fs10 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937">${c[o.primary]}</th>
<th class="u-ta-center u-p-5-4 u-t3 u-fs10 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937">${c[o.secondary]}</th>
<th class="u-ta-center u-p-5-4 u-t3 u-fs10 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937">WS EE</th>
<th class="u-ta-center u-p-5-4 u-t3 u-fs10 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937">Bonuses</th>
<th class="u-ta-center u-p-5-4 u-ok u-fs10 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937">Total EE</th>
<th class="u-ta-center u-p-5-4 u-t3 u-fs10 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937">Tier</th>
</tr></thead>
<tbody>
${l.map((e,t)=>`<tr style="border-bottom:1px solid #111827;${e.isCurrentPos?`background:rgba(74,222,128,0.04);`:``}">
<td class="u-p-5-8-5-0 u-t4 u-mono u-fs11">${t+1}</td>
<td class="u-p-5-4">
<span class="u-t1 u-b6">${e.name}</span>${e.isCurrentPos?` <span class="u-fs9 u-ok u-bg-rgba-74-222-128-0_15 u-bd-1-solid-rgba-74-222-128-0_3 u-rad-2 u-p-1-4 u-ml-3">current</span>`:``}
<br><span class="u-fs10 u-t4">${e.position}</span>
</td>
<td class="u-ta-center u-p-5-4 u-mono u-fs11 u-t2">${K.fmtNum(e.pri)}</td>
<td class="u-ta-center u-p-5-4 u-mono u-fs11 u-t2">${K.fmtNum(e.sec)}</td>
<td class="u-ta-center u-p-5-4 u-mono u-fs12 u-b7 u-t3">${e.wsEE}</td>
<td class="u-ta-center u-p-5-4 u-mono u-fs11 u-info">+${e.merits+e.settled+e.mgmt}</td>
<td style="text-align:center;padding:5px 4px;font-family:'JetBrains Mono',monospace;font-size:14px;font-weight:800;color:${e.rankEE>=100?`#4ade80`:e.rankEE>=50?`#f59e0b`:`#ef4444`};">${e.rankEE}</td>
<td class="u-ta-center u-p-5-4"><span class="tcm-badge tier-${e.tier}">T${e.tier}</span></td>
</tr>`).join(``)}
</tbody></table></div>
<div class="u-fs10 u-t4 u-mt-4">Total EE = WS EE + merits + settled-in + management bonuses · Addiction excluded · Uses ${e} stat requirements</div>`},_tabBenchmark(e){let{typeName:t,typeInt:n}=e;if(!t||!n)return`<div class="tcm-notice">Company data not loaded. Refresh first.</div>`;let r=I.getSettings().benchSubTab||`overview`,i=`<div class="tcm-mode-toggle u-mb-12">
<button class="${r===`overview`?`active`:``}" id="tcm-benchsub-overview">Overview</button>
<button class="${r===`stats`?`active`:``}" id="tcm-benchsub-stats">Employee Stats</button>
<button class="${r===`advisor`?`active`:``}" id="tcm-benchsub-advisor">Build Roster</button>
</div>`;return r===`stats`?i+this._tabBenchmarkStats(e):r===`advisor`?i+this._tabPositionAdvisor(e):i+this._tabBenchmarkOverview(e)},_tabBenchmarkOverview(e){let{profile:t,typeName:n,typeInt:r}=e,i=I.getSettings(),a=parseInt(t?.rating||0)||0,o=t?.daily_income||0,s=parseInt(t?.employees_capacity||t?.employees_hired||10),c=i.benchSameSize,l=$._benchSelectedCat||i.benchSelectedCat||`same`;a>=10&&l===`above`&&(l=`same`),
$._benchSelectedCat=l;let u=I.getBenchmarkCache(l,c),d=u?Math.round((Date.now()-(u.ts||0))/6e4):null,f=I.benchCacheValid(u,r,c),p=`${a+1}–${Math.min(a+3,10)}★`,m=`${Math.min(8,a+4)}–10★`,h={same:`${a}★ Same`,above:p,top:`${m} Top`},g=(e,t)=>Math.max(1,Math.min(300,e||t)),_=g(i.benchFetchCount,50),v=i.benchFetchWorkingStats,y=Math.max(10,Math.min(100,parseInt(i.apiRateLimit)||60)),b=_+(v?_*s:0),x=`Estimated: ~${b.toLocaleString()} API calls · ~${Math.max(1,
Math.ceil(b/y))} min at ${y}/min${v?` (assumes ~${s} employees/company)`:``}`,S=(e,t)=>`<button class="tcm-bench-cat ${l===e?`active`:``}" data-cat="${e}">${t}</button>`,C=(e,t,n,r,i=``)=>`<div class="tcm-pl-ctl"><label class="tcm-pl-chk"><input type="checkbox" id="${e}" ${t?`checked`:``} class="u-acc-4ade80 u-w-14 u-h-14" />${n}</label><span class="tcm-pl-note">${r}</span>${i}</div>`,w=(e,t,n)=>`<input type="number" id="${e}" min="1" max="300" value="${n}" class="${t} u-bg-0d1117 u-bd-1-solid-374151 u-rad-3 u-t1 u-p-2-5 u-fs12 u-ta-center u-mono"/>`,
T=`<div class="tcm-section-label">Company Benchmark — ${n}</div><div class="tcm-pl">
<div class="tcm-pl-top">
<div class="tcm-pl-sub">Compare against</div>
<div class="tcm-mode-toggle u-mb-8">
${S(`same`,`${a}★ Same Rating`)}
${a<10?S(`above`,p):``}
${S(`top`,`${m} Top`)}
</div>
${C(`tcm-bench-samesize`,i.benchSameSize,`Same size only (${s} slots)`,`Off = all sizes`)}
${C(`tcm-bench-workingstats`,i.benchFetchWorkingStats,`Fetch working stats`,`Needed for Build Roster. Much slower.`,`<span id="tcm-bench-ws-count-wrap" style="display:${i.benchFetchWorkingStats?`flex`:`none`};align-items:center;gap:5px;"><span class="tcm-pl-note">for the top</span>${w(`tcm-bench-ws-count`,`u-w-50`,g(i.benchWsFetchCount,20))}<span class="tcm-pl-note">by income</span></span>`)}
<div class="tcm-pl-ctl">
<span class="tcm-pl-chk">Companies to fetch ${w(`tcm-bench-count`,`u-w-54`,_)}</span><span class="tcm-pl-note">up to 300</span>
</div>
<div class="tcm-pl-ctl">
<button class="tcm-btn green u-fs12 u-p-4-10" id="tcm-bench-load">${f?`↺ Reload`:`▶ Load Benchmark`}</button>
${f?`<button class="tcm-btn u-fs12 u-p-4-10" id="tcm-bench-export">↓ Export Data</button>
<button class="tcm-btn red u-fs12 u-p-4-10" id="tcm-bench-delete-cache">✕ Clear Cache</button>`:``}
</div>
<p id="tcm-bench-eta">${x}</p>
<p>${f?`Loaded ${d}m ago: ${u.fetchedCount||0} companies, ${h[u.filter]||u.filter||`?`}. It stays until you reload or clear it.`:`Fetches the top companies in that tier by income. Nothing runs on its own.`}</p>
</div>`,D=e=>`<p class="tcm-pl-warn">${e}: ${$._benchFetchError}</p>`;if(!f){let e=$._benchFetching,t=I.getBenchmarkPartial();return e&&e.category===l?T+=`<div class="tcm-notice u-bdc-rgba-74-222-128-0_4 u-ok u-mt-8">
<span class="tcm-spin"></span> <span id="tcm-bench-progress">Fetching: ${e.done}/${e.total} companies loaded.</span>
<div class="u-fs11 u-t3 u-mt-4">Progress is saved after every company. If you leave, press Resume to carry on.</div>
</div>`:t&&t.filter===l&&t.sameSize===c&&t.typeInt===r&&(t.done||0)<(t.total||1)?T+=`<div class="tcm-notice u-bdc-rgba-245-158-11-0_4 u-warn u-mt-8">
Interrupted fetch found: <strong>${t.done}/${t.total}</strong> companies already saved.
<div class="u-gap-6 u-mt-8 u-fw-wrap" style="display:flex;">
<button class="tcm-btn green u-fs11 u-p-3-8" id="tcm-bench-resume">↺ Resume Fetch</button>
<button class="tcm-btn u-fs11 u-p-3-8" id="tcm-bench-discard">✕ Start Over</button>
</div>
</div>${$._benchFetchError?D(`Last attempt failed`):``}`:$._benchFetchError?T+=D(`Load failed`):T+=`<p class="tcm-pl-empty">No benchmark loaded for this group yet. Press <strong>▶ Load Benchmark</strong>.</p>`,T+`</div>`}let O=e=>e.weekly_income||(e.daily_income||0)*7,k=Object.values(u.companies||{}).sort((e,t)=>O(t)-O(e)),A=k.findIndex(e=>O(e)<=(t?.weekly_income||o*7)),j=u.totalCos||k.length,M=u.myRankFull||(A===-1?j:A+1),
N=j>0?Math.round(M/j*100):50,P=u.totalAvailable||u.fetchedCount||0,F=u.fetchedCount||0,L=N<=20?`up`:N<=50?`warn`:`down`;if(T+=`<div class="tcm-pl-top u-mt-12">
<div class="tcm-pl-ans"><b class="${L}">#${M}</b><span>of ${j} ${n} companies by income</span></div>
<p>That is the top <strong class="${L}">${N}%</strong>. Compared with ${F===P?P:`${F} of the ${P}`} companies in the ${h[l]||l} group${c?`, ${s} slots only`:`, all sizes`}.</p>`,a<10){let e=I.getBenchmarkCache(`above`,c);if(e&&e.typeInt===r&&e.sameSize===c&&Date.now()-(e.ts||0)<144e5){let t=Object.values(e.companies||{}),n=t.filter(e=>(e.daily_income||0)<o).length,r=[...t].sort((e,t)=>(t.daily_income||0)-(e.daily_income||0)).findIndex(e=>(e.daily_income||0)<o);
n>0&&(T+=`<p>One star up: you already earn more a day than <strong class="up">${n} of ${t.length}</strong> ${a+1}★ companies, so you would rank <strong class="up">#${r===-1?t.length+1:r+1}</strong> there.${n>=Math.ceil(t.length*.5)?` <span class="warn">You may be close to the next star.</span>`:``}</p>`)}else T+=`<p>Load <strong>${p}</strong> to see where you would rank one star up.</p>`}if(u.truncated&&(T+=`<p class="tcm-pl-warn">${u.totalAvailable||`50+`} companies are in this group, but only the top ${u.fetchedCount||50} by income were fetched. Raise "Companies to fetch" (up to 300) for a wider sample.</p>`),
T+=`</div>`,l===`top`){let e=`grid-template-columns:24px minmax(0,1fr) 36px 104px;`;T+=`<div class="tcm-pl-pos"><div class="tcm-pl-head"><b>Top 5 by daily income</b></div>
<div class="tcm-pl-row tcm-pl-th" style="${e}"><span>#</span><span>Company</span><span>★</span><span>A day</span></div>
${k.slice(0,5).map((t,n)=>`<div class="tcm-pl-row" style="${e}"><span class="dim">${n+1}</span><span>${E.esc(t.name||`Unknown`)}</span><span class="u-gold">${t.rating||`?`}</span><span class="up">${K.fmtCash(t.daily_income||Math.round((t.weekly_income||0)/7))}</span></div>`).join(``)}</div>`}let R=u.companyData||{},z=Object.keys(R);if(!z.length)return T+`<p class="tcm-pl-empty">This benchmark has no rosters. Reload it to fetch them.</p></div>`;
Object.values(R).reduce((e,t)=>e+Object.values(t||{}).filter(e=>typeof e.workingStats?.value==`number`&&e.workingStats.value>0).length,0)||(T+=`<p class="tcm-pl-warn">${i.benchFetchWorkingStats?`No working stats came back. Your API key probably lacks the <strong>hof</strong> permission: make a new key in Settings, then press <strong>↺ Reload</strong>. It also happens if the box was ticked after this load, or Torn slowed the requests.`:`No working stats in this benchmark. Tick <strong>Fetch working stats</strong>, then press <strong>↺ Reload</strong>. Build Roster needs them.`}</p>`);
let B=e=>{let t={};for(let n of e)n.position!==`Director`&&(t[n.position]=(t[n.position]||0)+1);return t},ee=B(Object.values(e.employees||{})),V=e=>ee[q.normalize(e)]||ee[e]||0,te=B(z.flatMap(e=>Object.values(R[e]||{}))),ne=z.length,H=[],U=[],re=[];for(let[e,t]of Object.entries(te)){let n=t/ne,r=V(e);n>=.5&&r===0?H.push(e):n>=1&&r>0&&r<n*.6&&U.push(`${e} (you ${r}, usual ${n.toFixed(1)})`)}for(let[e,
t]of Object.entries(ee)){let n=(te[e]||te[q.normalize(e)]||0)/ne;t>n*1.4&&t>n+1&&re.push(`${e} (you ${t}, usual ${n.toFixed(1)})`)}let W=`grid-template-columns:minmax(0,1.2fr) minmax(0,1.4fr);`;T+=`<div class="tcm-pl-pos"><div class="tcm-pl-head"><b>Your roster vs this group</b>${H.length||U.length||re.length?``:`<span class="tcm-pl-fill ok">Matches</span>`}</div>${H.length||U.length||re.length?`${H.length?`<div class="tcm-pl-row" style="${W}"><span class="down">Missing</span><span>${H.join(`, `)}</span></div>`:``}${U.length?`<div class="tcm-pl-row" style="${W}"><span class="warn">Fewer than usual</span><span>${U.join(`, `)}</span></div>`:``}${re.length?`<div class="tcm-pl-row" style="${W}"><span class="down">More than usual</span><span>${re.join(`, `)}</span></div>`:``}`:`<p class="tcm-pl-none">Your positions and how many people are in each match this group.</p>`}</div>`;
let G=`${u.filter===`top`?m:u.filter===`above`?`${a+1}–${a+3}★`:`${a}★`} companies`,ie=te,ae=Object.entries(ie).map(([e,t])=>({pos:e,avg:t/ne,pct:Math.round(z.filter(t=>Object.values(R[t]||{}).some(t=>t.position===e)).length/ne*100)})).sort((e,t)=>t.avg-e.avg),oe=Object.values(ie).reduce((e,t)=>e+t,0)/Math.max(1,ne),J=`grid-template-columns:minmax(0,1.2fr) minmax(0,1.3fr) 52px 52px;`;T+=`<div class="tcm-pl-pos"><div class="tcm-pl-head"><b>Positions at ${G}</b><span class="tcm-pl-fill">${ne} companies</span><span class="tcm-pl-avg">Staff per company <b>${oe.toFixed(1)}</b></span></div>
<div class="tcm-pl-row tcm-pl-th" style="${J}"><span>Position</span><span>Companies using it</span><span>Usual</span><span>Yours</span></div>
${ae.map(e=>{let t=V(e.pos),n=e.avg,r=e.pct>=70?`#4ade80`:e.pct>=40?`#f59e0b`:`#6b7280`,i=t?n>=1&&t<n*.6?` ▼`:t>n*1.4&&t>n+1||n<.5&&t>=1?` ▲`:``:``,a=t?i===` ▼`?`warn`:i?`down`:`up`:`dim`,o=i===` ▼`?`You have ${t}, the usual is ${n.toFixed(1)}. Consider adding more.`:i?`This position is rare (usual ${n.toFixed(1)}) but you have ${t}. Consider replacing some.`:``;return`<div class="tcm-pl-row" style="${J}"><span class="${t?``:`dim`}">${E.esc(e.pos)}</span>
<span class="tcm-pl-bar"><i><b style="width:${Math.min(100,e.pct)}%;background:${r};"></b></i><em style="color:${r};">${e.pct}%</em></span>
<span class="dim">${n.toFixed(1)}</span>
<span class="${a}" title="${o}">${t>0?t+i:`—`}</span></div>`}).join(``)}
<p class="tcm-pl-none">Usual = average per company. White positions are ones you have.</p></div>`;let se=Object.entries(R).map(([e,t])=>{let n=(u.companies||{})[e]||{};return{name:n.name||e,stars:n.rating||n.stars||0,daily:n.daily_income||0,emps:t}}).sort((e,t)=>t.daily-e.daily);return T+=`<details class="tcm-pl-how"><summary>All ${se.length} company rosters</summary>
<p>Sorted by daily income. <span class="up">Green</span> = you have that position too, <span class="warn">orange</span> = they have it and you don't.</p>`,se.forEach((e,t)=>{let n=Object.values(e.emps).filter(e=>e.position!==`Director`),r=n.map(e=>e.workingStats?.value).filter(e=>typeof e==`number`&&e>0),i=r.length?Math.round(r.reduce((e,t)=>e+t,0)/r.length):null;T+=`<div class="tcm-pl-co"><div class="tcm-pl-cohead"><b>${t+1}. ${E.esc(e.name)}</b><span class="u-gold">${e.stars}★</span>${i===null?``:`<span class="dim">Avg stats ${i.toLocaleString()}</span>`}<span class="up">${K.fmtCash(e.daily)}/day</span></div>
<div class="tcm-pl-chips">${Object.entries(B(n)).sort(([,e],[,t])=>t-e).map(([e,t])=>`<span class="tcm-pl-chip${V(e)>0?` have`:``}">${t>1?t+`× `:``}${E.esc(e)}</span>`).join(``)}</div></div>`}),T+`</details></div>`},_tabBenchmarkStats(e){let{profile:t,typeName:n,typeInt:r}=e;if(!n||!r)return`<div class="tcm-notice">Company data not loaded. Refresh first.</div>`;let i=I.getSettings().benchSameSize,a=parseInt(t?.rating||0)||0,
o=$._benchSelectedCat||I.getSettings().benchSelectedCat||`same`;a>=10&&o===`above`&&(o=`same`);let s=I.getBenchmarkCache(o,i);if(!I.benchCacheValid(s,r,i))return`<div class="tcm-notice u-bdc-374151 u-t3">No benchmark data loaded yet. Go to the Overview sub-tab and click "Load Benchmark" first.</div>`;let c=s.companyData||{};if(!Object.keys(c).length)return`<div class="tcm-notice">No employee roster data in this cache. Reload benchmark on the Overview sub-tab.</div>`;
let l=Object.entries(c).flatMap(([e,t])=>Object.entries(t||{}).map(([t,n])=>({id:t,name:n.name||`#${t}`,position:n.position||`—`,company:((s.companies||{})[e]||{}).name||`Unknown`,ws:typeof n.workingStats?.value==`number`&&n.workingStats.value>0?n.workingStats.value:null}))),u=l.filter(e=>e.ws!==null),d=u.length?Math.round(u.reduce((e,t)=>e+t.ws,0)/u.length):null,f={};for(let e of u)(f[e.position]=f[e.position]||[]).push(e.ws);
let p=Object.entries(f).map(([e,t])=>({pos:e,count:t.length,avg:Math.round(t.reduce((e,t)=>e+t,0)/t.length),max:Math.max(...t),min:Math.min(...t)})).sort((e,t)=>t.avg-e.avg),m=I.getSettings(),h=m.benchStatsSort||`ws`,g=m.benchStatsDir||`desc`,_=e=>h===`ws`?e.ws??-1:(h===`company`?e.company:h===`position`?e.position:e.name).toLowerCase(),v=[...l].sort((e,t)=>{let n=_(e),r=_(t),i=n<r?-1:+(n>r);return g===`asc`?i:-i}
),y=(e,t)=>`<th class="${e} u-t3 u-fs11 u-b7 u-tt-uppercase u-bdb-2-solid-1f2937">${t}</th>`,b=`<div class="tcm-section-label">Employee Stats — ${Object.keys(c).length} companies · ${l.length} employees${u.length?` · ${u.length} with working stats`:``}</div>`;return b+=d===null?`<div class="tcm-notice u-mt-4">${I.getSettings().benchFetchWorkingStats?`No working stats came back for this cache — reload from the Overview sub-tab.`:`Working stats weren't fetched for this cache. Enable "Fetch working stats" on the Overview sub-tab, then reload.`}</div>`:`<div class="tcm-notice u-fs11">Avg working stats across all fetched employees: <strong class="u-ok">${d.toLocaleString()}</strong></div>`,
p.length&&(b+=`<div class="tcm-section-label u-mt-10">Average Working Stats by Position</div>
<div class="u-ovx-auto u-mb-10"><table class="u-w-100p u-bc-collapse u-fs12">
<thead><tr>${y(`u-ta-left u-p-5-8-5-0`,`Position`)}${[`Employees`,`Avg WS`,`Min`,`Max`].map(e=>y(`u-r u-p-5-4`,e)).join(``)}</tr></thead><tbody>
${p.map(e=>`<tr class="u-bdb-1-solid-111827">
<td class="u-p-6-8-6-0 u-t1">${e.pos}</td>
<td class="u-r u-p-5-4 u-t3">${e.count}</td>
<td class="u-r u-p-5-4 u-mono u-ok u-b7">${e.avg.toLocaleString()}</td>
<td class="u-r u-p-5-4 u-t4">${e.min.toLocaleString()}</td>
<td class="u-r u-p-5-4 u-t4">${e.max.toLocaleString()}</td>
</tr>`).join(``)}
</tbody></table></div>`),b+=`<div class="tcm-section-label u-mt-12">All Fetched Employees (${l.length})</div>
<div class="u-gap-8 u-ai-center u-fw-wrap u-mb-8" style="display:flex;">
<input type="text" id="tcm-benchstats-search" placeholder="Search player or company…" class="u-f-1 u-minw-160 u-bg-0d1117 u-bd-1-solid-374151 u-rad-3 u-t1 u-p-4-8 u-fs12" />
<select id="tcm-benchstats-sort" class="u-bg-0d1117 u-bd-1-solid-374151 u-rad-3 u-t1 u-p-4-6 u-fs12">${[[`ws`,`Working Stats`],[`company`,`Company`],[`position`,`Position`],[`name`,`Name`]].map(([e,t])=>`
<option value="${e}" ${h===e?`selected`:``}>Sort: ${t}</option>`).join(``)}
</select>
<button class="tcm-btn u-fs12 u-p-4-10" id="tcm-benchstats-dir">${g===`desc`?`↓ Desc`:`↑ Asc`}</button>
</div>
<div class="u-maxh-480 u-ovy-auto u-bd-1-solid-1f2937 u-rad-4">
<table class="u-w-100p u-bc-collapse u-fs11">
<thead><tr class="u-bg-111827 u-pos-sticky u-top-0">${[`#`,`Player`,`Company`,`Position`].map(e=>`<th class="u-ta-left u-p-5-6 u-t3">${e}</th>`).join(``)}<th class="u-r u-p-5-6 u-t3">Working Stats</th></tr></thead><tbody id="tcm-benchstats-tbody">
${v.map((e,t)=>`<tr style="border-top:1px solid #1f2937;" data-search="${(e.name+` `+e.company).toLowerCase().replace(/"/g,``)}">
<td class="u-p-4-6 u-t4">${t+1}</td>
<td class="u-p-4-6 u-t1">${e.name}</td>
<td class="u-p-4-6 u-t3">${e.company}</td>
<td class="u-p-4-6 u-t3">${e.position}</td>
<td style="padding:4px 6px;text-align:right;font-family:'JetBrains Mono',monospace;color:${e.ws===null?`#4b5563`:`#4ade80`};font-weight:${e.ws===null?`400`:`700`};">${e.ws===null?`—`:e.ws.toLocaleString()}</td>
</tr>`).join(``)}
</tbody></table></div>`,b},_tabPositionAdvisor(e,t){let{employees:n,typeName:r,typeInt:i,directorId:a,profile:o}=e;if(!r)return`<div class="tcm-notice">Company data not loaded. Refresh first.</div>`;let s=Y.positions(r)||{};if(!Object.keys(s).length)return`<div class="tcm-notice">No position data for this company type.</div>`;let c=parseInt(o?.rating||0)||0;I.getSettings().benchSameSize;let l=$._benchSelectedCat||I.getSettings().benchSelectedCat||`same`;
c>=10&&l===`above`&&(l=`same`);let u=t||J.fromBenchmark(e,l);if(u.status===`no_cache`)return`<div class="tcm-notice u-bdc-374151 u-t3">No benchmark data loaded yet. Go to the Overview sub-tab, enable <strong>"Fetch working stats"</strong>, and click "Load Benchmark" first.</div>`;if(u.status===`no_ws`)return`<div class="tcm-notice u-bdc-374151 u-t3">
This can't build a roster without working stats to compare your employees against. No working-stats data is in this benchmark cache — enable <strong>"Fetch working stats"</strong> on the Overview sub-tab, then reload.
</div>`;if(u.status===`no_emps`)return`<div class="tcm-notice">No employees.</div>`;if(u.status===`pending`||u.status===`error`)return J.waitHtml(u.status===`error`?{error:u.error}:{});let{empList:d,quotas:f,roster:m,wsAvgFn:h,posAvg:g}=u;if(d.every(([,e])=>!(e.manual_labor||e.intelligence||e.endurance)))return`<div class="tcm-notice u-bdc-374151 u-t3">
Torn did not send your employees' working stats, so SCM can't compare them with the benchmark. Your API key was made without access to them.
Make a new key with the link in Settings (the director's key, if you are not the director), set it in SCM, then press ↻ to refresh.
</div>`;let _={man:`manual_labor`,int:`intelligence`,end:`endurance`},v={},y=[],b=0,x=0,S=0;d.forEach(([e,t])=>{let n=m.get(e),r=q.resolve(t.position,s)?.key||t.position,i=t.effectiveness?.total||0,a=t.effectiveness?.working_stats||0;(i>0||a>0)&&S++;let o=Math.max(0,i-a),c=s[r],l=(c?K.totalEff(t[_[c.primary]]||0,c.priReq,t[_[c.secondary]]||0,c.secReq):a)+o;if(b+=l,!n){x+=l,y.push({id:e,name:t.name,
currentKey:r});return}let u=n.posName===r?l:n.wsEE+o;x+=u;let d=(t.manual_labor||0)+(t.intelligence||0)+(t.endurance||0),f=h(n.posName),p=f&&f.avg>0?Math.round((d-f.avg)/f.avg*100):null;(v[n.posName]=v[n.posName]||[]).push({id:e,name:t.name,currentKey:r,ee:Math.round(u),rawWs:d,bench:f,diffPct:p,belowFloor:J._wsEE(t,s[n.posName])===null})});let C=Object.keys(s).sort((e,t)=>(f[t]||0)-(f[e]||0)),w=Math.round(p.OPT_MIN_FIT*100),
T=K.fmtNum,D=(e,t)=>`${e} ${t}${e===1?``:`s`}`,O=Object.entries(v).reduce((e,[t,n])=>e+n.filter(e=>e.currentKey!==t).length,0),k=x-b,A=k>=0?`up`:`down`,j=b>0?Math.round(k/b*100):null,M=t?``:{same:`same-rating `,above:`higher-rated `,top:`top-rated `}[l]||``,N=u.companies||0,P=`<div class="tcm-pl"><div class="tcm-pl-top">`;return P+=O?`<div class="tcm-pl-ans"><b>${D(O,`move`)}</b><span>in this plan</span></div>
<p>They take total EE from <strong>${T(b)}</strong> to <strong class="${A}">${T(x)}</strong>${j===null?``:` <span class="${A}">(${k>=0?`+`:``}${j}%)</span>`}.</p>`:`<div class="tcm-pl-ans"><b>No moves needed</b></div>
<p>Everyone already works where the plan puts them. Total EE: <strong>${T(b)}</strong>.</p>`,P+=`<p>Built from ${N?`${N} ${M}compan${N===1?`y`:`ies`}`:`your saved roster`} for your ${D(d.length,`employee`)}.${O?` Orange marks the people who move.`:``}</p></div>`,y.length&&(P+=`<p class="tcm-pl-warn">${D(y.length,`employee`)} could not be placed, because their stats are under ${w}% of what every position needs: ${y.map(e=>E.esc(e.name)).join(`, `)}.</p>`),
C.forEach(e=>{let t=(v[e]||[]).sort((e,t)=>t.ee-e.ee),n=f[e]||0;if(!t.length&&!n)return;let r=g[q.normalize(e)||e],i=t.length,[a,o]=n?i<n?[`short`,`${i} of ${n} \u00b7 ${n-i} short`]:i>n?[`extra`,`${i} of ${n} \u00b7 ${i-n} extra`]:[`ok`,`${i} of ${n}`]:[``,`not in the benchmark`];P+=`<div class="tcm-pl-pos"><div class="tcm-pl-head"><b>${E.esc(e)}</b><span class="tcm-pl-fill ${a}">${o}</span>${r?`<span class="tcm-pl-avg">Average stats <b>${r.avg.toLocaleString()}</b></span>`:``}</div>`,
P+=i?`<div class="tcm-pl-row tcm-pl-th"><span>Employee</span><span>Plan</span><span>EE</span><span>vs avg</span></div>${t.map(t=>`<div class="tcm-pl-row">
<span>${E.esc(t.name)}${t.belowFloor?`<small title="Under the stat floor for this position. Best person available.">weak fit</small>`:``}</span>
<span class="${t.currentKey===e?`st`:`mv`}">${t.currentKey===e?`Stays`:`From ${E.esc(t.currentKey)}`}</span>
<span>${t.ee}</span>
<span class="${t.diffPct===null?`st`:t.diffPct>=0?`up`:`down`}">${t.diffPct===null?`—`:(t.diffPct>=0?`+`:``)+t.diffPct+`%`}</span></div>`).join(``)}`:`<p class="tcm-pl-none">Nobody here.</p>`,P+=`</div>`}),P+=`<details class="tcm-pl-how"><summary>How SCM builds this plan</summary><ol>
<li>It looks at how the benchmark companies split their staff between positions, scaled to your ${D(d.length,`employee`)}. "7 of 7" means the position has as many people as the plan wants.</li>
<li>It puts each employee where their main and second stats fit best. "vs avg" compares their working stats with the average of people in that position at those companies.</li>
<li>Someone under ${w}% of a position's stat needs is a weak fit, and only fills a slot nobody better can.</li>
<li>A move is kept only if it raises that person's EE by the minimum gain. Extra people in a position stay where they are.</li>
<li>The management bonus goes to employees who are losing EE, in any position, so after the moves it may go to different people.</li>
${S<d.length?`<li>Torn sent no effectiveness for ${D(d.length-S,`employee`)}, so their EE here is the stat fit only, without bonuses.</li>`:``}
<li>These are estimates. Torn has never published the EE formula, and this plan aims at stat fit, not income.</li>
</ol></details></div>`,P},_attachBenchmarkHandlers(e){let{typeInt:t,profile:n,typeName:r}=e,i=parseInt(n?.rating||0)||0,a=parseInt(n?.employees_capacity||n?.employees_hired||10),o=e=>document.getElementById(e),s=(e,t,n)=>o(e)?.addEventListener(t,n),c=e=>{let t=I.getSettings();Object.assign(t,e),I.saveSettings(t)},l=()=>this._renderTab(`benchmark`),u=(e,t)=>Math.max(1,Math.min(300,parseInt(o(e)?.value||String(t))||t));
[`overview`,`stats`,`advisor`].forEach(e=>s(`tcm-benchsub-`+e,`click`,()=>{c({benchSubTab:e}),l()})),s(`tcm-benchstats-sort`,`change`,e=>{c({benchStatsSort:e.target.value}),l()}),s(`tcm-benchstats-dir`,`click`,()=>{c({benchStatsDir:(I.getSettings().benchStatsDir||`desc`)===`desc`?`asc`:`desc`}),l()}),s(`tcm-benchstats-search`,`input`,e=>{let t=e.target.value.trim().toLowerCase();document.querySelectorAll(`#tcm-benchstats-tbody tr`).forEach(e=>{
e.style.display=!t||(e.dataset.search||``).includes(t)?``:`none`})}),s(`tcm-bench-samesize`,`change`,e=>{c({benchSameSize:e.target.checked}),l()});let d=()=>{let e=o(`tcm-bench-eta`);if(!e)return;let t=u(`tcm-bench-count`,50),n=o(`tcm-bench-workingstats`)?.checked,r=Math.min(t,u(`tcm-bench-ws-count`,20)),i=t+(n?r*a:0);e.textContent=`Estimated: ~${i.toLocaleString()} API calls · ~${Math.max(1,Math.ceil(i/60))} min at 60/min${n?` (working stats for top ${r} by income, ~${a} employees/company)`:``}`}
;s(`tcm-bench-workingstats`,`change`,e=>{c({benchFetchWorkingStats:e.target.checked});let t=o(`tcm-bench-ws-count-wrap`);t&&(t.style.display=e.target.checked?`flex`:`none`),d()}),s(`tcm-bench-ws-count`,`change`,e=>{let t=Math.max(1,Math.min(300,parseInt(e.target.value)||20));e.target.value=t,c({benchWsFetchCount:t}),d()}),s(`tcm-bench-ws-count`,`input`,d),s(`tcm-bench-count`,`change`,e=>{let t=Math.max(1,
Math.min(300,parseInt(e.target.value)||50));e.target.value=t,e.target.style.borderColor=`#374151`,c({benchFetchCount:t})}),s(`tcm-bench-count`,`input`,e=>{let t=parseInt(e.target.value)||0;e.target.style.borderColor=t>300?`#ef4444`:t<1?`#f59e0b`:`#374151`,d()});let f=$._benchSelectedCat||I.getSettings().benchSelectedCat||`same`;document.querySelectorAll(`.tcm-bench-cat`).forEach(e=>e.addEventListener(`click`,
()=>{document.querySelectorAll(`.tcm-bench-cat`).forEach(e=>e.classList.remove(`active`)),e.classList.add(`active`),f=$._benchSelectedCat=e.dataset.cat,c({benchSelectedCat:f}),l()}));let p=(e,r,o)=>{$._benchSelectedCat=f,$._benchFetching={done:0,total:0,category:f},$.startBenchmarkFetch(t,n,i,a,f,e,r,I.getSettings().benchFetchWorkingStats,o),l()};s(`tcm-bench-resume`,`click`,()=>{if($._benchFetching)return;
let e=I.getSettings();p(e.benchSameSize,e.benchFetchCount||50,e.benchWsFetchCount||20)}),s(`tcm-bench-discard`,`click`,()=>{I.clearBenchmarkPartial(),$._benchFetchError=null,l()}),s(`tcm-bench-delete-cache`,`click`,()=>{let e=I.getSettings().benchSameSize,t={same:`${i}★ Same Rating`,above:`${i+1}–${i+3}★`,top:`${Math.min(8,i+4)}–10★ Top`}[f]||f;confirm(`Delete cached benchmark data for "${t}" (${e?`same employee capacity only`:`all sizes`})?\n\nYou'll need to reload to see fresh data.`)&&(I.deleteBenchmarkCache(f,
e),l())}),s(`tcm-bench-export`,`click`,()=>{let e=I.getBenchmarkCache(f,I.getSettings().benchSameSize);if(!e){alert(`No benchmark data to export.`);return}let t=e.companyData||{},n=e=>(e||``).replace(/&#(\d+);/g,(e,t)=>String.fromCharCode(t)).replace(/&amp;/g,`&`).replace(/&#039;/g,`'`).replace(/&apos;/g,`'`).replace(/&quot;/g,`"`).replace(/&lt;/g,`<`).replace(/&gt;/g,`>`),i=Object.entries(e.companies||{
}).filter(([e])=>t[e]).sort(([,e],[,t])=>(t.daily_income||0)-(e.daily_income||0));if(!i.length){alert(`No fetched roster data to export. Load benchmark first.`);return}let a=[[`Rank`,`Company Name`,`Stars`,`Daily Income`,`Weekly Income`,`Employees`,`Capacity`,`Roster`]];i.forEach(([e,r],i)=>{let o=Object.values(t[e]||{}).filter(e=>e.position!==`Director`),s={};o.forEach(e=>{s[e.position]=(s[e.position]||0)+1}
),a.push([i+1,n(r.name),r.rating||``,r.daily_income||0,r.weekly_income||0,r.employees_hired||o.length||``,r.employees_capacity||``,Object.entries(s).map(([e,t])=>t>1?`${e} x${t}`:e).join(`, `)])}),me(a,`tcm_benchmark_${(r||``).replace(/\s+/g,`_`)}_${new Date().toISOString().slice(0,10)}.csv`)}),s(`tcm-bench-load`,`click`,()=>{if($._benchFetching)return;let e=I.getSettings().benchSameSize,n=I.getBenchmarkCache(f,
e);if(n&&n.typeInt===t&&n.sameSize===e&&Date.now()-(n.ts||0)<36e5){let e=o(`tcm-bench-load`);e&&(e.textContent=`✓ Already cached`,setTimeout(l,500));return}let r=u(`tcm-bench-count`,50),i=Math.min(r,u(`tcm-bench-ws-count`,20));c({benchFetchCount:r,benchWsFetchCount:i}),I.clearBenchmarkPartial(),p(e,r,i)})},_tabStock(e){let{stock:t,detailed:n,typeName:r}=e,i=n?.upgrades?.storage_space||0,a=p.STOCK_PRICES[r]||{
},o=p.STOCK_PRICES[r]!==void 0&&Object.keys(a).length===0&&!!(t&&Object.keys(t).length>0),s=X._stockSubTab||`current`,c=(e,t)=>{let n=s===e;return`<button class="tcm-stock-sub ${n?`active`:``}" data-sub="${e}"
style="background:${n?`rgba(74,222,128,0.15)`:`#1f2937`};border:1px solid ${n?`rgba(74,222,128,0.4)`:`#374151`};color:${n?`#4ade80`:`#9ca3af`};border-radius:4px;padding:5px 10px;cursor:pointer;font-size:12px;font-weight:600;">${t}</button>`},l=`<div class="u-gap-4 u-mb-10 u-pb-8 u-bdb-1-solid-1f2937 u-fw-wrap" style="display:flex;">
${c(`current`,`📦 Current Stock`)}
${o?c(`performance`,`📈 Performance`):``}
${c(`experiments`,`🧪 Experiments`)}
</div>`;if(s===`performance`)return l+this._tabStockPerformance(e);if(s===`experiments`)return l+this._tabPricingExperiments(e);if(!t||!Object.keys(t).length)return l+`<div class="tcm-notice">No stock data available yet. Refresh to load.</div>`;let u=Object.entries(t).map(([e,t])=>{let n=t.in_stock||0,r=t.on_order||0,i=t.sold_amount||0,o=a[e]||null,s=o?Math.max(0,Math.ceil(i*7)-n-r):0;return{name:e,
inStock:n,onOrder:r,soldDaily:i,daysLeft:i>0?n/i:n>0?999:0,costPer:o,needMore:s,reorderCost:o&&s>0?s*o:null}}).sort((e,t)=>e.daysLeft-t.daysLeft),d=e=>u.reduce((t,n)=>t+n[e],0),f=d(`inStock`),m=d(`onOrder`),h=d(`soldDaily`),g=`<div class="u-jc-space-between u-ai-center u-p-8-0-5 u-bdb-1-solid-1f2937 u-mb-10" style="display:flex;">
<span class="u-fs11 u-b7 u-t4 u-tt-uppercase u-ls-0_12em u-ff-inter-sans-serif-2">Company Stock</span>
<a href="https://www.torn.com/companies.php?step=your&type=1#/tab=stock&option=stock" target="_blank" class="u-bg-rgba-74-222-128-0_1 u-bd-1-solid-rgba-74-222-128-0_3 u-ok u-rad-4 u-p-3-8 u-fs11 u-b6 u-tdec-none u-tt-uppercase u-ls-0_04em">↗ Manage Stock</a>
</div>`;if(i){let e=Math.round((f+m)/i*100),t=e>90?`red`:e>70?`amber`:``;g+=`<div class="tcm-card"><div class="tcm-card-body">
${E.row(`Storage`,K.fmtNum(i))}
${E.row(`In stock`,K.fmtNum(f))}
${E.row(`On order`,K.fmtNum(m))}
${E.row(`Free space`,K.fmtNum(i-f-m),t)}
<div class="u-mt-6">
<div class="tcm-bar"><div class="tcm-bar-fill ${t}" style="width:${Math.min(100,e)}%"></div></div>
<div class="u-fs11 u-t3 u-mt-2 u-r">${e}% used</div>
</div>
</div></div>`}g+=`<div class="tcm-section-label u-mt-4">Products — sorted by urgency</div>`;let _=I.get(`stock_sold_reset_flag`,!1);return u.forEach(e=>{let t=e.daysLeft,n=t===-1?`#6b7280`:t<=2?`#ef4444`:t<=5?`#f59e0b`:`#4ade80`,r=t===-1?_?`Recalculating...`:`Calculating...`:t>=999?`∞ days`:t===0?`⚠ OUT OF STOCK`:`${t.toFixed(1)}d left`,i=e.soldDaily>0&&h>0?Math.round(e.soldDaily/h*100):0;g+=`<div class="tcm-card u-mb-6"><div class="tcm-card-body u-p-8-12">
<div class="u-jc-space-between u-ai-center u-mb-4" style="display:flex;">
<span class="u-b7 u-t1 u-fs13">${e.name}</span>
<span style="font-family:'JetBrains Mono',monospace;font-size:12px;color:${n};font-weight:700;">${r}</span>
</div>
<div class="u-gap-6 u-fw-wrap u-mb-4" style="display:flex;">
<span class="tcm-stat-chip">Stock: ${K.fmtNum(e.inStock)}</span>
<span class="tcm-stat-chip">Order: ${K.fmtNum(e.onOrder)}</span>
<span class="tcm-stat-chip">${e.soldDaily>0?K.fmtNum(e.soldDaily)+`/day`:`no sales`}</span>
${e.costPer?`<span class="tcm-stat-chip">$${e.costPer}/unit</span>`:``}
<span class="tcm-stat-chip">${i}% of sales</span>
</div>
${e.needMore>0?`<div class="u-fs11 u-warn">⚠ Order ${K.fmtNum(e.needMore)} more (7d supply)${e.reorderCost?` — est. <strong class="u-t1">`+K.fmtCash(e.reorderCost)+`</strong>`:``}</div>`:`<div class="u-fs11 u-ok">✓ Well stocked (7d+)</div>`}
</div></div>`}),g+=`<div class="tcm-notice u-fs10">Units sold reset at the daily reset (18:00-18:15 TCT). Days left = current stock ÷ today's sales. Reorder cost from Wiki wholesale prices.</div>`,l+g},_bestDaysHtml(e){let t=e=>e==null?`—`:(e<0?`-$`:`$`)+Math.abs(Math.round(e)).toLocaleString(`en-US`),a=h[e[0]?.typeName]||{},s=e=>{let t=q.normalize(e);return a[t]||a[e]||t.split(` `).map(e=>e[0]).join(``).toUpperCase().slice(0,
2)},c={...Object.fromEntries(I.getSnapshots().filter(e=>e?.date&&e.adBudget!=null).map(e=>[e.date,e.adBudget])),...I.get(`ad_days`,{})},l=[...e.map((t,r)=>n(t,K.soldPrice,e[r+1],c))].sort((e,t)=>t.profit-e.profit),u=I.getEESnapshots(),d=i(o(l),u,5,s),f=i(l.filter(e=>r(e)?.ok),u,5,s);if(X._bestDays=[...d,...f],!d.length)return``;let m=p.STOCK_PRICES[e[0]?.typeName],g=m&&!Object.keys(m).length?`make`:`add to stock`,
_=e=>Math.round(e).toLocaleString(`en-US`),v=X.state?.employees||{},y=(e,n)=>this._bestDayHtml(e,n,v,t,_,g);return`<div class="tcm-pl"><details class="tcm-pl-pos tcm-pl-fold u-mt-0 u-mb-10" open><summary class="tcm-pl-head"><b>🏆 Best days in this range</b><span class="tcm-pl-avg">Tap a day to see who worked where</span></summary>
<p class="tcm-pl-pad u-m-0">The most profitable days, with the price, ads and roster you had. ✓ means you can repeat it; ⚠ means it sold more than you ${g===`make`?`made`:`added to stock`} that day, so it ran your stock down. When the top days all ran stock down, the best repeatable days are added so you have one to copy. Rebuild saves that roster as a position backup you can restore on Torn's Employees page (positions only, pay is not changed).</p>
${d.map((e,t)=>y(e,t)).join(``)}</details>
${f.length?`<details class="tcm-pl-pos tcm-pl-fold tcm-bd-rep u-mt-0 u-mb-10"><summary class="tcm-pl-head"><b>✓ Best repeatable days</b><span class="tcm-pl-avg">${f.length} most profitable days you can copy every day</span></summary>
<p class="tcm-pl-pad u-m-0">Only days that sold no more than they ${g===`make`?`made`:`added to stock`} that day (10% leeway), so the profit did not come from old stock.</p>
${f.map((e,t)=>y(e,t)).join(``)}</details>`:``}</div>`},_bestDayHtml(e,t,n,i,a,o){let s=Object.entries(e.positions).sort((e,t)=>t[1]-e[1]).map(([e,t])=>`${e}:${t}`).join(` `),c=e.employees?Object.entries(e.employees).sort((e,t)=>String(e[1].position).localeCompare(String(t[1].position))):[],l=c.filter(([e])=>!n[e]).length,u=r(e),f=u?u.ok?`<span class="up">✓ repeatable</span>`:`<span class="warn">⚠ stock ran down</span>`:``,
p=u?u.ok?`<p class="tcm-pl-note">Sold ${a(e.sold)} and ${o===`make`?`made`:`added`} ${a(u.made)} that day, so you can repeat it.</p>`:`<p class="tcm-pl-note tcm-pl-warnline">Sold ${a(e.sold)}, but ${o===`make`?`made`:`added`} only ${a(u.made)} that day: ${a(u.extra)} came from stock you already had. Not something you can repeat every day.</p>`:``;return`<details class="tcm-pl-day">
<summary><b>${t+1}. ${e.date}</b><span class="up">${i(e.profit)}</span>${f}<span class="dim">${e.price==null?`—`:i(e.price)} · ads ${e.ads==null?`—`:d(e.ads)} · ${e.employeeCount} staff (${s||`—`})${e.avgEE==null?``:` · avg EE `+e.avgEE}</span></summary>
${p}
${e.employees?`<div class="tcm-pl-chips">${c.map(([e,t])=>`<span class="tcm-pl-chip${n[e]?` have`:``}">${E.esc(t.position)} · ${E.esc(t.name)}${n[e]?``:` (left)`}</span>`).join(``)}</div>
<div class="tcm-pl-ctl"><button class="tcm-btn green u-fs11 u-p-3-8 tcm-bd-rebuild" data-date="${e.date}">↺ Rebuild this roster</button>${l?`<span class="tcm-pl-note">${l} of them left; they are skipped.</span>`:``}</div>
<div class="tcm-bd-msg u-fs11 u-mt-5"></div>`:`<p class="tcm-pl-note">SCM only has staff counts for this day, not who was where, so it cannot rebuild it. Names are saved for every day SCM is opened.</p>`}
</details>`},_stockPerfRowsHtml(e){let t=e=>e==null?`—`:Number(e).toLocaleString(`en-US`),n=e=>e==null?`—`:`$`+Number(e).toLocaleString(`en-US`);if(!e.length)return`<div class="tcm-notice">
No performance data yet for this range.<br>
Click <strong>Refresh Now</strong> or wait for the next auto-refresh after the daily reset (18:00-18:15 TCT).
</div>`;let r=`grid-template-columns:minmax(0,1.7fr) minmax(0,0.8fr) minmax(0,0.7fr) minmax(0,0.7fr) minmax(0,0.7fr) minmax(0,1fr) minmax(0,1.1fr) minmax(0,0.7fr);`,i=[];e.forEach((t,n)=>{let r=e[n+1],a=Object.keys(t.products||{});a.forEach((e,n)=>{let o=t.products[e],s=r?.products?.[e],c=o.sold_amount||0,l=o.in_stock||0,u=K.soldPrice(o),d=s==null?null:l-(s.in_stock||0)+c,f=s==null?null:(K.soldPrice(s)-(s.cost||0))*(s.sold_amount||0);
i.push({entry:t,pi:n,multi:a.length>1,prodName:e,sold:c,stock:l,price:u,created:d,netFlow:d==null?null:d-c,profit:(u-(o.cost||0))*c,prevProfit:f,worth:o.sold_worth||0})}),a.length||i.push({entry:t,pi:0,empty:!0})});let a=i.filter(e=>!e.empty),o=a.slice().sort((e,t)=>t.profit-e.profit),s=e=>{let t=o.indexOf(e),n=o.length;return`hsl(${n>1?Math.round(130-t/(n-1)*130):130} 70% 60%)`},c=a.length?a.reduce((e,
t)=>e+t.profit,0)/new Set(a.map(e=>e.entry.date)).size:0,l=o[0],u=o[o.length-1];return`<div class="tcm-pl">
${a.length?`<div class="tcm-pl-top u-mb-10"><div class="tcm-pl-ans"><b>${n(Math.round(c))}</b><span>average profit a day over ${e.length} day${e.length===1?``:`s`}</span></div>
<p>Best day <strong class="up">${l.entry.date} (${n(l.profit)})</strong> · worst day <strong class="down">${u.entry.date} (${n(u.profit)})</strong>. Profit colours run from green (best day in this range) to red (worst).</p></div>`:``}</div>${this._bestDaysHtml(e)}<div class="tcm-pl">
<div class="tcm-pl-pos u-mt-0"><div class="tcm-pl-row tcm-pl-th tcm-pl-perf" style="${r}"><span>Day</span><span>Price</span><span>Sold</span><span>Made</span><span>Stock</span><span>Revenue</span><span>Profit</span><span>Net</span></div>
${i.map(e=>{let i=e.entry,a=Object.entries(i.positions||{}).sort((e,t)=>t[1]-e[1]).map(([e,t])=>`${e}:${t}`).join(` `),o=e.pi===0?`${i.date}<small class="tcm-pl-req" title="${a}">${i.employeeCount} staff${a?`<span class="tcm-pl-staff"> · ${a}</span>`:``}</small>`:``;if(e.empty)return`<div class="tcm-pl-row" style="grid-template-columns:minmax(0,1.7fr) minmax(0,5fr);"><span>${o}</span><span class="dim tcm-pl-left">No product data captured</span></div>`;
let c=e.prevProfit==null||e.profit===e.prevProfit?``:e.profit>e.prevProfit?` <span class="tcm-pl-arr up">▲</span>`:` <span class="tcm-pl-arr down">▼</span>`;return`<div class="tcm-pl-row tcm-pl-perf${e.pi?` tcm-pl-sub-row`:``}" style="${r}">
<span>${o}${e.multi?`<small class="tcm-pl-req">${E.esc(e.prodName)}</small>`:``}</span>
<span>${n(e.price)}</span>
<span>${t(e.sold)}</span>
<span class="dim">${e.created==null?`—`:t(e.created)}</span>
<span class="dim">${t(e.stock)}</span>
<span class="dim">${n(e.worth)}</span>
<span style="color:${s(e)};">${n(e.profit)}${c}</span>
<span class="${e.netFlow==null?`dim`:e.netFlow>=0?`up`:`down`}">${e.netFlow==null?`—`:(e.netFlow>=0?`+`:``)+t(e.netFlow)}</span>
</div>`}).join(``)}
</div>
<details class="tcm-pl-how"><summary>What the columns mean</summary><ol>
<li><strong>Profit</strong> = (price − cost) × units sold. ▲▼ = up or down on the day before.</li>
<li><strong>Made</strong> = today's stock − yesterday's stock + today's sold (needs 2 days in a row).</li>
<li><strong>Net</strong> (net flow) = made − sold. Below zero means stock is shrinking.</li>
</ol></details></div>`},async _loadStockPerfRange(e,t,n,r=!0){r&&(e.innerHTML=`<div class="tcm-notice">Loading…</div>`);let i=n===`all`?null:new Date(Date.now()-n*864e5).toISOString().slice(0,10);try{let n=await Q.getStockPerfRange(t,i);e.innerHTML=this._stockPerfRowsHtml(n)}catch(n){console.warn(`[TCM] IndexedDB read failed, falling back to local cache:`,n);let r=I.getStockPerf().filter(e=>e.typeId===t&&(!i||e.date>=i)).slice().reverse();
e.innerHTML=this._stockPerfRowsHtml(r)}},_tabStockPerformance(e){let t=K.lastClosedDate(),n=Number(e.typeInt),r=I.getSettings().stockPerfRangeDays||7,i=I.getStockPerf().filter(e=>e.typeId===n&&e.date<=t).slice().reverse().slice(0,7),a=(e,t)=>`<button class="tcm-perf-range-btn ${r===t?`active`:``}" data-days="${t}">${e}</button>`;return`
<div class="u-jc-space-between u-ai-center u-mb-8 u-fw-wrap u-gap-6" style="display:flex;">
<div>
<div class="u-fs12 u-t3">Full history is kept — pick a range below. Data is saved automatically on each SCM refresh after the daily reset (18:00-18:15 TCT).</div>
</div>
<div class="u-gap-6" style="display:flex;">
<button id="tcm-perf-fix-dates-btn" class="tcm-btn u-fs11 u-p-3-10">🔧 Fix Duplicate Rows</button>
<button id="tcm-perf-refresh-btn" class="tcm-btn green u-fs11 u-p-3-10">↺ Refresh Now</button>
</div>
</div>
<div class="tcm-mode-toggle u-mb-10" style="display:inline-flex;">
${a(`7 Days`,7)}
${a(`14 Days`,14)}
${a(`30 Days`,30)}
${a(`Last 3 Months`,90)}
${a(`All Time`,`all`)}
</div>
<div id="tcm-stockperf-body">${this._stockPerfRowsHtml(i)}</div>`},_tabPricingExperiments(e){let{stock:t,typeInt:n}=e,r=Number(n),i=I.getPriceHistory().filter(e=>e.typeId===r),a=I.getActivePriceExperiment(),o=I.getPriceExperimentHistory().filter(e=>e.typeId===r),s=(X._rrpPerf=X._rrpPerf||{})[r];(!s||Date.now()-s.ts>36e5)&&(X._rrpPerf[r]={ts:Date.now(),rows:s?.rows||I.getStockPerf()},Q.getStockPerfRange(r,
null).then(e=>{X._rrpPerf[r]={ts:Date.now(),rows:e},X._currentTab===`stock`&&X._stockSubTab===`experiments`&&X._renderTab(`stock`)}).catch(()=>{}));let c=e.snapshot?.adBudget??null,{items:l,days:u}=I.analyzeBestRrp(r,X._rrpPerf[r].rows,c),d=D.market(r),f=e=>e==null?`—`:(Math.round(e)<0?`-$`:`$`)+Math.abs(Math.round(e)).toLocaleString(`en-US`),p=e=>e==null?`—`:Math.round(e).toLocaleString(`en-US`),m=``,
h=K.lastClosedDate(),g=i.find(e=>e.date===h),_=Object.entries(t||{}).filter(([e,t])=>{let n=g?.items?.[e]?.price;return n!=null&&t.price!=null&&Math.round(t.price)!==Math.round(n)}).map(([e])=>e);if(m+=`<div class="tcm-pl">`,_.length>0&&(m+=`<p class="tcm-pl-warn u-mt-0 u-mb-10"><strong>${_.join(`, `)}</strong>: the price changed on Torn. Everything below still shows the last full day; the new price shows up after the daily reset (18:00–18:15 TCT).</p>`),
a&&a.typeId===r){let e=i.filter(e=>e.date>=a.startDate).length,t=Math.max(0,a.plannedDays-e),n=Math.min(100,a.plannedDays>0?Math.round(e/a.plannedDays*100):0);m+=`<div class="tcm-pl-top u-mb-12">
<div class="tcm-pl-ctl u-mt-0">
<div class="tcm-pl-ans u-m-0"><b>${E.esc(a.name)}</b><span>running</span></div>
<span class="u-ml-auto"><button class="tcm-btn green u-fs11 u-p-4-10" id="tcm-exp-complete-btn">✓ Complete</button>
<button class="tcm-btn red u-fs11 u-p-4-10" id="tcm-exp-cancel-btn">✕ Cancel</button></span>
</div>
<p>Target <strong class="up">${a.targetRrpPct}% of RRP</strong> · ${e} of ${a.plannedDays} days collected · ${t>0?t+` days to go`:`<span class="warn">done, press Complete</span>`}</p>
<span class="tcm-pl-bar u-mt-8"><i><b style="width:${n}%;background:${t<=0?`#f59e0b`:`#4ade80`};"></b></i></span>
</div>`}else{let e=(e,t)=>`<label class="tcm-pl-field"><span>${e}</span><input ${t} class="tcm-input u-w-100p u-bs-border-box u-fs12" /></label>`;m+=`<div class="tcm-pl-top u-mb-12">
<div class="tcm-pl-sub">Run a price experiment</div>
<div class="u-gtc-1fr-1fr-1fr u-gap-8" style="display:grid;">
${e(`Name`,`type="text" id="tcm-exp-name" placeholder="e.g. Test 95% RRP"`)}
${e(`Target RRP %`,`type="number" id="tcm-exp-rrp-pct" value="90" min="1" max="500"`)}
${e(`Days`,`type="number" id="tcm-exp-days" value="7" min="3" max="30"`)}
</div>
<div class="tcm-pl-ctl"><button class="tcm-btn green u-fs12 u-p-6-14" id="tcm-exp-start-btn">▶ Start Experiment</button></div>
<p>Set your prices in Torn to match the target. SCM tracks the daily sales; come back after 7+ days.</p>
</div>`}if(Object.keys(l).length>0){m+=`
<div class="tcm-section-label">📊 Best RRP% — What Actually Made Money</div>
<p class="tcm-pl-note u-m-0">From ${u} days of your stock history. Every number is an average a day at that price. "Kept after ads" is profit after stock cost minus that day's ad budget; green is your best price, red your worst.</p>
${D.choice()===`yes`?d&&d.sharing===!1?`<p class="tcm-pl-note u-m-0">Other companies&rsquo; prices show here once SCM has sent your first daily snapshot (after the next daily reset).</p>`:``:`<p class="tcm-pl-note u-m-0">Turn on Help improve SCM in Settings to also see what other companies of your type charge for each product.</p>`}`;let e=`grid-template-columns:minmax(0,1.15fr) 38px minmax(0,0.75fr) minmax(0,1.1fr) minmax(0,1fr) minmax(0,0.9fr);`,
n=(e,t)=>`hsl(${t>1?Math.round(130-e/(t-1)*130):130} 70% 60%)`;Object.entries(l).forEach(([r,{ranked:i,bestNetPct:a,bestRevenuePct:o,bestSoldPct:s,bestAtAdPct:c}])=>{if(!i.length)return;let l=t?.[r],u=g?.items?.[r]?.price,h=u==null?l?.price&&l.price>0?Math.round(l.price):null:Math.round(u),_=h!=null&&l?.rrp>0?Math.round(h/l.rrp*100):null,v=h!==null&&h===a,y=e=>i.find(t=>t.pct===e),b=e=>`$${e.toLocaleString(`en-US`)}${y(e)?.rrpPct==null?``:` (${y(e).rrpPct}%)`}`,
x=a==null?null:y(a),S=[c!=null&&c!==a?`On days with ads near today's, <strong class="up">${b(c)}</strong> did best.`:``,o!=null&&o!==a?`Most revenue: <span class="info">${b(o)}</span>.`:``,s!=null&&s!==a&&s!==o?`Most units sold: <span class="warn">${b(s)}</span>.`:``].filter(Boolean).join(` `),C=i.slice().sort((e,t)=>t.avgNet-e.avgNet);m+=`<div class="tcm-pl-pos"><div class="tcm-pl-head"><b>${r}</b>${v?`<span class="tcm-pl-fill ok">Best price already</span>`:``}${_===null?``:`<span class="tcm-pl-avg">Now <b class="u-vio">$${h.toLocaleString(`en-US`)} (${_}%)</b></span>`}</div>
${d?.items?.[r]?`<div class="tcm-pl-pad">${B(d.items[r],h,l?.rrp)}</div>`:``}
${x?`<p class="tcm-pl-pad u-m-0">Best price: <strong class="up">${b(a)}</strong>. It kept <strong class="up">${f(x.avgNet)}</strong> a day after ads, on average over ${x.days} day${x.days===1?``:`s`}${x.days<3?` (few days, so less sure)`:``}.${S?` `+S:``}</p>`:``}
<div class="tcm-pl-row tcm-pl-th tcm-pl-px" style="${e}"><span>Price</span><span>Days</span><span>Avg sold</span><span>Avg kept after ads</span><span>Avg profit</span><span>Avg ads</span></div>
${C.map((t,r)=>{let i=t.pct===h,a=n(r,C.length);return`<div class="tcm-pl-row tcm-pl-px${r===0?` tcm-pl-best`:``}" style="${e}">
<span style="color:${a};">$${t.pct.toLocaleString(`en-US`)}${t.rrpPct==null?``:` <small class="tcm-pl-in">${t.rrpPct}%</small>`}${r===0?` <em class="tcm-pl-tag tcm-pl-best-tag">★ Best</em>`:``}${i?` <em class="tcm-pl-tag u-vio">now</em>`:``}</span>
<span class="dim">${t.days}</span>
<span>${p(Math.round(t.avgSold))}</span>
<span style="color:${a};">${f(t.avgNet)}</span>
<span class="dim">${f(t.avgProfit)}</span>
<span class="dim">${f(t.avgAd)}</span>
</div>`}).join(``)}
</div>`})}else m+=`
<div class="tcm-section-label">📊 Price Intelligence</div>
<p class="tcm-pl-empty">No data yet. SCM saves your prices and sales on every refresh; after a few days you'll see which price earns the most for each product.</p>`;if(i.length>=2){let e=`grid-template-columns:86px minmax(0,1fr) 54px 64px minmax(0,1fr);`;m+=`
<div class="tcm-section-label u-mt-14">Last 7 Days</div>
<div class="tcm-pl-pos u-mt-0"><div class="tcm-pl-row tcm-pl-th" style="${e}"><span>Date</span><span>Product</span><span>RRP %</span><span>Sold</span><span>Profit a day</span></div>
${i.filter(e=>e.date<=h).reverse().slice(0,7).flatMap(t=>Object.entries(t.items||{}).map(([n,r])=>{let i=r.rrpPct==null?`dim`:r.rrpPct>=100?`warn`:r.rrpPct>=70?`up`:`down`;return`<div class="tcm-pl-row" style="${e}">
<span>${t.date.slice(5)}${a&&t.date>=a.startDate?` <em class="tcm-pl-tag up">test</em>`:``}</span>
<span class="dim">${n}${r._currentPrice?` <span class="warn" title="Price changed that day; sales use the price at the time">⚠</span>`:``}</span>
<span class="${i}">${r.rrpPct==null?`—`:r.rrpPct+`%`}</span>
<span>${p(r.sold)}</span>
<span class="${r.profit>=0?`up`:`down`}">${f(r.profit)}</span>
</div>`})).join(``)}
</div>`}return o.length&&(m+=`<div class="tcm-section-label u-mt-14">Past Experiments (${o.length})</div><div class="tcm-pl-pos u-mt-0">${o.map(e=>`<div class="tcm-pl-row" style="grid-template-columns:minmax(0,1fr) auto;">
<span>${E.esc(e.name)}<small class="tcm-pl-req">${e.targetRrpPct}% RRP · from ${e.startDate} · ${e.daysCollected||0} days · ${e.status}</small></span>
<span><button class="tcm-exp-hist-delete tcm-btn red u-fs10 u-p-2-8" data-id="${e.id}">✕</button></span>
</div>`).join(``)}</div>`),i.length>0&&(m+=`<div class="u-r u-mt-10">
<button class="tcm-btn red u-fs11 u-p-3-8" id="tcm-price-history-clear">✕ Clear All Price History</button>
</div>`),m+`</div>`},_tabCalc(e){let t=I.getSettings().calcSubTab||`calculator`,n=`
<div class="tcm-mode-toggle u-mb-12">
<button class="${t===`calculator`?`active`:``}" id="tcm-calcsub-calculator">Calculator</button>
<button class="${t===`sales`?`active`:``}" id="tcm-calcsub-sales">Train Sales</button>
</div>`;if(t===`sales`)return n+this._tabTrainSales(e);let{employees:r,typeName:i,directorId:a}=e,o=Object.entries(Y.positions(i)||{}).sort((e,t)=>t[1].priGain+t[1].secGain-(e[1].priGain+e[1].secGain)),s=Object.entries(r||{}).filter(([e,t])=>t.position!==`Director`&&String(e)!==String(a||``)).sort((e,t)=>(t[1].effectiveness?.total||0)-(e[1].effectiveness?.total||0)).map(([e,t])=>`<option value="${e}">${t.name} (${t.position})</option>`).join(``),
c=(e,t)=>`<div class="u-gtc-1fr-1fr-1fr u-gap-8 u-mb-10" style="display:grid;">${[`man`,`int`,`end`].map(n=>`
<div><div class="u-fs12 u-t3 u-mb-3">${n.toUpperCase()}${t}</div>
<input class="tcm-input u-w-100p u-bs-border-box" id="${e}-${n}" type="number" min="0" placeholder="0"/></div>`).join(``)}
</div>`;return n+`
<div class="tcm-section-label">Trains Calculator</div>
<div class="tcm-notice u-fs11">
Two modes: <strong>Target Stats</strong> — how many trains to reach a goal.
<strong>Reverse</strong> — what stats will N trains give you.
Employee selection is optional; leave blank to enter stats manually.
Includes train-swap analysis (move to high-gain role after the daily reset (18:00-18:15 TCT), train, move back).
</div>
<div class="tcm-card"><div class="tcm-card-body">
<div class="tcm-section-label">Employee (optional)</div>
<select class="tcm-input u-w-100p u-mb-6" id="calc-emp"><option value="">— Manual entry —</option>${s}</select>
<div id="calc-emp-stats" class="u-mb-8"></div>
<div class="tcm-section-label">Current Stats</div>
${c(`calc-cur`,``)}
<div class="tcm-section-label">Training Position</div>
<select class="tcm-input u-w-100p u-mb-4" id="calc-pos"><option value="">— Select position —</option>${o.map(([e,t])=>`<option value="${e}">${e} (+${t.priGain} ${t.primary.toUpperCase()}, +${t.secGain} ${t.secondary.toUpperCase()})</option>`).join(``)}</select>
<div class="u-fs12 u-t3 u-mb-8">Primary stat gains +50/train, secondary +25/train in this position.</div>
<div class="tcm-section-label">Main Role (for EE impact + train-swap)</div>
<select class="tcm-input u-w-100p u-mb-8" id="calc-main-pos"><option value="">— Same as training position —</option>${o.map(([e])=>`<option value="${e}">${e}</option>`).join(``)}</select>
<div class="tcm-mode-toggle u-mb-10">
<button class="active" id="calc-mode-target">Target Stats</button>
<button id="calc-mode-reverse">N Trains → Stats</button>
</div>
<div id="calc-target-panel">
<div class="tcm-section-label">Target Stats</div>
${c(`calc-target`,` target`)}
</div>
<div id="calc-reverse-panel" style="display:none;">
<div class="tcm-section-label">Number of Trains</div>
<input class="tcm-input u-w-100p u-bs-border-box u-mb-10" id="calc-num-trains" type="number" min="1" placeholder="e.g. 100"/>
</div>
<button class="tcm-btn green u-w-100p" id="calc-run">Calculate</button>
</div></div>
<div id="calc-result" class="u-mt-10"></div>
`},_attachCalcHandlers(e){let t=I.getSettings(),n=e=>document.getElementById(e),r=e=>()=>{t.calcSubTab=e,I.saveSettings(t),this._renderTab(`calc`)};if(n(`tcm-calcsub-calculator`)?.addEventListener(`click`,r(`calculator`)),n(`tcm-calcsub-sales`)?.addEventListener(`click`,r(`sales`)),(t.calcSubTab||`calculator`)===`sales`){this._attachTrainSalesHandlers(e);return}let{employees:i,typeName:a}=e,o=Y.positions(a)||{
},s=`target`,c=e=>()=>{s=e,n(`calc-mode-target`).classList.toggle(`active`,e===`target`),n(`calc-mode-reverse`).classList.toggle(`active`,e===`reverse`),n(`calc-target-panel`).style.display=e===`target`?``:`none`,n(`calc-reverse-panel`).style.display=e===`reverse`?``:`none`};n(`calc-mode-target`)?.addEventListener(`click`,c(`target`)),n(`calc-mode-reverse`)?.addEventListener(`click`,c(`reverse`)),n(`calc-emp`)?.addEventListener(`change`,
e=>{let t=i[e.target.value],r=n(`calc-emp-stats`);if(!r)return;if(!t){r.innerHTML=``;return}let a={man:t.manual_labor||0,int:t.intelligence||0,end:t.endurance||0};for(let e in a)n(`calc-cur-`+e).value=a[e],n(`calc-target-`+e).value=a[e];r.innerHTML=`
<div class="u-gap-6 u-fw-wrap u-mb-4" style="display:flex;">
<span class="tcm-stat-chip">MAN: ${K.fmtNum(a.man)}</span>
<span class="tcm-stat-chip">INT: ${K.fmtNum(a.int)}</span>
<span class="tcm-stat-chip">END: ${K.fmtNum(a.end)}</span>
<span class="tcm-stat-chip">EE: ${t.effectiveness?.total||0}</span>
<span class="tcm-stat-chip">${t.position}</span>
</div>`;let o=q.normalize(t.position);for(let e of[`calc-pos`,`calc-main-pos`]){let r=n(e),i=r&&[...r.options].find(e=>e.value===o||e.value===t.position);i&&(r.value=i.value)}});let l=(e,t,n=``)=>`<div class="tcm-row"><span class="lbl">${e}</span><span class="val${n?` `+n:``}">${t}</span></div>`,u=(e,t)=>K.totalEff(t[e.primary],e.priReq,t[e.secondary],e.secReq),d=(e,t)=>`${e} → ${t} (${t-e>=0?`+`:``}${t-e})`;
n(`calc-run`)?.addEventListener(`click`,()=>{let e=n(`calc-pos`)?.value,t=n(`calc-main-pos`)?.value||e,r=e?o[e]:null,a=t?o[t]:null,c=n(`calc-result`);if(!c)return;if(!r){c.innerHTML=`<div class="tcm-warn-box">Select a training position first.</div>`;return}let f=e=>parseInt(n(e)?.value||`0`)||0,m={man:f(`calc-cur-man`),int:f(`calc-cur-int`),end:f(`calc-cur-end`)},h=r.primary,g=r.secondary,_=i[n(`calc-emp`)?.value]||null,
v=_?_.name:`Manual`,y=p.TRAIN_PRIMARY,b=p.TRAIN_SECONDARY,x=e=>({...m,[h]:m[h]+e*y,[g]:m[g]+e*b}),S=u(r,m);if(s===`reverse`){let i=parseInt(n(`calc-num-trains`)?.value||`0`);if(i<1){c.innerHTML=`<div class="tcm-warn-box">Enter a number of trains ≥ 1.</div>`;return}let o=x(i),s=u(r,o),f=``;if(a&&t!==e){let e=u(a,m),n=u(a,o);f=l(`WS EE benefit in ${t} (stat gains carry over)`,d(e,n),n-e>0?`green`:`red`)}
c.innerHTML=`<div class="tcm-card"><div class="tcm-card-body">
<div class="tcm-section-label">${v}: ${i} trains in ${e}</div>
${l(`${h.toUpperCase()} gain (+${y}/train)`,`+${K.fmtNum(i*y)} → ${K.fmtNum(o[h])}`,`green`)}
${l(`${g.toUpperCase()} gain (+${b}/train)`,`+${K.fmtNum(i*b)} → ${K.fmtNum(o[g])}`,`green`)}
${l(`WS EE in training position`,`${S} → ${s} (+${s-S})`)}
${f}
</div></div>`;return}let C={man:f(`calc-target-man`)||m.man,int:f(`calc-target-int`)||m.int,end:f(`calc-target-end`)||m.end},w=Math.max(0,Math.ceil((C[h]-m[h])/y),Math.ceil((C[g]-m[g])/b)),T=x(w),E=u(r,T),D=!t||t===e,O=D?r:a,k=``,A=``;if(O){let n=u(O,m),r=u(O,T),i=r-n;k=l(`WS EE in ${t||e} (stat gains carry over permanently)`,d(n,r),i>0?`green`:i<0?`red`:``),D||(A=`<div class="tcm-card u-mt-8 u-bdc-rgba-245-158-11-0_3 u-bg-rgba-245-158-11-0_04">
<div class="tcm-card-body">
<div class="tcm-section-label u-warn">Train-Swap Technique</div>
<div class="tcm-notice u-fs11">
After the daily reset (18:00-18:15 TCT, once the daily EE calculation has run), move
<strong>${v}</strong> from <strong>${t}</strong> to
<strong>${e}</strong>, have them trained, then move back.
The daily EE calculation already ran — this position change does not
affect today's revenue or EE bonuses.
</div>
${l(`Their EE in ${e}`,`${S} (temp)`,S>=50?`amber`:`red`)}
${l(`Stat gain per train`,`+${y} ${h.toUpperCase()}, +${b} ${g.toUpperCase()}`)}
</div>
</div>`)}c.innerHTML=`
<div class="tcm-card"><div class="tcm-card-body">
<div class="tcm-section-label">${v} → ${e}</div>
${l(`Trains needed`,w,`green u-fs15 u-b8`)}
${l(`${h.toUpperCase()} (primary +${y})`,`+${w*y} (${K.fmtNum(m[h])} → ${K.fmtNum(T[h])})`)}
${l(`${g.toUpperCase()} (secondary +${b})`,`+${w*b} (${K.fmtNum(m[g])} → ${K.fmtNum(T[g])})`)}
${l(`WS EE in ${e}`,`${S} → ${E} (+${E-S})`)}
${k}
</div></div>
${A}`})},_tabTrainSales(e){let{employees:t,directorId:n}=e,r=I.getTrainedLog(),i=I.trainToday(),a=e.profile?.rating||0,{bonus:o,total:s}=this._trainBudget(e),c=I.getTrainSales(),l=Math.max(0,s-c.filter(e=>e.active!==!1&&(e.dailyReservation||0)>0).reduce((e,t)=>e+(t.dailyReservation||0),0)),u=I.trainExclSet(t),d=Object.keys(t||{}).filter(e=>t[e].position!==`Director`&&String(e)!==String(n||``)&&!u.has(e)).length,
f=I.shiftDate(I.trainToday(),-7),p=c.map(e=>{let t=new Set,n=(r[e.buyerEmpId]||[]).filter(t=>t.ts&&t.date>=(e.startDate||``)).filter(e=>{let n=e._logId||e.ts;return!t.has(n)&&(t.add(n),!0)}),i=Math.max(0,n.length+(e.doneAdjust||0)),a=Math.max(0,e.totalTrains-i),o=e.dailyReservation>0?e.dailyReservation:n.filter(e=>e.date>=f).length/7;return{...e,done:i,rawDone:n.length,remaining:a,cashEarned:i*e.pricePerTrain,
cashRemaining:a*e.pricePerTrain,totalValue:e.totalTrains*e.pricePerTrain,daysToComplete:o>0?Math.ceil(a/o):null,dailyRate:o}}),m=p.filter(e=>e.active!==!1&&!e.deleted),h=p.filter(e=>e.active===!1&&!e.deleted),g=m.filter(e=>R(e,I.trainToday())).reduce((e,t)=>e+(t.dailyReservation||0),0),_=e=>t[e.buyerEmpId]?.name||e.buyerName,v=(e,t,n,r)=>`<button class="tcm-sale-${e} u-bg-rgba-${t}-0_1 u-bd-1-solid-rgba-${t}-0_3 ${{
"245-158-11":`u-warn`,"74-222-128":`u-ok`,"96-165-250":`u-info`,"239-68-68":`u-bad`}[t]} u-rad-3 u-p-2-7 u-cur-pointer u-fs11" data-id="${n.id}">${r}</button>`,y=(e,t,n=`u-mb-8`)=>`<div class="${n}"><div class="u-fs12 u-t3 u-mb-3">${e}</div>${t}</div>`,b=(e,t,n,r=``)=>`<input class="tcm-input u-w-100p u-bs-border-box" id="${e}" type="${t}" ${r}placeholder="${n}"/>`,x=(e,t,n=``)=>`<div class="tcm-pl-row tcm-pl-kv"><span>${e}</span><span class="${n}">${t}</span></div>`,
S=`<div class="tcm-pl"><div class="tcm-pl-top">
<div class="tcm-pl-ans"><b class="${l===0?`down`:``}">${l}</b><span>trains a day free for the rotation</span></div>
<p>${s} a day in total (${Math.min(20,a)}★ + ${o} trainer bonus) · <strong class="${g>s?`down`:`warn`}">${g}</strong> reserved for buyers · ${d} employees in the rotation</p>
${g>s?`<p class="tcm-pl-warn">Over-reserved by ${g-s} trains a day. Lower the daily trains on a contract below.</p>`:``}
</div>`;if(S+=E.label(`Active Contracts (${m.length})`)+(m.length?``:`<p class="tcm-pl-empty u-mt-0">No active contracts. Add one below.</p>`),m.forEach(e=>{let t=Math.min(100,e.totalTrains>0?Math.round(e.done/e.totalTrains*100):0);S+=`<div class="tcm-pl-pos"><div class="tcm-pl-head"><b class="up">${_(e)}</b>${R(e,I.trainToday())?``:`<span class="tcm-pl-fill short">starts ${e.startDate}</span>`}${e.includeInRotation?`<span class="tcm-pl-fill extra">+ rotation</span>`:``}
<span class="tcm-pl-avg tcm-pl-btns">${v(`edit`,`245-158-11`,e,`✎ Edit`)}${v(`paid`,`74-222-128`,e,`✓ Complete contract`)}${v(`export`,`96-165-250`,e,`↓ Export`)}
<button class="tcm-sale-sync u-bg-rgba-74-222-128-0_08 u-bd-1-solid-rgba-74-222-128-0_25 u-ok u-rad-3 u-p-2-7 u-cur-pointer u-fs11" data-id="${e.id}">↑ Sheet</button>${v(`archive`,`96-165-250`,e,`Archive`)}${v(`delete`,`239-68-68`,e,`✕`)}</span>
</div>
<div class="tcm-pl-pad">
<div class="tcm-pl-ctl u-mt-0"><input type="number" min="0" value="${e.done}" title="Trains done. Change it if the count is wrong." class="tcm-input tcm-sale-done u-w-55 u-p-3-6 u-fs12" data-id="${e.id}" data-raw="${e.rawDone}" />
<span class="tcm-pl-chk">of ${e.totalTrains} trains done <strong class="${t>=100?`up`:t>=50?`warn`:`down`}">${t}%</strong></span>${e.doneAdjust?`<span class="tcm-pl-note">${e.doneAdjust>0?`+`:``}${e.doneAdjust} edited by hand</span>`:``}</div>
<span class="tcm-pl-bar u-mt-8"><i><b style="width:${t}%;background:${t>=100?`#4ade80`:t>=50?`#f59e0b`:`#ef4444`};"></b></i></span>
</div>
${x(`Contract`,`${e.totalTrains} trains at ${K.fmtCash(e.pricePerTrain)} each`)}
${x(`Total value`,K.fmtCash(e.totalValue))}
${e.prepaidAmount>0?x(`Prepaid at the start`,K.fmtCash(e.prepaidAmount),`u-vio`):``}
${x(`Value of trains given`,K.fmtCash(e.cashEarned),`up`)}
${x(`Value still to give`,K.fmtCash(e.cashRemaining),`warn`)}
${x(`Done in about`,e.daysToComplete===null?`Not enough data yet`:`${e.daysToComplete} days at ${e.dailyRate.toFixed(1)} a day`,e.daysToComplete===null?`dim`:``)}
<div class="tcm-pl-row tcm-pl-kv"><span>Daily trains</span><span><input type="number" min="0" value="${e.dailyReservation||0}" class="tcm-input tcm-sale-reservation u-w-55 u-p-3-6 u-fs12" data-id="${e.id}" /> a day</span></div>
<p class="tcm-pl-none">${e.notes?`"${E.esc(e.notes)}" · `:``}Counts every train this employee got since <strong>${e.startDate}</strong>.</p>
</div>`}),m.length){let e=Object.fromEntries(m.map(e=>[e.id,e.remaining])),t=[...Array(7)].map((t,n)=>{let r=m.filter(t=>e[t.id]>0&&R(t,I.shiftDate(I.trainToday(),n))).map(t=>({name:_(t),trains:Math.min(t.dailyReservation||0,e[t.id]),id:t.id})).filter(e=>e.trains>0);r.forEach(t=>{e[t.id]=Math.max(0,e[t.id]-t.trains)});let i=r.reduce((e,t)=>e+t.trains,0);return{label:new Date(Date.now()+n*864e5).toLocaleDateString(`en-US`,
{weekday:`short`,month:`numeric`,day:`numeric`}),buyers:r,used:i,rot:Math.max(0,s-i),today:n===0}}),n=`grid-template-columns:86px 56px 64px minmax(0,1fr);`;S+=`<div class="tcm-section-label u-mt-14">7-Day Schedule</div>
<div class="tcm-pl-pos u-mt-0"><div class="tcm-pl-head"><span class="tcm-pl-note">How each day's trains split between buyers and the rotation. Change a contract's daily trains to shift it.</span></div>
<div class="tcm-pl-row tcm-pl-th" style="${n}"><span>Day</span><span class="tcm-pl-r">Buyers</span><span>Rotation</span><span class="tcm-pl-left">Who</span></div>
${t.map(e=>`<div class="tcm-pl-row${e.today?` tcm-pl-best`:``}" style="${n}">
<span class="${e.today?`up`:``}">${e.today?`Today`:e.label}</span>
<span class="warn tcm-pl-r">${e.used}</span><span class="up">${e.rot}</span>
<span class="dim tcm-pl-left">${e.buyers.map(e=>`<span class="warn">${e.name} ×${e.trains}</span>`).join(`, `)}${e.buyers.length&&e.rot>0?` + `:``}${e.rot>0?`<span class="up">rotation ×${e.rot}</span>`:``}</span>
</div>`).join(``)}
</div>`}S+=`</div>`;let C=(e,t,n,r,i=``)=>`<label class="u-ai-center u-gap-6 u-fs12 ${e} u-cur-pointer" style="display:flex;"><input type="radio" name="sale-pay-status" id="sale-pay-${t}" value="${n}" ${i}class="u-cur-pointer"/> ${r}</label>`;return S+=`<div class="tcm-section-label u-mt-8">Add Contract</div>`+E.card(y(`Employee`,`<select class="tcm-input u-w-100p" id="sale-emp"><option value="">— Select employee —</option>${Object.entries(t||{
}).filter(([e,t])=>t.position!==`Director`&&String(e)!==String(n||``)).map(([e,t])=>`<option value="${e}">${t.name}</option>`).join(``)}</select>`)+`<div class="u-gtc-1fr-1fr u-gap-8 u-mb-8" style="display:grid;">${y(`Total trains`,b(`sale-trains`,`number`,`e.g. 20`,`min="1" `),``)}
<div><div class="u-fs12 u-t3 u-mb-3">Pricing method</div>
<div class="u-gap-8 u-mb-4 u-fw-wrap" style="display:flex;">
<label class="u-ai-center u-gap-4 u-cur-pointer u-fs11 u-t3" style="display:flex;"><input type="radio" name="sale-price-mode" id="sale-price-mode-per" value="per_train" checked class="u-acc-4ade80"/> Per train</label>
<label class="u-ai-center u-gap-4 u-cur-pointer u-fs11 u-warn" style="display:flex;"><input type="radio" name="sale-price-mode" id="sale-price-mode-total" value="total" class="u-acc-f59e0b"/> Total contract</label>
</div>
<div id="sale-price-per-wrap">${b(`sale-price`,`text`,`e.g. 400,000 per train`,`inputmode="numeric" `)}</div>
<div id="sale-price-total-wrap" style="display:none;">${b(`sale-total-value`,`text`,`e.g. 8,000,000 total`,`inputmode="numeric" `)}<div id="sale-total-calc" class="u-fs10 u-warn u-mt-3 u-minh-14"></div></div>
</div></div>
<div class="u-gtc-1fr-1fr u-gap-8 u-mb-8" style="display:grid;">
<div class="u-mb-8"><div class="u-fs12 u-t3 u-mb-3">Daily trains <span class="u-t5 u-b4">(optional)</span></div>${b(`sale-reservation`,`number`,`Leave blank to not reserve`,`min="0" `)}
<div class="u-fs11 u-t5 u-mt-3">If set, this many trains will be reserved for this buyer each day in the Training tab rotation.</div>
<label class="u-ai-center u-gap-6 u-mt-6 u-fs11 u-t3 u-cur-pointer" style="display:flex;"><input type="checkbox" id="sale-include-rotation" class="u-acc-4ade80"/> Include in rotational trains as well</label></div>
${y(`Start date`,`<input class="tcm-input u-w-100p u-bs-border-box" id="sale-startdate" type="date" value="${i}"/>`,``)}
</div>`+y(`Notes (optional)`,b(`sale-notes`,`text`,`e.g. paid upfront, friend deal`),`u-mb-10`)+`<div class="u-mb-10 u-p-8 u-bg-rgba-74-222-128-0_05 u-bd-1-solid-rgba-74-222-128-0_15 u-rad-4"><div class="u-fs12 u-t3 u-mb-6 u-b6">Payment status at start</div>
${C(`u-t1`,`unpaid`,`unpaid`,`Not paid yet`,`checked `).replace(`u-cur-pointer"`,`u-cur-pointer u-mb-6"`)}${C(`u-ok`,`full`,`full`,`Already paid in full`).replace(`u-cur-pointer"`,`u-cur-pointer u-mb-6"`)}${C(`u-warn`,`partial`,`partial`,`Partially paid`)}
<div id="sale-partial-wrap" class="u-mt-8" style="display:none;"><div class="u-fs12 u-t3 u-mb-3">Amount already paid ($)</div>${b(`sale-partial-amount`,`text`,`e.g. 1,000,000`,`inputmode="numeric" `)}</div>
</div>
<button class="tcm-btn green u-w-100p" id="sale-add">Add Contract</button>`),h.length&&(S+=`<div class="tcm-section-label u-mt-14">Archived (${h.length})</div><div class="tcm-pl"><div class="tcm-pl-pos u-mt-0">`+h.map(e=>{let t=e.payStatus===`full`,n=e.payStatus===`partial`&&(e.prepaidAmount||0)>0,r=e.done>=e.totalTrains?`✓ ${e.done}/${e.totalTrains} trains`:e.done>0?`${e.done}/${e.totalTrains} trains`:`0 trains done`,
i=t?`up`:n?`warn`:`down`;return`<div class="tcm-pl-row" style="grid-template-columns:minmax(0,1fr) auto;">
<span>${_(e)}<small class="tcm-pl-req">${r} · <span class="${i}">${t?`paid in full`:n?`partly paid ${K.fmtCash(e.prepaidAmount)}`:`unpaid`}</span> · ${K.fmtCash(e.cashEarned)} earned</small></span>
<span class="tcm-pl-btns"><button class="tcm-sale-restore u-bg-rgba-96-165-250-0_1 u-bd-1-solid-rgba-96-165-250-0_3 u-info u-rad-3 u-p-1-6 u-cur-pointer u-fs11" data-id="${e.id}">↺ Restore</button>
<button class="tcm-sale-delete u-bg-rgba-239-68-68-0_1 u-bd-1-solid-rgba-239-68-68-0_3 u-bad u-rad-3 u-p-1-6 u-cur-pointer u-fs11" data-id="${e.id}">✕</button></span>
</div>`}).join(``)+`</div></div>`),S},_attachTrainSalesHandlers(e){let{stars:t,bonus:n,total:r}=this._trainBudget(e),i=Object.values(I.getTrainedLog()).reduce((e,t)=>e+new Set((t||[]).filter(e=>e.ts&&e.ts>=I.tornDayStart()).map(e=>e._logId||e.ts)).size,0),a=e.detailed?.trains_available==null?0:e.detailed.trains_available+i,o=Math.max(r,a),s=a>r?`${a} trains for today in Torn (normal daily budget ${r})`:`${o} trains (${t}★ + ${n} trainer bonus)`,
c=e=>document.getElementById(e),l=e=>parseInt(String(e||``).replace(/,/g,``))||0,u=e=>document.querySelectorAll(e),d=(e,t)=>{let n=I.getTrainSales(),r=n.find(t=>t.id===e);r&&(t(r,n),I.saveTrainSales(n)),this._renderTab(this._currentTab===`finance`?`finance`:`calc`)},f=(e,t)=>z(I.getTrainSales(),t,e);c(`sale-price`)?.addEventListener(`input`,e=>E.commas(e.target,`en-US`)),u(`input[name="sale-price-mode"]`).forEach(e=>e.addEventListener(`change`,
()=>{let t=e.value===`total`;c(`sale-price-per-wrap`)&&(c(`sale-price-per-wrap`).style.display=t?`none`:``),c(`sale-price-total-wrap`)&&(c(`sale-price-total-wrap`).style.display=t?``:`none`)}));let p=()=>{let e=parseInt(c(`sale-trains`)?.value||`0`),t=c(`sale-total-value`),n=c(`sale-total-calc`);if(!t||!n)return;let r=l(t.value);n.textContent=e>0&&r>0?`= $${Math.round(r/e).toLocaleString()} per train`:r>0?`Enter total trains above to see per-train price`:``}
;c(`sale-total-value`)?.addEventListener(`input`,e=>{E.commas(e.target,`en-US`),p()}),c(`sale-trains`)?.addEventListener(`input`,p),u(`input[name="sale-pay-status"]`).forEach(e=>e.addEventListener(`change`,()=>{c(`sale-partial-wrap`)&&(c(`sale-partial-wrap`).style.display=e.value===`partial`?`block`:`none`)})),c(`sale-partial-amount`)?.addEventListener(`input`,e=>{let t=e.target.value.replace(/[^0-9]/g,``);
e.target.value=t?parseInt(t).toLocaleString(`en-US`):``}),c(`sale-add`)?.addEventListener(`click`,()=>{let t=c(`sale-emp`)?.value,n=parseInt(c(`sale-trains`)?.value||`0`),r=(document.querySelector(`input[name="sale-price-mode"]:checked`)?.value||`per_train`)===`total`?n>0&&l(c(`sale-total-value`)?.value)>0?Math.round(l(c(`sale-total-value`)?.value)/n):0:l(c(`sale-price`)?.value),i=parseInt(c(`sale-reservation`)?.value||`0`);
if(!t){alert(`Select an employee.`);return}if(!n||n<1){alert(`Enter total trains.`);return}if(!r||r<1){alert(`Enter price per train.`);return}let a=f(null,{startDate:c(`sale-startdate`)?.value||I.trainToday(),totalTrains:n,dailyReservation:i});if(i>0&&a+i>o){alert(`Cannot reserve ${i} trains/day.\nDaily budget: ${s}.\nAlready reserved by contracts running on the same days: ${a}/day.\nMaximum you can reserve: ${Math.max(0,
o-a)}.`);return}let u=document.querySelector(`input[name="sale-pay-status"]:checked`)?.value||`unpaid`,d=I.getTrainSales();d.push({id:Date.now().toString(),buyerName:e.employees[t]?.name||t,buyerEmpId:t,totalTrains:n,pricePerTrain:r,dailyReservation:i,includeInRotation:!!c(`sale-include-rotation`)?.checked,startDate:c(`sale-startdate`)?.value||I.trainToday(),notes:c(`sale-notes`)?.value?.trim()||``,
payStatus:u,prepaidAmount:u===`full`?n*r:u===`partial`?l(c(`sale-partial-amount`)?.value):0,active:!0}),I.saveTrainSales(d),this._renderTab(`calc`)}),u(`.tcm-sale-reservation`).forEach(e=>e.addEventListener(`change`,()=>{let t=e.dataset.id,n=Math.max(0,parseInt(e.value)||0),r=f(t,{...I.getTrainSales().find(e=>e.id===t),dailyReservation:n});if(n>0&&r+n>o){let t=Math.max(0,o-r);alert(`Cannot set ${n} trains/day — exceeds daily budget: ${s}.\nOther contracts: ${r}/day. Maximum: ${t}.`),
e.value=t}else d(t,e=>{e.dailyReservation=n})})),u(`.tcm-sale-done`).forEach(e=>e.addEventListener(`change`,()=>{let t=Math.max(0,parseInt(e.value)||0),n=parseInt(e.dataset.raw)||0;d(e.dataset.id,e=>{t===n?delete e.doneAdjust:e.doneAdjust=t-n})}));let m=`class="u-w-100p u-bs-border-box u-bg-0d1117 u-bd-1-solid-374151 u-rad-4 u-t1 u-p-4-8 u-fs13"`,h=(e,t)=>`<div><div class="u-fs11 u-t3 u-mb-3">${e}</div>${t}</div>`,
g=(e,t)=>`<input type="text" inputmode="numeric" id="${e}" value="${Number(t||0).toLocaleString(`en-US`)}" ${m}/>`,_=e=>`<div class="u-gap-6" style="display:flex;"><button id="${e}-save" class="tcm-btn green u-fs12">✓ Save Changes</button><button id="${e}-cancel" class="tcm-btn u-fs12">Cancel</button></div>`,v=(e,t,n,r)=>{[`${e}-price`,`${e}-prepaid`].forEach(e=>c(e)?.addEventListener(`input`,e=>{E.commas(e.target,`en-US`),
r?.()})),c(`${e}-cancel`)?.addEventListener(`click`,()=>c(e)?.remove()),c(`${e}-save`)?.addEventListener(`click`,()=>{let r=parseInt(c(`${e}-trains`)?.value)||0,i=l(c(`${e}-price`)?.value);!r||!i?alert(`Total trains and price per train are required.`):d(t,e=>n(e,r,i))})};u(`.tcm-sale-edit`).forEach(e=>e.addEventListener(`click`,()=>{let t=e.dataset.id,n=`tcm-contract-edit-${t}`;c(n)?.remove();let r=I.getTrainSales().find(e=>e.id===t),
i=e.closest(`.tcm-card`);if(!r||!i)return;i.insertAdjacentHTML(`beforeend`,`<div id="${n}" class="u-bg-111827 u-bd-1-solid-rgba-245-158-11-0_4 u-rad-6 u-p-14 u-mt-8">
<div class="u-fs12 u-b7 u-warn u-mb-10">✎ Edit Contract — ${r.buyerName}</div>
<div class="u-gtc-1fr-1fr u-gap-8 u-mb-8" style="display:grid;">
${h(`Total trains`,`<input type="number" id="${n}-trains" value="${r.totalTrains}" min="1" ${m}/>`)}${h(`Price per train ($)`,g(`${n}-price`,r.pricePerTrain))}
${h(`Daily trains (reservation)`,`<input type="number" id="${n}-reservation" value="${r.dailyReservation||0}" min="0" ${m}/>`)}
<div class="u-ai-center" style="display:flex;"><label class="u-ai-center u-gap-6 u-fs11 u-t3 u-cur-pointer" style="display:flex;"><input type="checkbox" id="${n}-include-rotation" ${r.includeInRotation?`checked`:``} class="u-acc-4ade80"/> Include in rotational trains as well</label></div>
${h(`Start date`,`<input type="date" id="${n}-startdate" value="${r.startDate||``}" ${m}/>`)}
</div>
<div class="u-mb-10"><div class="u-fs11 u-t3 u-mb-3">Notes</div><input type="text" id="${n}-notes" value="${(r.notes||``).replace(/"/g,`&quot;`)}" placeholder="Optional notes"
style="width:100%;box-sizing:border-box;background:#0d1117;border:1px solid #374151;border-radius:4px;color:#e5e7eb;padding:4px 8px;font-size:13px;"/></div>
<div id="${n}-summary" class="u-fs11 u-t3 u-mb-10 u-p-6-8 u-bg-0a0e14 u-rad-4 u-minh-18"></div>${_(n)}
</div>`);let a=()=>{let e=parseInt(c(`${n}-trains`)?.value)||0,t=l(c(`${n}-price`)?.value),r=c(`${n}-summary`);r&&e>0&&t>0&&(r.textContent=`Total contract value: ${K.fmtCash(e*t)}`)};c(`${n}-trains`)?.addEventListener(`input`,a),a(),v(n,t,(e,t,i)=>Object.assign(e,{totalTrains:t,pricePerTrain:i,dailyReservation:parseInt(c(`${n}-reservation`)?.value)||0,includeInRotation:!!c(`${n}-include-rotation`)?.checked,
startDate:c(`${n}-startdate`)?.value||r.startDate,notes:c(`${n}-notes`)?.value?.trim()||``}),a)})),u(`.tcm-fin-contract-edit`).forEach(e=>e.addEventListener(`click`,()=>{let t=e.dataset.id,n=`tcm-fin-edit-${t}`;c(n)?.remove();let r=I.getTrainSales().find(e=>e.id===t),i=c(`tcm-fin-row-${t}`);if(!r||!i)return;let a=r.payStatus||`unpaid`,o=(e,t,r)=>`<label class="u-ai-center u-gap-4 u-cur-pointer u-fs11 ${t}" style="display:flex;"><input type="radio" name="${n}-status" value="${e}" ${a===e?`checked`:``}/> ${r}</label>`;
i.insertAdjacentHTML(`afterend`,`<div id="${n}" class="u-bg-111827 u-bd-1-solid-rgba-96-165-250-0_4 u-rad-6 u-p-12 u-m-4-0-10 u-w-100p">
<div class="u-fs12 u-b7 u-info u-mb-10">✎ Edit Contract — ${r.buyerName||r.buyerEmpId}</div>
<div class="u-gtc-1fr-1fr u-gap-8 u-mb-8" style="display:grid;">${h(`Total trains <span class="u-t5">(increase to extend)</span>`,`<input type="number" id="${n}-trains" value="${r.totalTrains}" min="1" ${m}/>`)}${h(`Price per train ($)`,g(`${n}-price`,r.pricePerTrain))}</div>
<div class="u-mb-8"><div class="u-fs11 u-t3 u-mb-4">Payment status</div>
<div class="u-gap-10 u-fw-wrap u-mb-6" style="display:flex;">${o(`unpaid`,`u-t3`,`Not paid`)}${o(`partial`,`u-warn`,`Partial`)}${o(`full`,`u-ok`,`Paid in full`)}</div>
<div id="${n}-partial-wrap" style="display:${a===`partial`?`block`:`none`};"><div class="u-fs11 u-t3 u-mb-3">Amount paid so far ($)</div>${g(`${n}-prepaid`,r.prepaidAmount)}</div>
</div>
<label class="u-ai-center u-gap-6 u-fs11 u-t3 u-cur-pointer u-mb-10" style="display:flex;"><input type="checkbox" id="${n}-active" ${r.active===!1?``:`checked`} class="u-acc-4ade80"/> Contract still active (uncheck to archive)</label>
${_(n)}
</div>`);let s=()=>document.querySelector(`input[name="${n}-status"]:checked`)?.value||`unpaid`;u(`input[name="${n}-status"]`).forEach(e=>e.addEventListener(`change`,()=>{c(`${n}-partial-wrap`).style.display=s()===`partial`?`block`:`none`})),v(n,t,(e,t,r)=>Object.assign(e,{totalTrains:t,pricePerTrain:r,payStatus:s(),active:!!c(`${n}-active`)?.checked,prepaidAmount:s()===`full`?t*r:s()===`partial`?l(c(`${n}-prepaid`)?.value):0}
))})),u(`.tcm-sale-paid`).forEach(e=>e.addEventListener(`click`,()=>{let t=I.getTrainSales().find(t=>t.id===e.dataset.id);if(!t)return;let n=new Set,r=(I.getTrainedLog()[t.buyerEmpId]||[]).filter(e=>{if(!e.ts||e.date<t.startDate)return!1;let r=e._logId||e.ts;return!n.has(r)&&(n.add(r),!0)}).length+(t.doneAdjust||0),i=Math.max(0,r),a=i*t.pricePerTrain;confirm(`Mark ${t.buyerName}'s contract as completed?\n${i} trains · ${K.fmtCash(a)} total\nThis will archive the contract and record it in Finance.`)&&(I.savePaidContract({
id:t.id,buyerName:t.buyerName,buyerEmpId:t.buyerEmpId,totalTrains:i,pricePerTrain:t.pricePerTrain,totalEarned:a,startDate:t.startDate,paidAt:I.trainToday(),notes:t.notes||``}),d(t.id,e=>{e.active=!1,e.payStatus=`full`,e.prepaidAmount=a}))})),u(`.tcm-sale-sync`).forEach(e=>e.addEventListener(`click`,async()=>{if(!L.getCfg().webAppUrl){alert(`Set your Apps Script URL in Settings → Google Sheets Sync first.`);
return}e.disabled=!0,e.textContent=`↑ Syncing...`;let t=await L.syncAll(X.state);e.disabled=!1,e.textContent=t?.allOk?`✓ Done`:`⚠ Failed`,setTimeout(()=>{e.textContent=`↑ Sheet`},2e3)})),u(`.tcm-sale-export`).forEach(e=>e.addEventListener(`click`,()=>{let t=I.getTrainSales().find(t=>t.id===e.dataset.id);t&&me(I.contractRows(t,I.getTrainedLog()),`tcm_sale_${t.buyerName.replace(/\s+/g,`_`)}_${t.startDate}.csv`)}
)),u(`.tcm-sale-restore`).forEach(e=>e.addEventListener(`click`,()=>d(e.dataset.id,e=>{e.active=!0}))),u(`.tcm-sale-archive`).forEach(e=>e.addEventListener(`click`,()=>d(e.dataset.id,e=>{e.active=!1}))),u(`.tcm-sale-delete`).forEach(e=>e.addEventListener(`click`,()=>{if(!confirm(`Remove this contract? It will be removed from Google Sheets on the next sync.`))return;let t=e.dataset.id,n=I.getTrainSales(),
r=n.find(e=>e.id===t);r&&(r.active=!1,r.deleted=!0,I.saveTrainSales(n)),I.set(`paid_contracts`,I.getPaidContracts().filter(e=>e.id!==t)),L.getCfg().webAppUrl&&L.syncAll(X.state).catch(()=>{}),this._renderTab(`calc`)}))},_trainBudget(e){let t=Y.positions(e?.typeName),n=e?.profile?.rating||0,r=0;for(let n of Object.values(e?.employees||{})){if(q.resolve(n.position,t)?.data?.special!==`trainer`)continue;
let e=n.effectiveness?.working_stats||0;r+=e>=p.EE_TIER_4?3:e>=p.EE_TIER_3?2:+(e>=p.EE_TIER_2)}return{stars:n,bonus:r,total:Math.min(20,n)+r}},_renderSettings(){this._currentTab=`settings`;let e=document.getElementById(`tcm-body`),t=I.getSettings(),n=t.stocks||{},r=C.info||{},i=r.lifetime?`Lifetime`:r.expires_at?`Until `+new Date(r.expires_at).toISOString().slice(0,10):`—`,a=!r.lifetime&&r.expires_at?Math.ceil((r.expires_at-Date.now())/864e5):null,
o=[[`emp:roster`,`Roster builder`,I.empPageOn(`roster`)],[`emp:backup`,`Position backup / restore`,I.empPageOn(`backup`)],[`emp:salary`,`Salary structure row`,I.empPageOn(`salary`)],[`emp:salaryApply`,`Custom salary button (tap the pay icon)`,I.empPageOn(`salaryApply`)],[`emp:rowLabels`,`Target markers on position / pay`,I.empPageOn(`rowLabels`)],[`gm:trainBar`,`Training bar`,!b.get(`TCM_inject_bar_hidden`,
!1)],[`gm:highlights`,`Inactive / addiction highlights`,!b.get(`TCM_highlights_hidden`,!1)],[`gm:trainCapBox`,`Trains-lost warning on every Torn page (last 6 hours before the reset)`,!b.get(`TCM_traincap_box_off`,!1)],[`funds`,`Funds page: withdraw / deposit presets`,t.fundsPresets===!0]],s=this.state?.typeName,c=s&&p.STOCK_PRICES[s]!==void 0&&Object.keys(p.STOCK_PRICES[s]).length===0,l=(()=>{let e={
tm:0,big:0,page:null,top:[]};try{e=De(b,p.NS,localStorage)}catch{}let t=e=>Math.round(e/1024).toLocaleString()+` KB`;return{...e,kb:t,pageCls:e.page>45e5?`bad`:e.page>35e5?`amber`:`ok`}})(),u=[[`account`,`Account`],[`gifts`,`♥ Gifts`],[`pages`,`Pages`],[`company`,`Company`],[`data`,`Data`],[`sync`,`Sync`],[`about`,`About`]];e.innerHTML=`
<div class="tcm-set-nav" role="tablist">${u.map(([e,t])=>`<button type="button" role="tab" data-sec="${e}">${t}</button>`).join(``)}</div>
<div class="tcm-set-sec" data-sec="account">
<div class="tcm-set-card">
<h4>Licence</h4>
<div class="tcm-set-kv"><span>Torn account</span><b>${r.name?`${String(r.name).replace(/[&<>"]/g,``)} [${Number(r.uid)||``}]`:Number(r.uid)||`—`}</b></div>
<div class="tcm-set-kv"><span>Access</span><b class="${a!==null&&a<=5?`amber`:`ok`}">${i}${a===null?``:` · ${a} day${a===1?``:`s`} left`}</b></div>
<div id="tcm-lic-gift">${r.gift_from?`<div class="tcm-set-kv"><span>Gift</span><b class="ok">${X._giftFromText(r.gift_from)}</b></div>`:``}</div>
</div>
<div class="tcm-set-card">
<h4>API key</h4>
<p class="sub">A custom key with only the access SCM needs is recommended.</p>
<div class="tcm-set-row u-mb-10">
<a class="tcm-btn green u-tdec-none" target="_blank" rel="noopener"
href="https://www.torn.com/preferences.php#tab=api?step=addNewKey&company=search,snapshot,companies,employees,profile,detailed,applications,news,stock&user=hof,basic,log&logIds=104,85,112&sensitiveData=1&title=SCM">⚡ Create custom SCM key</a>
</div>
<input class="tcm-input u-w-100p u-bs-border-box u-mb-8" id="tcm-key-input" type="password" placeholder="Paste a new API key…" autocomplete="off" />
<button class="tcm-btn green" id="tcm-key-save">Save key &amp; reload</button>
<details class="tcm-set-more">
<summary>How SCM uses your key</summary>
<div class="tcm-set-hint u-mb-8">company · applications, companies, detailed, employees, news, profile, search, snapshot, stock &nbsp;|&nbsp; user · basic, hof, log</div>
${this._tosTable(`personal`)}
</details>
</div>
<div class="tcm-set-card" id="tcm-cos-card">
<h4>Companies</h4>
<p class="sub">Save up to 2 more companies and switch between them from the title. Each company keeps its own data.</p>
<div class="tcm-set-kv"><span>${E.esc(this._coName(I.homeCo()))} <span class="k-ok">yours</span></span><b>#${E.esc(I.homeCo())}</b></div>
${I.getCompanies().map(e=>`<div class="tcm-set-kv"><span>${E.esc(e.name)} <span class="k-t3">#${E.esc(e.co)}</span>${[`active`,`unknown`].includes(e.lic)?``:` <span class="k-bad">🔒 ${e.lic===`badkey`?`key no longer works`:`no licence`}</span>`}${e.fetchFail?` <span class="k-warn">⚠ daily fetch failed</span>`:``}</span><button class="tcm-btn red" data-co-rm="${E.esc(e.co)}" data-co-name="${E.esc(e.name)}">Remove</button></div>`).join(``)}
${I.getCompanies().length>=2?`<p class="sub">3 companies saved. Remove one to add another.</p>`:`
<details class="tcm-set-more">
<summary>+ Add a company</summary>
<p class="sub">Paste a Full key (or a Custom key with company and log access) from that company's director.</p>
<input class="tcm-input u-w-100p u-bs-border-box u-mb-8" id="tcm-co-key" type="password" placeholder="API key" autocomplete="off" />
<div class="tcm-set-hint u-mb-8">SCM will call the Torn API with this key:<br>· every 2 minutes while this company is on screen<br>· once a day after Torn's reset, even when you look at another company (1 company call and 1 to 2 training-log calls)<br>These calls count toward the key owner's 100-a-minute limit. The key stays on this device only. It is never synced or put in backups. The key owner needs their own SCM licence.</div>
<label class="tcm-set-check u-mb-8"><input type="checkbox" id="tcm-co-ok" /> I understand, and the key owner agreed</label>
<button class="tcm-btn green" id="tcm-co-add">Check key and add</button>
</details>`}
</div>
<div class="tcm-set-card">
<h4>API rate limit</h4>
<p class="sub">Torn allows 100 calls a minute per account, shared by every tool you use. Lower this if you run other scripts. Applies straight away.</p>
<div class="tcm-set-row">
<input type="number" class="tcm-input tcm-set-num" id="tcm-rate-limit" min="10" max="100" value="${Math.max(10,Math.min(100,parseInt(t.apiRateLimit)||60))}" />
<span class="tcm-set-hint">calls / minute</span>
<button class="tcm-btn" id="tcm-rate-limit-save">Save</button>
</div>
</div>
</div>
<div class="tcm-set-sec" data-sec="gifts">
<div class="tcm-set-card" id="tcm-gift-card">
<h4>Gift SCM to a friend</h4>
<p class="sub">Pay for a friend's SCM. The time goes to them, not to you.</p>
<ol class="tcm-gift-steps">
<li><b>Enter their Torn ID</b><span>SCM gives you the exact message to send.</span></li>
<li><b>Send the Xanax</b><span>10 for 30 days or 100 for lifetime, to Solenya, with that message.</span></li>
<li><b>They have it in 5 minutes</b><span>Send them the install link so they can start.</span></li>
</ol>
<label class="tcm-gift-anon"><input type="checkbox" id="tcm-gift-anon" ${I.get(`gift_anon`,!1)?`checked`:``} /><span><b>Gift anonymously</b><small>Your friend sees who gifted SCM when they open it. Tick this and Solenya still gives them the time and sends them the link, but SCM only says "Someone gifted you SCM", never your name.</small></span></label>
<div class="tcm-set-row u-mb-8"><input class="tcm-input" id="tcm-gift-id" name="scm-friend" type="search" role="searchbox" inputmode="numeric" placeholder="Friend's Torn ID" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-lastpass-ignore="true" data-1p-ignore="true" data-op-ignore="true" data-bwignore="true" data-form-type="other" data-protonpass-ignore="true" data-dashlane-ignore="true" data-kwimpalastatus="dead" /><button class="tcm-btn green" id="tcm-gift-add">Check</button></div>
<div id="tcm-gift-how"></div>
<div id="tcm-gift-list"><p class="tcm-gf-sum">Loading your gifted friends…</p></div>
</div>
</div>
<div class="tcm-set-sec" data-sec="pages">
<div class="tcm-set-card">
<h4>Where SCM loads</h4>
<p class="sub">"Company pages only" limits SCM to companies.php and jobs.php. Reload the page after changing.</p>
<label class="tcm-set-check"><input type="radio" name="tcm-page-restrict" value="everywhere" ${I.getPageRestriction()===`everywhere`?`checked`:``} /> Everywhere</label>
<label class="tcm-set-check"><input type="radio" name="tcm-page-restrict" value="company_only" ${I.getPageRestriction()===`company_only`?`checked`:``} /> Company pages only</label>
<div class="tcm-set-row u-mt-8"><button class="tcm-btn" id="tcm-page-restrict-save">Save</button></div>
</div>
<div class="tcm-set-card">
<h4>Company page tools</h4>
<p class="sub">Turn off the tools you don't use. Changes apply straight away.</p>
${o.map(([e,t,n])=>`<label class="tcm-set-check"><input type="checkbox" class="tcm-pagetool" data-k="${e}" ${n?`checked`:``} /> ${t}</label>`).join(``)}
</div>
<div class="tcm-set-card">
<h4>Theme</h4>
<p class="sub">Pick a look for the panel and the icon. The ◐ button in the title bar cycles through them too.</p>
<div class="tcm-theme-grid">
${this.THEMES.map(([e,t,n,r])=>`<button type="button" class="tcm-theme-opt" data-theme="${e}" aria-pressed="${this._themeId()===e}">
<span class="sw" style="background:${n};"><b style="background:${r};"></b><i style="background:${r};opacity:.35;"></i></span><span class="nm">${t}</span></button>`).join(``)}
</div>
</div>
<div class="tcm-set-card">
<h4>Colours</h4>
<p class="sub">Pick your own colours. They go on top of any theme; one you don't change keeps the theme's colour.</p>
<div class="tcm-pal-grid">${this.PALETTE.map(([e,t])=>this._palPick(e,t)).join(``)}</div>
<p class="sub u-mt-6">Employee rows on Overview (the stripe on the left)</p>
<div class="tcm-pal-grid">${this.ROW_COLOURS.map(([e,t])=>this._palPick(e,t)).join(``)}</div>
<label class="tcm-set-check"><input type="checkbox" id="tcm-pal-tint" ${this._palette().rowTint?`checked`:``} /> Tint each employee row in its colour</label>
<div class="tcm-set-row u-mt-6"><button class="tcm-btn" id="tcm-pal-reset">Reset colours</button></div>
</div>
<div class="tcm-set-card">
<h4>Panel</h4>
<label class="tcm-set-check"><input type="checkbox" id="tcm-persist-open" ${t.persistOpen?`checked`:``} /> Re-open the panel on every page load</label>
<label class="tcm-set-check"><input type="checkbox" id="tcm-help-on" ${t.hideHelp?``:`checked`} /> Show ? help buttons</label>
<label class="tcm-set-check"><input type="checkbox" id="tcm-start-on" ${I.get(`start_card_off`,!1)?``:`checked`} /> Show the "What do you want to do?" card on Overview</label>
<label class="tcm-set-check"><input type="checkbox" id="tcm-top3-on" ${I.get(`top3_off`,!1)?``:`checked`} /> Show "Today's top fixes" on Overview</label>
<div class="tcm-set-kv"><span>Icon position</span><b class="${t.iconYLocked?`ok`:``}">${t.iconYLocked?`Manual: drag it anywhere`:`Automatic`}</b></div>
<div class="tcm-set-row u-mt-6">
${t.iconYLocked?`<button class="tcm-btn" id="tcm-icon-toggle">Switch to automatic</button>`:`<button class="tcm-btn green" id="tcm-icon-toggle">Let me drag the icon</button>`}
</div>
</div>
</div>
<div class="tcm-set-sec" data-sec="company">
<div class="tcm-set-card">
<h4>Director stock holdings</h4>
<p class="sub"><strong>TGP</strong> makes advertising work harder · <strong>TCP</strong> boosts sales · <strong>SYS</strong> protects the vault from hacks. These change the advice SCM gives.</p>
<div class="tcm-set-row u-gap-16">
${[`TGP`,`TCP`,`SYS`].map(e=>`<label class="tcm-set-check u-p-2-0"><input type="checkbox" id="stock-${e}" ${n[e]?`checked`:``} /> ${e}</label>`).join(``)}
</div>
<div class="tcm-set-row u-mt-8"><button class="tcm-btn" id="tcm-stocks-save">Save holdings</button></div>
</div>
${c?``:`
<div class="tcm-set-card">
<h4>Low stock warning</h4>
<p class="sub">Shows a banner when an item is expected to run out within this many days.</p>
<div class="tcm-set-row">
<input type="number" class="tcm-input tcm-set-num" id="tcm-low-stock-threshold" min="0.5" max="14" step="0.5" value="${t.lowStockThresholdDays??1}" />
<span class="tcm-set-hint">days left</span>
<button class="tcm-btn" id="tcm-low-stock-threshold-save">Save</button>
</div>
</div>`}
</div>
<div class="tcm-set-sec" data-sec="data">
<div class="tcm-set-card">
<h4>Finance history</h4>
<div class="tcm-set-kv"><span>Stored days</span><b>${I.getSnapshots().length}</b></div>
<div class="tcm-set-row u-mt-8">
<button class="tcm-btn green" id="tcm-export-snapshots">↓ Export</button>
<label class="tcm-btn u-cur-pointer">↑ Import<input type="file" id="tcm-import-snapshots" accept=".json" style="display:none;"/></label>
</div>
<details class="tcm-set-more">
<summary>Import from Tornstats</summary>
${(()=>{let e=I.get(`tornstats_staging`,null);return!e||!e.rows||!e.rows.length?``:`<div class="tcm-set-msg ok u-m-0-0-6">✓ ${e.rows.length} rows captured from Tornstats (${new Date(e.capturedAt).toLocaleString()}).</div>
<button class="tcm-btn green u-mb-8" id="tcm-tornstats-auto-import">↑ Import captured data</button>`})()}
<p class="sub">Open your company on Tornstats, press the green "Send Finance Data to SCM" button there, then come back and press "Paste from clipboard".</p>
<a class="tcm-btn u-mb-8 u-tdec-none" href="https://tornstats.com/company" target="_blank" rel="noopener" style="display:inline-block;">↗ Open Tornstats</a>
<textarea id="tcm-tornstats-paste" class="tcm-input" rows="4" placeholder="Or paste the Tornstats table here (dates as DD/MM/YY)…"
style="width:100%;box-sizing:border-box;font-size:11px;font-family:'JetBrains Mono',monospace;resize:vertical;margin-bottom:6px;"></textarea>
<div class="tcm-set-row">
<button class="tcm-btn" id="tcm-tornstats-paste-clip">📋 Paste from clipboard</button>
<button class="tcm-btn green" id="tcm-tornstats-import">↑ Import</button>
</div>
<div id="tcm-tornstats-result" class="tcm-set-msg"></div>
</details>
</div>
<div class="tcm-set-card">
<h4>Training log &amp; rotation</h4>
<div class="tcm-set-kv"><span>Logged trains</span><b>${Object.values(I.getTrainedLog()).reduce((e,t)=>e+t.filter(e=>e.ts).length,0)}</b></div>
<div class="tcm-set-kv"><span>Rotation started</span><b>${I.getRotation().startDate||`—`}</b></div>
<div class="tcm-set-row u-mt-8">
<button class="tcm-btn green" id="tcm-export-rotation">↓ Export</button>
<label class="tcm-btn u-cur-pointer" id="tcm-import-rotation-label">↑ Import<input type="file" id="tcm-import-rotation" accept=".json" style="display:none;"/></label>
</div>
</div>
<div class="tcm-set-card">
<h4>Help improve SCM</h4>
<p class="sub">Optional. Shares an anonymous daily snapshot of your company with the SCM developer to improve advice and benchmarks.</p>
<label class="tcm-set-check"><input type="checkbox" id="tcm-insights-on" ${D.choice()===`yes`?`checked`:``} /> Share an anonymous daily snapshot</label>
<details class="tcm-set-more"><summary>What exactly is sent</summary>${D.WHAT}</details>
</div>
<div class="tcm-set-card">
<h4>Full backup</h4>
<p class="sub">Everything SCM stores in one file, except your API keys. After a restore on a new install, paste your key once. Safe to restore after reinstalling the script.</p>
<div class="tcm-set-row">
<button class="tcm-btn green" id="tcm-full-backup-btn">↓ Back up all data</button>
<label class="tcm-btn u-cur-pointer">↑ Restore<input type="file" id="tcm-full-restore-input" accept=".json" style="display:none;"/></label>
</div>
</div>
<div class="tcm-set-card">
<h4>Storage</h4>
${b.failed?`<div class="tcm-set-msg bad">⚠ SCM could not save "${E.esc(b.failed.k.replace(p.NS,``).replace(/^c\d+_/,``))}" at ${new Date(b.failed.at).toLocaleTimeString()} (${E.esc(b.failed.msg)}). New data may be missing until there is space again.</div>`:``}
<div class="tcm-set-kv"><span>Big data (IndexedDB)</span><b class="ok">${b.big?l.kb(l.big):`not available here`}</b></div>
<div class="tcm-set-kv"><span>${b.big?`Settings`:`Everything`} (Tampermonkey storage)</span><b class="ok">${l.kb(l.tm)}</b></div>
${l.page==null?``:`<div class="tcm-set-kv"><span>torn.com page storage (shared with Torn and other scripts)</span><b class="${l.pageCls}">${l.kb(l.page)} <span class="u-c-6b7585 u-b4">of about 5,000 KB</span></b></div>`}
<div class="tcm-set-hint u-pt-2">${l.top.map(e=>`${e.name}: ${l.kb(e.n)} (${e.where})`).join(` · `)||`All stored items are small.`}</div>
${l.pageCls===`bad`?`<div class="tcm-set-msg bad">⚠ torn.com page storage is nearly full. On Torn PDA, Tampermonkey storage lives there too, so saves can fail.</div>`:``}
</div>
<div class="tcm-set-card warn">
<h4>Clear data</h4>
<p class="sub">These can't be undone. Export or back up first.</p>
<div class="tcm-set-row">
<button class="tcm-btn red" id="tcm-clear-snapshots">Clear finance history</button>
<button class="tcm-btn red" id="tcm-clear-log">Clear training log</button>
</div>
<div class="tcm-set-row">
<button class="tcm-btn red" id="tcm-clear-debt">Clear debt / rotation</button>
<button class="tcm-btn red" id="tcm-reset-company-data">Reset company data</button>
</div>
</div>
</div>
<div class="tcm-set-sec" data-sec="sync">
${T.cardHtml()}
<div class="tcm-set-card">
<h4>Google Sheets</h4>
<p class="sub">Send finance, trains, contracts and more to your own Google Sheet. Last sync:
${(()=>{let e=L.getCfg();return`<span style="color:${e.lastSyncOk?`#4ade80`:`#f59e0b`};">${e.lastSync?new Date(e.lastSync).toLocaleTimeString()+(e.lastSyncOk?` ✓`:` ⚠ failed`):`never`}</span>`})()}</p>
${(()=>{let e=L.getCfg(),t=I.getSettings().syncSheets||{finance:!0,trains:!0,contracts:!0,tax:!0,stock:!0},n=(e,n)=>`<label class="tcm-set-check u-p-3-0 u-bd-0"><input type="checkbox" class="tcm-sync-sheet-chk" data-key="${e}" ${t[e]===!1?``:`checked`} /> ${n}</label>`;return`
<label class="u-fs11_5 u-c-8b95a7 u-mb-3" style="display:block;">Apps Script Web App URL</label>
<input class="tcm-input u-w-100p u-bs-border-box u-mb-8" id="tcm-gsync-url" type="text" placeholder="https://script.google.com/macros/s/…" value="${e.webAppUrl||e.url||``}" />
<label class="u-fs11_5 u-c-8b95a7 u-mb-3" style="display:block;">Google Sheet URL <span class="u-c-6b7585">(for the Open Sheet button)</span></label>
<input class="tcm-input u-w-100p u-bs-border-box u-mb-6" id="tcm-gsync-sheeturl" type="text" placeholder="https://docs.google.com/spreadsheets/d/…" value="${e.sheetUrl||``}" />
<label class="tcm-set-check"><input type="checkbox" id="tcm-gsync-enabled" ${e.enabled?`checked`:``} /> Sync automatically on every refresh</label>
<div class="tcm-set-row u-mt-6">
<button class="tcm-btn green" id="tcm-gsync-save">Save</button>
<button class="tcm-btn" id="tcm-gsync-now">↑ Send to sheet now</button>
</div>
<details class="tcm-set-more">
<summary>Sheets to send</summary>
<div class="tcm-set-row u-gap-4-14">
${n(`finance`,`Finance`)}${n(`trains`,`Trains`)}${n(`contracts`,`Contracts`)}${n(`tax`,`Tax collections`)}${n(`stock`,`Stock performance`)}${n(`eeranking`,`EE ranking`)}
</div>
<button id="tcm-sync-sheets-save" class="tcm-btn u-mt-6">Save selection</button>
<div class="u-mt-10 u-fs12 u-c-8b95a7">Train sheet order:
<label class="u-ml-6"><input type="radio" name="tcm-train-sort" value="latest" ${I.get(`train_sheet_sort`,`latest`)===`latest`?`checked`:``}> Latest first</label>
<label class="u-ml-10"><input type="radio" name="tcm-train-sort" value="user" ${I.get(`train_sheet_sort`,`latest`)===`user`?`checked`:``}> By employee</label>
</div>
<div class="tcm-set-row u-mt-10 u-gap-20">
<label class="u-fs11_5 u-c-8b95a7">↑ Profit up <input type="color" id="tcm-fin-good-color" value="${I.getSettings().finGoodColor||`#b6d7a8`}" class="u-w-44 u-h-26 u-bd-1-solid-374151 u-rad-4 u-cur-pointer u-p-2 u-va-middle" /></label>
<label class="u-fs11_5 u-c-8b95a7">↓ Profit down <input type="color" id="tcm-fin-bad-color" value="${I.getSettings().finBadColor||`#ea9999`}" class="u-w-44 u-h-26 u-bd-1-solid-374151 u-rad-4 u-cur-pointer u-p-2 u-va-middle" /></label>
<button class="tcm-btn" id="tcm-fin-colors-save">Save sheet colours</button>
</div>
</details>
<details class="tcm-set-more">
<summary>Set up (no API keys needed)</summary>
<ol class="tcm-set-list">
<li>Create a Google Sheet.</li>
<li>Open <strong>Extensions → Apps Script</strong>.</li>
<li>Delete the code there, paste the script below and save.</li>
<li><strong>Deploy → New deployment → Web App</strong>, "Execute as: Me", "Who has access: Anyone", then Deploy and authorise.</li>
<li>Copy the Web App URL into the box above.</li>
</ol>
<textarea id="tcm-gsync-script-box" readonly class="tcm-input" style="font-family:'JetBrains Mono',monospace;font-size:10px;width:100%;box-sizing:border-box;resize:none;height:56px;margin-bottom:6px;"></textarea>
<button id="tcm-gsync-copy-btn" class="tcm-btn">Copy script</button>
</details>`})()}
</div>
</div>
<div class="tcm-set-sec" data-sec="about">
<div class="tcm-set-card" id="tcm-changelog">
<h4>Changelog</h4>
<p class="sub">Every update note, newest first.</p>
${this._NEWS.map(([e,t],n)=>`<details class="tcm-set-more" ${n===0?`open`:``}><summary>v${E.esc(e)}${e===p.VERSION?` (this version)`:``}</summary>${t.map(e=>`<div style="margin:3px 0;">• ${E.esc(e)}</div>`).join(``)}</details>`).join(``)}
</div>
<div class="tcm-set-card">
<h4>Solenya's Company Manager</h4>
<div class="tcm-set-kv"><span>Version</span><b>${p.VERSION}</b></div>
<div class="tcm-set-kv"><span title="Position stat requirements are built into SCM and were last checked against the Torn Wiki on this date.">Position data checked</span><b>${p.DATA_VERIFIED}</b></div>
${(()=>{let e=null;try{e=JSON.parse(b.get(`TCM_dup_blocked`,`null`))}catch{}return`<div class="tcm-set-kv"><span title="Times a second copy of SCM tried to run on the same page and was stopped">Second copies stopped</span><b class="${e?.n?`amber`:``}">${e?.n?`${e.n} · last ${new Date(e.ts).toLocaleString()}`:`None`}</b></div>
<div class="tcm-set-kv"><span title="Times the panel was removed from the page and rebuilt since this page loaded">Panel rebuilt (this page)</span><b>${this._rebuilds||0}</b></div>`})()}
<div class="tcm-set-kv"><span>Contact</span><b><a href="https://www.torn.com/profiles.php?XID=4053619" target="_blank" rel="noopener" class="u-c-7aa7ff">Solenya [4053619]</a></b></div>
<details class="tcm-set-more">
<summary>SCM terms</summary>
<ol class="tcm-set-list u-mb-0">
<li><strong>Lifetime</strong> access lasts for as long as SCM is running. If SCM is ever shut down, lifetime access ends with it.</li>
<li>Payments are Xanax sent in-game to Solenya [4053619]. <strong>All payments are final. There are no refunds.</strong></li>
<li>Every 10 Xanax in one send adds 30 days, stacked on any time you have left. 100 or more in one send is lifetime.</li>
<li>Access can be removed, without a refund, from anyone who abuses SCM, shares or resells access, or tries to get around the licence.</li>
<li>SCM relies on Torn's API. If Torn changes or limits it, features may change or stop working, and there is no guarantee they can be restored.</li>
</ol>
</details>
</div>
</div>
<button class="tcm-btn u-mt-4" id="tcm-back-btn">← Back</button>
`;{let t=e.querySelectorAll(`.tcm-set-nav button`),n=n=>{this._settingsSec=n,t.forEach(e=>e.setAttribute(`aria-selected`,String(e.dataset.sec===n))),e.querySelectorAll(`.tcm-set-sec`).forEach(e=>e.classList.toggle(`off`,e.dataset.sec!==n))};t.forEach(t=>t.addEventListener(`click`,()=>{n(t.dataset.sec),e.scrollTop=0})),n(u.some(([e])=>e===this._settingsSec)?this._settingsSec:`account`),T.attach(),document.getElementById(`tcm-insights-on`)?.addEventListener(`change`,
e=>D.set(e.target.checked)),e.querySelectorAll(`.tcm-theme-opt`).forEach(t=>t.addEventListener(`click`,()=>{this._setTheme(t.dataset.theme),e.querySelectorAll(`.tcm-theme-opt`).forEach(e=>e.setAttribute(`aria-pressed`,String(e===t))),e.querySelectorAll(`input[data-pal]`).forEach(e=>{this._palette()[e.dataset.pal]||(e.value=this._palDefault(e.dataset.pal))})})),e.querySelectorAll(`input[data-pal]`).forEach(t=>t.addEventListener(`input`,
()=>{this._palSet(t.dataset.pal,t.value),e.querySelector(`[data-pal-x="${t.dataset.pal}"]`)?.classList.remove(`off`)})),e.querySelectorAll(`[data-pal-x]`).forEach(t=>t.addEventListener(`click`,n=>{n.preventDefault();let r=t.dataset.palX;this._palSet(r,null),t.classList.add(`off`);let i=e.querySelector(`input[data-pal="${r}"]`);i&&(i.value=this._palDefault(r))})),document.getElementById(`tcm-pal-tint`)?.addEventListener(`change`,
e=>this._palSet(`rowTint`,e.target.checked||null)),document.getElementById(`tcm-pal-reset`)?.addEventListener(`click`,()=>{let t=I.getSettings();delete t.palette,I.saveSettings(t),this._applyPalette(),e.querySelectorAll(`input[data-pal]`).forEach(e=>{e.value=this._palDefault(e.dataset.pal)}),e.querySelectorAll(`[data-pal-x]`).forEach(e=>e.classList.add(`off`));let n=document.getElementById(`tcm-pal-tint`);
n&&(n.checked=!1)})}let d=e=>document.getElementById(e),f=(e,t,n)=>d(e)?.addEventListener(t,n),m=(e,t=`✓ Saved`,n=1500)=>{if(!e)return;let r=e.dataset.was||(e.dataset.was=e.textContent);e.textContent=t,setTimeout(()=>{e.textContent=r},n)},h=e=>{let t=I.getSettings();e(t),I.saveSettings(t)},g=e=>{try{localStorage.setItem(I.lsk(`TCM_snapshots_mirror`),JSON.stringify(e))}catch{}},v=(e,t,n=`Failed to parse file: `)=>{
let r=e.target.files?.[0];if(!r)return;let i=new FileReader;i.onload=e=>{try{let n=e.target.result,r=typeof n==`string`?n.trim():``;r.startsWith(`"`)&&r.endsWith(`"`)&&(n=r.slice(1,-1).replace(/""/g,`"`)),t(JSON.parse(n))}catch(e){alert(n+e.message)}},i.readAsText(r)},y=e=>{let t=I.getSnapshots(),n=0,r=0;for(let i of e){let e=t.findIndex(e=>e.date===i.date);e>=0?(t[e]={...t[e],...i},r++):(t.push(i),
n++)}return t.sort((e,t)=>e.date.localeCompare(t.date)),t.length>365&&t.splice(0,t.length-365),I.set(`snapshots`,t),g(t),`<span class="u-ok">✓ ${n} new snapshots added, ${r} updated.</span>`},x=()=>new Date().toISOString().slice(0,10);f(`tcm-co-add`,`click`,async()=>{let e=(d(`tcm-co-key`)?.value||``).trim();if(!/^[A-Za-z0-9]{16}$/.test(e)){alert(`Paste a 16-character Torn API key.`);return}if(!d(`tcm-co-ok`)?.checked){
alert(`Tick the box first: SCM will make calls with this key.`);return}let t=d(`tcm-co-add`);t.disabled=!0,t.textContent=`Checking…`;try{let t=await G.call(`${p.API_BASE}/company/?selections=profile,detailed&key=${e}`),n=String(t.company?.ID||t.company?.id||``),r=t.company?.name||`#`+n;if(!n)throw{msg:`This key is not in a company.`};if(n===I.homeCo())throw{msg:`That is your own company.`};if(I.getCompanies().some(e=>e.co===n))throw{
msg:r+` is already saved.`};if(I.getCompanies().length>=2)throw{msg:`3 companies saved. Remove one first.`};if(!t.company_detailed||!Object.keys(t.company_detailed).length)throw{msg:`This key cannot see `+r+` as director. Use the director key.`};let i=await C.ownerStatus(e);I.set(`companies`,[...I.getCompanies(),{co:n,name:r,key:btoa(e),lic:i||`unknown`,licAt:i?Date.now():0}]),alert(i===`active`?`${r} added. Switch to it from the company name in the title.`:`${r} added, but its key owner has no active SCM licence, so it stays locked until they get one.`),
location.reload()}catch(e){alert(`Could not add this company: `+(e?.msg||e?.message||`unknown error`)),t.disabled=!1,t.textContent=`Check key and add`}}),document.querySelectorAll(`[data-co-rm]`).forEach(e=>e.addEventListener(`click`,()=>{confirm(`Remove ${e.dataset.coName}?\n\nIts data on this device (trains, finance, stock history, settings) and its key are deleted. This cannot be undone.`)&&(I.removeCompany(e.dataset.coRm),
location.reload())}));let S=()=>X._checkGifts(!0).then(e=>{let t=d(`tcm-gift-list`);t&&(t.innerHTML=e?X._giftListHtml(e):`<p class="sub">Could not load your gifts. Try again later.</p>`)});S(),C.check(!0).then(()=>{let e=C.info?.gift_from,t=d(`tcm-lic-gift`);t&&(t.innerHTML=e?`<div class="tcm-set-kv"><span>Gift</span><b class="ok">${X._giftFromText(e)}</b></div>`:``)}).catch(()=>{}),d(`tcm-gift-anon`)?.addEventListener(`change`,
e=>{I.set(`gift_anon`,e.target.checked),X._giftLast&&(d(`tcm-gift-how`).innerHTML=X._giftHow(X._giftLast)),X._gifts&&(d(`tcm-gift-list`).innerHTML=X._giftListHtml(X._gifts))}),f(`tcm-gift-add`,`click`,()=>{let e=parseInt(d(`tcm-gift-id`).value,10),t=d(`tcm-gift-how`);e>0?(t.innerHTML=`<div class="tcm-set-hint">Checking…</div>`,w.post(`/v1/gifts`,{op:`add`,to:e},{auth:!1}).then(e=>{I.set(`gifts_on`,
!0),X._giftLast=e,t.innerHTML=X._giftHow(e),S()}).catch(e=>{t.innerHTML=`<div class="tcm-set-hint k-bad">${E.esc(e.msg||`Could not check that ID.`)}</div>`})):t.innerHTML=`<div class="tcm-set-hint k-bad">${w._msgs.bad_id}</div>`}),d(`tcm-gift-card`)?.addEventListener(`click`,e=>{let t=e.target.closest(`[data-gift-copy]`),n=e.target.closest(`[data-gift-rm]`);if(t){let e=t.dataset.giftCopy;try{GM_setClipboard(e,`text`)}
catch{navigator.clipboard?.writeText(e).catch(()=>{})}t.textContent=`✓ Copied`}if(n){let e=Number(n.dataset.giftRm);delete(X._giftCart||{})[e],X._gifts&&(X._gifts={...X._gifts,gifts:X._gifts.gifts.filter(t=>t.to!==e),paid:(X._gifts.paid||[]).filter(t=>t.to!==e)},d(`tcm-gift-list`).innerHTML=X._giftListHtml(X._gifts)),w.post(`/v1/gifts`,{op:`remove`,to:e},{auth:!1}).then(S).catch(()=>{})}let r=e.target.closest(`[data-gift-add], [data-gift-life], [data-gift-clear]`);
if(r&&X._gifts){let e=Number(r.dataset.giftAdd||r.dataset.giftLife||r.dataset.giftClear),t=X._giftCart=X._giftCart||{};r.dataset.giftClear?delete t[e]:t[e]=_(t[e],r.dataset.giftLife?`life`:`month`,X._giftPay(X._gifts.pay));let n=Object.keys(r.dataset)[0];d(`tcm-gift-list`).innerHTML=X._giftListHtml(X._gifts),(d(`tcm-gift-list`).querySelector(`[data-${n.replace(`gift`,`gift-`).toLowerCase()}="${e}"]:not([disabled])`)||d(`tcm-gift-list`).querySelector(`.tcm-gf-go[href*="scm_gift=${e}&"]`))?.focus()}
}),f(`tcm-key-save`,`click`,()=>{let e=d(`tcm-key-input`).value.trim();e&&(I.setApiKey(e),X._currentTab=`overview`,d(`tcm-body`).innerHTML=`<div class="tcm-loading"><span class="tcm-spin"></span>Verifying new key...</div>`,$.refresh())}),f(`tcm-export-snapshots`,`click`,()=>{let e=I.getSnapshots();pe({version:p.VERSION,exportedAt:new Date().toISOString(),snapshots:e},`tcm_finance_history_${e.length}days_${x()}.json`)}
),f(`tcm-persist-open`,`change`,e=>h(t=>{t.persistOpen=e.target.checked})),f(`tcm-top3-on`,`change`,e=>I.set(`top3_off`,!e.target.checked)),f(`tcm-start-on`,`change`,e=>{I.set(`start_card_off`,!e.target.checked),e.target.checked&&I.set(`start_here_hidden`,!1)}),f(`tcm-help-on`,`change`,e=>{h(t=>{t.hideHelp=!e.target.checked}),de._off=!e.target.checked,de.close(),document.querySelectorAll(`[data-help-done]`).forEach(e=>e.removeAttribute(`data-help-done`)),
de.scan()}),f(`tcm-reset-company-data`,`click`,()=>{confirm(`Wipe ALL stored data for the current company (finance history, training log, rotation, contracts, benchmark cache)? Keys, settings and Multi-Co are kept. This cannot be undone.`)&&(I.wipeCompanyData(),I.setLastCompanyId(X.state?.profile?.ID||``),$.refresh(!0).then(()=>this._renderSettings()).catch(()=>{}))}),f(`tcm-clear-snapshots`,`click`,
()=>{if(confirm(`Delete all ${I.getSnapshots().length} stored finance snapshots? This cannot be undone.`)){I.set(`snapshots`,[]);try{localStorage.removeItem(I.lsk(`TCM_snapshots_mirror`))}catch{}b.set(I.lsk(`TCM_low_stock_cache`),``),this._renderSettings()}}),f(`tcm-import-snapshots`,`change`,e=>v(e,e=>{if(!Array.isArray(e.snapshots)){alert(`Invalid file — missing snapshots array.`);return}let t=x(),
n=e.snapshots.filter(e=>e.date!==t),r=I.getSnapshots(),i=n.filter(e=>r.find(t=>t.date===e.date)).length;if(!confirm(`Import ${n.length} snapshots from ${e.exportedAt||`unknown date`}? (Today's entry skipped — loaded live from API)${i>0?`\n⚠ ${i} date(s) overlap — imported values will replace stored ones.`:``}`))return;let a=[...r],o=0,s=0;for(let e of n){let t=a.findIndex(t=>t.date===e.date);t>=0?(a[t]=e,
s++):(a.push(e),o++)}let c=[...new Map(a.map(e=>[e.date,e])).values()];c.length>365&&c.splice(0,c.length-365),I.set(`snapshots`,c),g(c),alert(`Done. ${o} added, ${s} updated. Total: ${c.length} snapshots.`),d(`tcm-tornstats-paste`).value=``;let l=L.getCfg();l.enabled&&l.webAppUrl&&L.syncAll(X.state).catch(()=>{}),this._renderSettings()})),f(`tcm-export-rotation`,`click`,()=>pe({version:p.VERSION,exportedAt:new Date().toISOString(),
rotation:I.getRotation(),trainedLog:I.getTrainedLog(),processedLogIds:I.getProcessedLogIds()},`tcm_rotation_${x()}.json`)),f(`tcm-import-rotation`,`change`,e=>v(e,e=>{!e.rotation||!e.trainedLog?alert(`Invalid export file — missing rotation or trainedLog fields.`):confirm(`Import rotation data from ${e.exportedAt||`unknown date`}?\nThis will overwrite your current rotation state and training log.`)&&(I.saveRotation(e.rotation),
I.set(`trained_log`,e.trainedLog),e.processedLogIds&&I.saveProcessedLogIds(e.processedLogIds),alert(`Import successful. Refreshing...`),$.refresh())}));let O=(e,t,n,r,i,a,o)=>f(e,`click`,()=>{let s=Math.max(r,Math.min(i,o(d(t)?.value)||a));d(t).value=s,h(e=>{e[n]=s}),m(d(e))});O(`tcm-rate-limit-save`,`tcm-rate-limit`,`apiRateLimit`,10,100,60,e=>parseInt(e)),O(`tcm-low-stock-threshold-save`,`tcm-low-stock-threshold`,`lowStockThresholdDays`,
.5,14,1,e=>parseFloat(e)),document.querySelectorAll(`.tcm-pagetool`).forEach(e=>e.addEventListener(`change`,()=>{let[t,n]=e.dataset.k.split(`:`);t===`gm`?(b.set({trainBar:`TCM_inject_bar_hidden`,highlights:`TCM_highlights_hidden`,trainCapBox:`TCM_traincap_box_off`}[n],!e.checked),n===`trainBar`&&e.checked&&d(`tcm-inject-restore`)?.remove()):h(r=>{t===`funds`?r.fundsPresets=e.checked:r.empPage={...r.empPage||{
},[n]:e.checked}}),window.dispatchEvent(new Event(`tcm-settings-changed`))}));let k=()=>{let e=document.querySelector(`input[name="tcm-page-restrict"]:checked`);e&&(I.setPageRestriction(e.value),m(d(`tcm-page-restrict-save`),`✓ Saved — reload to apply`,2500))};document.querySelectorAll(`input[name="tcm-page-restrict"]`).forEach(e=>e.addEventListener(`change`,k)),f(`tcm-page-restrict-save`,`click`,k),
f(`tcm-stocks-save`,`click`,()=>{h(e=>{e.stocks=Object.fromEntries([`TGP`,`TCP`,`SYS`].map(e=>[e,d(`stock-`+e)?.checked||!1]))}),m(d(`tcm-stocks-save`))}),f(`tcm-icon-toggle`,`click`,()=>{let e;h(t=>{e=t.iconYLocked=!t.iconYLocked}),e||this._repositionIconIfNeeded(),this._renderSettings()}),f(`tcm-clear-log`,`click`,()=>{confirm(`Clear training log and re-fetch full training history from the Torn API (up to 2 years back, paginated)? This may take longer than a normal refresh. Debt and rotation state are preserved.`)&&(I.set(`trained_log`,
{}),I.saveProcessedLogIds([]),b.set(I.nk(`recalc_rot_start`),`true`),$.rebuildFullTrainingHistory().catch(e=>console.error(`[TCM]`,e)))}),f(`tcm-clear-debt`,`click`,()=>{if(!confirm(`Clear all debt and rotation state? This resets the fairness tracking cycle to today. Your training logs are kept and the API will re-feed debt on the next refresh. This cannot be undone.`))return;let e=X.state?.employees||{
};I.resetRotation(Object.keys(e).filter(t=>e[t]?.position!==`Director`&&String(t)!==String(X.state?.directorId||``))),this._renderSettings()});let A=d(`tcm-gsync-script-box`);A&&(A.value=`function doPost(e){const ss=SpreadsheetApp.getActiveSpreadsheet(),data=JSON.parse(e.postData.contents);(data.deleteSheets||[]).forEach(function(n){var _ds=ss.getSheetByName(n);if(_ds)try{ss.deleteSheet(_ds)}catch(e){}});data.sheets.forEach(s=>{const isPerf=s.appendMode===true;let sh=ss.getSheetByName(s.name)||ss.insertSheet(s.name);if(!isPerf){sh.clearContents();sh.clearFormats();try{const f=sh.getFilter();if(f)f.remove()}catch(ex){}}if(s.rows&&s.rows.length){const nr=s.rows.length,nc=s.rows[0].length;if(isPerf){let existRows=sh.getLastRow();if(existRows<1){sh.getRange(1,1,1,nc).setValues([s.rows[0]]);const hdrBg=s.rowColors&&s.rowColors[0]?s.rowColors[0]:'#1a1a2e',hdrFg=s.rowTextColors&&s.rowTextColors[0]?s.rowTextColors[0]:'#4ade80';sh.getRange(1,1,1,nc).setFontWeight('bold').setBackground(hdrBg).setFontColor(hdrFg);existRows=1;}const dataRows=s.rows.slice(1);if(dataRows.length>0){const existData=existRows>1?sh.getRange(2,1,existRows-1,nc).getValues():[];const existDates=new Set(existData.map(r=>String(r[0])));const newRows=dataRows.filter(r=>!existDates.has(String(r[0])));if(newRows.length>0){sh.getRange(existRows+1,1,newRows.length,nc).setValues(newRows);}}}else{sh.getRange(1,1,nr,nc).setValues(s.rows);if(s.rowColors){for(let i=0;i<nr;i++){const bg=s.rowColors[i];if(bg)sh.getRange(i+1,1,1,nc).setBackground(bg)}}if(s.rowTextColors){for(let i=0;i<nr;i++){const fg=s.rowTextColors[i];if(fg)sh.getRange(i+1,1,1,nc).setFontColor(fg)}}const hdrBg=s.rowColors&&s.rowColors[0]?s.rowColors[0]:'#1f2937',hdrFg=s.rowTextColors&&s.rowTextColors[0]?s.rowTextColors[0]:'#e5e7eb';sh.getRange(1,1,1,nc).setFontWeight('bold').setBackground(hdrBg).setFontColor(hdrFg);if(s.name==='Trains'&&nr>1)sh.getRange(1,1,nr,nc).createFilter();}sh.autoResizeColumns(1,nc);for(let c=1;c<=nc;c++)if(sh.getColumnWidth(c)<100)sh.setColumnWidth(c,100);}});return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON)}`),
f(`tcm-gsync-copy-btn`,`click`,e=>{let t=e.currentTarget,n=A&&(A.value||A.textContent)||``,r=()=>{let e=document.createElement(`textarea`);e.value=n,e.style.cssText=`position:fixed;opacity:0;top:0;left:0;width:1px;height:1px;`,document.body.appendChild(e),e.focus(),e.select();let r=!1;try{r=document.execCommand(`copy`)}catch{}document.body.removeChild(e),m(t,r?`✓ Copied!`:`✗ Failed — select manually`,
r?1500:2500)};navigator.clipboard?.writeText?navigator.clipboard.writeText(n).then(()=>m(t,`✓ Copied!`)).catch(r):r()}),f(`tcm-sync-sheets-save`,`click`,()=>{h(e=>{e.syncSheets={},document.querySelectorAll(`.tcm-sync-sheet-chk`).forEach(t=>{e.syncSheets[t.dataset.key]=t.checked})}),m(d(`tcm-sync-sheets-save`))}),f(`tcm-gsync-save`,`click`,()=>{let e=L.getCfg();e.webAppUrl=d(`tcm-gsync-url`)?.value.trim()||``,
e.sheetUrl=d(`tcm-gsync-sheeturl`)?.value.trim()||``,e.enabled=d(`tcm-gsync-enabled`)?.checked||!1,L.saveCfg(e),this._renderSettings()}),f(`tcm-gsync-now`,`click`,async()=>{let e=d(`tcm-gsync-now`),t=d(`tcm-gsync-url`)?.value.trim();if(!t){m(e,`⚠ No URL`,2500);return}let n=L.getCfg();n.webAppUrl=t,L.saveCfg(n),e.textContent=`↑ Syncing...`,e.disabled=!0;let r=await L.syncAll(X.state);if(e.disabled=!1,
e.textContent=`↑ Send to sheet now`,r?.allOk)m(e,`✓ Synced!`,2e3);else{e.style.color=`#f59e0b`,m(e,`⚠ Sync Failed`,4e3),setTimeout(()=>{e.style.color=``},4e3);let t=document.createElement(`div`);t.style.cssText=`color:#f59e0b;font-size:11px;margin-top:6px;padding:6px 10px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.3);border-radius:4px;`,t.textContent=`Sync failed — check your Web App URL and re-deploy with "Anyone can access" if needed.`,
e.parentElement?.appendChild(t),setTimeout(()=>t.remove(),7e3)}this._renderSettings()}),document.querySelectorAll(`input[name="tcm-train-sort"]`).forEach(e=>e.addEventListener(`change`,e=>I.set(`train_sheet_sort`,e.target.value))),f(`tcm-tornstats-paste-clip`,`click`,async()=>{let e=d(`tcm-tornstats-result`);try{let t=await navigator.clipboard.readText();if(!t||!t.trim()){e&&(e.textContent=`Clipboard is empty.`);
return}d(`tcm-tornstats-paste`).value=t,d(`tcm-tornstats-import`)?.click()}catch{e&&(e.innerHTML=`<span class="u-warn">Could not read clipboard — press Ctrl+V in the box above instead.</span>`)}}),f(`tcm-tornstats-import`,`click`,()=>{let e=d(`tcm-tornstats-paste`)?.value||``,t=d(`tcm-tornstats-result`);if(!e.trim()){t&&(t.textContent=`Nothing pasted.`);return}let n=[],r=[];for(let t of e.split(/\n/).map(e=>e.trim()).filter(Boolean)){
let e=t.match(/(\d{2})\/(\d{2})\/(\d{2})/);if(!e||/weekly|total/i.test(t))continue;let i=`20${e[3]}-${e[2]}-${e[1]}`,a=[...t.matchAll(/\$(-?[\d,]+)/g)].map(e=>parseInt(e[1].replace(/,/g,``)));a.length<2&&(a=[...t.matchAll(/\b(-?[\d]{1,3}(?:,[\d]{3})+)\b/g)].map(e=>parseInt(e[1].replace(/,/g,``))).filter(e=>!isNaN(e)&&Math.abs(e)>=1e3)),a.length<2?r.push(i):n.push({date:i,daily:a[0]||0,salaries:a[1]||0,
adBudget:a.length>=4&&a[2]||0,dailyStockCost:a.length>=5&&a[3]||0,netProfit:a.length>=5?a[4]:a.length===4?a[3]:a[0]-(a[1]||0)-(a[2]||0),popularity:0,efficiency:0,environment:0,ts:new Date(i+`T12:00:00Z`).getTime()})}if(!n.length){t&&(t.innerHTML=`<span class="u-warn">No rows found — make sure dates are in DD/MM/YY format and dollar signs are present.</span>`);return}let i=y(n);t&&(t.innerHTML=i+(r.length?` <span class="u-warn">${r.length} rows skipped.</span>`:``)),
d(`tcm-tornstats-paste`).value=``}),f(`tcm-tornstats-auto-import`,`click`,()=>{let e=I.get(`tornstats_staging`,null)?.rows||[];e.length&&(y(e),I.set(`tornstats_staging`,null)),this._renderSettings()}),f(`tcm-fin-colors-save`,`click`,()=>{h(e=>{e.finGoodColor=d(`tcm-fin-good-color`)?.value||`#b6d7a8`,e.finBadColor=d(`tcm-fin-bad-color`)?.value||`#ea9999`}),m(d(`tcm-fin-colors-save`))}),f(`tcm-full-backup-btn`,`click`,
()=>{let e=`settings.snapshots.trained_log.rotation.train_sales.paid_contracts.ranking_cache.benchmark_cache_v2.bench_rosters_same_0.bench_rosters_same_1.bench_rosters_above_0.bench_rosters_above_1.bench_rosters_top_0.bench_rosters_top_1.wageMultipliers.wageExcluded.overrides.google_sync_cfg.tax_collection.weekly_template.schedule_config.schedule_overrides.processed_log_ids.rec_dismissed.rec_snooze.last_company_id.train_sheet_sort`.split(`.`),
t={version:p.VERSION,exportedAt:new Date().toISOString(),data:{}};e.filter(e=>!I._isCo(e)).forEach(e=>{let n=b.get(I.nk(e),null);n!==null&&(t.data[e]=n)}),t.co={};for(let e of b.keys())/^c\d+_/.test(e.slice(p.NS.length))&&e.startsWith(p.NS)&&(t.co[e]=b.get(e,null));try{let e=localStorage.getItem(I.lsk(`TCM_snapshots_mirror`));e&&(t.snapshots_ls_mirror=e)}catch{}pe(t,`tcm_full_backup_${x()}.json`)}),
f(`tcm-full-restore-input`,`change`,e=>v(e,e=>{if(!e.data||typeof e.data!=`object`)alert(`Invalid backup file — missing data object.`);else if(confirm(`Restore SCM backup from ${e.exportedAt||`unknown date`}?\n\nThis will OVERWRITE all current SCM data. Cannot be undone.`)){for(let[t,n]of Object.entries(e.co||{}))t.startsWith(p.NS)&&/^c\d+_/.test(t.slice(p.NS.length))&&n!=null&&b.set(t,n);if(Object.entries(e.data).forEach(([e,
t])=>{if(b.set(I.nk(e),t),T.KEYS.includes(e))try{T.touch(e,JSON.parse(t))}catch{T.touch(e,t)}}),!e.co&&e.data.settings&&I.coId())try{let t=JSON.parse(e.data.settings)||{},n={};for(let e of I.CO_SETTINGS)e in t&&(n[e]=t[e]);b.set(I.nk(`co_settings`),JSON.stringify(n))}catch{}if(e.apiKey&&b.set(p.NS+`apiKey`,e.apiKey),e.snapshots_ls_mirror)try{localStorage.setItem(I.lsk(`TCM_snapshots_mirror`),e.snapshots_ls_mirror)}
catch{}alert(`Backup restored! Reloading data...`),$.refresh().catch(e=>console.error(`[TCM]`,e)),this._renderSettings()}},`Failed to restore: `))},showSetup(e){this.container&&(!I.getApiKey()||this.container.style.display!==`none`)&&(this.container.style.display=`flex`),this.launcher&&e&&this.launcher.classList.add(`err`);let t=document.getElementById(`tcm-body`);t.innerHTML=`
<div class="tcm-section-label">Welcome to Solenya's Company Manager v${p.VERSION}</div>
${e?`<div class="tcm-notice u-bdc-7f1d1d u-c-fca5a5">${e}</div>`:``}
<div class="tcm-notice u-lh-1_7">
A <strong>custom key</strong> is all you need — no full access required.<br>
<a href="https://www.torn.com/preferences.php#tab=api?step=addNewKey&company=search,snapshot,companies,employees,profile,detailed,applications,news,stock&user=hof,basic,log&logIds=104,85,112&sensitiveData=1&title=SCM"
target="_blank" rel="noopener"
class="u-mt-6 u-bg-rgba-74-222-128-0_15 u-bd-1-solid-rgba-74-222-128-0_4 u-ok u-rad-5 u-p-6-14 u-fs12 u-b7 u-tdec-none" style="display:inline-block;">
⚡ Create Custom SCM Key (one click) →
</a>
<div class="u-fs10 u-t3 u-mt-5">
Grants: <strong>company</strong> · applications, companies, detailed, employees, news, profile, search, snapshot, stock &nbsp;|&nbsp;
<strong>user</strong> · basic, hof, log &nbsp;- nothing else.
</div>
</div>
${this._tosTable(`personal`)}
<input class="tcm-input u-w-100p u-bs-border-box u-mb-8" id="tcm-key-input" type="password" placeholder="Paste API key here..." />
<button class="tcm-btn green" id="tcm-save-key-btn">Save & Load</button>
<button class="tcm-btn u-mt-8 u-fs11 u-op-0_7" id="tcm-full-reset-btn">🗑 Full reset (wipe all SCM storage)</button>
`,document.getElementById(`tcm-save-key-btn`).addEventListener(`click`,()=>{let e=document.getElementById(`tcm-key-input`).value.trim();e&&(I.setApiKey(e),document.getElementById(`tcm-body`).innerHTML=`<div class="tcm-loading"><span class="tcm-spin"></span>Verifying new key...</div>`,$.refresh())}),document.getElementById(`tcm-full-reset-btn`).addEventListener(`click`,()=>{confirm(`Wipe ALL SCM data for this script (key, license cache, settings, everything)?`)&&I.fullReset()}
)},showCompanyKeyNeeded(e,t){let n=this.container&&this.container.style.display!==`none`;if(this.container&&n&&(this.container.style.display=`flex`),this.launcher&&this.launcher.classList.add(`err`),!document.getElementById(`tcm-pulse-style`)){GM_addStyle(`@keyframes tcmPulse{0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,0.55);}50%{box-shadow:0 0 0 7px rgba(245,158,11,0);}}`);let e=document.createElement(`div`);
e.id=`tcm-pulse-style`,e.style.display=`none`,document.body.appendChild(e)}let r=document.getElementById(`tcm-body`);r.innerHTML=`
<div class="u-p-18-14 u-ta-center u-bd-2-solid-f59e0b u-rad-8 u-bg-rgba-245-158-11-0_08 u-a-tcmpulse-1_6s-infinite">
<div class="u-fs32 u-mb-6">⚠️</div>
<div class="u-fs16 u-b9 u-warn u-ls-0_5 u-mb-10 u-tt-uppercase">Action needed — company key required</div>
${t?`<div class="u-fs12 u-b8 u-bad u-bg-rgba-239-68-68-0_12 u-bd-1-solid-rgba-239-68-68-0_4 u-rad-5 u-p-7-10 u-mb-10">❌ That key was just checked — still can't access this company.</div>`:``}
<div class="u-fs13 u-t1 u-lh-1_7 u-ta-left u-bg-rgba-0-0-0-0_25 u-rad-6 u-p-10-12">
Your API key <strong>can't</strong> pull data for this company (${e?.msg||`access level too low`}).<br><br>
You need a key from <strong>someone employed at (or directing) the company</strong> — paste it below.<br><br>
<span class="u-ok">✔ Safe:</span> that key is used <strong>only</strong> to read company data.
It's <strong>never</strong> checked for a SCM license, and its owner gets
<strong>no</strong> SCM access of their own.
</div>
</div>
<div class="u-mt-12">${this._tosTable(`company`)}</div>
<input class="tcm-input u-w-100p u-bs-border-box u-m-0-0-8" id="tcm-company-key-input" type="password" placeholder="Paste director's API key here..." />
<button class="tcm-btn green" id="tcm-company-key-save-btn">Save & Load</button>
<button class="tcm-btn u-mt-6" id="tcm-company-key-copy-link-btn">📋 Copy Key-Creation Link (send to your director)</button>
<button class="tcm-btn u-mt-6" id="tcm-company-key-cancel-btn">Change my own API key instead</button>
<button class="tcm-btn u-mt-6" id="tcm-company-key-retry-btn">🔄 Retry Now</button>
`,document.getElementById(`tcm-company-key-save-btn`).addEventListener(`click`,()=>{let e=document.getElementById(`tcm-company-key-input`).value.trim();e&&(I.setCompanyKey(e),$._companyKeyRetry=!0,$._refreshInFlight=!1,document.getElementById(`tcm-body`).innerHTML=`<div class="tcm-loading"><span class="tcm-spin"></span>Verifying company key...</div>`,$.refresh())}),document.getElementById(`tcm-company-key-copy-link-btn`).addEventListener(`click`,
e=>{let t=e.currentTarget,n=`https://www.torn.com/preferences.php#tab=api?step=addNewKey&company=search,snapshot,companies,employees,profile,detailed,applications,news,stock&user=hof,basic,log&logIds=104,85,112&sensitiveData=1&title=SCM`;(navigator.clipboard?.writeText(n)??Promise.reject()).then(()=>{t.textContent=`✓ Copied — send this to your director`,setTimeout(()=>{t.textContent=`📋 Copy Key-Creation Link (send to your director)`}
,1800)}).catch(()=>{prompt(`Copy this link and send it to your director:`,n)})}),document.getElementById(`tcm-company-key-cancel-btn`).addEventListener(`click`,()=>this.showSetup()),document.getElementById(`tcm-company-key-retry-btn`).addEventListener(`click`,()=>{$._companyKeyRetry=!0,$._refreshInFlight=!1,document.getElementById(`tcm-body`).innerHTML=`<div class="tcm-loading"><span class="tcm-spin"></span>Retrying...</div>`,
$.refresh()})},showOtherCompany(e,t){let n=I.extraCo(),r=I.getCompanies().find(t=>t.co===String(e));this.launcher&&this.launcher.classList.add(`err`),this._setStatus(`Key belongs to another company`,`err`);let i=document.getElementById(`tcm-body`);i&&(i.innerHTML=`
<div class="tcm-rec high">
<div class="rec-title">⚠ This API key now belongs to ${E.esc(t||`company #`+e)} (#${E.esc(e)}).</div>
<div class="rec-body">${n?`This is the saved key for ${E.esc(n.name)}. SCM saved nothing. Remove ${E.esc(n.name)} in Settings › Account › Companies and add it again with the right key.`:r?`${E.esc(r.name)} is already saved as one of your companies. SCM saved nothing. Put your own key back, and switch companies from the title.`:`SCM saved nothing, so your data stays as it was. Put your own key back. If you now run this company instead, press "This is my company now". Your old company data is kept apart.`}</div>
</div>
<div class="u-gap-8 u-mt-8" style="display:flex;">
${n||r?``:`<button class="tcm-btn" id="tcm-oc-mine">This is my company now</button>`}
${n?``:`<button class="tcm-btn" id="tcm-rekey-btn">Change API Key</button>`}
</div>
`,document.getElementById(`tcm-oc-mine`)?.addEventListener(`click`,()=>{I.set(`home_company`,String(e)),I.setLastCompanyId(e),I.set(`active_co`,``),location.reload()}),document.getElementById(`tcm-rekey-btn`)?.addEventListener(`click`,()=>this.showSetup()))},showLockedCompany(e){this._setStatus(`Locked company`,`err`);let t=document.getElementById(`tcm-body`);t&&(t.innerHTML=`
<div class="tcm-rec high">
<div class="rec-title">🔒 ${E.esc(e.name)}: ${e.lic===`badkey`?`the saved key no longer works.`:`the key owner has no active SCM licence.`}</div>
<div class="rec-body">${e.lic===`badkey`?`Remove this company in Settings › Account › Companies and add it again with a new key from its director. Its saved data is kept until you remove it.`:`SCM does not fetch this company until they have one. Its saved data is kept and comes back when the licence is active.`}</div>
</div>
<div class="u-gap-8 u-mt-8" style="display:flex;"><button class="tcm-btn" id="tcm-lk-home">Back to your company</button></div>
`,document.getElementById(`tcm-lk-home`).addEventListener(`click`,()=>this._switchCo(I.homeCo())))},showError(e){let t=this.container&&this.container.style.display!==`none`;this.container&&t&&(this.container.style.display=`flex`),this.launcher&&this.launcher.classList.add(`err`),this._setStatus(`Error — check settings`,`err`);let n=document.getElementById(`tcm-body`);n.innerHTML=`
<div class="tcm-rec high">
<div class="rec-title">⚠ ${e}</div>
</div>
<div class="u-gap-8 u-mt-8" style="display:flex;">
<button class="tcm-btn" id="tcm-retry-btn">Retry</button>
<button class="tcm-btn" id="tcm-rekey-btn">Change API Key</button>
<button class="tcm-btn" id="tcm-lic-reset-btn">Reset License Check</button>
</div>
`,document.getElementById(`tcm-retry-btn`).addEventListener(`click`,()=>$.refresh()),document.getElementById(`tcm-rekey-btn`).addEventListener(`click`,()=>this.showSetup()),document.getElementById(`tcm-lic-reset-btn`).addEventListener(`click`,()=>C.resetLicenseCache())},setLoading(){this.launcher&&(this.launcher.classList.remove(`err`),this.launcher.classList.add(`loading`)),this._setStatus(`Refreshing...`,`warn`);
let e=document.getElementById(`tcm-body`);e&&e.innerHTML.includes(`Initialising`)&&(e.innerHTML=`<div class="tcm-loading"><span class="tcm-spin"></span>Loading...</div>`)},_attachDrag(){let e=document.getElementById(`tcm-titlebar`),t=this.container;if(!e||!t)return;let n=!1,r=0,i=0;e.addEventListener(`mousedown`,a=>{I.getSettings().pinned||(n=!0,r=a.clientX-t.offsetLeft,i=a.clientY-t.offsetTop,e.style.cursor=`grabbing`,
a.preventDefault())}),e.addEventListener(`touchstart`,e=>{if(e.target.closest(`.tcm-ctrl-btn`)||I.getSettings().pinned)return;n=!0;let a=e.touches[0];r=a.clientX-t.offsetLeft,i=a.clientY-t.offsetTop,e.preventDefault()},{passive:!1}),document.addEventListener(`mousemove`,e=>{n&&(t.style.left=Math.max(0,e.clientX-r)+`px`,t.style.top=Math.max(0,e.clientY-i)+`px`)}),document.addEventListener(`touchmove`,
e=>{if(!n)return;let a=e.touches[0],o=window.innerWidth-60,s=window.innerHeight-60;t.style.left=Math.max(0,Math.min(o,a.clientX-r))+`px`,t.style.top=Math.max(0,Math.min(s,a.clientY-i))+`px`,e.preventDefault()},{passive:!1}),document.addEventListener(`mouseup`,()=>{if(!n)return;n=!1,e.style.cursor=`grab`;let r=I.getSettings();r.uiX=parseInt(t.style.left),r.uiY=parseInt(t.style.top),I.saveSettings(r)}
),document.addEventListener(`touchend`,()=>{if(!n)return;n=!1;let e=I.getSettings();e.uiX=parseInt(t.style.left),e.uiY=parseInt(t.style.top),I.saveSettings(e)});let a=null;new ResizeObserver(()=>{clearTimeout(a),a=setTimeout(()=>{if(t.style.display===`none`||t.offsetWidth<100||t.offsetHeight<100)return;let e=I.getSettings();e.uiW=t.offsetWidth,e.uiH=t.offsetHeight,I.saveSettings(e)},200)}).observe(t);
let o=document.createElement(`div`);o.id=`tcm-resize-handle`,o.title=`Drag to resize height`,o.style.cssText=`
position:absolute; bottom:0; left:0; right:28px;
height:10px; cursor:s-resize; touch-action:none; z-index:11;
background:transparent;
border-radius:0 0 0 6px;
display:flex; align-items:center; justify-content:center;
`,o.innerHTML=`<div class="u-w-32 u-h-3 u-rad-2 u-bg-rgba-255-255-255-0_12 u-pe-none"></div>`,t.appendChild(o);let s=document.createElement(`div`);s.id=`tcm-resize-corner`,s.title=`Drag to resize`,s.style.cssText=`
position:absolute; bottom:0; right:0;
width:28px; height:28px; cursor:se-resize; touch-action:none; z-index:12;
background:linear-gradient(135deg, transparent 40%, rgba(74,222,128,0.25) 40%);
border-radius:0 0 6px 0;
`,t.appendChild(s);let c=!1,l=`both`,u=0,d=0,f=0,p=0,m=(e,n,r)=>{c=!0,l=r,u=e,d=n,f=t.offsetWidth,p=t.offsetHeight},h=(e,n)=>{if(!c)return;let r=window.innerHeight*.92;if(l===`both`||l===`w`){let n=Math.max(280,f+(e-u));t.style.width=n+`px`}if(l===`both`||l===`h`){let e=Math.max(200,Math.min(r,p+(n-d)));t.style.height=e+`px`}},g=()=>{if(!c)return;c=!1;let e=I.getSettings();e.uiSized=!0,e.uiW=t.offsetWidth,
e.uiH=t.offsetHeight,I.saveSettings(e)};o.addEventListener(`mousedown`,e=>{m(e.clientX,e.clientY,`h`),e.preventDefault(),e.stopPropagation()}),s.addEventListener(`mousedown`,e=>{m(e.clientX,e.clientY,`both`),e.preventDefault(),e.stopPropagation()}),document.addEventListener(`mousemove`,e=>{c&&(h(e.clientX,e.clientY),e.preventDefault())}),document.addEventListener(`mouseup`,()=>g()),o.addEventListener(`touchstart`,
e=>{let t=e.touches[0];m(t.clientX,t.clientY,`h`),e.preventDefault(),e.stopPropagation()},{passive:!1}),s.addEventListener(`touchstart`,e=>{let t=e.touches[0];m(t.clientX,t.clientY,`both`),e.preventDefault(),e.stopPropagation()},{passive:!1}),document.addEventListener(`touchmove`,e=>{if(!c)return;let t=e.touches[0];h(t.clientX,t.clientY),e.preventDefault()},{passive:!1}),document.addEventListener(`touchend`,
()=>g())},_attachLauncherDrag(){let e=this.launcher;if(!e)return;let t=!1,n=0,r=0,i=!1,a=()=>{let t=[];for(let n of document.querySelectorAll(`*`)){if(n===e||e.contains(n)||document.getElementById(`tcm-wrap`)?.contains(n))continue;let r=window.getComputedStyle(n);if(r.position!==`fixed`&&r.position!==`absolute`)continue;let i=parseInt(r.zIndex)||0;if(i<9e3)continue;let a=n.getBoundingClientRect();a.width<6||a.height<6||a.right<0||a.bottom<0||a.left>window.innerWidth||a.top>window.innerHeight||a.width>120||a.height>120||t.push({
el:n,rect:a,zi:i})}let n=[];for(let e=0;e<t.length;e++){let r=t[e].rect,i=!1;for(let n=0;n<t.length;n++){if(e===n)continue;let a=t[n].rect,o=Math.max(0,Math.min(r.right,a.right)-Math.max(r.left,a.left)),s=Math.max(0,Math.min(r.bottom,a.bottom)-Math.max(r.top,a.top)),c=r.width*r.height,l=a.width*a.height,u=o*s;if(u>c*.7&&c*1.2,u>c*.7&&l<c*.8){i=!0;break}}i||n.push(t[e].rect)}return n.map(e=>({left:e.left-5,
top:e.top-5,right:e.right+5,bottom:e.bottom+5}))},o=(e,t,n)=>{let r=e+p.ICON_SIZE,i=t+p.ICON_SIZE;return n.some(n=>e<n.right&&r>n.left&&t<n.bottom&&i>n.top)},s=[];e.addEventListener(`mousedown`,o=>{I.getSettings().iconYLocked&&(t=!0,i=!1,n=o.clientX-(parseInt(e.style.left)||0),r=o.clientY-(parseInt(e.style.top)||0),e.style.cursor=`grabbing`,s=a(),o.preventDefault())}),document.addEventListener(`mousemove`,
a=>{if(!t)return;i=!0;let c=Math.max(0,Math.min(window.innerWidth-p.ICON_SIZE-4,a.clientX-n)),l=Math.max(0,Math.min(window.innerHeight-p.ICON_SIZE-4,a.clientY-r));o(c,l,s)?(n=a.clientX-parseInt(e.style.left),r=a.clientY-parseInt(e.style.top)):(e.style.left=c+`px`,e.style.top=l+`px`)}),document.addEventListener(`mouseup`,()=>{if(t&&(t=!1,e.style.cursor=`pointer`,i)){let t=I.getSettings();t.iconX=parseInt(e.style.left),
t.iconY=parseInt(e.style.top),t.iconYLocked=!0,I.saveSettings(t),e.addEventListener(`click`,e=>e.stopImmediatePropagation(),{once:!0,capture:!0})}})},init(){this.injectStyles(),this.buildUI(),this._iconObserver||(this._iconObserver=new MutationObserver(()=>{I.getSettings().iconYLocked||this._repositionIconIfNeeded()}),this._iconObserver.observe(document.body,{childList:!0,subtree:!1})),this._panelObserver||(this._panelObserver=new MutationObserver(()=>{
if(this._isRebuilding)return;let e=document.getElementById(`tcm-wrap`),t=document.getElementById(`tcm-launcher`);e&&t||(this._isRebuilding=!0,this._rebuilds=(this._rebuilds||0)+1,this.buildUI(),this.state&&this._renderTab(this._currentTab),setTimeout(()=>{this._isRebuilding=!1},200))}),this._panelObserver.observe(document.body,{childList:!0,subtree:!1})),setTimeout(()=>this._repositionIconIfNeeded(),
1e3)},_repositionIconIfNeeded(){let e=I.getSettings();if(e.iconYLocked||!this.launcher)return;let t=parseInt(this.launcher.style.left)||e.iconX||20,n=parseInt(this.launcher.style.top)||e.iconY||200,r=this._findIconSlot(t,n);Math.abs(r-n)>2&&(this.launcher.style.top=r+`px`)},_tosTable(e){let t=`<em>Custom:</em> company · applications, companies, detailed, employees, news, profile, search, snapshot, stock &nbsp;|&nbsp; user · basic, hof, log.`;
return`<table class="tcm-tos">${(e===`company`?[[`Data Storage`,`<em>Only locally:</em> this key and the company data it reads stay in this browser.`],[`Data Sharing`,`<em>Nobody:</em> this key is only sent to api.torn.com, never to the SCM server.`],[`Purpose of Use`,`<em>Public community tools:</em> reading this company's data for the SCM dashboard.`],[`Key Storage &amp; Sharing`,`<em>Stored / Used only for automation:</em> saved in this browser's userscript storage and only used for Torn API calls.`],
[`Key Access Level`,t]]:[[`Data Storage`,`<em>Persistent - until you ask to be removed:</em> your Torn ID, name, licence dates and payments, on the SCM server. <em>Temporary - less than a day:</em> public company data the server caches (company lists, rosters). <em>Persistent:</em> the public Hall of Fame working stats (value and rank) of employees of other companies that benchmarks look up, kept with their history and reused for 7 days. SCM does not take your working stats through your key, and your own company is never part of your benchmark. <em>Only if you turn on Sync:</em> your SCM data (never your key), encrypted, until you delete it or 90 days unused. <em>Only if you turn on Help improve TCM:</em> an anonymous daily company snapshot (no names or IDs), 90 days. Otherwise your key, settings and company data stay in this browser.`],
[`Data Sharing`,`<em>Service owners &amp; their customers:</em> public company data the server fetches (company lists, rosters, working stats) is reused for other SCM users. Your own company data is not shared; employee stats sent for a roster plan are used for that request only, and synced data only goes back to you. If you turn on Help improve SCM, an anonymous company snapshot is used by the SCM developer to improve the tool, and averages over 3 or more companies (never one company) are shown to other people who share, such as the usual prices for a company type. If you turn on Google Sheets sync, company data goes to your own sheet.`],
[`Purpose of Use`,`<em>Public community tools:</em> company management (dashboard, training, benchmarks, roster plans) and licence checks.`],[`Key Storage &amp; Sharing`,`<em>Not stored / Not shared:</em> sent over HTTPS to the SCM server with each request and only used for that request. The server keeps a one-way hash to recognise you, never the key. The key is saved in this browser so SCM can use it.`],
[`Key Access Level`,t]]).map(([e,t])=>`<tr><td class="k">${e}</td><td>${t}</td></tr>`).join(``)}</table>`},_showTerms(){let e=document.getElementById(`tcm-body`);if(!e)return;let t=document.getElementById(`tcm-tabs`);t&&(t.style.display=`none`);let n=`<a href="https://www.torn.com/profiles.php?XID=4053619" target="_blank" rel="noopener" class="u-info u-tdec-underline">Solenya [4053619]</a>`;e.innerHTML=`
<div class="tcm-section-label">SCM terms</div>
<div class="tcm-notice u-lh-1_65">
<div class="u-mb-6">Please read these before using Solenya's Company Manager.</div>
<ol class="u-m-0 u-pl-20">${[`<strong>Lifetime</strong> access lasts for as long as SCM is running. If SCM is ever shut down, lifetime access ends with it.`,`Payments are Xanax sent in-game to ${n}. <strong>All payments are final. There are no refunds.</strong>`,`Every 10 Xanax in one send adds 30 days, stacked on any time you have left. 100 or more in one send is lifetime.`,`Access can be removed, without a refund, from anyone who abuses SCM, shares or resells access, or tries to get around the licence.`,`SCM relies on Torn's API. If Torn changes or limits it, features may change or stop working, and there is no guarantee they can be restored.`,`Questions or problems: message ${n} on Torn.`].map(e=>`<li class="u-m-5-0">${e}</li>`).join(``)}</ol>
</div>
<label class="u-gap-8 u-ai-center u-m-12-0 u-cur-pointer u-fs13" style="display:flex;">
<input type="checkbox" id="tcm-terms-ok" class="u-acc-4ade80 u-w-16 u-h-16 u-m-0">
I have read and accept these terms
</label>
<button class="tcm-btn green u-op-0_5" id="tcm-terms-accept" disabled>Accept &amp; continue</button>
<button class="tcm-btn u-mt-6" id="tcm-terms-rekey">Change API key</button>`,X._setStatus(`Accept the terms to continue`,`warn`);let r=document.getElementById(`tcm-terms-ok`),i=document.getElementById(`tcm-terms-accept`);r.addEventListener(`change`,()=>{i.disabled=!r.checked,i.style.opacity=r.checked?``:`0.5`}),i.addEventListener(`click`,()=>{r.checked&&(b.set(p.NS+`terms_v`,p.TERMS_V),e.innerHTML=`<div class="tcm-loading"><span class="tcm-spin"></span>Checking your licence…</div>`,
$.refresh())}),document.getElementById(`tcm-terms-rekey`).addEventListener(`click`,()=>this.showSetup())},_licenseBlocked(e){e===`terms`?this._showTerms():e===`nokey`?this.showSetup():e===`badkey`?this.showSetup(`Torn says that API key is not valid. Paste a working key.`):e===`none`||e===`expired`||e===`banned`?this._showLicenseDenied(e):this.showError(C.lastError?.msg||`Could not reach the SCM licence server. Try again in a minute.`)}
,_showLicenseDenied(e){let t=document.getElementById(`tcm-body`);if(!t)return;let n=document.getElementById(`tcm-tabs`);n&&(n.style.display=`none`);let r=C.info||{},i=r.pay||{to_id:4053619,to_name:`Solenya`,month:10,lifetime:100,message:`SCM`},a=e=>String(e??``).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),o=r.uid?`${a(r.name||`Your account`)} [${a(r.uid)}]`:`Your account`,
s=`<a href="https://www.torn.com/profiles.php?XID=${encodeURIComponent(i.to_id)}" target="_blank" rel="noopener" class="u-info u-tdec-underline">${a(i.to_name)} [${a(i.to_id)}]</a>`,c,l;e===`banned`?(c=`Access removed`,l=`${o} has been banned from TCM. Contact ${s} if you think this is a mistake.`):(c=e===`expired`?`Your SCM licence has expired`:`Unlock SCM`,l=`${e===`expired`?`${o}'s licence ended${r.expires_at?` on `+a(new Date(r.expires_at).toISOString().slice(0,
10)):``}.`:`${o} has no SCM licence yet.`}
<div class="u-ta-left u-m-12-auto-0 u-maxw-340 u-bg-rgba-0-0-0-0_25 u-bd-1-solid-1f2937 u-rad-6 u-p-10-12 u-lh-1_7 u-t1">
Send Xanax to ${s} with the message <strong class="u-ok">${a(i.message)}</strong>:<br>
• <strong>${a(i.month)} Xanax</strong> = 1 month (more tens stack: 20 = 2 months)<br>
• <strong>${a(i.lifetime)} Xanax</strong> in one send = lifetime<br>
<span class="u-t3 u-fs12">It unlocks automatically within about 5 minutes. Then press Check again.</span>
</div>`),t.innerHTML=`
<div class="u-p-24-16 u-ta-center">
<div class="u-fs28 u-mb-10">${e===`banned`?`⛔`:`🔒`}</div>
<div style="font-size:15px;font-weight:800;color:${e===`banned`?`#ef4444`:`#f59e0b`};margin-bottom:8px;">${c}</div>
<div class="u-fs13 u-t3 u-lh-1_6">${l}</div>
<div class="u-mt-14 u-gap-8 u-jc-center u-fw-wrap" style="display:flex;">
${e===`banned`?``:`<button id="tcm-denied-recheck-btn" class="tcm-btn green u-fs12">↺ Check again</button>`}
<button id="tcm-denied-rekey-btn" class="tcm-btn u-fs12">Change API key</button>
<button id="tcm-denied-reset-btn" class="tcm-btn u-fs12">Reset licence check</button>
</div>
<div id="tcm-denied-note" class="u-fs12 u-t3 u-mt-8 u-minh-16"></div>
</div>`,$._countdownTimer&&=(clearInterval($._countdownTimer),null),$._hourlyTimer&&=(clearInterval($._hourlyTimer),null),X._setStatus(e===`banned`?`Access removed`:`Licence needed`,`err`),document.getElementById(`tcm-denied-rekey-btn`)?.addEventListener(`click`,()=>this.showSetup()),document.getElementById(`tcm-denied-reset-btn`)?.addEventListener(`click`,()=>C.resetLicenseCache()),document.getElementById(`tcm-denied-recheck-btn`)?.addEventListener(`click`,
()=>{let e=document.getElementById(`tcm-denied-recheck-btn`),t=document.getElementById(`tcm-denied-note`);e&&(e.textContent=`…checking`,e.disabled=!0),C.forceVerify(null,e=>{e===`active`?(t&&(t.textContent=`✓ Licence active. Loading…`),this._showWelcome(()=>location.reload())||setTimeout(()=>location.reload(),600)):(t&&(t.textContent=e===`__cooldown__`?`Wait 30 seconds between checks.`:e===`unknown`?C.lastError?.msg||`Could not reach the SCM server.`:`No payment found yet. Payments are read every 5 minutes.`),
setTimeout(()=>{let e=document.getElementById(`tcm-denied-recheck-btn`);e&&(e.textContent=`↺ Check again`,e.disabled=!1)},3e3))})})},_popup(e,t,n,r){let i=document.createElement(`div`);i.id=e,i.style.cssText=`position:fixed;top:0;left:0;right:0;bottom:0;z-index:${n};background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;`;let a=`#`+e;return i.innerHTML=`<style>
${a} .pc{background:#0d1117 !important;border:1px solid ${t}66 !important;border-top:4px solid ${t};border-radius:12px;padding:24px 24px 20px;max-width:440px;width:100%;max-height:85vh;overflow-y:auto;box-sizing:border-box;box-shadow:0 12px 48px rgba(0,0,0,0.85);font:13px/1.6 Inter,Arial,sans-serif;color:#e5e7eb !important;text-align:left;}
${a} .pc *{box-sizing:border-box;font-family:inherit;}
${a} .ey{font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:${t} !important;margin-bottom:6px;}
${a} .tt{font-size:22px;font-weight:800;color:#f3f4f6 !important;margin-bottom:8px;line-height:1.3;}
${a} .tx{font-size:13px;color:#e5e7eb !important;margin-bottom:12px;}
${a} .mu{font-size:12px;color:#9ca3af !important;margin-bottom:16px;}
${a} .bx{background:rgba(255,255,255,0.04) !important;border:1px solid #1f2937 !important;border-radius:8px;padding:12px 14px;margin-bottom:10px;color:#e5e7eb !important;}
${a} .gd{color:#fbbf24 !important;font-weight:700;}
${a} strong{color:#f3f4f6 !important;}
${a} .bt{display:block;width:100%;padding:10px;margin:0 0 8px;border-radius:6px;border:1px solid #4b5563 !important;background:#1f2937 !important;color:#e5e7eb !important;font-size:13px;font-weight:700;text-align:center;text-decoration:none;cursor:pointer;}
${a} .bt.g{border-color:#4ade80 !important;background:rgba(74,222,128,0.15) !important;color:#4ade80 !important;}
${a} .bt.sm{font-size:12px;color:#9ca3af !important;margin-bottom:0;}
</style><div class="pc">${r}</div>`,document.body.appendChild(i),i},_showWelcome(e){if(!I.get(`welcome_pending`,!1))return!1;if(e&&(this._welcomeClose=e),document.getElementById(`tcm-welcome`))return!0;if(document.hidden)return document.addEventListener(`visibilitychange`,()=>this._showWelcome(),{once:!0}),!0;let t=this._popup(`tcm-welcome`,`#4ade80`,2147483646,`
<div class="ey">Payment confirmed</div>
<div class="tt">Welcome to SCM</div>
<div class="mu">Your licence is active. Here is how to get going.</div>
<div class="bx"><span style="color:#4ade80;font-weight:800;">START</span> &nbsp;Press the <strong>🎯 What to do</strong> button at the top right of the SCM dashboard. It walks you through each task step by step.</div>
<div class="bx" style="margin-bottom:18px;"><span class="gd">HELP</span> &nbsp;Questions or bugs? Send a message to <a href="https://www.torn.com/profiles.php?XID=4053619" target="_blank" class="gd">Solenya [4053619]</a>.</div>
<button id="tcm-welcome-ok" class="bt g">Got it</button>`);return t.querySelector(`#tcm-welcome-ok`).addEventListener(`click`,()=>{I.set(`welcome_pending`,!1),I.set(`welcome_seen`,!0),I.set(`news_seen_v`,p.VERSION),t.remove(),this._welcomeClose&&this._welcomeClose()}),!0},_checkKeyAccess(){if(!I.isHome())return;let e=G._companyScopedKey();if(e.error||!e.key||!I.getCompanyKey()&&I.getIsDirector()!==!0||Date.now()<I.get(`newkey_snooze`,
0))return;let t=`key_sens_`+C._kt(e.key);I.get(t,!1)||G.call(`${p.API_BASE}/v2/key/info?key=${e.key}`).then(e=>{let n=e?.info?.access||{};n.type!==`Custom`||n.sensitive_data?I.set(t,!0):this._showNewKeyPrompt(!!I.getCompanyKey())}).catch(()=>{})},_showNewKeyPrompt(e){if(document.getElementById(`tcm-newkey`))return;if(document.hidden){document.addEventListener(`visibilitychange`,()=>this._showNewKeyPrompt(e),
{once:!0});return}let t=`https://www.torn.com/preferences.php#tab=api?step=addNewKey&company=search,snapshot,companies,employees,profile,detailed,applications,news,stock&user=hof,basic,log&logIds=104,85,112&sensitiveData=1&title=SCM`,n=this._popup(`tcm-newkey`,`#f59e0b`,2147483647,`
<div class="ey">Action needed</div>
<div class="tt">Make a new API key</div>
<div class="tx">${e?`The company key in SCM can't see your employees' working stats and effectiveness, so Training, Optimize and Build Roster show 0. Send the link below to your director and ask for a new key.`:`Your SCM key can't see your employees' working stats and effectiveness, so Training, Optimize and Build Roster show 0. A new key from the link below fixes it.`}</div>
<div class="mu">1. ${e?`Your director creates the key with the link.`:`Press <strong>Create new key</strong> and create it in Torn.`}<br>2. Copy the new key and press <strong>Paste new key</strong>.<br>3. You can delete the old key in Torn afterwards.</div>
${e?`<button id="tcm-newkey-copy" class="bt g">📋 Copy link for your director</button>`:`<a href="${t}" target="_blank" rel="noopener" class="bt g">⚡ Create new key</a>`}
<button id="tcm-newkey-paste" class="bt">Paste new key</button>
<button id="tcm-newkey-later" class="bt sm" style="margin-bottom:8px;">Remind me tomorrow</button>
<button id="tcm-newkey-never" class="bt sm">Do not ask again for this key</button>`);n.querySelector(`#tcm-newkey-copy`)?.addEventListener(`click`,e=>{let n=e.currentTarget;(navigator.clipboard?.writeText(t)??Promise.reject()).then(()=>{n.textContent=`✓ Copied. Send it to your director`}).catch(()=>{prompt(`Copy this link and send it to your director:`,t)})}),n.querySelector(`#tcm-newkey-paste`).addEventListener(`click`,
()=>{n.remove(),this.container&&(this.container.style.display=`flex`),e?this.showCompanyKeyNeeded({msg:`the key can't see employees' working stats, a new key is needed`}):this.showSetup(`Your old key can't see your employees' working stats. Paste the new key below.`)}),n.querySelector(`#tcm-newkey-later`).addEventListener(`click`,()=>{I.set(`newkey_snooze`,Date.now()+864e5),n.remove()}),n.querySelector(`#tcm-newkey-never`).addEventListener(`click`,
()=>{let e=G._companyScopedKey();e.key&&I.set(`key_sens_`+C._kt(e.key),!0),n.remove()})},_NEWS:[[`11.5.7`,[`Multi-Co: the side-by-side Compare table is back, as its own tab next to Overview. Tick any number of companies to compare them. Your cut uses each company's own cut %.`,`Themes now change every tab, including Multi-Co, Training and Stock cards, and the SCM bars on Torn's Employees and Training pages.`,`Stock > Performance, Best days: whether a day can be repeated now compares what it sold with what was made that same day, not your average.`,`Best days has a new Best repeatable days list under it: your 5 most profitable days that did not run your stock down. Tap it to open.`,`Training Balance now shows in Manual Mode too.`,`Training Balance shows the sum behind each person: trains given, trains bought through a contract (they do not count), their start for joining late, and the total that counts. Owed and Ahead are in whole trains.`]],
[`11.5.6`,[`SCM has its own Discord! Press the new glowing Discord button at the top of SCM to join: get help fast, report bugs, suggest and vote on ideas, share your company and see every new version first.`,`Training Balance: Owed and Ahead now show from 1 train off the average (was 2), and the last column shows each person's real trains this debt cycle.`,`SCM now opens wider on PC, so Stock > Performance shows every column (Made, Stock, Revenue). If you resize SCM yourself, your size is kept.`,`Stock > Performance, Best days: each day now shows its sale price and ad budget, and whether you can repeat it. A day that sold more than you make a day is marked: it ran your stock down. The list always includes your best repeatable days, so you have one to copy.`,`Your trains and finance history are safer on PC: SCM keeps a second copy in Tampermonkey again, so clearing your browser's cookies and site data no longer wipes them.`,`If your saved trains are ever missing, SCM now fetches them again from Torn by itself, back to your debt cycle start.`,`Multi-Co has a new look. Overview is now the first tab, then History, EE Performance and API Keys.`,`Multi-Co Overview: You made from shows what you earned from one company over any range: 7 days, 30 days, 3 months, all, or your own dates. It shows your cut, the company's net, its average a day and its best day.`,`Each company now has its own cut %. Apply to all sets every company at once.`,`One card per company replaces the wide table: net, income, ads, average EE, trains, popularity, efficiency and environment, with EE by role (lowest first) one tap away.`,`History and API Keys use the same cleaner cards.`]],
[`11.5.5`,[`Employees page, Salary: the Inactive buttons now work like Apply next salary. Each press sets one person's pay in Torn's list, with no waiting between presses. When everyone is done, the same button turns into Submit and saves them all at once.`,`Graphs: the value box now stays at the top of the chart, on the side away from your pointer, and changes at most 8 times a second while you move, so the numbers stay readable instead of blurring. It always shows the day you stop on.`,`Graphs: drag across any chart to zoom into those days, so single days are easy to check even on All. To zoom back out, press Reset zoom under the chart or at the top, double-click the chart, or press any range button.`]],
[`11.5.4`,[`New Graphs tab in Management: pick what to graph (income, net profit, costs, company value, each product's sales, price, profit and stock ordered or created, popularity, efficiency, environment, trains used and missed) over 7, 30 or 90 days or everything. Each chart shows the average and a 7-day average; hover or tap a point for its date and exact value.`,`Graphs: + Combined chart draws 2 or more things on one chart (money on the left axis, numbers on the right). Make as many as you like, change or delete them.`,`Employees page: Train Next now works like the roster builder. Each press sets one move in the list, one press saves them all with Torn's Submit Changes, then the trains, then the same to move everyone back. No more waiting several seconds per move and no more Torn has not confirmed messages.`,`Employees page: Train Next shows each step clearly (Move 1 of 2, Train 3/13, Move back with how many are left), and before a run it says when the first step is a move, so it is clear no train has been used yet.`,`Employees page: if another tab (like Income chart) is open, the first press of Train Next, Quick Train or Restore only opens the Employees tab.`,`Employees page: if someone's old position is no longer in the list, Train Next tells you to set it by hand and carries on. Restore saved positions only shows for people who are really out of their old position.`,`Employees page, Salary: new Inactive buttons. Each press of Set next inactive to $0 sets one employee with the inactivity penalty to $0 (not if they were active in the last 24 hours) and SCM remembers their salary; each press of Restore next salary puts one back. Presses less than 1.5 seconds apart wait, so Torn saves each change.`,`Employees page, Backup: give a backup a name before pressing Backup now, and rename any saved backup with ✎.`,`Training: the Rotation fairness card is gone. Training Balance shows the same, and its ⚖ button resets one person's rotation debt.`,`Finance days, daily rosters, stock days and other big data now save in a bigger browser store, so full storage on Torn PDA no longer stops new days from saving.`,`If SCM ever cannot save, a red box now tells you. Settings > Data > Storage shows what uses the space, and where.`]],
[`11.5.3`,[`Employees page: Train Next now waits until Torn has saved each position change before the next step, so fast clicking can no longer skip moving someone back. If Torn has not saved it, SCM says so and the next press tries again.`,`Advice: shows why your efficiency is under 100% (it is your staff's average EE), how much EE is missing and who is lowest.`,`Advice: a warning when your ad budget is more than your daily income.`,`Stock > Experiments: if you have Help improve SCM turned on, each product shows what other companies of your type usually charge and which price range earned them the most (averages of 3 or more companies).`]],
[`11.5.2`,[`Torn PDA: checking for SCM updates is much lighter now, so the app should no longer freeze while updating SCM.`,`Employees page: SCM's training and position buttons wait 0.3 seconds between clicks, so a fast double tap cannot fire twice.`]],[`11.5.1`,[`Optimize > Optimizer: tick "Add each person's bonuses" to see every role with their merits, settled in, manager and addiction bonuses added, so the numbers match Torn's total EE.`,`Optimize > Optimizer: each person's roles are now colour-coded from green (their best role) to red (their worst).`,`Train Sales: you can add a contract that starts after another one ends, even if the first one uses your whole daily budget.`,`Contracts now wait for their start date: nobody is trained for a contract before it starts, and it shows a "starts" tag until then.`,`Employees page: with two or more contracts running, Contracts mode lets you train all of them or pick just one.`,`Stock > Performance: the staff counts on Best days now always match the names listed under each day.`,`Multi-Co: each day now shows that day's own numbers. Days saved before this update may still be one day off.`,`Finance > Ad Budget now uses every past day, including days at other prices or when something sold out, so no ad budget you tried goes missing.`]],
[`11.5.0`,[`A cleaner look: Build Roster, Benchmark, Training, Hiring, EE Performance, Stock and Train Sales now open with the answer first, in clear cards. The details are one tap away.`,`Stock > Experiments ranks your prices by what you kept after ads, colours them from green (best) to red (worst) and marks the best one with a Best badge.`,`Stock > Performance has a summary at the top and colour-coded profit, and works better on phones.`,`Torn's Employees page bars are tidier and easier to read.`,`New full screen button at the top of SCM.`,`Your other companies are now checked just before the daily reset and every minute from 18:00 to 18:15 TCT while a Torn page is open, so each day shows the staff you really had at the end of it.`]],
[`11.4.10`,[`Gift anonymously: tick it in Settings > Gifts and your friend only sees "Someone gifted you SCM", never your name.`,`Friends you gift SCM to now get a popup the first time they open it, saying who gifted it (or "Someone" for an anonymous gift).`,`Renewing is easier: press +30 days (again for 60, 90...) or Lifetime next to a friend, then Gift. On the Items page, the amount you pick now stays when you press the button again.`,`Hide takes a friend off your gift list completely. It never touches their SCM or their time.`,`The gift page is easier to read, and gifted friends no longer show on the Overview tab.`]],
[`11.4.9`,[`Gift SCM to a friend: pay for a friend and the time goes to them. Settings > Gifts gives you the exact message to send, lists your gifted friends and shows when each one ends.`,`Each gifted friend shows the days they have left. +30 days or Lifetime next to a name opens Torn's Items page; open Drugs and press Gift SCM to fill in the send. You still press Send yourself.`,`Finance > Ad Budget: compares your past days at each ad budget, at today's prices, and marks the budget that made the most profit after ads.`,`Fixed: saving a new API key in Settings no longer keeps spinning.`,`Corrected help and advice: moving someone does not reset their settled-in bonus, the Marketer boosts your ads, and the Manager bonus goes to employees losing EE in any position. Reset times now read 18:00-18:15 TCT.`]],
[`11.4.8`,[`Training: a small box on any Torn page warns you when trains will be lost at the reset because your company already stores 20. It shows in the last 6 hours before the reset, even with SCM set to Company pages only. Tap the X to hide it until the reset, or turn it off in Settings > Pages.`,`SCM is a smaller download again.`]],[`11.4.7`,[`Fixed: the SCM title no longer breaks over several lines on Torn PDA or in a narrow window. A long company name is shortened with "..." instead.`]],
[`11.4.6`,[`Employees page: the salary popup has a "Back to last salary" button. It puts someone back to the last salary above 0 that SCM saw, for example after their pay was set to 0.`,`Salaries: set a Max salary on the Employees page Salary row or in Finance > Wage Advisor. Salaries worked out from stats never go above it. Salaries you typed in yourself are not capped.`,`Training: SCM now counts trains lost because the company already had 20 stored at the daily reset, per day and this week, and warns you before the reset when some would be lost.`,`Training: new "Exclude inactives" box on the Employees page train bar and in Training > Exclude employees. It leaves out people who have the inactivity penalty on their effectiveness. Trains they miss while left out are not paid back later, and any trains they were owed before stay owed.`,`Multi-Co: each company in Compare has a remove button. It deletes the company, its key and all its saved history.`,`Fixed: Multi-Co History showed some days with the income of the day before. New days are now saved under the right date.`,`Fixed: removing a key on Multi-Co API keys left its company in Compare. It is now removed, together with companies left over from earlier removals.`,`SCM is now a much smaller download, which helps Torn PDA install and update it without freezing.`,`Fixed: a brand-new install no longer shows two errors before your company is known.`]],
[`11.4.5`,[`New: Companies. Save up to 2 more companies (for example a friend you help) in Settings > Account > Companies, and switch from the company name in the title.`,`Each company keeps its own trains, finance, stock history, benchmarks and settings. Nothing mixes between them.`,`Companies you are not looking at are updated once a day after the reset, so their days are not missed.`,`Torn company pages, the inactivity and low stock banners, and the highlights always use your own company.`,`If your key suddenly returns a different company, SCM saves nothing and asks what to do.`,`Hiring: Fetch Applicants works again, and shows the applicants of the company on screen.`,`Training calendar and the Overview train card now keep counting trains of employees who have left the company.`,`Two trains done in the same second now count as two in the calendar, History and buyer contracts. Before, one of them could go missing.`,`Inactivity and addiction warning levels now stay as you set them. Moving or resizing the panel on another device no longer brings back old values.`,`The dashboard no longer grows a little on every page load, so it stays exactly where you put it.`,`Settings > About has a Changelog with every update note, for when you skip this popup.`,`Full backup files no longer contain your API key, so sharing one cannot leak it. After restoring on a new install, paste your key once.`,`Training bar: the small Cancel button (stops a Train Next run partway) now puts back one moved employee per click, like the normal Restore step, instead of all of them at once.`]],
[`11.4.4`,[`Using another player key (to help a friend) no longer wipes your own company data. Switch back to your key and everything is there again.`,`Sync pauses while you use another player key, and starts again when your own key is back.`,`Salaries and ad budget no longer carry over from one company to another after a key switch.`,`A key that stops working no longer opens the dashboard on every page. The SCM button turns red instead.`,`Employees list: tap an employee to see how far they are above or below the company average EE.`,`Company Ranking names the company you are measured against and its weekly income. Rank 1 to 5 no longer shows the top 5 target.`]],
[`11.4.3`,[`Weekly Income shows the exact figure from Torn again, and Est. Weekly Income is daily income x 7.`]],[`11.4.2`,[`A new day in SCM now starts at the daily reset, like in Torn, not at midnight. The reset time comes from your daily report in company news.`,`Trains done after the reset count for the next day. The calendar marks them with an after reset tag.`,`Contract exports list every train with its time and the day it counted for, and mark trains done after the reset.`,`Daily income and units sold are saved under the day they closed, and the train warning counts down to the reset time.`,`Benchmarks reuse working stats for 7 days, so they finish faster.`]],
[`11.4.1`,[`The "Make a new API key" window now only shows for company directors (or when a company key is set).`,`It no longer shows on every page: "Remind me tomorrow" hides it for a day, and "Do not ask again for this key" hides it for good.`]],[`11.4.0`,[`New version line: 11.4.0. Nothing changed since 11.3.11.`]],[`11.3.11`,[`Contracts: after the reserved contract trains are used, the trains left for rotation are no longer held back. No more "all done" while a train is still left.`,`Train profiles: when no position has both stats you picked, SCM now says so and shows the closest position.`]],
[`11.3.10`,[`SCM popups are now easy to read on every page, with clear buttons.`,`Train Next works on phones and Torn PDA. When it stops, it now says why: still loading, train link not found, or all done.`]],[`11.3.9`,[`Fixed: SCM did not start in Torn PDA on 11.3.8.`]],[`11.3.8`,[`Net profit for the day now uses the wages and ad budget that were set when the day reset. Changes you make after the reset count for the next day.`,`SCM keeps refreshing every 2 minutes even when the dashboard is closed. With several Torn tabs open, only one of them refreshes.`]],
[`11.3.7`,[`If your API key cannot see the working stats of your employees, SCM now asks you to make a new key with one click. This fixes 0 stats in Training, Optimize and Build Roster.`,`Build Roster tells you when working stats are missing instead of showing everyone at 0.`]],[`11.3.6`,[`TornStats import: the "Send Finance Data to SCM" button now shows on tornstats.com. It switches the table to All by itself and warns you if some days are not shown.`]],
[`11.3.5`,[`The star-up popup now shows even when the SCM dashboard is closed. From 18:00 to 18:15 TCT SCM checks your stars every minute.`,`Popups in a background tab now wait until you come back instead of being missed.`,`Sync: Stock › Performance days synced from your other device now show up. Days from both devices are combined.`,`This window: after each update, SCM shows what changed once.`]],
[`11.3.3`,[`Trains only count once your Torn log shows them. A train the log never shows within 6 minutes (a failed train) is removed by itself.`,`Contract daily cap: SCM now allows as many trains as Torn gives you today, including trains you did not use earlier.`,`You can change a contract's train count in Calculator › Train Sales.`]]],_newsSince(e,t){let n=e=>String(e).split(`.`).reduce((e,t)=>e*1e3+(+t||0),
0);return this._NEWS.filter(([r])=>n(r)>n(e)&&n(r)<=n(t))},_giftHow(e){let t=e.pay||{},n=Number(t.to_id)||4053619,r=I.get(`gift_anon`,!1),i=S(e.to,r);return`<div class="tcm-gift-how">
<div class="tcm-gift-how-top">Gifting to <b>${E.esc(e.name||`?`)}</b> <span>${Number(e.to)}</span>${r?`<em>anonymously</em>`:``}</div>
<div class="tcm-gift-price"><span><b>${t.month||10}</b> Xanax = 30 days</span><span><b>${t.lifetime||100}</b> Xanax = lifetime</span><span>send to <a href="https://www.torn.com/profiles.php?XID=${n}" target="_blank" rel="noopener">${E.esc(t.to_name||`Solenya`)} [${n}]</a></span></div>
<div class="tcm-gift-msg"><span>Message</span><code>${i}</code><button type="button" class="tcm-btn" data-gift-copy="${i}">Copy</button></div>
<div class="tcm-gift-how-act"><a class="tcm-btn green" href="${x(e.to,e.name,0,r)}">Send on Items page</a><button type="button" class="tcm-btn" data-gift-copy="${p.INSTALL_URL}">Copy install link</button></div>
<p>${r?`Anonymous: your friend sees "Someone gifted you SCM", never your name.`:`Your friend will see that you gifted it.`} They show up in your list below within 5 minutes of the send.</p>
</div>`},_giftPay(e){return{month:Number(e?.month)||10,lifetime:Number(e?.lifetime)||100}},_giftBtns(e,t){if(e.lifetime)return``;let n=this._giftPay(t),r=Number(e.to),i=(X._giftCart||{})[r]||0,a=`<button type="button" class="tcm-btn" data-gift-add="${r}" ${i>=n.lifetime?`disabled`:``}>+30 days</button><button type="button" class="tcm-btn" data-gift-life="${r}" ${i>=n.lifetime?`disabled`:``}>Lifetime</button>`;
return i?a+`<span class="tcm-gf-pend"><strong>${v(i,n)}</strong><small>${i} Xanax</small><button type="button" class="tcm-gf-x" data-gift-clear="${r}" aria-label="Clear">&#x2715;</button></span><a class="tcm-btn green tcm-gf-go" href="${x(r,e.name,i,I.get(`gift_anon`,!1))}" title="Opens Torn's Items page with ${i} Xanax filled in for ${E.esc(e.name||`this friend`)}">Gift</a>`:a},_giftFromText(e){let t=e.anon||!e.id?`Someone`:E.esc(e.name||`Player `+e.id),
n=e.lifetime?`lifetime access`:e.days>0?`${e.days} days`:``;return`&#x2665; ${t} gifted you SCM${n?`: `+n:``}`},_giftItem(e,t,n){let r=m(e),i=Number(e.to);return`<div class="tcm-gf${!e.lifetime&&(X._giftCart||{})[i]?` has-pend`:``}" data-g="${r.group}">
<div class="tcm-gf-who"><a href="https://www.torn.com/profiles.php?XID=${i}" target="_blank" rel="noopener">${E.esc(e.name||`ID `+i)}</a><span>${i}</span></div>
<div class="tcm-gf-left"><b>${r.big}</b><span>${r.unit}</span>${r.note?`<small>${r.note}</small>`:``}</div>
<div class="tcm-gf-act">${this._giftBtns(e,t)}${n?`<button type="button" class="tcm-gf-rm" data-gift-rm="${i}" title="Hide ${E.esc(e.name||`this friend`)} from this list. It does not touch their SCM or the time they have.">Hide</button>`:``}</div>
</div>`},_giftSummary(e){let t=e.reduce((e,t)=>e+t.list.length,0),n=e.find(e=>e.id===`soon`)?.list.length||0;return`<span>${t} friend${t===1?``:`s`}${n?`, <strong class="k-warn">${n} ending within 7 days</strong>`:``}</span><small>To renew, add time with +30 days or Lifetime, then press Gift.</small>`},_giftListHtml(e){let t=g(e?.gifts);return t.length?`<p class="tcm-gf-sum">${this._giftSummary(t)}</p><div class="tcm-gf-list">`+t.map(t=>`<div class="tcm-gf-head"><span>${t.label}</span><span>${t.list.length}</span></div>`+t.list.map(t=>this._giftItem(t.g,
e.pay,!0)).join(``)).join(``)+`</div>`:`<p class="tcm-gf-empty">No friends yet. Enter a Torn ID above to get the message to send.</p>`},_checkGifts(e){return!e&&(!I.get(`gifts_on`,!1)||Date.now()-I.get(`gifts_checked`,0)<18e5)?Promise.resolve(null):(I.set(`gifts_checked`,Date.now()),w.post(`/v1/gifts`,{op:`list`},{auth:!1}).then(e=>{X._gifts=e,I.set(`gifts_on`,!!e.gifts?.length);let t=y(e.paid,I.get(`gift_seen`,
[]));return t.length&&this._showGiftPaid(t,e.gifts),e}).catch(e=>(console.warn(`[TCM] gifts not loaded:`,e?.msg||e),null)))},_showGiftPaid(e,t){if(document.getElementById(`tcm-gift-paid`))return;I.set(`gift_seen`,[...I.get(`gift_seen`,[]),...e.map(e=>e.log_id)].slice(-200));let n=this._popup(`tcm-gift-paid`,`#f472b6`,2147483645,`
<div class="ey">&#x2665; Gift</div>
<div class="tt">Your gift went through</div>
${e.map(e=>{let n=(t||[]).find(t=>t.to===e.to),r=n&&!n.lifetime&&n.expires_at?`, until ${f(n.expires_at)}`:``;return`<div class="bx">Your gift to <strong>${E.esc(e.name||`#`+e.to)}</strong> went through: ${e.lifetime?`lifetime`:e.days+` days`}${r}.</div>`}).join(``)}
<div class="mu">Send your friend the install link: <a href="${p.INSTALL_URL}" target="_blank" rel="noopener" class="gd">${p.INSTALL_URL}</a></div>
<button id="tcm-gift-paid-ok" class="bt g">Got it</button>`);n.querySelector(`#tcm-gift-paid-ok`).addEventListener(`click`,()=>n.remove())},_showGiftFrom(e){let t=C.info?.gift_from;if(!t?.ts||Number(I.get(`gift_from_seen`,0))>=t.ts||document.getElementById(`tcm-gift-from`))return!1;I.set(`gift_from_seen`,t.ts);let n=!t.anon&&t.id,r=n?E.esc(t.name||`Player `+t.id):`Someone`,i=t.lifetime?`lifetime access to SCM`:t.days>0?`${t.days} days of SCM`:`SCM`,
a=this._popup(`tcm-gift-from`,`#f472b6`,2147483645,`
<div class="ey">&#x2665; A gift for you</div>
<div class="tt">${r} gifted you SCM</div>
<div class="bx">You have <strong>${i}</strong>, paid for by ${n?`<a href="https://www.torn.com/profiles.php?XID=${Number(t.id)}" target="_blank" rel="noopener" class="gd">${r}</a>`:`someone who chose to stay anonymous`}.</div>
<div class="mu">${n?`Maybe send ${r} a thank-you in Torn.`:`They kept their name hidden, so nobody can tell you who it was.`} You can see this gift any time in Settings &rsaquo; Account.</div>
<button id="tcm-gift-from-ok" class="bt g">Start using SCM</button>`);return a.querySelector(`#tcm-gift-from-ok`).addEventListener(`click`,()=>{a.remove(),e?.()}),!0},_showWhatsNew(){let e=this._newsSince(I.get(`news_seen_v`,`11.3.2`),p.VERSION);if(!e.length){I.set(`news_seen_v`,p.VERSION);return}if(document.getElementById(`tcm-whats-new`))return;if(document.hidden){document.addEventListener(`visibilitychange`,
()=>this._showWhatsNew(),{once:!0});return}let t=this._popup(`tcm-whats-new`,`#4ade80`,2147483646,`
<div class="ey">SCM updated to ${p.VERSION}</div>
<div class="tt">What's new</div>
${e.map(([e,t])=>`<div class="bx"><div class="gd" style="font-size:11px;margin-bottom:6px;">v${e}</div>
${t.map(e=>`<div style="margin-bottom:4px;">• ${E.esc(e)}</div>`).join(``)}</div>`).join(``)}
<div class="mu" style="margin-top:8px;">Questions or bugs? Send a message to <a href="https://www.torn.com/profiles.php?XID=4053619" target="_blank" class="gd">Solenya [4053619]</a>.</div>
<button id="tcm-whats-new-ok" class="bt g">Got it</button>`);t.querySelector(`#tcm-whats-new-ok`).addEventListener(`click`,()=>{I.set(`news_seen_v`,p.VERSION),t.remove()})},_noteStars(e){let t=I.get(`last_known_stars`,null);e!=null&&t!==null&&e>t&&I.set(`star_promo_pending`,{n:e,o:t}),e!=null&&e!==t&&I.set(`last_known_stars`,e);let n=I.get(`star_promo_pending`,null);n&&this._showStarPromotion(n.n,n.o)}
,_showStarPromotion(e,t){let n=`star_promo_dismissed_`+e;if(I.get(n,!1)){I.set(`star_promo_pending`,null);return}if(document.hidden){this._starPromoWait||(this._starPromoWait=!0,document.addEventListener(`visibilitychange`,()=>{this._starPromoWait=!1,this._noteStars(null)},{once:!0}));return}if(document.getElementById(`tcm-star-promotion`))return;I.set(`star_promo_pending`,null);let r=Array.from({length:e}
,()=>`★`).join(``),i=document.createElement(`div`);i.id=`tcm-star-promotion`,i.style.cssText=`position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:2147483646;background:#0d1117;border:2px solid rgba(251,191,36,0.7);border-radius:10px;padding:28px 32px;text-align:center;min-width:260px;box-shadow:0 8px 40px rgba(0,0,0,0.85),0 0 60px rgba(251,191,36,0.15);font-family:Inter,sans-serif;`,
i.innerHTML=`<div class="u-fs40 u-mb-10">🎉</div>
<div class="u-fs22 u-b8 u-gold u-mb-6">Star Promotion!</div>
<div class="u-fs14 u-t1 u-mb-10">Your company just reached <strong class="u-gold">${e}★</strong></div>
<div class="u-fs22 u-ls-4 u-gold u-mb-14">${r}</div>
<div class="u-fs12 u-t4 u-mb-16">Up from ${t}★ — great work!</div>
<button id="tcm-star-promo-ok" class="u-bg-rgba-251-191-36-0_2 u-bd-1-solid-rgba-251-191-36-0_6 u-gold u-rad-6 u-p-8-22 u-cur-pointer u-fs13 u-b7 u-ff-inter-sans-serif">🎉 Awesome!</button>`,document.body.appendChild(i),i.querySelector(`#tcm-star-promo-ok`)?.addEventListener(`click`,()=>{I.set(n,!0),i.remove()}),setTimeout(()=>{i.isConnected&&(i.style.transition=`opacity 1s`,i.style.opacity=`0.4`)}
,2e4),setTimeout(()=>{i.isConnected&&i.remove()},21e3)}};function fe(){if(window.__TCM_PRICING_INIT__||(window.__TCM_PRICING_INIT__=!0,!window.location.href.includes(`companies.php`)))return;let e=(e,t)=>!t||t<=0||e<0?null:Math.min(t,Math.max(Math.round(e*1.3),Math.round(e+.72*(t-e)))),t=(e,t)=>{let n=e.closest(`.input-money-group`)?.querySelector(`input[type="hidden"]`);n&&(n.value=String(t));let r=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,`value`)?.set;
r?r.call(e,String(t)):e.value=String(t),e.dispatchEvent(new Event(`input`,{bubbles:!0})),e.dispatchEvent(new Event(`change`,{bubbles:!0}))},n=null,r=null,i=null,a=null,o=null,s=null,c=e=>parseFloat(String(e||``).replace(/,/g,``).replace(/[^0-9.]/g,``))||0,l=e=>{let t=parseFloat(String(e||``).replace(/[^0-9.\-]/g,``));return isFinite(t)?t:0},u=e=>{let t=Number(e)||0;return t-Math.floor(t)>=.5?Math.ceil(t):Math.floor(t)}
,d=e=>`$`+u(e).toLocaleString(`en-US`),f=e=>u(e)+`%`;function p(e){return e.closest(`tr`)||e.closest(`li`)||e.closest(`.row`)||e.parentElement?.closest(`tr`)}function m(e){if(!e)return{cost:0,rrp:0,name:`Product`,soldDaily:0};let t=e.querySelector(`input.input-money, input[type="number"]`)?.getAttribute(`aria-label`),n=e.querySelector(`td:first-child, .name`),r=t||n?.textContent?.trim()||`Product`,
i=0,a=0,o=0,s=Array.from(e.querySelectorAll(`td`));if(s.length>=3&&(i=l(s[1]?.textContent),a=l(s[2]?.textContent)),s.length>=5&&(o=l(s[4]?.textContent)),!i){let t=e.querySelector(`.cost`);t&&(i=l(t.textContent))}if(!a){let t=e.querySelector(`.rrp`);t&&(a=l(t.textContent))}if(!o&&X!==void 0&&X.state?.stock){let e=r.toLowerCase().trim(),t=Object.entries(X.state.stock).find(([t])=>t.toLowerCase().trim()===e);
t&&(o=t[1].sold_amount||0)}return console.log(`[TCM pricing] extract`,{name:r,cost:i,rrp:a,soldDaily:o,tds:s.length,costEl:!!e.querySelector(`.cost`),rrpEl:!!e.querySelector(`.rrp`)}),{cost:u(i),rrp:u(a),name:r,soldDaily:o}}function h(e,t){let n=t-e;return{profit:n,markup:e>0?n/e*100:0,margin:t>0?n/t*100:0}}function g(e,t){let n=Number(t)/100;return n>=1||n<=-10?e:Math.max(0,u(e/(1-n)))}function _(e,
t,n,r){return t<e?{cls:`tcm-pp-bad`,txt:`Below cost`}:t===e?{cls:`tcm-pp-warn`,txt:`Break even`}:r>0&&t>r?{cls:`tcm-pp-warn`,txt:`Above RRP`}:n<20?{cls:`tcm-pp-warn`,txt:`Low margin`}:{cls:`tcm-pp-good`,txt:`Healthy`}}function v(){let e=n?.closest(`form`)||n?.closest(`.ui-tabs-panel, [role="tabpanel"]`);if(!e)return null;let t=Array.from(e.querySelectorAll(`button.torn-btn, button[type="submit"], input[type="submit"]`)).find(e=>/submit|save/i.test((e.textContent||e.value||``).trim()));
return console.log(`[TCM pricing] submit btn`,t?.textContent?.trim()||null,`scope`,e.id||e.className),t||null}function y(t,n){let{cost:r,rrp:a,name:o,soldDaily:s}=m(t),c=u(n),{profit:l,markup:p,margin:g}=h(r,c),v=_(r,c,g,a),y=c<r?`bad`:g<20?`warn`:`good`,b=e(r,a),x=a>0?Math.round(c/a*100):null;i.querySelector(`[data-r="pName"]`).textContent=o,i.querySelector(`[data-r="costV"]`).textContent=d(r),i.querySelector(`[data-r="rrpV"]`).textContent=d(a),
i.querySelector(`[data-r="profitV"]`).textContent=d(l),i.querySelector(`[data-r="sellV"]`).textContent=d(c),i.querySelector(`[data-r="markupV"]`).textContent=`Markup: `+f(p),i.querySelector(`[data-r="marginV"]`).textContent=`Margin: `+f(g),i.querySelector(`[data-r="pctRrpV"]`).textContent=x===null?`—`:x+`% of RRP`,[`profitM`,`sellM`].forEach(e=>{let t=i.querySelector(`[data-r="`+e+`"]`);t&&(t.className=`tcm-pp-metric`,
t.classList.add(y))});let S=s>0&&s<20;i.querySelector(`[data-r="summaryBox"]`).innerHTML=`<strong class="u-c-e8ecf0">`+o+`</strong><br>Status: <span class="`+v.cls+`">`+v.txt+`</span> &nbsp;·&nbsp; Cost: <strong>`+d(r)+`</strong> &nbsp;·&nbsp; RRP: <strong>`+d(a)+`</strong><br>Sell: <strong>`+d(c)+`</strong> &nbsp;·&nbsp; Profit: <strong>`+d(l)+`</strong>`+(b?`<br>Recommended: <strong class="u-info">`+d(b)+(a>0?` (`+Math.round(b/a*100)+`% of RRP)`:``)+`</strong>`:``)+(S?`<br><span class="u-warn u-fs10">&#x26A0; Low volume (`+s+`/day) — Recommended pricing suits high-volume companies. Test prices gradually — higher margins may serve you better.</span>`:``)}
function x(){if(!w()){T();return}if(!n||!r||!i)return;let e=u(c(n.value)||0);i.querySelector(`[data-r="manualPrice"]`).value=String(e),y(r,e)}function S(){if(!document.getElementById(`tcm-pp-css`)){let e=document.createElement(`style`);e.id=`tcm-pp-css`,e.textContent=`
#tcm-pp-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:2147483638;display:none;}
#tcm-pp-backdrop.vis{display:block;}
#tcm-pp{position:fixed;width:340px;max-width:calc(100vw - 16px);
right:16px;bottom:70px;
background:linear-gradient(180deg,#111c2b 0%,#0f1825 100%);
color:#e8ecf0;border:1px solid #252d3d;border-radius:8px;
box-shadow:0 16px 48px rgba(0,0,0,.85),0 0 0 1px rgba(74,222,128,.08);
z-index:2147483639;overflow:hidden;
font-family:'Inter','Segoe UI',system-ui,sans-serif;}
.tcm-pp-head{display:flex;align-items:center;justify-content:space-between;
padding:10px 14px;background:linear-gradient(135deg,#111827,#0e1520);
border-bottom:1px solid #1e2a3a;position:relative;}
.tcm-pp-head::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;
background:linear-gradient(90deg,transparent,rgba(74,222,128,.45),transparent);}
.tcm-pp-title{font-size:12px;font-weight:800;color:#4ade80;
text-transform:uppercase;letter-spacing:.06em;
text-shadow:0 0 12px rgba(74,222,128,.3);}
.tcm-pp-sub{font-size:11px;color:#9ca3af;margin-top:2px;
max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.tcm-pp-close{border:1px solid #252d3d;background:rgba(255,255,255,.03);
color:#9ca3af;width:24px;height:24px;border-radius:4px;cursor:pointer;
font-size:15px;display:flex;align-items:center;justify-content:center;
transition:all .15s;flex-shrink:0;line-height:1;}
.tcm-pp-close:hover{border-color:#ef4444;color:#ef4444;background:rgba(239,68,68,.1);}
.tcm-pp-body{padding:12px;
max-height:calc(min(90vh,600px) - 52px);overflow-y:auto;
scrollbar-width:thin;scrollbar-color:#1e2a3a transparent;}
.tcm-pp-body::-webkit-scrollbar{width:4px;}
.tcm-pp-body::-webkit-scrollbar-thumb{background:#1e2a3a;border-radius:2px;}
.tcm-pp-metrics{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;}
.tcm-pp-metric{background:linear-gradient(180deg,#1a2535,#111c2b);
border:1px solid #1e2a3a;border-radius:6px;padding:8px 10px;
transition:border-color .15s;}
.tcm-pp-metric.good{border-color:rgba(74,222,128,.45);}
.tcm-pp-metric.warn{border-color:rgba(245,158,11,.45);}
.tcm-pp-metric.bad{border-color:rgba(239,68,68,.45);}
.tcm-pp-mlbl{font-size:10px;color:#6b7280;margin-bottom:3px;
text-transform:uppercase;letter-spacing:.05em;font-weight:700;}
.tcm-pp-mval{font-size:17px;font-weight:800;color:#e8ecf0;
font-family:'JetBrains Mono',monospace;line-height:1.2;}
.tcm-pp-msm{font-size:11px;color:#9ca3af;margin-top:2px;
font-family:'JetBrains Mono',monospace;}
.tcm-pp-good{color:#4ade80;font-weight:700;}
.tcm-pp-warn{color:#f59e0b;font-weight:700;}
.tcm-pp-bad{color:#ef4444;font-weight:700;}
.tcm-pp-ig{margin-bottom:10px;}
.tcm-pp-lbl{display:block;font-size:10px;color:#6b7280;margin-bottom:5px;
font-weight:700;text-transform:uppercase;letter-spacing:.07em;}
.tcm-pp-row{display:flex;gap:6px;align-items:center;}
.tcm-pp-field{background:#070a0e;border:1px solid #1e2a3a;border-radius:5px;
color:#e8ecf0;padding:7px 9px;font-size:13px;
font-family:'Inter',sans-serif;outline:none;
transition:border-color .15s,box-shadow .15s;box-sizing:border-box;}
.tcm-pp-field.full{width:100%;min-width:0;}
.tcm-pp-field.sm{width:88px;text-align:center;}
.tcm-pp-field:focus{border-color:#4ade80;box-shadow:0 0 0 2px rgba(74,222,128,.12);}
.tcm-pp-field::placeholder{color:#4b5563;}
.tcm-pp-grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:10px;}
.tcm-pp-grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:10px;}
.tcm-pp-grid5{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:10px;}
.tcm-pp-actions{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px;}
.tcm-pp-btn{border:1px solid rgba(74,222,128,.4);background:rgba(74,222,128,.1);
color:#4ade80;border-radius:5px;font-size:12px;font-weight:700;padding:7px 6px;
cursor:pointer;transition:all .15s;font-family:'Inter',sans-serif;
text-align:center;line-height:1.2;white-space:nowrap;}
.tcm-pp-btn:hover{background:rgba(74,222,128,.18);border-color:rgba(74,222,128,.6);
box-shadow:0 2px 8px rgba(74,222,128,.15);transform:translateY(-1px);}
.tcm-pp-btn:active{transform:translateY(0);}
.tcm-pp-btn.sec{border-color:#252d3d;background:rgba(255,255,255,.03);color:#9ca3af;}
.tcm-pp-btn.sec:hover{border-color:#3d4f68;color:#e8ecf0;background:rgba(255,255,255,.06);
box-shadow:0 2px 8px rgba(0,0,0,.3);}
.tcm-pp-btn.amber{border-color:rgba(245,158,11,.4);background:rgba(245,158,11,.1);color:#f59e0b;}
.tcm-pp-btn.amber:hover{background:rgba(245,158,11,.18);border-color:rgba(245,158,11,.6);
box-shadow:0 2px 8px rgba(245,158,11,.15);}
.tcm-pp-sep{border:none;border-top:1px solid #1e2a3a;margin:8px 0;}
.tcm-pp-summary{background:#070a0e;border:1px solid #1e2a3a;border-radius:6px;
padding:9px 11px;font-size:11px;color:#9ca3af;line-height:1.65;}
.tcm-pp-active-input{box-shadow:0 0 0 2px rgba(74,222,128,.55)!important;
border-radius:4px!important;}
@media(max-width:700px){
#tcm-pp{width:min(92vw,380px);}
.tcm-pp-body{max-height:calc(min(85vh,600px) - 52px);}
}
`,document.head.appendChild(e)}a=document.createElement(`div`),a.id=`tcm-pp-backdrop`,a.addEventListener(`click`,T),document.body.appendChild(a),i=document.createElement(`div`),i.id=`tcm-pp`,i.style.display=`none`,i.innerHTML=`
<div class="tcm-pp-head">
<div>
<div class="tcm-pp-title">&#x2B21; Pricing Calculator</div>
<div class="tcm-pp-sub" data-r="pName">Select a price field</div>
</div>
<button type="button" class="tcm-pp-close" data-r="closeBtn">&#x2715;</button>
</div>
<div class="tcm-pp-body">
<div class="tcm-pp-metrics">
<div class="tcm-pp-metric" data-r="costM">
<div class="tcm-pp-mlbl">Cost</div>
<div class="tcm-pp-mval" data-r="costV">&#x2014;</div>
</div>
<div class="tcm-pp-metric" data-r="rrpM">
<div class="tcm-pp-mlbl">RRP</div>
<div class="tcm-pp-mval" data-r="rrpV">&#x2014;</div>
</div>
<div class="tcm-pp-metric" data-r="profitM">
<div class="tcm-pp-mlbl">Profit Each</div>
<div class="tcm-pp-mval" data-r="profitV">&#x2014;</div>
<div class="tcm-pp-msm" data-r="markupV">Markup: &#x2014;</div>
</div>
<div class="tcm-pp-metric" data-r="sellM">
<div class="tcm-pp-mlbl">Sell Price</div>
<div class="tcm-pp-mval" data-r="sellV">&#x2014;</div>
<div class="tcm-pp-msm" data-r="marginV">Margin: &#x2014;</div>
<div class="tcm-pp-msm u-info" data-r="pctRrpV">&#x2014;</div>
</div>
</div>
<div class="tcm-pp-ig">
<label class="tcm-pp-lbl">Set Price Manually</label>
<div class="tcm-pp-row">
<input type="number" step="1" min="0" class="tcm-pp-field full"
data-r="manualPrice" placeholder="Enter price&#x2026;">
<button type="button" class="tcm-pp-btn u-p-7-12" data-r="applyManual"
style="flex-shrink:0;">Apply</button>
</div>
</div>
<div class="tcm-pp-ig">
<label class="tcm-pp-lbl">% of RRP</label>
<div class="tcm-pp-grid5" data-r="rrpPctBtns"></div>
</div>
<div class="tcm-pp-ig">
<label class="tcm-pp-lbl">Target Margin</label>
<div class="tcm-pp-grid4" data-r="marginBtns"></div>
</div>
<hr class="tcm-pp-sep">
<div class="tcm-pp-actions">
<button type="button" class="tcm-pp-btn sec" data-r="setCost">Set Cost</button>
<button type="button" class="tcm-pp-btn sec" data-r="setMid">Midpoint</button>
<button type="button" class="tcm-pp-btn sec" data-r="setRrp">Set RRP</button>
</div>
<div class="tcm-pp-actions">
<button type="button" class="tcm-pp-btn" data-r="setRec">&#x2605; Recommended</button>
<button type="button" class="tcm-pp-btn amber" data-r="undercutRrp">RRP &#x2212; 1</button>
<button type="button" class="tcm-pp-btn sec u-fs10 u-op-_7" data-r="ppRefresh"
>&#x21BA; Refresh</button>
</div>
<div class="u-mb-8">
<button type="button" class="tcm-pp-btn u-w-100p u-bdc-rgba-96-165-250-0_4 u-bg-rgba-96-165-250-0_1 u-info u-fs13" data-r="applySubmit"
>
&#x2713; Apply &amp; Submit
</button>
</div>
<div class="tcm-pp-summary" data-r="summaryBox">
Click any sell-price field to begin.
</div>
</div>`,[100,90,80,70,60,50,40,30,20,10].forEach(e=>{let t=document.createElement(`button`);t.type=`button`,t.className=`tcm-pp-btn sec`,t.dataset.r=`rrpPctBtn`,t.dataset.rrpPct=String(e),t.textContent=e+`%`,i.querySelector(`[data-r="rrpPctBtns"]`).appendChild(t)}),[20,30,40,50].forEach(e=>{let t=document.createElement(`button`);t.type=`button`,t.className=`tcm-pp-btn sec`,t.dataset.r=`marginBtn`,t.dataset.margin=String(e),
t.textContent=e+`%`,i.querySelector(`[data-r="marginBtns"]`).appendChild(t)}),i.addEventListener(`click`,a=>{let o=a.target.closest(`[data-r]`);if(!o)return;let c=o.dataset.r;if(c===`closeBtn`)T();else if(!w())T();else if(n&&r){if(c===`applyManual`){let e=u(parseFloat(i.querySelector(`[data-r="manualPrice"]`).value)||0);e>0&&(t(n,e),x())}else if(c===`rrpPctBtn`){let e=parseFloat(o.dataset.rrpPct||0),
{rrp:i}=m(r);i>0&&(t(n,u(i*e/100)),x())}else if(c===`applySubmit`){let e=u(parseFloat(i.querySelector(`[data-r="manualPrice"]`).value)||0);e>0&&n&&(t(n,e),x());let r=v()||Array.from(document.querySelectorAll(`button.torn-btn`)).find(e=>e.textContent.trim().toUpperCase()===`SUBMIT`);r&&setTimeout(()=>r.click(),150)}else if(c===`marginBtn`){let{cost:e}=m(r);t(n,g(e,parseFloat(o.dataset.margin||0))),x()}
else if(c===`setCost`)t(n,m(r).cost),x();else if(c===`setMid`){let{cost:e,rrp:i}=m(r);t(n,u((e+i)/2)),x()}else if(c===`setRrp`)t(n,m(r).rrp),x();else if(c===`setRec`){let{cost:a,rrp:o}=m(r),c=e(a,o);c?(t(n,c),x()):(console.warn(`[TCM pricing] setRec: no RRP read`,{cost:a,rrp:o,name:s}),i.querySelector(`[data-r="summaryBox"]`).innerHTML=`<span class="tcm-pp-bad">Recommended unavailable: RRP not read (cost=`+a+`, rrp=`+o+`). Check console.</span>`)}
else if(c===`undercutRrp`){let{cost:e,rrp:i}=m(r);t(n,Math.max(e,i-1)),x()}else c===`ppRefresh`&&x()}}),i.addEventListener(`input`,e=>{e.target?.dataset?.r===`manualPrice`&&w()&&y(r,u(parseFloat(e.target.value)||0))}),document.body.appendChild(i)}function C(e){if(!b.get(`TCM_pricing_popup_enabled`,!0)||!(window.location.hash||``).includes(`option=pricing`))return;let t=p(e);t&&(n&&n.classList.remove(`tcm-pp-active-input`),
n=e,r=t,s=m(t).name,n.classList.add(`tcm-pp-active-input`),i||S(),a.classList.add(`vis`),i.style.display=`block`,x())}function w(){if(n&&n.isConnected)return!0;if(!s)return!1;let e=document.querySelectorAll(`input.input-money, input[type="number"]`);for(let t of e){if(!E(t))continue;let e=p(t);if(e&&m(e).name===s)return n&&n.classList.remove(`tcm-pp-active-input`),n=t,r=e,n.classList.add(`tcm-pp-active-input`),
!0}return!1}function T(){i&&(i.style.display=`none`),a&&a.classList.remove(`vis`),n&&n.classList.remove(`tcm-pp-active-input`),n=null,r=null,s=null}function E(e){if(!(window.location.hash||``).includes(`option=pricing`)||!e||e.tagName!==`INPUT`||!e.classList.contains(`input-money`)&&e.type!==`number`)return!1;let t=p(e);if(!t)return!1;let n=Array.from(t.querySelectorAll(`td`));return n.length>=3&&/\$/.test(n[1]?.textContent||``)&&/\$/.test(n[2]?.textContent||``)?!0:!!(t.querySelector(`.cost`)&&t.querySelector(`.rrp`))||!!e.getAttribute(`aria-label`)}
document.addEventListener(`focus`,e=>{let t=e.target.closest?.(`input.input-money`)||(e.target.tagName===`INPUT`?e.target:null);t&&E(t)&&C(t)},!0),document.addEventListener(`click`,e=>{let t=e.target.closest?.(`input.input-money`)||(e.target.tagName===`INPUT`?e.target:null);t&&E(t)?C(t):i&&i.style.display!==`none`&&i.contains(e.target)||a&&a.contains(e.target)},!0),document.addEventListener(`keydown`,
e=>{i&&i.style.display!==`none`&&(i.contains(e.target)||(e.key.length===1||[`Backspace`,`Delete`,`Enter`,` `].includes(e.key))&&(e.preventDefault(),e.stopPropagation()))},!0);let D=()=>{i&&i.style.display!==`none`&&n&&(o||=requestAnimationFrame(()=>{o=null}))};window.addEventListener(`resize`,D,{passive:!0}),window.addEventListener(`scroll`,D,{passive:!0});function O(){if(!(window.location.hash||``).includes(`option=pricing`)){
document.getElementById(`tcm-price-rec-bar`)?.remove(),T();return}let e=X.state?.stock||{};if(!Object.keys(e).length)setTimeout(O,1500);else if(!document.getElementById(`tcm-price-rec-bar`)){let e=document.querySelector(`#company-wrapper, .company-wrap, .manage-company`)||document.body,t=e.querySelector(`h3, h4, .options-bar, .title-wrap, .m-top10`)||e.firstElementChild,n=document.createElement(`div`);
n.id=`tcm-price-rec-bar`,n.style.cssText=`display:flex;align-items:center;gap:8px;padding:8px 12px;margin:8px 0;background:#0d1117;border:1px solid rgba(74,222,128,0.25);border-radius:6px;font-family:Inter,sans-serif;flex-wrap:wrap;box-sizing:border-box;`;let r=document.createElement(`span`);r.innerHTML=`&#x2B21; <strong class="u-ok">SCM Pricing</strong>`,r.style.cssText=`font-size:12px;color:#9ca3af;white-space:nowrap;`;
let i=document.createElement(`span`);i.style.cssText=`font-size:10px;color:#4b5563;flex:1;min-width:0;`,i.textContent=`Formula: 72% toward RRP from cost · min 30% margin · capped at RRP · Click any price field for the full calculator`;let a=b.get(`TCM_pricing_popup_enabled`,!0),o=document.createElement(`button`);o.type=`button`,o.textContent=a?`⬡ Popup: ON`:`⬡ Popup: OFF`,o.title=`Toggle SCM pricing calculator popup on/off`,
o.style.cssText=`background:`+(a?`rgba(74,222,128,0.1)`:`rgba(239,68,68,0.08)`)+`;border:1px solid `+(a?`rgba(74,222,128,0.35)`:`rgba(239,68,68,0.3)`)+`;color:`+(a?`#4ade80`:`#f87171`)+`;border-radius:4px;padding:5px 12px;cursor:pointer;font-size:12px;font-weight:700;font-family:Inter,sans-serif;white-space:nowrap;`,o.addEventListener(`click`,()=>{let e=b.get(`TCM_pricing_popup_enabled`,!0);b.set(`TCM_pricing_popup_enabled`,
!e),e&&T(),document.getElementById(`tcm-price-rec-bar`)?.remove(),setTimeout(O,100)}),[r,o,i].forEach(e=>n.appendChild(e)),t?.parentElement?t.parentElement.insertBefore(n,t):e.prepend(n)}}let k=new MutationObserver(e=>{ye(e)||(clearTimeout(k._t),k._t=setTimeout(O,500))});k.observe(document.querySelector(`#company-wrapper`)||document.body,{childList:!0,subtree:!0}),window.addEventListener(`hashchange`,
()=>{document.getElementById(`tcm-price-rec-bar`)?.remove(),T(),(window.location.hash||``).includes(`option=pricing`)&&setTimeout(O,700)}),setTimeout(O,800)}function pe(e,t){let n=JSON.stringify(e,null,2);if(ge){let e=document.createElement(`div`);e.style.cssText=`position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;`,
e.innerHTML=`
<div class="u-bg-111827 u-bd-1-solid-1f2937 u-rad-8 u-p-16 u-w-100p u-maxw-500 u-maxh-80vh u-fd-column u-gap-10" style="display:flex;">
<div class="u-jc-space-between u-ai-center" style="display:flex;">
<span class="u-ok u-b7 u-fs13 u-ff-inter-sans-serif">${t}</span>
<button id="tcm-json-close" class="u-bg-none u-bd-1-solid-374151 u-rad-3 u-t3 u-p-3-8 u-cur-pointer u-fs12">✕ Close</button>
</div>
<div class="u-fs11 u-t4 u-ff-inter-sans-serif">Select all and copy, then save as a .json file.</div>
<textarea id="tcm-json-text" style="flex:1;min-height:200px;background:#0d1117;border:1px solid #1f2937;border-radius:4px;color:#d1d5db;font-family:'JetBrains Mono',monospace;font-size:11px;padding:8px;resize:vertical;" readonly></textarea>
<button id="tcm-json-copy" class="u-bg-rgba-74-222-128-0_1 u-bd-1-solid-rgba-74-222-128-0_3 u-ok u-rad-4 u-p-8 u-cur-pointer u-fs13 u-b7 u-ff-inter-sans-serif">⎘ Copy to Clipboard</button>
</div>`,document.body.appendChild(e);let r=e.querySelector(`#tcm-json-text`);r.value=n,r.addEventListener(`focus`,()=>r.select()),e.querySelector(`#tcm-json-close`).addEventListener(`click`,()=>e.remove()),e.querySelector(`#tcm-json-copy`).addEventListener(`click`,()=>{r.select();try{navigator.clipboard.writeText(n).then(()=>{let t=e.querySelector(`#tcm-json-copy`);t.textContent=`✓ Copied!`,setTimeout(()=>{
t.textContent=`⎘ Copy to Clipboard`},2e3)}).catch(()=>document.execCommand(`copy`))}catch{document.execCommand(`copy`)}})}else{let e=new Blob([n],{type:`application/json`}),r=URL.createObjectURL(e),i=document.createElement(`a`);i.href=r,i.download=t,i.click(),setTimeout(()=>URL.revokeObjectURL(r),1e3)}}function me(e,t){let n=e.map(e=>e.map(e=>`"${String(e).replace(/"/g,`""`)}"`).join(`,`)).join(`
`);if(ge){let e=document.createElement(`div`);e.style.cssText=`position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;`,e.innerHTML=`
<div class="u-bg-111827 u-bd-1-solid-1f2937 u-rad-8 u-p-16 u-w-100p u-maxw-500 u-maxh-80vh u-fd-column u-gap-10" style="display:flex;">
<div class="u-jc-space-between u-ai-center" style="display:flex;">
<span class="u-ok u-b7 u-fs13 u-ff-inter-sans-serif">${t}</span>
<button id="tcm-csv-close" class="u-bg-none u-bd-1-solid-374151 u-rad-3 u-t3 u-p-3-8 u-cur-pointer u-fs12">✕ Close</button>
</div>
<div class="u-fs11 u-t4 u-ff-inter-sans-serif">Select all and copy, then paste into a spreadsheet app.</div>
<textarea id="tcm-csv-text" style="flex:1;min-height:200px;background:#0d1117;border:1px solid #1f2937;border-radius:4px;color:#d1d5db;font-family:'JetBrains Mono',monospace;font-size:11px;padding:8px;resize:vertical;" readonly></textarea>
<button id="tcm-csv-copy" class="u-bg-rgba-74-222-128-0_1 u-bd-1-solid-rgba-74-222-128-0_3 u-ok u-rad-4 u-p-8 u-cur-pointer u-fs13 u-b7 u-ff-inter-sans-serif">⎘ Copy to Clipboard</button>
</div>`,document.body.appendChild(e);let r=e.querySelector(`#tcm-csv-text`);r.value=n,r.addEventListener(`focus`,()=>r.select()),e.querySelector(`#tcm-csv-close`).addEventListener(`click`,()=>e.remove()),e.querySelector(`#tcm-csv-copy`).addEventListener(`click`,()=>{r.select();try{navigator.clipboard.writeText(n).then(()=>{let t=e.querySelector(`#tcm-csv-copy`);t.textContent=`✓ Copied!`,setTimeout(()=>{
t.textContent=`⎘ Copy to Clipboard`},2e3)}).catch(()=>document.execCommand(`copy`))}catch{document.execCommand(`copy`)}})}else{let e=`data:text/csv;charset=utf-8,`+encodeURIComponent(n),r=document.createElement(`a`);r.href=e,r.download=t,r.click()}}let Z={loadCfg(){return I.get(`tax_collection`,{employees:{},manualPayments:{},pausedPeriods:{},markedOwed:{},markedPaid:{},excludedPayments:{},settings:{
periodsToShow:2,weekStartDay:1,quarterStartMonth:0,reminder:`Hi {name}, you owe {amount} for {period}. Please pay ASAP. Thanks!`}})},saveCfg(e){I.set(`tax_collection`,e)},_weekKey(e,t){t??=1;let n=new Date(Date.UTC(e.getUTCFullYear(),e.getUTCMonth(),e.getUTCDate())),r=(n.getUTCDay()-t+7)%7;return n.setUTCDate(n.getUTCDate()-r),n.toISOString().slice(0,10)},_quarterKey(e,t){t||=0;let n=e.getUTCMonth(),
r=(n-t+12)%12,i=Math.floor(r/3)+1,a=(t+(i-1)*3)%12;return`${e.getUTCFullYear()-+(a>n)}-Q${i}`},periodKey(e,t,n){let r=new Date(Number(e)*1e3),i=n?.settings?.weekStartDay??n?.weekStartDay??1,a=n?.settings?.quarterStartMonth??n?.quarterStartMonth??0;return t===`monthly`?`${r.getUTCFullYear()}-M${String(r.getUTCMonth()+1).padStart(2,`0`)}`:t===`quarterly`?this._quarterKey(r,a):this._weekKey(r,i)},currentPeriod(e,
t){return this.periodKey(Math.floor(Date.now()/1e3),e,t)},pastPeriods(e,t,n){let r=[];for(let i=t-1;i>=0;i--){let t=new Date;e===`weekly`?t.setUTCDate(t.getUTCDate()-i*7):e===`monthly`?t.setUTCMonth(t.getUTCMonth()-i):t.setUTCMonth(t.getUTCMonth()-i*3);let a=this.periodKey(Math.floor(t.getTime()/1e3),e,n);r.includes(a)||r.push(a)}return r},formatPeriod(e){if(/^\d{4}-\d{2}-\d{2}$/.test(e)){let t=new Date(e+`T00:00:00Z`),
n=new Date(t);n.setUTCDate(n.getUTCDate()+6);let r=e=>`${e.getUTCMonth()+1}/${e.getUTCDate()}`;return`${r(t)}–${r(n)}`}if(e.includes(`-W`))return e.replace(`-W`,` Week `);if(e.includes(`-M`)){let[t,n]=e.split(`-M`);return new Date(t,n-1).toLocaleString(`default`,{month:`short`,year:`numeric`})}return e.includes(`-Q`)?e.replace(`-Q`,` Q`):e},fetchLogs(e){return new Promise(t=>{let n={money:`pending`,
item:`pending`},r={},i=Math.floor(Date.now()/1e3)-31449600,a=0,o=!1,s=e=>{if(o)return;o=!0,n.money=n.item=e;let i={...r};i._fetchStatus=n,i._fetchCount=Object.keys(r).length,t(i)},c=t=>{a++,GM_xmlhttpRequest({method:`GET`,timeout:12e3,url:`${p.API_BASE}/v2/user/log?log=4810,4103&limit=100&from=${i}&to=${t}&key=${encodeURIComponent(e)}`,onload(e){let n;try{n=JSON.parse(e.responseText)}catch{return s(`parse_error`)}
if(n?.error)return s(`api_error:`+n.error.code);let o=Array.isArray(n?.log)?n.log:Object.values(n?.log||{}),l=t,u=0;if(o.forEach(e=>{let t=Number(e.timestamp);t&&t<l&&(l=t),e.id&&!r[e.id]&&(r[e.id]={log:e.details?.id,category:0,timestamp:t,data:e.data||{}},u++)}),o.length<100||!u||l<=i||a>=8)return s(`ok`);setTimeout(()=>c(l),700)},onerror(){s(`network_error`)},ontimeout(){s(`timeout`)}})};c(Math.floor(Date.now()/1e3))}
)},processPayments(e,t,n){let r={};Object.keys(t).forEach(e=>{r[e]={}});let i={};Object.entries(t).forEach(([e,t])=>{i[(t.name||``).trim().toLowerCase()]=e});let a=new Date;a.setUTCDate(a.getUTCDate()-364);let o=Math.floor(a.getTime()/1e3);return Object.entries(e).forEach(([e,a])=>{let s=Number(a.log),c=Number(a.category),l=Number(a.timestamp);if(l<o)return;let u=null;for(let e of[`data.sender_id`,`data.sender`,`data.user_id`,`data.from_id`,`data.initiator_id`]){
let n=e.split(`.`).reduce((e,t)=>e&&e[t],a);if(n&&t[String(n)]){u=String(n);break}}if(!u)for(let e of[`data.sender_name`,`data.user_name`,`data.from_name`,`data.sender`]){let t=e.split(`.`).reduce((e,t)=>e&&e[t],a);if(t&&typeof t==`string`&&isNaN(t)&&i[t.toLowerCase()]){u=i[t.toLowerCase()];break}}if(!u||!t[u])return;let d=n.employees[u];if(!d||d.exempt)return;let f=d.period||`weekly`,p=this.periodKey(l,
f,n);if(d.paymentSince&&new Date(l*1e3).toISOString().slice(0,10)<d.paymentSince)return;let m=f===`monthly`?36:f===`quarterly`?16:104;if(!new Set(this.pastPeriods(f,m,n)).has(p))return;r[u][p]||(r[u][p]={money:0,items:0,entries:[]});let h=r[u][p];if(s===4810){let t=Number(a?.data?.money??a?.data?.amount??0);t>0&&(h.money+=t,h.entries.push({logId:e,ts:l,type:`money`,amount:t}))}else(c===85||s===4102||s===4103)&&(Array.isArray(a?.data?.items)?a.data.items:[]).forEach(t=>{
if(Number(t.id)===206||(t.name||``).toLowerCase().includes(`xanax`)){let n=Number(t.qty||t.quantity||1);n>0&&(h.items+=n,h.entries.push({logId:e,ts:l,type:`item`,amount:n}))}})}),r},exportCSV(e,t,n){let r=[[`Employee`,`Torn ID`,`Tax Type`,`Tax Period`,`Required`,`Period`,`Paid Amount`,`Paid Type`,`Status`,`Last Payment`]];Object.keys(e).sort().forEach(i=>{let a=e[i].name||`Unknown`,o=n.employees[i]||{
};if(o.exempt){r.push([a,i,`Exempt`,`—`,`—`,`—`,`—`,`—`,`Exempt`,`—`]);return}let s=o.period||`weekly`,c=this.pastPeriods(s,n.settings?.periodsToShow||8,n),l=t[i]||{},u=0;Object.values(l).forEach(e=>{e.entries.forEach(e=>{e.ts>u&&(u=e.ts)})});let d=u?new Date(u*1e3).toLocaleDateString():`Never`;c.forEach(e=>{let t=l[e]||{money:0,items:0},n=o.type||`money`,c=o.amount||0,u=n===`money`?t.money:t.items,
f=n===`money`?`$${u.toLocaleString()}`:`${u} Xanax`,p=n===`money`?`$${c.toLocaleString()}`:`${c} Xanax`,m=u>=c?`PAID`:`UNPAID`;r.push([a,i,n,s,p,this.formatPeriod(e),f,n,m,d])})});let i=r.map(e=>e.map(e=>`"${String(e).replace(/"/g,`""`)}"`).join(`,`)).join(`\r
`),a=document.createElement(`a`);a.href=`data:text/csv;charset=utf-8,`+encodeURIComponent(i),a.download=`tcm_tax_collection_${new Date().toISOString().slice(0,10)}.csv`,a.click()},mergeManualPayments(e,t){let n=t.manualPayments||{};return Object.entries(n).forEach(([n,r])=>{e[n]||(e[n]={});let i=(t.employees||{})[n]||{};r.forEach(r=>{let a=Math.floor(new Date(r.date).getTime()/1e3),o=this.periodKey(a,
i.period||`weekly`,t);e[n][o]||(e[n][o]={money:0,items:0,entries:[]});let s=i.type||`money`;s===`item`?e[n][o].items+=Number(r.amount)||0:e[n][o].money+=Number(r.amount)||0,e[n][o].entries.push({ts:a,manual:!0,note:r.note||``,type:s,amount:Number(r.amount)||0})})}),e},calcPaidUntil(e,t,n,r){let i=(r.employees||{})[e];if(!i||i.exempt||!i.amount)return null;let a=Number(i.amount)||0;if(!a)return null;
let o=i.type||`money`,s=i.period||`weekly`,c=s===`monthly`?26298e5:s===`quarterly`?78894e5:6048e5,l=[],u=n[e]||{},d=(r.excludedPayments||{})[e]||[];if(o===`item`?Object.values(u).forEach(e=>{let t=0,n=0;(e.entries||[]).forEach(e=>{if(e.type!==`item`)return;if(e.manual){t+=Number(e.amount)||0,(e.ts||0)>n&&(n=e.ts||0);return}let r=e.logId||String(e.ts);d.includes(r)||(t+=Number(e.amount)||0,(e.ts||0)>n&&(n=e.ts||0))}
),t>0&&n>0&&l.push({ts:n,amount:t})}):Object.values(u).forEach(e=>{(e.entries||[]).forEach(e=>{if(e.manual)return;let t=e.logId||String(e.ts);if(d.includes(t)||e.type!==`money`)return;let n=Number(e.amount)||0;n>0&&e.ts&&l.push({ts:e.ts,amount:n,logId:e.logId})})}),o!==`item`&&((r.manualPayments||{})[e]||[]).forEach(e=>{let t=Math.floor(new Date(e.date+`T12:00:00Z`).getTime()/1e3),n=Number(e.amount)||0;
n>0&&l.push({ts:t,amount:n})}),!l.length)return null;if(i.paymentSince){let e=i.paymentSince,t=l.filter(t=>new Date(t.ts*1e3).toISOString().slice(0,10)>=e);if(!t.length)return null;l.length=0,t.forEach(e=>l.push(e))}l.sort((e,t)=>e.ts-t.ts);let f=null,p=0,m=0;for(let e of l){p+=e.amount,m=e.ts;let t=e.ts*1e3;f=(f&&f>t?f:t)+e.amount/a*c}let h=Object.values((r.markedPaused||{})[e]||{}).some(Boolean),
g=Object.values((r.markedPaid||{})[e]||{}).some(Boolean);if(!f&&!h&&!g)return null;let _=f||0,v=(r.markedPaused||{})[e]||{},y=(r.markedPaid||{})[e]||{},b=(r.markedOwed||{})[e]||{},x=[...new Set([...Object.keys(v),...Object.keys(y),...Object.keys(b)])].sort();for(let e of x){let t=new Date(e+`T00:00:00Z`).getTime()+c;v[e]===!0&&_<t&&(_=t),y[e]===!0&&(_+=c),b[e]===!0&&(_-=c)}let S=_-Date.now(),C=S/c;
return{totalPaid:p,paidUntil:new Date(_),paidUntilMs:_,paidFromStr:m?new Date(m*1e3).toLocaleDateString(`en-US`,{month:`short`,day:`numeric`,year:`numeric`}):``,paidUntilStr:new Date(_).toLocaleDateString(`en-US`,{month:`short`,day:`numeric`,year:`numeric`}),expired:S<=0,daysLeft:Math.floor(S/864e5),periodsLeft:Math.max(0,C),rawPeriodsLeft:C}},renderHTML(e,t,n){let r=n.settings||{},i=r.periodsToShow||3,
a=X._taxSortOrder||I.get(`tax_sort_order`,`unpaid_first`);X._taxSortOrder=a;let o=n.manualOnly||!1,s=r.reminder||`Hi {name}, your weekly tax of {amount} is due. Please pay. Thanks!`,c=`
<div class="u-gap-6 u-fw-wrap u-ai-center u-mb-10" style="display:flex;">
<button class="tcm-btn green" id="tc-reload" ${o?`disabled`:``} style="${o?`opacity:0.4;cursor:not-allowed;`:``}" title="${o?`Manual Only mode is ON — toggle off to use API`:`Reload from API`}">↺ Reload</button>
<button class="tcm-btn" id="tc-export">↓ CSV</button>
<button class="tcm-btn" id="tc-config-toggle">⚙ Config</button>
<button class="tcm-btn" id="tc-sort-toggle" style="background:${a===`paid_first`?`rgba(74,222,128,0.15)`:`rgba(239,68,68,0.08)`};border-color:${a===`paid_first`?`rgba(74,222,128,0.3)`:`rgba(239,68,68,0.3)`};color:${a===`paid_first`?`#4ade80`:`#f87171`};">${a===`paid_first`?`✓ Paid`:`✗ Unpaid`} First</button>
<button id="tc-manual-only-toggle" class="tcm-btn" style="background:${o?`rgba(245,158,11,0.15)`:`transparent`};border-color:${o?`rgba(245,158,11,0.4)`:`#374151`};color:${o?`#f59e0b`:`#9ca3af`};" title="Manual Only: disable API fetching, use only manually logged payments">${o?`📋 Manual Only ✓`:`📋 Manual Only`}</button>
<label class="u-ai-center u-gap-4 u-fs11 u-t3 u-ml-auto" style="display:flex;flex-shrink:0;">
Periods: <input type="number" id="tc-periods-show-top" value="${i}" min="1" max="24"
class="u-w-44 u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-2-5 u-fs12 u-ta-center u-ml-4">
</label>
<input type="hidden" id="tc-periods-show" value="${i}">
</div>
<div id="tc-config-panel" class="u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-6 u-p-12 u-mb-12" style="display:none;"></div>`,l=Object.keys(e).sort((t,n)=>(e[t]?.name||``).localeCompare(e[n]?.name||``)),u=[];l.forEach(r=>{let i=n.employees[r];if(!i||i.exempt)return;let a=i.period||`weekly`,o=this.currentPeriod(a,n);if(((n.markedPaid||{})[r]||{})[o]===!0||((n.markedPaused||{})[r]||{})[o]===!0)return;let s=this.calcPaidUntil(r,
e,t,n);if(s&&!s.expired)return;let c=(t[r]||{})[o]||{money:0,items:0},l=i.type===`item`?c.items:c.money,d=Number(i.amount)||0,f=a===`monthly`?26298e5:a===`quarterly`?78894e5:6048e5,p=new Date(o+`T00:00:00Z`).getTime(),m=Math.min(1,Math.max(0,(Date.now()-p)/f)),h=d*m,g=a===`weekly`?7:a===`monthly`?30:91,_=Math.round(m*g);if(d>0&&l<h){let t=h-l,n=i.type===`item`?`${t.toFixed(1)} Xanax`:`$${Math.round(t).toLocaleString()}`;
u.push({id:r,name:e[r]?.name||r,amount:n,elapsed:_,total:g})}}),u.length>0?c+=`<div class="u-bg-rgba-239-68-68-0_07 u-bd-1-solid-rgba-239-68-68-0_3 u-rad-6 u-p-10-12 u-mb-12">
<div class="u-b7 u-bad u-fs13 u-mb-7">⚠ ${u.length} employee${u.length>1?`s`:``} owe${u.length===1?`s`:``} payment this period</div>
<div class="u-fw-wrap u-gap-5" style="display:flex;">
${u.map(e=>`<div class="u-bg-130808 u-bd-1-solid-rgba-239-68-68-0_2 u-rad-4 u-p-4-10 u-ai-center u-gap-8 u-fw-wrap" style="display:flex;">
<span class="u-fs12 u-c-fca5a5 u-b6">${e.name}</span>
<span class="u-fs11 u-red2">${e.amount} behind</span>
${e.elapsed==null?``:`<span class="u-fs10 u-t5">${e.elapsed}/${e.total}d elapsed</span>`}
</div>`).join(``)}
</div>
</div>`:l.length>0&&(c+=`<div class="u-bg-rgba-74-222-128-0_05 u-bd-1-solid-rgba-74-222-128-0_2 u-rad-5 u-p-7-12 u-mb-10 u-fs12 u-ok">
✓ All employees are covered for this period
</div>`);let d=new Set(u.map(e=>e.id));return[...l].sort((t,n)=>{let r=d.has(t);return r===d.has(n)?(e[t]?.name||``).localeCompare(e[n]?.name||``):a===`paid_first`?r?1:-1:r?-1:1}).forEach(r=>{let a=e[r],o=n.employees[r]||{};if(o.exempt){c+=`<div class="u-p-7-12 u-bg-0d1117 u-bd-1-solid-1f2937 u-rad-5 u-jc-space-between u-ai-center u-op-0_4 u-mb-5" style="display:flex;">
<span class="u-t3 u-fs13">${a?.name||r} <span class="u-t5 u-fs11">[${r}]</span></span>
<span class="u-t5 u-fs11 u-fst-italic">Exempt — no tax required</span>
</div>`;return}let l=o.period||`weekly`,u=o.type||`money`,f=Number(o.amount)||0,p=u===`item`?`${f} Xanax / ${l}`:`$${f.toLocaleString()} / ${l}`,m=this.calcPaidUntil(r,e,t,n),h=d.has(r),g=m&&!m.expired,_=u===`item`?`${f} Xanax`:`$${f.toLocaleString()}`,v=s.replace(`{name}`,a?.name||r).replace(`{amount}`,_).replace(`{period}`,this.formatPeriod(this.currentPeriod(l,n))),y=h?`rgba(239,68,68,0.35)`:g?`rgba(74,222,128,0.25)`:`#1f2937`,
b=h?`#110808`:g?`#080f09`:`#0d1117`,x=this.pastPeriods(l,i,n),S=t[r]||{},C=this.currentPeriod(l,n),w=(n.excludedPayments||{})[r]||[],T=0,E=0,D=l===`monthly`?26298e5:l===`quarterly`?78894e5:6048e5;Object.keys(S).forEach(e=>{let t=S[e]||{money:0,items:0,entries:[]},i=u===`item`?t.items||0:t.money||0;if((t.entries||[]).forEach(e=>{if(e.manual)return;let t=e.logId||String(e.ts);w.includes(t)&&(u===`item`&&e.type===`item`||u!==`item`&&e.type!==`item`)&&(i-=e.amount||0)}
),T+=Math.max(0,i),((n.markedPaused||{})[r]||{})[e]!==!0){if(e===C){let t=new Date(e+`T00:00:00Z`).getTime(),n=Math.min(1,Math.max(0,(Date.now()-t)/D));E+=f*n}else E+=f}});let O=T-E,k=O>=0?`#4ade80`:`#f87171`,A=u===`item`?`${O>=0?`+`:``}${O}x`:`${O>=0?`+`:``}$${Math.abs(O).toLocaleString()}`,j=x.map((e,t)=>{let i=S[e]||{money:0,items:0,entries:[]},a=e===this.currentPeriod(l,n),o=g,s=(n.excludedPayments||{
})[r]||[],c=0;for(let e of i.entries||[])if(u===`item`?e.type===`item`:e.type!==`item`){if(!e.manual){let t=e.logId||String(e.ts);if(s.includes(t))continue}c+=Number(e.amount)||0}(i.entries||[]).length===0&&(c=u===`item`?i.items||0:i.money||0);let d=f>0&&c>=f,p=((n.markedOwed||{})[r]||{})[e]===!0,m=((n.markedPaid||{})[r]||{})[e]===!0,h=((n.markedPaused||{})[r]||{})[e]===!0,_,v,y;h?(_=`⏸`,v=`#9ca3af`,
y=`rgba(107,114,128,0.12)`):p?(_=`✗`,v=`#f59e0b`,y=`rgba(245,158,11,0.08)`):m?(_=`✓`,v=`#60a5fa`,y=`rgba(96,165,250,0.1)`):f?d?(_=`✓`,v=`#4ade80`,y=`rgba(74,222,128,0.08)`):o?(_=`⇒`,v=`#60a5fa`,y=`rgba(96,165,250,0.06)`):c>0?(_=`~`,v=`#facc15`,y=`rgba(250,204,21,0.08)`):(_=`✗`,v=`#f87171`,y=`rgba(239,68,68,0.08)`):(_=`—`,v=`#6b7280`,y=`transparent`);let b=u===`item`?`${c}x`:c>=1e6?`$${(c/1e6).toFixed(1)}M`:c>=1e3?`$${Math.round(c/1e3)}K`:`$${c}`,
x=p||m||h?`<button class="tc-period-toggle u-fs11 u-mt-4 u-p-4-6 u-cur-pointer u-w-100p u-bg-rgba-245-158-11-0_12 u-bd-1-solid-rgba-245-158-11-0_55 u-warn u-rad-3 u-b7" data-id="${r}" data-period="${e}" data-action="clear"
style="display:block;">↩ Clear</button>`:f>0?`<div class="u-gap-2 u-mt-4" style="display:flex;">
<button class="tc-period-toggle u-f-1 u-fs12 u-p-4-3 u-cur-pointer u-bg-rgba-239-68-68-0_12 u-bd-1-solid-rgba-239-68-68-0_55 u-red2 u-rad-3 u-b7" data-id="${r}" data-period="${e}" data-action="owe"
title="Mark as owed (visual)">✗</button>
<button class="tc-period-toggle u-f-1 u-fs12 u-p-4-3 u-cur-pointer u-bg-rgba-96-165-250-0_12 u-bd-1-solid-rgba-96-165-250-0_55 u-info u-rad-3 u-b7" data-id="${r}" data-period="${e}" data-action="pay"
title="Force mark as paid (visual)">✓</button>
<button class="tc-period-toggle u-f-1 u-fs12 u-p-4-3 u-cur-pointer u-bg-rgba-107-114-128-0_15 u-bd-1-solid-rgba-107-114-128-0_55 u-t3 u-rad-3 u-b7" data-id="${r}" data-period="${e}" data-action="pause"
title="Pause — waive debt for this period only">⏸</button>
</div>`:``;return`<div style="text-align:center;padding:5px 7px;background:${y};border-radius:4px;
border:1px solid ${v}30;min-width:60px;${a?`box-shadow:0 0 0 1px `+v+`55;`:``}">
<div style="font-size:15px;line-height:1.2;color:${v};">${_}</div>
<div style="font-size:10px;font-family:'JetBrains Mono',monospace;color:${v};font-weight:600;margin-top:1px;">${b}</div>
<div class="u-fs9 u-t3 u-mt-2 u-nw">${this.formatPeriod(e)}</div>
${x}
</div>`}).join(``),M;M=m?`
<div class="u-jc-space-between u-ai-center u-fw-wrap u-gap-6" style="display:flex;">
<div>
<div style="font-size:12px;font-weight:700;color:${m.expired?`#f87171`:m.daysLeft<14?`#f59e0b`:`#4ade80`};">
${m.expired?`⚠ Expired — was until ${m.paidUntilStr}`:`✓ Until ${m.paidUntilStr} · ${Math.ceil(m.periodsLeft)} ${l.slice(0,4)}${Math.ceil(m.periodsLeft)===1?``:`s`} left`}
</div>
<div class="u-fs10 u-t3 u-mt-1">Last: ${m.paidFromStr} · ${u===`item`?`${m.totalPaid} Xan`:`$${(m.totalPaid/1e6).toFixed(2)}M`} total</div>
</div>
<button class="tcm-btn tc-edit-payment u-fs11 u-p-3-8" data-id="${r}" style="flex-shrink:0;">✎ Payments</button>
</div>`:`
<div class="u-jc-space-between u-ai-center" style="display:flex;">
<span class="u-fs12 u-t3">No advance payments logged</span>
<button class="tcm-btn green tc-edit-payment u-fs11 u-p-3-10" data-id="${r}">+ Log Payment</button>
</div>`,c+=`
<div id="tc-card-${r}" style="background:${b};border:1px solid ${y};border-radius:6px;padding:12px;margin-bottom:8px;">
<!-- Employee header -->
<div class="u-jc-space-between u-ai-flex-start u-mb-8 u-fw-wrap u-gap-6" style="display:flex;">
<div>
<span class="u-fs14 u-b7 u-t0">${a?.name||r}</span>
<span class="u-fs11 u-t3 u-ml-6">[${r}]</span>
<div class="u-fs11 u-t2b u-mt-2">${p}</div>
</div>
<div class="u-ai-center u-gap-8 u-fw-wrap u-jc-flex-end" style="display:flex;">
<span style="font-size:12px;font-weight:700;color:${k};"
title="All-time balance — total paid minus total owed across all recorded periods">${A}
<span class="u-fs10 u-b4 u-t5">(all-time)</span>
</span>
${(()=>{let e=m?.rawPeriodsLeft??null;if(e===null||Math.abs(e)<.05)return``;let t=e*f,n=`${t>0?`+`:``}$${(Math.abs(t)/1e6).toFixed(1)}M`;return`<span style="font-size:11px;font-weight:700;color:${t>=0?`#4ade80`:`#f87171`};background:${t>=0?`rgba(74,222,128,0.1)`:`rgba(239,68,68,0.1)`};border:1px solid ${t>=0?`rgba(74,222,128,0.3)`:`rgba(239,68,68,0.3)`};border-radius:3px;padding:1px 6px;" title="Global balance including all overrides">${n} ${t>=0?`credit`:`owes`}</span>`}
)()}
<a href="#" class="tc-remind u-fs11 u-info u-tdec-none u-bg-rgba-96-165-250-0_1 u-bd-1-solid-rgba-96-165-250-0_3 u-rad-3 u-p-2-8 u-nw" data-msg="${encodeURIComponent(v)}" data-xid="${r}"
style="flex-shrink:0;">📋 Remind</a>
</div>
</div>
<!-- Paid until / advance payments box -->
<div class="u-bg-111827 u-bd-1-solid-1f2937 u-rad-5 u-p-8-10 u-mb-8">
${M}
</div>
<div class="u-ai-center u-gap-8 u-p-5-0 u-mt-5 u-bdt-1-solid-1a2332 u-fw-wrap" style="display:flex;">
<span class="u-fs10 u-t3 u-nw">Track since:</span>
<input type="date" class="tc-track-since-inline u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-2-5 u-fs10" data-id="${r}" value="${o.paymentSince||``}"
/>
<span class="u-fs10 u-t3">Leave blank = all-time</span>
</div>
<!-- Recent period breakdown -->
<div class="u-fs10 u-t4 u-b7 u-tt-uppercase u-ls-0_07em u-mb-5 u-mt-6">
Last ${i} Periods
</div>
<div class="u-gap-5 u-fw-wrap" style="display:flex;">${j}</div>
</div>`}),c+=`
<div class="u-mt-8 u-p-8-12 u-bg-111827 u-bd-1-solid-1f2937 u-rad-5">
<div class="u-ai-center u-gap-8 u-fw-wrap" style="display:flex;">
<span class="u-fs11 u-t4 u-b7 u-nw">Reminder template:</span>
<input type="text" id="tc-reminder-tmpl"
value="${(r.reminder||`Hi {name}, your weekly tax of {amount} is due. Please pay. Thanks!`).replace(/"/g,`&quot;`)}"
style="flex:1;min-width:180px;background:#0d1117;color:#e5e7eb;border:1px solid #374151;border-radius:3px;padding:3px 7px;font-size:11px;">
<small class="u-t5 u-nw">{name} {amount} {period}</small>
<button class="tcm-btn u-p-3-10" id="tc-save-settings">Save</button>
</div>
</div>`,c},configPanelHTML(e,t){let n=Object.keys(e).sort((t,n)=>(e[t].name||``).localeCompare(e[n].name||``)),r=t.settings?.quarterStartMonth??0,i=[`Jan`,`Feb`,`Mar`,`Apr`,`May`,`Jun`,`Jul`,`Aug`,`Sep`,`Oct`,`Nov`,`Dec`],a=[`Sunday`,`Monday`,`Tuesday`,`Wednesday`,`Thursday`,`Friday`,`Saturday`],o=t.settings?.weekStartDay??t.weekStartDay??1,s=`
<div class="u-bg-111827 u-bd-1-solid-1f2937 u-rad-4 u-p-10-12 u-mb-12">
<div class="u-fs11 u-b7 u-t4 u-tt-uppercase u-ls-0_08em u-mb-8">Period Settings</div>
<div class="u-gap-16 u-fw-wrap u-mb-8" style="display:flex;">
<div>
<div class="u-fs11 u-t3 u-mb-3">Week starts on</div>
<select id="tc-week-start" class="u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-4-6 u-fs12">
${a.map((e,t)=>`<option value="${t}" ${o==t?`selected`:``}>${e}</option>`).join(``)}
</select>
</div>
<div>
<div class="u-fs11 u-t3 u-mb-3">Q1 starts in (quarterly only)</div>
<select id="tc-quarter-start" class="u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-4-6 u-fs12">
${i.map((e,t)=>`<option value="${t}" ${r==t?`selected`:``}>${e}</option>`).join(``)}
</select>
</div>
</div>
<div class="u-fs10 u-t5 u-mt-2">Weekly period boundaries respect the chosen start day. Change takes effect immediately on next reload of this tab.</div>
</div>
<strong class="u-t1 u-fs12 u-mb-8" style="display:block;">Per-Employee Tax Settings</strong>
<table class="u-w-100p u-bc-collapse u-fs11">
<thead><tr class="u-t4">
<th class="u-p-5 u-ta-left">Employee</th>
<th class="u-p-5">Exempt?</th>
<th class="u-p-5">Tax Type</th>
<th class="u-p-5">Amount</th>
<th class="u-p-5">Period</th>
<th class="u-p-5" title="Only count payments on or after this date">Track Since</th>
</tr></thead><tbody>`;return n.forEach(n=>{let r=e[n].name||`Unknown`,i=t.employees[n]||{type:`money`,amount:1e7,period:`weekly`,exempt:!1};s+=`<tr class="u-bdt-1-solid-1f2937">
<td class="u-p-5 u-t1">${r}<br><span class="u-t4 u-fs10">[${n}]</span></td>
<td class="u-p-5 u-ta-center">
<input type="checkbox" data-id="${n}" class="tc-exempt" ${i.exempt?`checked`:``}>
</td>
<td class="u-p-5">
<select data-id="${n}" class="tc-type u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-3 u-w-80" ${i.exempt?`disabled`:``}>
<option value="money"  ${i.type===`money`?`selected`:``}>💰 Money</option>
<option value="item"   ${i.type===`item`?`selected`:``}>📦 Xanax</option>
</select>
</td>
<td class="u-p-5">
<input type="text" data-id="${n}" class="tc-amount u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-3 u-w-110" value="${(i.amount||1e7).toLocaleString()}"
${i.exempt?`disabled`:``}>
</td>
<td class="u-p-5">
<select data-id="${n}" class="tc-period u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-3 u-w-95" ${i.exempt?`disabled`:``}>
<option value="weekly"    ${i.period===`weekly`?`selected`:``}>Weekly</option>
<option value="monthly"   ${i.period===`monthly`?`selected`:``}>Monthly</option>
<option value="quarterly" ${i.period===`quarterly`?`selected`:``}>Quarterly</option>
<option value="none"      ${i.period===`none`?`selected`:``}>Exempt (type 3)</option>
</select>
</td>
<td class="u-p-5">
<input type="date" data-id="${n}" class="tc-since u-bg-0d1117 u-t1 u-bd-1-solid-374151 u-rad-3 u-p-3-4 u-w-120 u-fs11" value="${i.paymentSince||``}"
${i.exempt?`disabled`:``}
title="Only count payments from this date onwards. Leave blank to use default window." />
</td>
</tr>`}),s+=`</tbody></table>
<div class="u-mt-8 u-r">
<button class="tcm-btn green" id="tc-save-cfg">✓ Save Config</button>
</div>`,s}},Q={_DB_NAME:`TCM_ProxyDB`,_DB_VER:3,_db:null,open(){return this._db?Promise.resolve(this._db):new Promise((e,t)=>{let n=indexedDB.open(this._DB_NAME,this._DB_VER);n.onupgradeneeded=e=>{let t=e.target.result;if(!t.objectStoreNames.contains(`snapshots`)){let e=t.createObjectStore(`snapshots`,{keyPath:`_key`});e.createIndex(`byCompany`,`companyId`,{unique:!1}),e.createIndex(`byDate`,`date`,
{unique:!1})}t.objectStoreNames.contains(`companies`)||t.createObjectStore(`companies`,{keyPath:`companyId`}),t.objectStoreNames.contains(`stockPerf`)||t.createObjectStore(`stockPerf`,{keyPath:`_key`}).createIndex(`byType`,`typeId`,{unique:!1}),t.objectStoreNames.contains(`benchCache`)||t.createObjectStore(`benchCache`,{keyPath:`_key`})},n.onsuccess=t=>{this._db=t.target.result,this._rekeyStockPerf(this._db),
e(this._db)},n.onerror=e=>t(e.target.error)})},_rekeyStockPerf(e){let t=I.homeCo();if(!t||I.get(`sp_rekey_v1`,!1))return;let n=e.transaction(`stockPerf`,`readwrite`),r=n.objectStore(`stockPerf`);r.openCursor().onsuccess=e=>{let n=e.target.result;if(!n)return;let i=n.value;if(String(i._key).split(`|`).length===2){let e=String(i.co||t);r.put({...i,co:e,_key:`${e}|${i.typeId}|${i.date}`}),n.delete()}n.continue()}
,n.oncomplete=()=>I.set(`sp_rekey_v1`,!0)},async saveCompanyMeta(e){let t=await this.open();return new Promise((n,r)=>{let i=t.transaction(`companies`,`readwrite`).objectStore(`companies`).put(e);i.onsuccess=()=>n(),i.onerror=()=>r(i.error)})},async getAllCompanyMeta(){let e=await this.open();return new Promise((t,n)=>{let r=e.transaction(`companies`,`readonly`).objectStore(`companies`).getAll();r.onsuccess=()=>t(r.result||[]),
r.onerror=()=>n(r.error)})},async removeCompany(e){let t=(await this.getAllCompanyMeta()).find(t=>String(t.companyId)===String(e));await this.deleteCompanyData(e),t?.apiKeyId&&I.dropProxyKey(t.apiKeyId)},async removeKeyCompanies(){let e=new Set(I.getProxyKeys().map(e=>e.id)),t=[...await this.getAllCompanyMeta(),...await this.getAllLatestSnapshots()];for(let n of new Set(t.filter(t=>!e.has(t.apiKeyId)).map(e=>String(e.companyId))))await this.deleteCompanyData(n)}
,async deleteCompanyData(e){let t=await this.open();return new Promise((n,r)=>{let i=t.transaction([`companies`,`snapshots`],`readwrite`);i.objectStore(`companies`).delete(String(e));let a=i.objectStore(`snapshots`).index(`byCompany`).openCursor(IDBKeyRange.only(String(e)));a.onsuccess=e=>{let t=e.target.result;t?(t.delete(),t.continue()):n()},a.onerror=()=>r(a.error)})},async saveSnapshot(e){e._key=String(e.companyId)+`_`+e.date;
let t=await this.open();return new Promise((n,r)=>{let i=t.transaction(`snapshots`,`readwrite`).objectStore(`snapshots`).put(e);i.onsuccess=()=>n(),i.onerror=()=>r(i.error)})},async getSnapshots(e,t){let n=await this.open();return new Promise((r,i)=>{let a=n.transaction(`snapshots`,`readonly`).objectStore(`snapshots`).index(`byCompany`).getAll(IDBKeyRange.only(String(e)));a.onsuccess=()=>{let e=a.result||[];
t&&(e=e.filter(e=>e.date>=t)),e.sort((e,t)=>e.date.localeCompare(t.date)),r(e)},a.onerror=()=>i(a.error)})},async getAllLatestSnapshots(){let e=await this.open();return new Promise((t,n)=>{let r=e.transaction(`snapshots`,`readonly`).objectStore(`snapshots`).getAll();r.onsuccess=()=>{let e=r.result||[],n={};e.forEach(e=>{(!n[e.companyId]||e.date>n[e.companyId].date)&&(n[e.companyId]=e)}),t(Object.values(n))}
,r.onerror=()=>n(r.error)})},async trimOld(e){let t=new Date(Date.now()-e*864e5).toISOString().slice(0,10),n=await this.open();return new Promise((e,r)=>{let i=n.transaction(`snapshots`,`readwrite`).objectStore(`snapshots`).openCursor();i.onsuccess=n=>{let r=n.target.result;r?(r.value.date<t&&r.delete(),r.continue()):e()},i.onerror=()=>r(i.error)})},async putStockPerf(e){let t=await this.open(),n=String(e.co||I.coId()),
r={...e,co:n,_key:`${n}|${e.typeId}|${e.date}`};return new Promise((e,n)=>{let i=t.transaction(`stockPerf`,`readwrite`).objectStore(`stockPerf`).put(r);i.onsuccess=()=>e(),i.onerror=()=>n(i.error)})},async getStockPerfRange(e,t){let n=await this.open();return new Promise((r,i)=>{let a=n.transaction(`stockPerf`,`readonly`).objectStore(`stockPerf`).index(`byType`).getAll(IDBKeyRange.only(Number(e)));
a.onsuccess=()=>{let e=I.coId(),n=(a.result||[]).filter(t=>t.co===e&&String(t._key).split(`|`).length===3);t&&(n=n.filter(e=>e.date>=t)),n.sort((e,t)=>t.date.localeCompare(e.date)),r(n)},a.onerror=()=>i(a.error)})},async deleteCompanyStock(e){let t=await this.open();return new Promise((n,r)=>{let i=t.transaction(`stockPerf`,`readwrite`),a=i.objectStore(`stockPerf`);a.openCursor().onsuccess=t=>{let n=t.target.result;
n&&(String(n.value.co)===String(e)&&n.delete(),n.continue())},i.oncomplete=()=>n(),i.onerror=()=>r(i.error)})},async deleteStockPerf(e,t){let n=await this.open();return new Promise((r,i)=>{let a=n.transaction(`stockPerf`,`readwrite`).objectStore(`stockPerf`).delete(`${I.coId()}|${e}|${t}`);a.onsuccess=()=>r(),a.onerror=()=>i(a.error)})},async migrateStockPerfFromLocalStorage(e){if(!e||!e.length)return 0;
let t=await this.open();return new Promise((n,r)=>{let i=t.transaction(`stockPerf`,`readwrite`),a=i.objectStore(`stockPerf`);e.forEach(e=>{let t=String(e.co||I.coId());a.put({...e,co:t,_key:`${t}|${e.typeId}|${e.date}`})}),i.oncomplete=()=>n(e.length),i.onerror=()=>r(i.error)})},async putBenchCache(e,t){let n=await this.open();return new Promise((r,i)=>{let a=n.transaction(`benchCache`,`readwrite`).objectStore(`benchCache`).put({
...t,_key:e});a.onsuccess=()=>r(),a.onerror=()=>i(a.error)})},async deleteBenchCache(e){let t=await this.open();return new Promise((n,r)=>{let i=t.transaction(`benchCache`,`readwrite`).objectStore(`benchCache`).delete(e);i.onsuccess=()=>n(),i.onerror=()=>r(i.error)})}},he={async _askPermission(){return`Notification`in window?Notification.permission===`granted`||Notification.permission==="default"&&await Notification.requestPermission()===`granted`:!1}
,async check(e,t){if(!I.get(`addiction_notif_enabled`,!0)||!I.isHome())return;let n=I.getSettings(),r=Math.abs(n.addictionThreshold??5),i=new Date,a=i.getUTCHours(),o=i.getUTCMinutes();if(a===18&&o<15)return;let s=i.toISOString().slice(0,10),c=`addiction_notif_`+s,l=I.get(c,[]),u=await this._askPermission();for(let[n,i]of Object.entries(e||{})){if(i.position===`Director`||String(n)===String(t||``))continue;
let e=i.effectiveness?.addiction||0;if(e>=-r||l.includes(n))continue;let a=`Hi ${i.name}, your addiction is currently costing ${Math.abs(e)} EE. Please head to rehab when you get a chance — it really helps the company! 🙏`;if(u){let t=new Notification(`⚠ SCM Addiction: ${i.name} (${e} EE)`,{body:`Click to open profile and copy rehab reminder.`,icon:`https://www.torn.com/favicon.ico`,tag:`tcm-addict-${n}-${s}`,
requireInteraction:!1}),r=n,o=a;t.onclick=()=>{try{navigator.clipboard.writeText(o).catch(()=>{})}catch{}window.open(`https://www.torn.com/profiles.php?XID=${r}`,`_blank`),t.close()}}l.push(n)}I.set(c,l)}},$={AUTO_REFRESH_SECS:120,_countdownTimer:null,_countdownVal:0,_nextRefreshAt:0,_startCountdown(){this._countdownTimer&&clearInterval(this._countdownTimer),this._countdownVal=this.AUTO_REFRESH_SECS,
this._nextRefreshAt=Date.now()+this.AUTO_REFRESH_SECS*1e3,this._tickCountdown(),this._countdownTimer=setInterval(()=>this._tickCountdown(),1e3),this._visListenerAdded||(this._visListenerAdded=!0,document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`visible`&&I.getApiKey()&&(Date.now()>=this._nextRefreshAt?(this._nextRefreshAt=Date.now()+this.AUTO_REFRESH_SECS*1e3,this._countdownVal=this.AUTO_REFRESH_SECS,
this.refresh(!0)):this._countdownVal=Math.max(1,Math.round((this._nextRefreshAt-Date.now())/1e3)))}))},_startHourlyRefresh(){this._hourlyTimer&&clearInterval(this._hourlyTimer);let e=()=>{I.getApiKey()&&(console.log(`[TCM] Hourly background refresh triggered.`),this.refresh(!0).catch(e=>console.warn(`[TCM] Hourly background refresh failed:`,e)))},t=parseInt(b.get(`TCM_last_api_ts`,`0`))||0;Date.now()-t>=36e5&&setTimeout(e,
2e3),this._hourlyTimer=setInterval(e,36e5),this._starTimer||=setInterval(()=>{let e=document.getElementById(`tcm-wrap`),t=new Date;if(t.getUTCHours()!==18||t.getUTCMinutes()>=15||!I.isHome()||document.hidden||e&&getComputedStyle(e).display!==`none`)return;let n=G._companyScopedKey();!n.error&&n.key&&G.call(`${p.API_BASE}/company/?selections=profile&key=${n.key}`).then(e=>X._noteStars(e?.company?.rating??null)).catch(()=>{
})},6e4)},async refreshProxyCompanies(e=!1){if(!C.isActive())return;let t=I.getProxyKeys().filter(e=>e.apiKey);if(!t.length||this._proxyAutoRefreshing)return;this._proxyAutoRefreshing=!0;let n=document.getElementById(`proxy-refresh-all-btn`),r=document.getElementById(`proxy-refresh-progress`);!e&&n&&(n.disabled=!0,n.textContent=`…Refreshing`);let i=I.getProxyLastFetch();for(let n=0;n<t.length;n++){
let a=t[n];!e&&r&&(r.textContent=`(${n+1}/${t.length}) Fetching: ${a.label||a.id}…`);try{let e=await new Promise((e,t)=>{GM_xmlhttpRequest({method:`GET`,timeout:15e3,url:`${p.API_BASE}/company/?selections=profile,employees,detailed,stock&key=${a.apiKey}`,onload(n){try{let r=JSON.parse(n.responseText);r.error?t({code:r.error.code,msg:r.error.error}):e(r)}catch(e){t(e)}},onerror:()=>t(Error(`Network error`)),
ontimeout:()=>t(Error(`Timeout`))})}),t=X._computeProxySnapshot(e,a.id);t.companyId&&(t.date&&await Q.saveSnapshot(t),await Q.saveCompanyMeta({companyId:t.companyId,companyName:t.companyName,typeName:t.typeName,typeInt:t.typeInt,stars:t.stars,apiKeyId:a.id}),i[a.id]={ts:Date.now(),ok:!0,companyName:t.companyName})}catch(e){console.error(`[TCM Proxy] Key ${a.id} failed:`,e),i[a.id]={ts:Date.now(),ok:!1,
error:e.msg||e.message||String(e)}}n<t.length-1&&await new Promise(e=>setTimeout(e,1200))}I.saveProxyLastFetch(i),X._proxySnapCache=null,X._proxyMetaCache=null,await Q.trimOld(90),this._proxyAutoRefreshing=!1,!e&&n&&(n.disabled=!1,n.textContent=`✓ Done`,setTimeout(()=>{n.textContent=`↺ Refresh All Companies`},2e3)),!e&&r&&(r.textContent=`✓ ${t.length} compan${t.length===1?`y`:`ies`} refreshed.`),[`proxy_keys`,`proxy_compare`,`proxy_history`].includes(X._currentTab)&&X._renderTab(X._currentTab)}
,_startProxyAutoRefresh(){this._proxyAutoTimer&&clearInterval(this._proxyAutoTimer),this._proxyAutoTimer=setInterval(()=>{I.getProxyKeys().filter(e=>e.apiKey).length&&this.refreshProxyCompanies(!0).catch(e=>console.warn(`[TCM Proxy] Auto-refresh failed:`,e))},3e5)},_tickCountdown(){let e=document.getElementById(`tcm-wrap`),t=!e||getComputedStyle(e).display===`none`;if(this._countdownVal=Math.max(0,
Math.round((this._nextRefreshAt-Date.now())/1e3)),Date.now()>=this._nextRefreshAt){if(this._nextRefreshAt=Date.now()+this.AUTO_REFRESH_SECS*1e3,this._countdownVal=this.AUTO_REFRESH_SECS,t&&Date.now()-(parseInt(b.get(`TCM_last_api_ts`,`0`))||0)<(this.AUTO_REFRESH_SECS-20)*1e3)return;this.refresh(!0);return}let n=document.getElementById(`tcm-status-text`);n&&!n.classList.contains(`err`)&&!n.classList.contains(`loading`)&&(n.textContent=(n.dataset.lastUpdate||``)+` · ↻ ${this._countdownVal}s`)}
,async _ensureMyTornId(){let e=b.get(p.NS+`my_torn_id`,``);if(e)return e;try{let e=await G.getMyTornId(),t=String(e?.player_id||``);return t&&b.set(p.NS+`my_torn_id`,t),t}catch(e){return console.warn(`[TCM] Could not resolve own Torn ID for license check:`,e),``}},async refreshUntilGood(e=3,t=4e3){if(!this._refreshUntilGoodRunning){this._refreshUntilGoodRunning=!0;try{for(let n=0;n<e;n++){await this.refresh(!1).catch(e=>console.error(`[TCM] refreshUntilGood attempt failed:`,
e));let r=X.state,i=r?.detailed&&Object.keys(r.detailed).length>0;if(console.warn(`[TCM] refreshUntilGood attempt ${n+1}/${e} — looksGood: ${i}`),i)return;n<e-1&&await new Promise(e=>setTimeout(e,t))}}finally{this._refreshUntilGoodRunning=!1,$._startCountdown()}}},async refresh(e=!1){if(!I.getApiKey()){X.showSetup();return}if(document.getElementById(`tcm-key-input`)||document.getElementById(`tcm-company-key-input`)||e&&(document.getElementById(`tcm-key-input`)||document.getElementById(`tcm-company-key-input`)))return;
if(this._refreshInFlight){console.log(`[TCM] refresh() skipped — already in progress.`);return}this._refreshInFlight=!0;let t=this._companyKeyRetry;this._companyKeyRetry=!1,b.set(`TCM_last_api_ts`,String(Date.now())),e||X.setLoading();try{let n=await C.verify();if(n!==`active`){X._licenseBlocked(n);return}let r=String(C.info?.uid||``)||await this._ensureMyTornId(),i=I.extraCo();if(i&&(i.lic===`unknown`||Date.now()-(i.licAt||0)>864e5)){
let e=await C.ownerStatus(i.key);e&&I.updateCompany(i.co,{lic:e,licAt:Date.now()}),i=I.extraCo()}if(i&&![`active`,`unknown`].includes(i.lic)){X.showLockedCompany(i);return}let a=I.getLastLogSyncTs(),o=a?Math.min(84,Math.ceil((Date.now()-a)/864e5)+1):84,s=I.getRotation().startDate||``,c=N(I.getTrainedLog(),s,Date.now(),I.get(`train_refill`,null));c&&(I.set(`train_refill`,{start:s,at:Date.now()}),console.log(`[TCM] Train log has nothing near the debt cycle start ${s}: fetching ${c} days of trains.`));
let[l,u]=await Promise.allSettled([G.getCompanyData(),c>o?G.getUserTrainingLog(c,500):G.getUserTrainingLog(o)]);if(l.status===`rejected`){if([6,7,15,16].includes(l.reason?.code)){console.warn(`[TCM] Company data fetch rejected — reason:`,l.reason),X.showCompanyKeyNeeded(l.reason,t),this._refreshInFlight=!1;return}throw l.reason}let d=l.value,f=d.company||{},p=d.company_employees||{},m=d.company_detailed||{
},h=String(f?.director||``),g=f?.company_type,_=String(f?.ID||f?.id||``);if(console.log(`[TCM] company fetch:`,{id:_,name:f?.name,director:h,me:r,keySource:I.getCompanyKey()?`companyKey`:`personalKey`,storedIsDirector:I.getIsDirector(),lastCompanyId:I.getLastCompanyId(),detailedKeys:Object.keys(m).length}),_&&I.coId()&&I.coId()!==_){console.warn(`[TCM] This key returns company ${_}, this tab shows ${I.coId()}. Nothing saved.`),
X.showOtherCompany(_,f?.name||``);return}_&&!I.coId()&&I.setCo(_),_&&!I.extraCo()&&(I.setLastCompanyId(_),I.get(`home_company`,``)!==_&&I.set(`home_company`,_)),r&&h&&I.setIsDirector(r===h);let v=I.inCompany(_,()=>this._captureDay(d,u,r));X._noteStars(f?.rating||0),X.render(v,e),D.maybeSend(v),g&&setTimeout(()=>$.fetchRankingIfStale(g).catch(()=>{}),1500),he.check(p,h).catch(()=>{});{let e=L.getCfg(),
t=e.webAppUrl||e.url,n=e.lastSync?new Date(e.lastSync).getTime():0,r=Date.now()-n>3e5;e.enabled&&t&&r&&L.syncAll(v).catch(e=>console.warn(`[TCM] Google Sync failed:`,e))}}catch(e){console.error(`[TCM] Refresh failed:`,e);let t=e?.msg||e?.message||`Unknown error (code: ${e?.code??`none`})`;X.showError(t)}finally{this._refreshInFlight=!1}},_captureDay(e,t,n){let r=e.company||{},i=e.company_employees||{
},a=e.company_detailed||{},o=Object.keys(a).length>0?a:String(X.state?.profile?.ID||``)===String(r?.ID||r?.id||``)&&X.state?.detailed||{};Object.keys(a).length===0&&console.warn(`[TCM] company_detailed came back empty this fetch — keeping last known values.`);let s=e.company_stock||{},c=Object.keys(s).length>0?s:String(X.state?.profile?.ID||``)===String(r?.ID||r?.id||``)&&X.state?.stock||{},l=e.news||{
},u=String(r?.director||``),d=r?.company_type,f=Y.typeName(d),m=String(r?.ID||r?.id||``),g=ce.parse(l);I.noteReports(g.reports),!I.get(`reset_backfill_v1`,!1)&&!($._rbt||={})[m]&&($._rbt[m]=!0)&&G.getReportNews().then(e=>I.inCompany(m,()=>{I.noteReports(e),I.relabelTrains(null),I.set(`reset_backfill_v1`,!0)})).catch(e=>console.warn(`[TCM] daily report news not read:`,e?.msg||e));let _=ce.getTodayTrainedFromNews(g.trains),
v={},y={};for(let[e,t]of Object.entries(i))v[e]=t.name,y[e]=t.position;let x=Object.keys(i);I.rememberEmployeeNames(v);let S=0;if(t.status===`fulfilled`)S=I.importUserTrainingLog(t.value,x,v,m,y),I.setLastLogSyncTs(Date.now()),I.setTrainLogSyncError(null),S>0&&console.log(`[TCM] Imported ${S} new training events from user log`);else{let e=t.reason?.msg||t.reason?.message||String(t.reason||`Unknown error`);
I.setTrainLogSyncError(e),console.warn(`[TCM] user/log import failed (non-fatal):`,e)}if(console.log(`[TCM] Train import: news=0 new, user_log=${S} new, user_log_status=${t.status}`),b.get(I.nk(`recalc_rot_start`),``)===`true`){b.set(I.nk(`recalc_rot_start`),``);let e=I.getTrainedLog(),t=I.getRotation(),n=I.trainToday();for(let t of Object.values(e))for(let e of t)e.date&&e.date<n&&(n=e.date);(!t.startDate||n<t.startDate)&&(t.startDate=n,
I.saveRotation(t),console.log(`[TCM] Rotation startDate recalculated to`,n,`after log clear + re-import.`))}let C=le.buildSnapshot(r,i,o,c,f);{let e=String(X.state?.profile?.ID||``)===m&&X.state?.snapshot||null;(Object.keys(i).length===0||C.daily>0&&C.weekly===0||C.daily>0&&C.salaries===0&&e?.salaries>0)&&e&&(console.warn(`[TCM] This fetch looks incomplete (employees/weekly/salaries) — keeping last known values for those fields.`),
C={...C,weekly:C.weekly||e.weekly,salaries:C.salaries||e.salaries,adBudget:C.adBudget||e.adBudget});let t=I.get(`day_costs`,null),n=JSON.stringify([r?.daily_income,r?.weekly_income,r?.daily_customers,r?.weekly_customers,Object.entries(s||{}).map(([e,t])=>[e,t?.sold_amount||0])]);C.daily>0&&C.weekly>0&&(I.noteTrainBank(n,a.trains_available??null,X._trainBudget({typeName:f,profile:r,employees:i}).total),
I.noteCompanyDay(n),a.advertising_budget!=null&&I.noteAdBudget(a.advertising_budget)),I.syncInactivePause(i,u),C.daily>0&&C.weekly>0&&o&&Object.values(i).some(e=>e.wage!=null)&&(t?.day&&t.day!==n&&t.co===m&&I.set(`costs_locked`,{day:n,co:m,salaries:t.salaries,adBudget:t.adBudget}),I.set(`day_costs`,{day:n,co:m,salaries:K.totalSalaries(i),adBudget:o.advertising_budget||0}));let c=I.get(`costs_locked`,
null);c&&c.day===n&&c.co===m&&(C.salaries=c.salaries||0,C.adBudget=c.adBudget||0,C.netProfit=C.daily-C.salaries-C.adBudget-(C.dailyStockCost||0))}if(C.date=I.closedDay(),I.saveSnapshot(C),Object.keys(i||{}).length>0&&I.saveEESnapshot(I.buildEESnapshot(i,u)),p.STOCK_PRICES[f]!==void 0&&Object.keys(p.STOCK_PRICES[f]).length===0)b.set(I.lsk(`TCM_low_stock_cache`),JSON.stringify({items:[],ts:Date.now(),
typeName:f||``}));else if(c&&Object.keys(c).length){let e=[],t=I.getSettings().lowStockThresholdDays??1,n=p.STOCK_PRICES[f]||{};Object.entries(c).forEach(([r,i])=>{if(!(r in n))return;let a=i.in_stock||0,o=i.sold_amount||0,s=o>0?a/o:a>0?999:0;s<t&&e.push({name:r,inStock:a,soldAmt:o,daysLeft:Math.round(s*100)/100})}),b.set(I.lsk(`TCM_low_stock_cache`),JSON.stringify({items:e,ts:Date.now(),typeName:f||``}
))}let w=p.STOCK_PRICES[f];if(w!==void 0&&Object.keys(w).length===0&&c&&Object.keys(c).length){let e=K.lastClosedDate(),t=I.resetAt(e).src===`news`,n=I.getStockPerf().filter(e=>e.typeId===Number(d)),r=(g?.reports||[])[0],a=Object.keys(c)[0],o=a?c[a]?.sold_worth:null,s=r&&o!=null&&r.income===o,l;l=s?r.date:e;let p=I.getEESnapshots().find(e=>e.date===l)?.employees,_=p&&Object.keys(p).length?Object.values(p):Object.entries(i).filter(([e,
t])=>t.position!==`Director`&&String(e)!==String(u)).map(([,e])=>e),v={},y=h[f]||{};for(let e of _){let t=e.position||``,n=q.normalize(t),r=y[n]||y[t]||n.split(` `).map(e=>e[0]).join(``).toUpperCase().slice(0,2);v[r]=(v[r]||0)+1}let b=_.length;if(!n.some(e=>e.date===l&&e.co===m)||!t){let e={co:m,date:l,typeId:Number(d),typeName:f||``,employeeCount:b,positions:v,products:Object.fromEntries(Object.entries(c).map(([e,
t])=>[e,{cost:t.cost||0,rrp:t.rrp||0,price:K.soldPrice(t),in_stock:t.in_stock||0,on_order:t.on_order||0,sold_amount:t.sold_amount||0,sold_worth:t.sold_worth||0}]))};I.saveStockPerfEntry(e),Q.putStockPerf(e).catch(e=>console.warn(`[TCM] IndexedDB stock history save failed:`,e))}I.getSettings().stockHistIdbMigrated||Q.migrateStockPerfFromLocalStorage(I.getStockPerf()).then(e=>{console.log(`[TCM] Migrated ${e} stock history row(s) to IndexedDB (one-time).`);
let t=I.getSettings();t.stockHistIdbMigrated=!0,I.saveSettings(t)}).catch(e=>console.warn(`[TCM] IndexedDB stock history migration failed:`,e))}if(c&&Object.keys(c).length&&d){let e=K.lastClosedDate(),t={};Object.entries(c).forEach(([e,n])=>{let r=K.soldPrice(n),i=n.rrp||0,a=n.cost||0,o=n.sold_amount||0,s=i>0?Math.round(r/i*100):null,c=(r-a)*o,l=r*o;t[e]={price:r,rrp:i,cost:a,rrpPct:s,sold:o,profit:c,
revenue:l,inStock:n.in_stock||0}}),I.savePriceHistoryEntry({date:e,typeId:Number(d),typeName:f||``,items:t});let n=I.getActivePriceExperiment();n&&n.typeId===Number(d)&&n.status===`active`&&(n.dailySnapshots||={},n.dailySnapshots[e]=t,I.saveActivePriceExperiment(n))}if(f){let e=Y.positions(f);for(let t of Object.values(i))t.position!==`Director`&&(q.resolve(t.position,e)||console.warn(`[TCM] Unrecognized position "${t.position}" in ${f}.`))}
let T={profile:r,employees:i,detailed:o,typeName:f,typeInt:d,typeId:d||0,snapshot:C,news:g,todayNews:_,stock:c,directorId:u,myTornId:n};try{b.set(I.nk(`state_cache`),JSON.stringify({...T,_cachedAt:Date.now()}))}catch{}return T},async _fetchOthersDaily(){let e=Date.now(),t=new Date(e),n=(t.getUTCHours()*60+t.getUTCMinutes()>=1095?t:new Date(e-864e5)).toISOString().slice(0,10),r=String(C.info?.uid||``),
i=I.coId(),a=t.toISOString().slice(0,10);for(let o of[I.homeCo(),...I.getCompanies().map(e=>e.co)]){if(!o)continue;let s=I.getCompanies().find(e=>e.co===o);if(s&&![`active`,`unknown`].includes(s.lic))continue;let c=`bg_fetch_`+o,l=I.get(c,{}),u=P(e,{pre:l.pre,at:l.look},I.inCompany(o,()=>[`news`,`seen`].includes(I.resetAt(a).src))),d=()=>I.set(c,{...I.get(c,{}),look:e,pre:t.getUTCHours()<18?a:l.pre}
);if(o===i){u&&(d(),this.refresh(!0).catch(e=>console.warn(`[TCM] Reset look failed:`,e)));continue}if(!u&&l.day===n&&(l.ok||l.n>=3||e-(l.at||0)<12e4))continue;let f=u?0:l.day===n?(l.n||0)+1:1;u?d():I.set(c,{day:n,n:f,at:e,ok:!1});try{let t=I.inCompany(o,()=>G._companyScopedKey()).key;if(!t)throw{msg:`no key for this company`};let i=I.inCompany(o,()=>I.getLastLogSyncTs()),a=i?Math.min(84,Math.ceil((e-i)/864e5)+1):84,
[l,d]=await Promise.allSettled([G.call(`${p.API_BASE}/company/?selections=profile,employees,detailed,stock,news&key=${t}`),G.getUserTrainingLog(a,null,t)]);if(l.status===`rejected`)throw l.reason;if(String(l.value?.company?.ID||l.value?.company?.id||``)!==o)throw{msg:`the key now returns another company`};I.inCompany(o,()=>this._captureDay(l.value,d,r)),u||I.set(c,{day:n,n:f,at:e,ok:!0}),s?.fetchFail&&I.updateCompany(o,
{fetchFail:!1})}catch(e){console.warn(`[TCM] Daily fetch failed for company`,o,e?.msg||e),s&&!u&&f>=3&&I.updateCompany(o,{fetchFail:!0})}}},async rebuildFullTrainingHistory(){if(this._refreshInFlight){console.warn(`[TCM] rebuildFullTrainingHistory: a refresh is already in progress — wait a moment and try again.`),alert(`A refresh is already in progress — wait a moment and try again.`);return}if(this._refreshInFlight=!0,
console.log(`[TCM] rebuildFullTrainingHistory() STARTED.`),!I.getApiKey()){console.warn(`[TCM] rebuildFullTrainingHistory: no personal API key set, aborting.`),alert(`No API key set.`),this._refreshInFlight=!1;return}let e=Object.keys(X.state?.employees||{}),t={},n={};for(let[e,r]of Object.entries(X.state?.employees||{}))t[e]=r.name,n[e]=r.position;let r=String(X.state?.profile?.ID||X.state?.profile?.id||``);
console.log(`[TCM] rebuildFullTrainingHistory: companyId=${r}, currentEmployeeCount=${e.length}, usingCompanyKey=${!!I.getCompanyKey()}`),I.rememberEmployeeNames(t);try{X._setStatus(`Rebuilding full training history…`,`warn`),console.log(`[TCM] rebuildFullTrainingHistory: calling API.getUserTrainingLog(730, 500)…`);let i=await G.getUserTrainingLog(730,500),a=i?.log?Object.keys(i.log).length:0;console.log(`[TCM] rebuildFullTrainingHistory: API returned ${a} raw log entries (before company-id filtering).`);
let o=I.importUserTrainingLog(i,e,t,r,n);console.log(`[TCM] Full history rebuild imported ${o} entries.`),b.set(I.nk(`recalc_rot_start`),`true`),this._refreshInFlight=!1,await this.refresh(),alert(`Full training history rebuilt — imported ${o} of ${a} fetched entries from the last 2 years.`)}catch(e){console.error(`[TCM] Full history rebuild FAILED:`,e),this._refreshInFlight=!1,alert(`Failed to rebuild history: `+(e?.msg||e?.message||String(e)))}
},_benchSelectedCat:`same`,_benchFetchError:null,startBenchmarkFetch:async function(e,t,n,r,i,a,o,s,c){let l=Math.max(1,Math.min(300,parseInt(o)||50)),u=Math.max(1,Math.min(l,parseInt(c)||l)),d=String(t?.ID||t?.id||``),f=t?.daily_income||0,p=t?.weekly_income||f*7,m=Math.max(10,Math.min(100,parseInt(I.getSettings().apiRateLimit)||60));$._benchFetchError=null,console.log(`[TCM Benchmark] Starting: typeInt=${e} category=${i} sameSize=${a} fetch=${l} ws=${s?u:0}`);
let h={typeInt:e,category:i,sameSize:!!a,myStars:n,myCapacity:r,myCompanyId:d,myWeeklyIncome:p,fetchCount:l,fetchWS:!!s,wsFetchCount:u,rate:m},g=e=>{if(X._currentTab!==`benchmark`)return;let t=document.getElementById(`tcm-bench-progress`);t&&(t.textContent=e)};try{let t={},n=null,r=I.getBenchmarkPartial();r&&r.filter===i&&r.sameSize===a&&r.typeInt===e&&(Object.assign(t,r.companyData||{}),n=r.jobId||null);
let o=null,c=0,l=0,d=0;$._benchFetching={done:0,total:0,category:i};for(let r=0;r<5e3;r++){let r=await w.call(`/v1/bench/step`,{...h,jobId:n,wantMeta:!o},{timeout:9e4});if(n=r.jobId,r.stage===`empty`){$._benchFetching=null,$._benchFetchError=`No companies found for this category. Try a different one or uncheck Same Size.`,I.clearBenchmarkPartial(),X._currentTab===`benchmark`&&X._renderTab(`benchmark`);
return}r.meta&&(o=r.meta);for(let[e,n]of Object.entries(r.data||{})){let r=t[e]=t[e]||{};for(let[e,t]of Object.entries(n||{}))r[e]={...r[e]||{},...t}}if(d+=r.wsFetched||0,c=r.total||c,l=r.done||l,$._benchFetching={done:l,total:c,category:i},I.saveBenchmarkPartial({typeInt:e,filter:i,sameSize:a,companyData:t,done:l,total:c,ts:Date.now(),jobId:n}),r.stage===`done`)break;let f=Math.ceil((r.next_in_ms||1e3)/1e3);
if(r.stage===`list`)g(`Loading company list… ${r.listed||0} companies found so far`);else{let e=Math.max(0,c-l),t=Math.ceil(e*(s?4:1)/m);g((s?`Fetching: ${l}/${c} companies loaded (${d} employee working stats fetched, top ${u} by income)`:`Fetching: ${l}/${c} companies loaded`)+(r.torn_rate_limited?` — Torn rate limit hit, pausing a minute`:` — next batch in ${f}s, est. ${t<1?`<1`:t} min left`)+`.`)}
await new Promise(e=>setTimeout(e,r.next_in_ms||1e3))}let f=new Set(Object.keys(t)),p={};for(let[e,t]of Object.entries(o?.companies||{}))f.has(String(e))&&(p[e]=t);if(I.saveBenchmarkCache({ts:Date.now(),typeInt:e,companies:p,companyData:t,filter:i,sameSize:a,fetchedCount:Object.keys(t).length,truncated:!!o?.truncated,totalAvailable:o?.totalAvailable||0,myRankFull:o?.myRankFull||0,totalCos:o?.totalCos||0}
),I.clearBenchmarkPartial(),$._benchFetching=null,X._currentTab===`benchmark`)X._renderTab(`benchmark`);else{let e=document.querySelector(`.tcm-tab[data-tab="benchmark"]`);e&&!e.innerHTML.includes(`✓`)&&(e.innerHTML+=` <span style="color:#4ade80;font-size:10px;">✓</span>`)}}catch(e){console.error(`[TCM Benchmark]`,e),$._benchFetching=null,$._benchFetchError=e?.msg||e?.message||`Unknown error`,X._currentTab===`benchmark`&&X._renderTab(`benchmark`)}
},async fetchRankingIfStale(e){if(!e)return;let t=I.getRankingCache();if(!(t&&Number(t.typeInt)===Number(e)&&Date.now()-(t.ts||0)<144e5&&(t._v||0)>=4))try{let t=((await w.call(`/v1/ranking`,{typeInt:e})).companies||[]).map(e=>({id:String(e.id||``),name:e.name||``,rating:e.rating||0,daily_income:e.daily_income||0,weekly_income:e.weekly_income||0,employees_capacity:e.employees_capacity||0,days_old:e.days_old||0}
));t.length&&(I.saveRankingCache({ts:Date.now(),typeInt:e,companies:t,_v:5}),I.set(`ranking_fetch_error`,null),X._currentTab===`overview`&&X.state&&X._renderTab(`overview`))}catch(e){console.warn(`[TCM] Ranking fetch failed:`,e),I.set(`ranking_fetch_error`,{msg:e?.msg||e?.message||String(e),code:e?.torn_code??null,ts:Date.now()}),X._currentTab===`overview`&&X.state&&X._renderTab(`overview`)}},init(){
X.init(),de.init(),I.trimStorage();let e=()=>{try{let e=b.get(I.nk(`state_cache`),null);if(e){let t=JSON.parse(e);t&&Date.now()-(t._cachedAt||0)<36e5&&!X.state&&(X.state=t)}}catch{}};C.ready().then(t=>{if(t===`active`){e();let t=document.getElementById(`tcm-wrap`),n=I.get(`state_cache`,null);t&&t.style.display!==`none`&&n?.snapshot&&Date.now()-(n._cachedAt||0)<864e5&&(!X.state||X.state._cachedAt)&&(X.render(n,
!0),X._setStatus(`Saved data, updating…`,`warn`))}else(t===`none`||t===`expired`||t===`banned`)&&(X.state=null,X._showLicenseDenied(t))}).catch(()=>{}),(()=>{let e=e=>(e||`0`).split(`.`).map(Number).reduce((e,t,n)=>e+t*1e3**(2-n),0);e(b.get(`TCM_update_pending_v`,``))<=e(p.VERSION)&&(b.set(`TCM_update_pending_v`,``),X._updateVersion=null),e(b.get(`TCM_update_available`,``))<=e(p.VERSION)&&b.set(`TCM_update_available`,``)}
)(),X._currentTab=`overview`;try{let e=JSON.parse(sessionStorage.getItem(`tcm_reopen`)||`null`);sessionStorage.removeItem(`tcm_reopen`),e?.tab&&e?.cat&&(X._currentTab=e.tab,X._currentCat=e.cat,document.querySelectorAll(`#tcm-wrap .tcm-cat`).forEach(t=>t.classList.toggle(`active`,t.dataset.cat===e.cat)))}catch{}let t=(()=>{let e=document.getElementById(`tcm-wrap`);return e&&e.style.display!==`none`}
)(),n=(()=>{try{let e=JSON.parse(b.get(I.nk(`state_cache`),`null`)||`null`);return!e||!e._cachedAt?!1:new Date(e._cachedAt).toISOString().slice(0,10)===new Date().toISOString().slice(0,10)}catch{return!1}})();t||window.location.href.includes(`companies.php`)?($._pendingLoad=!1,$.refresh().catch(e=>console.error(`[TCM] Initial load failed:`,e))):($._pendingLoad=!0,X._setStatus(`Click ⬡ to load dashboard`,`warn`),
n||($._warmupPromise=$.refresh(!0).catch(e=>console.error(`[TCM] Background warm-up load failed:`,e)).finally(()=>{$._warmupPromise=null}))),$._startCountdown(),$._startHourlyRefresh(),setTimeout(()=>$._fetchOthersDaily().catch(e=>console.warn(`[TCM] Daily fetch:`,e)),2e4),setInterval(()=>$._fetchOthersDaily().catch(e=>console.warn(`[TCM] Daily fetch:`,e)),6e4),I.migrateTrainDays(),X._noteStars(null),
$._startProxyAutoRefresh(),setTimeout(()=>{let e=b.get(`TCM_update_available`,``),t=e=>(e||`0`).split(`.`).map(Number).reduce((e,t,n)=>e+t*1e3**(2-n),0);e&&t(e)>t(p.VERSION)&&b.get(`TCM_update_dismissed_v`,``)!==e&&Ie(e);let n=b.get(`TCM_update_check_ts`,0);Date.now()-n>216e5&&(b.set(`TCM_update_check_ts`,Date.now()),Fe())},3e3)}},ge=/Android|iPhone|iPad|iPod|TornPDA/i.test(navigator.userAgent)||window.innerWidth<=520;
if(ge){let e=document.createElement(`style`);e.id=`tcm-mobile-style`,e.textContent=`
#tcm-wrap {
min-width: 260px;
max-width: calc(100vw - 4px) !important;
max-height: 85vh !important;
box-sizing: border-box !important;
font-size: 13px !important;
}
#tcm-body {
max-height: calc(85vh - 120px) !important;
overflow-y: auto !important;
-webkit-overflow-scrolling: touch;
padding: 10px !important;
}
#tcm-wrap .tcm-set-nav { top: -11px !important; }
.tcm-tab { font-size: 10px !important; padding: 5px 4px !important; }
.tcm-row .lbl, .tcm-row .val { font-size: 12px !important; }
.tcm-emp .emp-name { font-size: 13px !important; }
.tcm-emp .emp-sub { font-size: 11px !important; }
.tcm-rec .rec-title { font-size: 13px !important; }
.tcm-rec .rec-body { font-size: 12px !important; }
.tcm-btn { font-size: 11px !important; padding: 5px 9px !important; min-height: 32px; }
.tcm-input { font-size: 12px !important; min-height: 30px; }
.tcm-queue-item .q-name { font-size: 12px !important; }
.tcm-section-label { font-size: 11px !important; }
.tcm-card-header { font-size: 11px !important; }
select, select.tcm-input { font-size: 12px !important; min-height: 30px; }
table td, table th { font-size: 11px !important; padding: 4px 3px !important; }
#tcm-titlebar { height: 46px !important; }
.tcm-ctrl-btn { padding: 6px 10px !important; font-size: 13px !important; min-width: 32px; min-height: 32px; }
#tcm-resize-handle {
width: 100% !important;
height: 28px !important;
right: 0 !important;
bottom: 0 !important;
border-radius: 0 0 6px 6px !important;
}
#tcm-resize-corner {
width: 36px !important;
height: 36px !important;
}
`,document.head.appendChild(e),setTimeout(()=>{let e=document.getElementById(`tcm-launcher`);if(!e)return;let t=!1,n=!1,r=0,i=0,a=0,o=0;e.addEventListener(`touchstart`,s=>{t=!0,n=!1;let c=s.touches[0];r=c.clientX-e.offsetLeft,i=c.clientY-e.offsetTop,a=c.clientX,o=c.clientY,s.preventDefault()},{passive:!1}),e.addEventListener(`touchmove`,s=>{if(!t)return;let c=s.touches[0];if(Math.abs(c.clientX-a)<8&&Math.abs(c.clientY-o)<8){
s.preventDefault();return}n=!0;let l=Math.max(0,Math.min(window.innerWidth-p.ICON_SIZE-4,c.clientX-r)),u=Math.max(0,Math.min(window.innerHeight-p.ICON_SIZE-4,c.clientY-i));e.style.left=l+`px`,e.style.top=u+`px`,s.preventDefault()},{passive:!1}),e.addEventListener(`touchend`,r=>{if(t){if(t=!1,n){n=!1;let t=I.getSettings();t.iconX=parseInt(e.style.left),t.iconY=parseInt(e.style.top),t.iconYLocked=!0,
I.saveSettings(t)}else{r.preventDefault();let e=X.container;if(!e)return;if(e.style.display!==`none`){e.style.display=`none`;return}e.style.display=`flex`;let t=I.getSettings();t.minimized=!1,I.saveSettings(t),$._pendingLoad=!1,X.state&&X._renderTab(X._currentTab),$.refreshUntilGood()}}})},1e3)}function _e(){let e=`TCM_traincap_hidden_until`;function t(){let t=document.getElementById(`tcm-traincap-box`),
n=I.homeCo();if(!n||b.get(`TCM_traincap_box_off`,!1)||/companies\.php/.test(location.href)){t?.remove();return}let r=Date.now(),[i,a,o]=I.inCompany(n,()=>{let e=I.get(`train_bank`,null),t=I.nextResetAt();return[e,A(e,e?I.getTrainedInWindow(e.at,r).length:0,r,t),t]});if(!a||b.get(e,0)>=o){t?.remove();return}let s=t||document.createElement(`div`);s.id=`tcm-traincap-box`,Object.assign(s.style,{position:`fixed`,
bottom:`16px`,right:`16px`,zIndex:`999999`,background:`rgba(15,20,30,0.97)`,border:`1px solid rgba(245,158,11,0.6)`,borderRadius:`6px`,padding:`10px 14px`,maxWidth:`280px`,fontFamily:`Inter, sans-serif`,fontSize:`12px`,color:`#e5e7eb`,boxShadow:`0 4px 20px rgba(0,0,0,0.5)`,lineHeight:`1.5`}),s.innerHTML=`
<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px;">
<span style="color:#f59e0b;font-weight:700;">&#x26A0; ${a} train${a>1?`s`:``} will be lost at the reset</span>
<button id="tcm-traincap-hide" title="Hide until the next reset" style="background:none;border:none;color:#6b7280;cursor:pointer;font-size:14px;line-height:1;padding:0 0 0 8px;">&#x2715;</button>
</div>
Your company stores at most 20 trains. It had ${i.left}, and the reset adds ${i.gain}.
Use ${a} before ${new Date(o).toISOString().slice(11,16)} TCT.
<div style="margin-top:6px;"><a href="https://www.torn.com/companies.php?step=your&type=1#/option=employees" style="color:#4ade80;">Open Employees</a></div>`,t||document.body.appendChild(s),s.querySelector(`#tcm-traincap-hide`).addEventListener(`click`,()=>{b.set(e,o),s.remove()})}setTimeout(t,3e3),setInterval(t,3e5)}function ve(){if(!I.pageAllowed())return;let e=`TCM_inactive_banner_dismissed_until`;
function t(){let e=I.isHome()?X.state:I.inCompany(I.homeCo(),()=>I.get(`state_cache`,null));if(!e?.employees)return[];let t=I.inCompany(I.homeCo(),()=>I.getSettings().inactiveThreshold)??p.INACTIVE_WARN_DAYS;return Object.values(e.employees).filter(e=>e.position!==`Director`&&K.daysSince(e.last_action?.timestamp)>=t)}function n(t){if(document.getElementById(`tcm-inactive-banner`))return;let n=b.get(e,
0);if(Date.now()<n)return;let r=document.createElement(`div`);r.id=`tcm-inactive-banner`,Object.assign(r.style,{position:`fixed`,bottom:`16px`,left:`16px`,zIndex:`999999`,background:`rgba(15,20,30,0.97)`,border:`1px solid rgba(239,68,68,0.5)`,borderRadius:`6px`,padding:`10px 14px`,minWidth:`220px`,maxWidth:`300px`,fontFamily:`Inter, sans-serif`,fontSize:`12px`,color:`#e5e7eb`,boxShadow:`0 4px 20px rgba(0,0,0,0.5)`,
lineHeight:`1.5`});let i=t.slice(0,5).map(e=>{let t=Math.floor(K.daysSince(e.last_action?.timestamp));return`<span style="color:#ef4444;">${e.name}</span> <span style="color:#6b7280;">(${t}d)</span>`}).join(`<br>`),a=t.length>5?`<div style="color:#6b7280;margin-top:3px;">+${t.length-5} more</div>`:``;r.innerHTML=`
<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
<span style="color:#ef4444;font-weight:700;font-size:12px;">⚠ Inactive Employee${t.length>1?`s`:``}</span>
<button id="tcm-inactive-dismiss" style="background:none;border:none;color:#6b7280;cursor:pointer;font-size:14px;line-height:1;padding:0 0 0 8px;">✕</button>
</div>
${i}${a}
<div style="font-size:10px;color:#4b5563;margin-top:6px;">Won't show again for 24h after dismiss</div>
`,document.body.appendChild(r),document.getElementById(`tcm-inactive-dismiss`)?.addEventListener(`click`,()=>{b.set(e,Date.now()+864e5),r.remove()}),setTimeout(()=>{r.isConnected&&(r.style.opacity=`0.4`)},12e3)}function r(){let e=t();e.length>0&&n(e)}setTimeout(r,5e3),setInterval(r,3e5)}C.whenActive(()=>{let e=()=>{X._showWelcome()||X._showWhatsNew()};X._showGiftFrom(e)||e(),X._checkGifts(!1)}),C.whenActive(()=>X._checkKeyAccess()),
C.whenActive(ve),C.whenActive(_e),/\/item\.php/.test(location.pathname)&&O(document,location.search,()=>C.info?.pay),C.whenActive(()=>T.start());function ye(e){let t=`[id^="tcm-"], [class*="tcm-"]`,n=e=>e.nodeType===1&&!!e.matches?.(t);return e.every(e=>{if((e.target.nodeType===1?e.target:e.target.parentElement)?.closest?.(t))return!0;let r=[...e.addedNodes,...e.removedNodes];return r.length>0&&r.every(n)}
)}function Se(){if(!window.location.href.includes(`companies.php`))return;let e=`TCM_wd_presets`,t=`TCM_dep_presets`,n=[5e6,1e7,25e6,5e7,1e8,25e7],r=()=>{try{return JSON.parse(b.get(e,`null`))||n}catch{return n}},i=t=>b.set(e,JSON.stringify(t)),a=()=>{try{return JSON.parse(b.get(t,`null`))||n}catch{return n}},o=e=>b.set(t,JSON.stringify(e)),s=e=>e>=1e9?`${(e/1e9).toFixed(2)}B`:e>=1e6?`${e/1e6%1==0?e/1e6:(e/1e6).toFixed(1)}M`:`${(e/1e3).toFixed(0)}K`;
function c(){return document.querySelector(`.withdraw input[type="text"], .withdraw input[type="number"], .funds-content .withdraw input, .option-tab .funds input[type="text"], .option-tab .funds input[type="number"], .company-funds-wrap input, .funds-content input, .m-top10 input[type="text"], input[name="amount"]`)}function l(){let e=c(),t=document.querySelector(`.deposit input[type="text"], .deposit input[type="number"], .send input[type="text"], .send input[type="number"], .funds-in input, .pay input[type="text"]`);
return t&&t!==e?t:null}function u(e){if(!e)return null;let t=e.closest(`.deposit, .send, .funds-in, .pay, form, .option-tab`)||e.parentElement;if(!t)return null;let n=Array.from((t.parentElement||t).querySelectorAll(`button, input[type="submit"]`)),r=n.find(e=>/deposit|send|pay/i.test(e.textContent+(e.getAttribute(`onclick`)||``)));if(r)return r;let i=e.getBoundingClientRect();return n.find(t=>{let n=t.getBoundingClientRect();
return Math.abs(n.top-i.top)<120&&t!==e})||null}function d(e){if(!e)return null;let t=e.closest(`.withdraw, [class*="withdraw"], form, .option-tab`)||e.parentElement;if(!t)return null;let n=Array.from((t.parentElement||t).querySelectorAll(`button, input[type="submit"]`)),r=n.find(e=>/withdraw/i.test(e.textContent+(e.getAttribute(`onclick`)||``)));if(r)return r;let i=e.getBoundingClientRect();return n.find(t=>{
let n=t.getBoundingClientRect();return Math.abs(n.top-i.top)<120&&t!==e})||null}function f(e,t){e||=r,t||=i,document.getElementById(`tcm-wd-modal`)?.remove();let n=[...e()],a=document.createElement(`div`);a.id=`tcm-wd-modal`,Object.assign(a.style,{position:`fixed`,top:`50%`,left:`50%`,transform:`translate(-50%,-50%)`,background:`#0d1117`,border:`1px solid #374151`,borderRadius:`8px`,padding:`18px`,
zIndex:`2147483646`,minWidth:`270px`,fontFamily:`Inter,sans-serif`,color:`#e5e7eb`,boxShadow:`0 8px 32px rgba(0,0,0,0.85)`});function o(){a.innerHTML=`
<div style="font-weight:700;color:#4ade80;font-size:13px;margin-bottom:10px;">⚙ Withdrawal Presets</div>
<div id="tcm-wd-rows" style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px;">
${n.map((e,t)=>`
<div style="display:flex;gap:5px;">
<input data-i="${t}" type="text" value="${e.toLocaleString(`en-US`)}"
style="flex:1;background:#111827;border:1px solid #374151;border-radius:4px;
color:#e5e7eb;padding:4px 8px;font-size:12px;" placeholder="e.g. 25,000,000"/>
<button data-rm="${t}" type="button"
style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);
color:#ef4444;border-radius:4px;padding:3px 8px;cursor:pointer;font-size:11px;">✕</button>
</div>`).join(``)}
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;">
<button id="tcm-wd-add" type="button"
style="background:rgba(74,222,128,0.1);border:1px solid rgba(74,222,128,0.3);
color:#4ade80;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:12px;">+ Add</button>
<button id="tcm-wd-save" type="button"
style="background:rgba(74,222,128,0.15);border:1px solid rgba(74,222,128,0.4);
color:#4ade80;border-radius:4px;padding:4px 12px;cursor:pointer;font-size:12px;font-weight:700;">Save</button>
<button id="tcm-wd-cancel" type="button"
style="background:none;border:1px solid #374151;color:#6b7280;
border-radius:4px;padding:4px 10px;cursor:pointer;font-size:12px;">Cancel</button>
</div>`,a.querySelectorAll(`input[data-i]`).forEach(e=>{e.addEventListener(`input`,()=>{let t=e.value.replace(/[^0-9]/g,``),n=e.selectionStart,r=e.value.length;e.value=t?Number(t).toLocaleString(`en-US`):``;let i=e.value.length-r;e.setSelectionRange(n+i,n+i)})}),a.querySelectorAll(`[data-rm]`).forEach(e=>e.addEventListener(`click`,()=>{a.querySelectorAll(`input[data-i]`).forEach(e=>{let t=+e.dataset.i,
r=parseInt((e.value||``).replace(/,/g,``))||0;t<n.length&&(n[t]=r)}),n.splice(+e.dataset.rm,1),o()})),a.querySelector(`#tcm-wd-add`)?.addEventListener(`click`,()=>{a.querySelectorAll(`input[data-i]`).forEach(e=>{let t=+e.dataset.i,r=parseInt((e.value||``).replace(/,/g,``))||0;t<n.length&&(n[t]=r)}),n.push(0),o()}),a.querySelector(`#tcm-wd-save`)?.addEventListener(`click`,()=>{let e=[...a.querySelectorAll(`input[data-i]`)].map(e=>parseInt(e.value.replace(/,/g,``))||0).filter(e=>e>0).sort((e,
t)=>e-t);t(e),a.remove(),document.getElementById(`tcm-wd-wrap`)?.remove(),document.getElementById(`tcm-dep-wrap`)?.remove(),setTimeout(p,100)}),a.querySelector(`#tcm-wd-cancel`)?.addEventListener(`click`,()=>a.remove())}o(),document.body.appendChild(a),setTimeout(()=>{let e=n=>{a.contains(n.target)||(a.remove(),document.removeEventListener(`mousedown`,e,!0),document.removeEventListener(`keydown`,t))}
,t=n=>{n.key===`Escape`&&(a.remove(),document.removeEventListener(`mousedown`,e,!0),document.removeEventListener(`keydown`,t))};document.addEventListener(`mousedown`,e,!0),document.addEventListener(`keydown`,t)},50)}function p(){if(I.getSettings().fundsPresets!==!0){document.getElementById(`tcm-wd-wrap`)?.remove(),document.getElementById(`tcm-dep-wrap`)?.remove();return}if(document.getElementById(`tcm-wd-wrap`)||!(window.location.hash||``).includes(`option=funds`))return;
let e=c();if(!e)return;let t=document.createElement(`div`);t.id=`tcm-wd-wrap`,Object.assign(t.style,{display:`flex`,flexWrap:`wrap`,gap:ge?`6px`:`5px`,margin:ge?`8px 0 6px`:`6px 0 4px`,alignItems:`center`,maxWidth:`100%`,width:`100%`,boxSizing:`border-box`,flexBasis:`100%`,clear:`both`}),r().forEach(n=>{let r=document.createElement(`button`);r.type=`button`,r.textContent=s(n),r.title=`Set to $${n.toLocaleString()}`,
Object.assign(r.style,{background:`rgba(74,222,128,0.12)`,color:`#4ade80`,border:`1px solid rgba(74,222,128,0.35)`,borderRadius:`4px`,padding:ge?`8px 12px`:`4px 10px`,cursor:`pointer`,fontSize:ge?`13px`:`12px`,fontWeight:`700`,fontFamily:`Inter,sans-serif`,minHeight:ge?`38px`:`auto`,boxSizing:`border-box`,touchAction:`manipulation`}),r.addEventListener(`click`,()=>{let t=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,`value`)?.set;
t?t.call(e,String(n)):e.value=String(n),e.dispatchEvent(new Event(`input`,{bubbles:!0})),e.dispatchEvent(new Event(`change`,{bubbles:!0})),e.focus();let r=d(e);r&&setTimeout(()=>r.click(),80)}),t.appendChild(r)});let n=document.createElement(`button`);n.type=`button`,n.textContent=`⚙`,n.title=`Configure presets`,Object.assign(n.style,{background:`rgba(96,165,250,0.1)`,color:`#60a5fa`,border:`1px solid rgba(96,165,250,0.3)`,
borderRadius:`4px`,padding:`4px 8px`,cursor:`pointer`,fontSize:`13px`}),n.addEventListener(`click`,()=>f()),t.appendChild(n);let i=e.closest(`.option-tab, .funds-wrap, .funds, .m-top10`)||e.parentElement;if((i?.parentElement||e.parentElement)?.insertBefore(t,(i||e).nextSibling),document.getElementById(`tcm-dep-wrap`))return;let p=l();if(!p)return;let m=document.createElement(`div`);m.id=`tcm-dep-wrap`,
Object.assign(m.style,{display:`flex`,flexWrap:`wrap`,gap:ge?`6px`:`5px`,margin:ge?`8px 0 6px`:`6px 0 4px`,alignItems:`center`,maxWidth:`100%`,width:`100%`,boxSizing:`border-box`,flexBasis:`100%`,clear:`both`}),a().forEach(e=>{let t=document.createElement(`button`);t.type=`button`,t.textContent=s(e),t.title=`Deposit $${e.toLocaleString()}`,Object.assign(t.style,{background:`rgba(96,165,250,0.12)`,color:`#60a5fa`,
border:`1px solid rgba(96,165,250,0.35)`,borderRadius:`4px`,padding:ge?`8px 12px`:`4px 10px`,cursor:`pointer`,fontSize:ge?`13px`:`12px`,fontWeight:`700`,fontFamily:`Inter,sans-serif`,minHeight:ge?`38px`:`auto`,boxSizing:`border-box`,touchAction:`manipulation`}),t.addEventListener(`click`,()=>{let t=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,`value`)?.set;t?t.call(p,String(e)):p.value=String(e),
p.dispatchEvent(new Event(`input`,{bubbles:!0})),p.dispatchEvent(new Event(`change`,{bubbles:!0})),p.focus();let n=u(p);n&&setTimeout(()=>n.click(),80)}),m.appendChild(t)});let h=document.createElement(`span`);h.textContent=`↑ Deposit:`,Object.assign(h.style,{fontSize:`11px`,color:`#60a5fa`,fontWeight:`700`,fontFamily:`Inter,sans-serif`,marginRight:`2px`}),m.insertBefore(h,m.firstChild);let g=document.createElement(`button`);
g.type=`button`,g.textContent=`⚙`,g.title=`Configure presets`,Object.assign(g.style,{background:`rgba(96,165,250,0.1)`,color:`#60a5fa`,border:`1px solid rgba(96,165,250,0.3)`,borderRadius:`4px`,padding:`4px 8px`,cursor:`pointer`,fontSize:`13px`}),g.addEventListener(`click`,()=>f(a,o)),m.appendChild(g),t.insertAdjacentElement(`afterend`,m)}let m=new MutationObserver(e=>{ye(e)||(clearTimeout(m._t),m._t=setTimeout(()=>{
let e=window.location.hash||``;e.includes(`jobpoints`)||e.includes(`job-points`)?document.getElementById(`tcm-wd-wrap`)?.remove():document.getElementById(`tcm-wd-wrap`)||p()},400))});m.observe(document.body,{childList:!0,subtree:!0}),window.addEventListener(`hashchange`,()=>{document.getElementById(`tcm-wd-wrap`)?.remove(),document.getElementById(`tcm-dep-wrap`)?.remove(),document.getElementById(`tcm-wd-modal`)?.remove(),
(window.location.hash||``).includes(`option=funds`)&&(setTimeout(p,600),setTimeout(p,1500))}),window.addEventListener(`tcm-settings-changed`,p),setTimeout(p,800)}C.whenActive(Se);function Ce(){if(!I.pageAllowed())return;let e=`TCM_low_stock_banner_dismissed_until`;function t(){if(document.getElementById(`tcm-low-stock-banner`)||Date.now()<b.get(e,0))return;let t;try{t=JSON.parse(b.get(I.inCompany(I.homeCo(),
()=>I.lsk(`TCM_low_stock_cache`)),`null`))}catch{return}if(!t||!Array.isArray(t.items)||!t.items.length||Date.now()-(t.ts||0)>108e5)return;let n=document.createElement(`div`);n.id=`tcm-low-stock-banner`,Object.assign(n.style,{position:`fixed`,bottom:`20px`,right:`16px`,zIndex:`2147483641`,background:`linear-gradient(180deg,#130808 0%,#0d1117 100%)`,border:`2px solid rgba(239,68,68,0.65)`,borderRadius:`8px`,
padding:`12px 16px`,maxWidth:`310px`,minWidth:`220px`,fontFamily:`Inter, sans-serif`,fontSize:`12px`,color:`#e5e7eb`,boxShadow:`0 6px 28px rgba(0,0,0,0.8), 0 0 0 1px rgba(239,68,68,0.12)`,lineHeight:`1.55`,animation:`tcm-slide-in 0.25s ease`});let r=I.getSettings().lowStockThresholdDays??1;n.innerHTML=`
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
<span style="color:#ef4444;font-weight:800;font-size:13px;letter-spacing:0.02em;">⚠ LOW STOCK</span>
<button id="tcm-ls-dismiss" type="button"
style="background:none;border:none;color:#6b7280;cursor:pointer;
font-size:16px;line-height:1;padding:0 0 0 10px;flex-shrink:0;">✕</button>
</div>
<div style="margin-bottom:8px;">${t.items.map(e=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:3px 0;border-bottom:1px solid rgba(239,68,68,0.1);"><span style="color:#fca5a5;font-weight:700;">${e.name}</span><span style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#ef4444;font-weight:700;">${e.daysLeft<.1?`&lt;0.1`:e.daysLeft.toFixed(1)}d</span></div>`).join(``)}</div>
<div style="font-size:10px;color:#4b5563;border-top:1px solid rgba(239,68,68,0.1);padding-top:6px;">
Less than ${r} day${r===1?``:`s`} of stock remaining · Dismiss hides for 24h
</div>`,document.body.appendChild(n),document.getElementById(`tcm-ls-dismiss`)?.addEventListener(`click`,()=>{b.set(e,Date.now()+864e5),n.style.transition=`opacity 0.3s`,n.style.opacity=`0`,setTimeout(()=>n.remove(),350)}),setTimeout(()=>{n.isConnected&&(n.style.transition=`opacity 1.5s`,n.style.opacity=`0.35`)},3e4)}setTimeout(t,3500),setInterval(t,3e5)}C.whenActive(Ce);function we(){if(!window.location.href.includes(`companies.php`))return;
function e(){if(b.get(`TCM_highlights_hidden`,!1)){document.querySelectorAll(`[data-tcm-flagged]`).forEach(e=>{e.hasAttribute(`data-tcm-next-row`)||(e.style.outline=``,e.style.outlineOffset=``,e.querySelector(`.tcm-flag-badge`)?.remove())});return}let e=X.state;if(!e?.employees)return;let t=I.getSettings(),n=t.inactiveThreshold??p.INACTIVE_WARN_DAYS,r=Math.abs(t.addictionThreshold??5);document.querySelectorAll(`#employees li[data-user]`).forEach(t=>{
let i=t.getAttribute(`data-user`);if(!i)return;let a=e.employees[i];if(!a||a.position===`Director`)return;let o=K.daysSince(a.last_action?.timestamp),s=a.effectiveness?.addiction||0,c=o>=n,l=s<=-r;if(c||l){t.getAttribute(`data-tcm-flagged`)===`1`&&t.style.outline||(t.setAttribute(`data-tcm-flagged`,`1`),t.style.outline=`2px solid rgba(239,68,68,0.6)`,t.style.outlineOffset=`-2px`,t.style.borderRadius=`3px`);
let e=[];c&&e.push(`${Math.floor(o)}d inactive`),l&&e.push(`addiction ${s}`);let n=`⚠ `+e.join(` · `),r=t.querySelector(`.tcm-flag-badge`);if(r&&r.textContent!==n&&(r.textContent=n),!r){let e=document.createElement(`span`);e.className=`tcm-flag-badge`,e.textContent=n,Object.assign(e.style,{position:`absolute`,top:`2px`,right:`6px`,background:`rgba(239,68,68,0.85)`,color:`#fff`,fontSize:`10px`,fontWeight:`700`,
padding:`1px 5px`,borderRadius:`3px`,fontFamily:`Inter, sans-serif`,pointerEvents:`none`,zIndex:`10`}),t.style.position=`relative`,t.appendChild(e)}}else(t.hasAttribute(`data-tcm-flagged`)||t.querySelector(`.tcm-flag-badge`))&&(t.removeAttribute(`data-tcm-flagged`),!t.hasAttribute(`data-tcm-next-row`)&&!t.hasAttribute(`data-tcm-ps-sel`)&&(t.style.outline=``,t.style.outlineOffset=``),t.querySelector(`.tcm-flag-badge`)?.remove())}
)}let t=new MutationObserver(n=>{ye(n)||(clearTimeout(t._t2),t._t2=setTimeout(e,400))});t.observe(document.body,{childList:!0,subtree:!0}),window.addEventListener(`tcm-settings-changed`,e),setTimeout(e,2e3),setInterval(e,3e4)}C.whenActive(we),C.whenActive(ke),C.whenActive(Oe);function Oe(){if(!window.location.pathname.includes(`joblist.php`))return;let e=`tcm-copy-roster-bar`,t={busy:!1,msg:``,err:!1}
,n=()=>{let e=window.location.hash||``,t=/[#&?]ID=(\d+)/.exec(e);return/p=corpinfo/.test(e)&&t?t[1]:null},r=()=>!!X.state?.typeName&&!(I.getIsDirector()===!1&&!I.getCompanyKey());function i(){let t=Array.from(document.querySelectorAll(`div, span, h3, h4, p`)).filter(t=>!t.closest(`#`+e)&&/^\s*Details of\s/.test(t.textContent||``)&&(t.textContent||``).length<200);return t.find(e=>e.childElementCount===0)||t[t.length-1]||null}
function a(e,n){let r=I.getRosterSources(),i=r[n],a;if(t.busy||t.msg)a=t.msg;else if(i){let e=Object.values(i.employees||{}),t=Math.round((Date.now()-(i.ts||0))/6e4);a=`Saved ${t<60?t+`m ago`:t<2880?Math.round(t/60)+`h ago`:Math.round(t/1440)+`d ago`} · ${e.length} employees · ${e.filter(e=>e.workingStats).length} with working stats · ${Object.keys(r).length}/20 saved`}else a=`Not copied yet · ${Object.keys(r).length}/20 saved`;
e.textContent=``;let o=document.createElement(`button`);o.type=`button`,o.dataset.cr=`go`,o.disabled=t.busy,o.textContent=i?`↻ Update Roster`:`📋 Copy Roster`,o.style.cssText=`border:1px solid rgba(74,222,128,.4);background:rgba(74,222,128,.1);color:#4ade80;border-radius:4px;padding:5px 12px;cursor:pointer;font-size:12px;font-weight:700;font-family:Inter,sans-serif;`;let s=document.createElement(`span`);
s.textContent=a,s.style.cssText=`font-size:11px;color:`+(t.err?`#f87171`:`#9ca3af`)+`;`,e.appendChild(o),e.appendChild(s)}function o(){let o=n(),c=document.getElementById(e),l=o?i():null,u=X.state?.typeName;if(!(o&&l&&r()&&u&&(l.textContent||``).trim().endsWith(` - `+u)&&String(X.state?.profile?.ID||``)!==o)){c?.remove();return}c&&c.dataset.corp===o&&c.previousElementSibling===l||(c?.remove(),c=document.createElement(`div`),
c.id=e,c.dataset.corp=o,c.style.cssText=`display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0;padding:8px 12px;background:#0d1117;border:1px solid #1f2937;border-radius:6px;font-family:Inter,sans-serif;`,c.addEventListener(`click`,e=>{e.target.closest(`[data-cr="go"]`)&&s()}),l.insertAdjacentElement(`afterend`,c),c.dataset.sig=``);let d=I.getRosterSources()[o],f=[o,t.busy,t.msg,t.err,
d?.ts||0,Object.keys(I.getRosterSources()).length].join(`|`);c.dataset.sig!==f&&(c.dataset.sig=f,a(c,o))}async function s(){let e=n();if(e&&!t.busy){t.busy=!0,t.err=!1,t.msg=`Fetching roster…`,o();try{await G.copyCompanyRoster(e,{onProgress:(e,n)=>{t.msg=`Fetching working stats ${e}/${n}…`,o()}}),t.msg=``}catch(e){t.msg=e?.userMsg||G._errorMsg(e?.code,e?.msg||e?.message),t.err=!0}t.busy=!1,o()}}window.addEventListener(`hashchange`,
()=>{t.msg=``,t.err=!1,o()});let c=new MutationObserver(t=>{t.every(t=>(t.target.nodeType===1?t.target:t.target.parentElement)?.closest(`#`+e))||(clearTimeout(c._t),c._t=setTimeout(o,400))});c.observe(document.body,{childList:!0,subtree:!0}),setTimeout(o,1500),setInterval(o,4e3)}function ke(){if(!window.location.href.includes(`companies.php`))return;let n=`tcm-emp-apply-bar`,r={roster:null,cat:null,
orig:{},pickerOpen:!1,avail:{},status:``,statusErr:!1,saved:[],srcSel:new Set,origPay:{},autoDone:!1,payTargets:null,backupOpen:!1,viewSrc:null,previewOpen:!1},i=()=>Array.from(document.querySelectorAll(`#employees ul.employee-list > li[data-user]`)),a=e=>`$`+Math.round(e).toLocaleString(`en-US`),o=e=>String(e).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),s=()=>parseInt(X.state?.profile?.rating||0)||0,
c=e=>{let t=s();if(typeof e==`string`&&e.startsWith(`backup:`)){let t=I.getRosterBackups().find(t=>t.id===e.slice(7));return`↩ Restore `+(t?new Date(t.ts).toLocaleString():``)}if(Array.isArray(e)){let t=e.map(e=>String(I.getRosterSources()[String(e)]?.name||e).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]));return`📋 `+(t.length>2?t.length+` companies`:t.join(` + `))}return e===`same`?`${t}★ Same`:e===`above`?`${t+1}–${Math.min(t+3,
10)}★`:`${Math.min(8,t+4)}–10★ Top`},l=(e,t)=>{r.status=e||``,r.statusErr=!!t},u=e=>X.state?.employees?.[e]?.name||e,d=e=>{let t=e.querySelector(`.update`);t&&(t.classList.remove(`d-hidden`,`t-hide`),t.classList.add(`t-show`))};function f(e){return e.status===`no_cache`?{error:`No cached benchmark for that range.`}:e.status===`no_ws`?{error:`That cache has no working-stats data. Reload it with "Fetch working stats" on.`}
:e.status===`no_emps`?{error:`No employees in SCM state.`}:e.status===`pending`?{error:`Building the plan on the SCM server…`}:e.status===`error`?{error:`SCM server: `+(e.error?.msg||`request failed`)}:e}function p(e){return f(J.fromBenchmark(X.state,e))}oe.onUpdate(()=>{document.getElementById(n)&&(N(),z())});function m(e){let t=p(e);return t.error?`<div class="tcm-ea-note err" style="margin:4px 0 8px 56px;">`+o(t.error)+`</div>`:`<div class="tcm-ea-plan">`+X._tabPositionAdvisor(X.state,
t)+`</div>`}function h(e){let t={},n={},a={};i().forEach(e=>{let i=e.getAttribute(`data-user`),o=e.querySelector(`select.employee-rank`),s=e.querySelector(`input.employee-input-pay[type="hidden"]`);if(!o)return;let c=r.orig[i]===void 0?o.value:r.orig[i],l=Array.from(o.options).find(e=>e.value===c);t[i]=l?l.textContent.trim():null;let d=r.origPay[i]===void 0?s?parseInt(String(s.value).replace(/[^0-9]/g,``))||0:null:r.origPay[i];
d!==null&&(n[i]=d),a[i]=u(i)});let o={id:`bk`+Date.now(),ts:Date.now(),label:e||`Manual backup`,companyId:String(X.state?.profile?.ID||``),positions:t,pay:n,names:a};return I.saveRosterBackup(o),o}function g(){r.autoDone||Object.keys(r.orig).length||Object.keys(r.origPay).length||(h(`Auto (before changes)`),r.autoDone=!0)}function _(e){let t=I.getRosterBackups().find(t=>t.id===e);if(!t){l(`Backup not found.`,
!0);return}let n=new Map;Object.entries(t.positions||{}).forEach(([e,t])=>{t&&n.set(e,{posName:t})}),r.roster={positions:Y.positions(X.state?.typeName)||{},roster:n,companies:0},r.cat=`backup:`+e,r.payTargets=t.pay||{},r.backupOpen=!1,r.pickerOpen=!1;let a=new Set(i().map(e=>e.getAttribute(`data-user`))),o=Object.keys(t.positions||{}).filter(e=>!a.has(e)).length,s=E().filter(e=>e.cur!==e.target).length;
l(`Restore plan: ${x().length} position + ${s} pay changes${o?` (${o} no longer employed, skipped)`:``}.`)}function v(e){l(`Building the plan on the SCM server…`),J.fromBenchmarkAsync(X.state,e).then(t=>{let n=f(t);if(n.error){l(n.error,!0),N(),z();return}r.roster=n,r.cat=e,r.pickerOpen=!1,r.previewOpen=!0;let i=x().length;l(i?`Plan built from ${c(e)}: ${i} move${i===1?``:`s`} needed.`:`Plan built. Roster already matches.`),
console.log(`[TCM apply] roster plan`,c(e),Array.from(n.roster.entries()).map(([e,t])=>u(e)+` → `+t.posName)),N(),z()})}async function y(e){l(`Re-fetching `+(I.getRosterSources()[e]?.name||e)+`…`),N();try{await G.copyCompanyRoster(e,{force:!0,onProgress:(e,t)=>{l(`Re-fetching working stats ${e}/${t}…`),N()}}),l(`Re-fetched.`)}catch(e){l(e?.userMsg||G._errorMsg(e?.code,e?.msg||e?.message),!0)}A(),N()}
function b(e,t,n){let r=t.toLowerCase();for(let t of e.options)if(t.textContent.trim().toLowerCase()===r)return t.value;for(let t of e.options){let e=t.textContent.trim();if((q.resolve(e,n)?.key||``).toLowerCase()===r)return t.value}return null}function x(){if(!r.roster)return[];let e=[];return i().forEach(t=>{let n=t.getAttribute(`data-user`),i=r.roster.roster.get(n),a=t.querySelector(`select.employee-rank`);
if(!i||!a)return;let o=b(a,i.posName,r.roster.positions);o&&a.value!==o&&e.push({id:n,li:t,sel:a,tv:o,posName:i.posName})}),e}function S(e){let t={};i().forEach(e=>{let n=e.querySelector(`select.employee-rank`)?.value;n&&(t[n]=(t[n]||0)+1)});let n=e=>!!r.roster.positions[e.posName]?.special;return e.find(e=>!n(e)||!t[e.tv])||e[0]}function C(e,t,n){t.value=n,t.dispatchEvent(new Event(`change`,{bubbles:!0}
));let r=e.querySelector(`.ui-selectmenu-status`),i=t.options[t.selectedIndex];r&&i&&(r.textContent=i.textContent.trim()),d(e)}function w(){return i().map(e=>({id:e.getAttribute(`data-user`),cur:parseInt(String(e.querySelector(`input.employee-input-pay[type="hidden"]`)?.value||``).replace(/[^0-9]/g,``))||0}))}function T(){let e=I.get(`inactive_pay`,{});if(r.inactDirty)return e;let t=re(w(),e);return JSON.stringify(t)!==JSON.stringify(e)&&I.set(`inactive_pay`,
t),t}function E(){let t=I.get(`inactive_pay`,{});if(r.payTargets){let e=[];return i().forEach(n=>{let i=n.getAttribute(`data-user`);if(t[i]!=null)return;let a=n.querySelector(`input.employee-input-pay[type="text"]`),o=n.querySelector(`input.employee-input-pay[type="hidden"]`);r.payTargets[i]!=null&&a&&o&&e.push({id:i,li:n,vis:a,hid:o,cur:parseInt(String(o.value).replace(/[^0-9]/g,``))||0,target:Math.round(r.payTargets[i]),
mult:null,merits:null,hi:null})}),e}let n=X.state?.employees||{},a=I.getWageMultipliers(),o=I.getWageExcluded(),s=parseFloat(I.get(`global_wage_mult`,1))||1;Number(I.get(`merit_salary_rate`,0));let c=I.getSalaryCustom(),l=[];return i().forEach(r=>{let i=r.getAttribute(`data-user`),u=n[i];if(!u||u.position===`Director`||t[i]!=null)return;let d=r.querySelector(`input.employee-input-pay[type="text"]`),
f=r.querySelector(`input.employee-input-pay[type="hidden"]`);if(!d||!f)return;let p=parseInt(String(f.value).replace(/[^0-9]/g,``))||0;if(c[i]!=null){l.push({id:i,li:r,vis:d,hid:f,cur:p,target:Math.round(c[i]),mult:null,merits:null,hi:null,custom:!0});return}if(o.includes(i))return;let m=Math.max(u.manual_labor||0,u.intelligence||0,u.endurance||0);if(!m)return;let h=a[i]!==void 0&&a[i]!==null?Number(a[i]):s,
g=u.effectiveness?.merits||0,_=I.empMeritRate(i),v=e(Math.round(m*h+g*_),I.getMaxSalary());l.push({id:i,li:r,vis:d,hid:f,cur:p,target:v,mult:h,merits:g,hi:m,rate:_})}),l}function D(e,t){let n=document.querySelector(`#employees li[data-user="${e}"]`),i=n?.querySelector(`input.employee-input-pay[type="text"]`),o=n?.querySelector(`input.employee-input-pay[type="hidden"]`);if(!i||!o){l(`Pay field not found for `+u(e)+` — reload the Employees tab.`,
!0);return}let s=parseInt(String(o.value).replace(/[^0-9]/g,``))||0;s===t?l(`${u(e)} already paid ${a(t)}.`):(g(),e in r.origPay||(r.origPay[e]=s),O({li:n,vis:i,hid:o,target:t}),setTimeout(()=>{let i=n.querySelector(`.update`),o=i?.querySelector(`button`);o&&i.classList.contains(`t-show`)&&!i.classList.contains(`d-hidden`)?(o.click(),delete r.origPay[e],l(`${u(e)}: ${a(s)} → ${a(t)} sent.`)):l(`${u(e)}: pay set to ${a(t)} — press Submit Changes to save.`),
N(),z()},400))}function O(e){let t=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,`value`)?.set,n=(e,n)=>{t?t.call(e,n):e.value=n};n(e.vis,e.target.toLocaleString(`en-US`)),e.vis.dispatchEvent(new Event(`input`,{bubbles:!0})),e.vis.dispatchEvent(new Event(`keyup`,{bubbles:!0})),e.vis.dispatchEvent(new Event(`change`,{bubbles:!0})),n(e.hid,String(e.target)),e.hid.dispatchEvent(new Event(`change`,
{bubbles:!0})),d(e.li)}function k(){let e=document.querySelector(`#employees .submit-changes button.torn-btn`);e?(console.log(`[TCM apply] clicking Submit Changes`),r.orig={},r.origPay={},r.autoDone=!1,r.inactDirty=null,String(r.cat).startsWith(`backup:`)&&(r.roster=null,r.cat=null,r.payTargets=null),e.click(),l(`Submit Changes clicked — check Torn's confirmation message above the list.`),setTimeout(()=>{
V(),N(),z()},1500)):l(`Submit Changes button not found — reload the Employees tab.`,!0)}function A(){r.saved=Object.values(I.getRosterSources()||{}).filter(e=>String(e.typeInt)===String(X.state?.typeInt)).sort((e,t)=>(t.ts||0)-(e.ts||0)),[`same`,`above`,`top`].forEach(e=>{let t=J.benchInputs(X.state,e);r.avail[e]={ok:t.status===`ok`,n:t.companies||0,age:t.cache?.ts?Math.round((Date.now()-t.cache.ts)/6e4):null,
why:t.status===`no_cache`?`not loaded`:t.status===`no_ws`?`no working stats`:``}})}function j(){return[x().length,E().map(e=>e.cur+`:`+e.target).join(`,`),+!!r.roster].join(`#`)}function M(e,t){if(e._tcmHtml===t)return;let n=document.activeElement;n&&e.contains(n)&&/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)?e._tcmPending=!0:(e._tcmPending=!1,e._tcmHtml=t,e.innerHTML=t)}function N(){let e=document.getElementById(n);
if(!e)return;if(!X.state?.employees||!X.state?.typeName){M(e,`<span class="tcm-ea-note">SCM data not loaded yet — wait for the SCM panel to finish loading.</span>`);return}e.dataset.sig=j();let t=I.empPageOn(`roster`),l=I.empPageOn(`backup`),u=I.empPageOn(`salary`),d=t?x():[],f=E(),p=f.filter(e=>e.cur!==e.target),h=parseFloat(I.get(`global_wage_mult`,1))||1,g=Number(I.get(`merit_salary_rate`,0))||0,
_=f.reduce((e,t)=>e+t.cur,0),v=f.reduce((e,t)=>e+t.target,0),y=``;t&&(y+=`<div class="tcm-ea-row tcm-ea-sec"><span class="tcm-ea-t">Roster</span>`,y+=`<button type="button" class="tcm-ea-btn" data-act="roster-pick">📋 Build Roster ${r.pickerOpen?`▴`:`▾`}</button>`,r.roster&&(y+=`<span class="tcm-ea-note">${c(r.cat)}${r.roster.companies?` · `+r.roster.companies+` companies`:``}</span>`,y+=d.length?`<button type="button" class="tcm-ea-btn blue" data-act="roster-step">▶ Apply next move (${d.length} left)</button>`:`<button type="button" class="tcm-ea-btn" data-act="submit">✓ Roster matches — Submit Changes</button>`,
r.roster?.empList&&(y+=`<button type="button" class="tcm-ea-btn sec" data-act="plan-preview">${r.previewOpen?`▴`:`▾`} Preview plan</button>`),y+=`<button type="button" class="tcm-ea-btn sec" data-act="roster-clear">✕ Clear</button>`),y+=`</div>`,(r.pickerOpen||r.roster)&&(y+=`<div class="tcm-ea-row"><span class="tcm-ea-t"></span><label class="tcm-ea-note" title="A move is kept only if it raises that employee's EE by at least this much">Min EE gain per move <input class="tcm-ea-in" type="number" min="0" step="1" data-f="mingain" value="${Number(I.getSettings().rosterMinGain??3)}" style="width:52px;"></label></div>`),
r.previewOpen&&r.roster?.empList&&(y+=`<div class="tcm-ea-plan">`+X._tabPositionAdvisor(X.state,r.roster)+`</div>`));let b=I.getRosterBackups().filter(e=>e.companyId===String(X.state?.profile?.ID||``));if(l&&(y+=`<div class="tcm-ea-row tcm-ea-sec"><span class="tcm-ea-t">Backup</span><input class="tcm-ea-in" type="text" maxlength="40" data-f="bkname" placeholder="Name (optional)" value="`+o(r.bkName||``)+`" style="width:150px;"><button type="button" class="tcm-ea-btn" data-act="bk-make">💾 Backup now</button>`,
y+=`<button type="button" class="tcm-ea-btn sec" data-act="bk-toggle" ${b.length?``:`disabled`}>↩ Restore ${r.backupOpen?`▴`:`▾`} (${b.length})</button></div>`),l&&r.backupOpen){let e=i();b.forEach(t=>{let n=e.filter(e=>{let n=e.querySelector(`select.employee-rank`),r=(t.positions||{})[e.getAttribute(`data-user`)];return r&&n&&n.options[n.selectedIndex]?.textContent.trim()!==r}).length,i=e.filter(e=>{
let n=e.querySelector(`input.employee-input-pay[type="hidden"]`),r=(t.pay||{})[e.getAttribute(`data-user`)];return r!=null&&n&&(parseInt(String(n.value).replace(/[^0-9]/g,``))||0)!==r}).length,a=r.bkEdit===t.id?`<input class="tcm-ea-in" type="text" maxlength="40" data-f="bkrename" value="${o(t.label)}" style="width:150px;"><button type="button" class="tcm-ea-btn" data-act="bk-rename-save" data-id="${t.id}">Save name</button><button type="button" class="tcm-ea-btn sec" data-act="bk-rename-cancel">Cancel</button>`:`<b>${o(t.label)}</b> <button type="button" class="tcm-ea-btn sec" data-act="bk-rename" data-id="${t.id}" title="Rename">✎</button>`;
y+=`<div class="tcm-ea-row"><span class="tcm-ea-t"></span>${a}<span class="tcm-ea-note">${new Date(t.ts).toLocaleString()} · ${Object.keys(t.positions||{}).length} emp · ${n} position / ${i} pay changes vs now</span>`,y+=`<button type="button" class="tcm-ea-btn blue" data-act="bk-restore" data-id="${t.id}">Restore</button>`,y+=`<button type="button" class="tcm-ea-btn sec" data-act="bk-del" data-id="${t.id}" title="Delete">🗑</button></div>`}
)}if(t&&r.pickerOpen){let e=o,t=r.saved||[];y+=`<div class="tcm-ea-row"><span class="tcm-ea-t"></span><span class="tcm-ea-note">Saved companies:</span>`,t.length||(y+=`<span class="tcm-ea-note">None yet. Open a same-type company on the Job Listing page and click "Copy Roster".</span>`),y+=`</div>`,t.forEach(t=>{let n=Object.values(t.employees||{}),i=n.filter(e=>e.workingStats).length,a=t.ts?Math.round((Date.now()-t.ts)/36e5):null;
y+=`<div class="tcm-ea-row"><span class="tcm-ea-t"></span><label class="tcm-ea-note"><input type="checkbox" data-src="${t.id}" ${r.srcSel.has(String(t.id))?`checked`:``}> ${e(t.name)} <span style="opacity:.8;">${t.stars?t.stars+`★ · `:``}${n.length} emp · ${i} w/ stats${a===null?``:` · `+a+`h old`}</span></label>`,y+=`<button type="button" class="tcm-ea-btn sec" data-act="src-view" data-id="${t.id}" title="View roster">👁</button>`,
y+=`<button type="button" class="tcm-ea-btn" data-act="src-use" data-id="${t.id}">Use</button>`,y+=`<button type="button" class="tcm-ea-btn sec" data-act="src-refetch" data-id="${t.id}" title="Re-fetch roster and all working stats">⟳</button>`,y+=`<button type="button" class="tcm-ea-btn sec" data-act="src-del" data-id="${t.id}" title="Delete">🗑</button></div>`,r.viewSrc===String(t.id)&&(y+=m([t.id]))}
),t.length&&(y+=`<div class="tcm-ea-row"><span class="tcm-ea-t"></span><button type="button" class="tcm-ea-btn blue" data-act="src-use-sel" ${r.srcSel.size?``:`disabled`}>Use ticked (${r.srcSel.size}) — averaged</button></div>`),y+=`<div class="tcm-ea-row"><span class="tcm-ea-t"></span><span class="tcm-ea-note">Benchmark range:</span>`;let n=[`same`].concat(s()<10?[`above`]:[],[`top`]),i=!1;n.forEach(e=>{
let t=r.avail[e]||{ok:!1,n:0,age:null,why:`not loaded`};t.ok&&(i=!0),y+=`<button type="button" class="tcm-ea-btn ${t.ok?``:`sec`}" data-act="cat" data-cat="${e}" ${t.ok?``:`disabled`}>${c(e)} <span style="font-weight:400;opacity:.8;">${t.ok?t.n+` cos`+(t.age===null?``:` · `+t.age+`m old`):t.why}</span></button>`}),i||(y+=`<span class="tcm-ea-note err">Nothing usable cached — load a benchmark with "Fetch working stats" on the Benchmark tab.</span>`),
y+=`</div>`}if(u){let e=f.filter(e=>e.custom).length;if(y+=`<div class="tcm-ea-row tcm-ea-sec"><span class="tcm-ea-t">Salary</span>`,y+=`<label class="tcm-ea-note">Global × <input class="tcm-ea-in" type="number" step="0.05" min="0" data-f="gmult" value="${h.toFixed(2)}"></label>`,y+=`<label class="tcm-ea-note">Merit $/EE <input class="tcm-ea-in" type="text" inputmode="numeric" data-f="mrate" value="${g.toLocaleString(`en-US`)}" style="width:96px;"></label>`,
y+=`<label class="tcm-ea-note">Max $ <input class="tcm-ea-in" type="text" inputmode="numeric" data-f="maxsal" placeholder="none" value="${I.getMaxSalary()?I.getMaxSalary().toLocaleString(`en-US`):``}" style="width:96px;"></label>`,f.length){y+=`</div><div class="tcm-ea-row"><span class="tcm-ea-t"></span>`,y+=`<span class="tcm-ea-note">Payroll ${a(_)} → <b style="color:${v>_?`#f59e0b`:`#4ade80`};">${a(v)}</b>${e?` · ${e} custom`:``}</span>`,
y+=`</div><div class="tcm-ea-row"><span class="tcm-ea-t"></span>`;let t=`width:240px;max-width:100%;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`;y+=p.length?`<button type="button" class="tcm-ea-btn blue" data-act="sal-step" style="${t}">▶ Apply next salary (${p.length} left)</button>`:`<button type="button" class="tcm-ea-btn" data-act="submit" style="${t}">✓ Salaries match — Submit</button>`}
else y+=`<span class="tcm-ea-note err">No employees with stat data.</span>`;y+=`</div>`;let t=w(),n=T(),i=H(t,X.state?.employees||{}),o=U(t,n);{let e=`width:240px;max-width:100%;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`;y+=`<div class="tcm-ea-row"><span class="tcm-ea-t">Inactive</span>`;let t=W(`zero`,i.length,r.inactDirty),n=W(`restore`,o.length,r.inactDirty);
y+=t===`submit`?`<button type="button" class="tcm-ea-btn blue" data-act="inact-zero" style="${e}" title="Saves every $0 salary with Torn's Submit Changes">✓ Submit $0 salaries</button>`:`<button type="button" class="tcm-ea-btn ${i.length?`blue`:`sec`}" data-act="inact-zero" style="${e}" ${i.length?``:`disabled`} title="Each press sets one employee with the inactivity penalty to $0 in the list and keeps their salary. Submit at the end saves them all.">⏸ Set next inactive to $0 (${i.length} left)</button>`,
y+=n===`submit`?`<button type="button" class="tcm-ea-btn blue" data-act="inact-restore" style="${e}" title="Saves every restored salary with Torn's Submit Changes">✓ Submit restored salaries</button>`:`<button type="button" class="tcm-ea-btn ${o.length?``:`sec`}" data-act="inact-restore" style="${e}" ${o.length?``:`disabled`} title="Each press puts one saved salary back in the list. Submit at the end saves them all.">↩ Restore next salary (${o.length} left)</button>`,
t===`none`&&n===`none`&&(y+=`<span class="tcm-ea-note">Nobody to set to $0: no one has the inactivity penalty without being active in the last 24 hours.</span>`),y+=`</div>`}}y+=`<div class="tcm-ea-row" style="height:18px;overflow:hidden;"><span class="tcm-ea-t"></span><span class="tcm-ea-note ${r.statusErr?`err`:``}" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1;" title="${o(r.status||``)}">${r.status||``}</span></div>`,
M(e,y)}function P(e,t,n,r){if(!e)return;let i=e.querySelector(`:scope > .`+t);n?(i||(i=document.createElement(`div`),i.className=t,i.style.cssText=`font-size:10px;font-weight:700;font-family:'JetBrains Mono',monospace;margin-top:2px;white-space:nowrap;`,e.appendChild(i)),i.innerHTML!==n&&(i.innerHTML=n),i.dataset.c!==r&&(i.dataset.c=r,i.style.color=r)):i?.remove()}function F(){document.getElementById(`tcm-ea-paypop`)?.remove()}
function L(n,i){F();let s=I.getSalaryCustom()[n],c=document.querySelector(`#employees li[data-user="${n}"]`)?.querySelector(`input.employee-input-pay[type="hidden"]`),d=c?parseInt(String(c.value).replace(/[^0-9]/g,``))||0:null,f=X.state?.employees?.[n],p=r.payTargets?0:Math.max(f?.manual_labor||0,f?.intelligence||0,f?.endurance||0),m=f?.effectiveness?.merits||0,h=parseFloat(I.get(`global_wage_mult`,
1))||1,g=Number(I.get(`merit_salary_rate`,0))||0,_=I.getWageMultipliers()[n],v=I.getMeritRates()[n],y=_!=null,b=v!=null,x=I.getMaxSalary(),S=(e,t)=>Math.round(p*e+m*t),C=(t,n)=>e(S(t,n),x),w=E().find(e=>e.id===n),T=t(n,I.getEESnapshots(),I.getRosterBackups()),O=T&&T.amount!==d,k=document.createElement(`div`);k.id=`tcm-ea-paypop`,k.dataset.id=n,k.style.cssText=`position:fixed;z-index:2147483646;background:#0d1117;border:1px solid #374151;border-radius:6px;padding:10px 12px;box-shadow:0 8px 28px rgba(0,0,0,.8);font-family:Inter,sans-serif;color:#e5e7eb;font-size:12px;width:250px;max-width:calc(100vw - 16px);box-sizing:border-box;`;
let A=(e,t)=>`<div style="display:flex;justify-content:space-between;gap:8px;margin:2px 0;"><span style="color:#9ca3af;">${e}</span><span style="font-family:'JetBrains Mono',monospace;">${t}</span></div>`,j=`background:#070a0e;border:1px solid #374151;border-radius:3px;color:#e5e7eb;padding:4px 6px;font-size:12px;font-family:JetBrains Mono,monospace;box-sizing:border-box;`,M=s==null?p?C(y?Number(_):h,
b?Number(v):g):w?w.target:0:Number(s);k.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><b style="color:#4ade80;">${o(u(n))}</b><button type="button" data-pp="close" style="background:none;border:none;color:#6b7280;font-size:15px;cursor:pointer;padding:0 2px;">✕</button></div>`+(d==null?``:A(`Current`,a(d)))+(w?A(w.custom?`Custom target`:`Target`,`<span style="color:${w.cur===w.target?`#4ade80`:`#f59e0b`};">${a(w.target)}</span>`):``)+(p?`<div style="margin-top:8px;padding-top:6px;border-top:1px solid #1f2937;font-size:11px;color:#9ca3af;">Rates for this employee <span style="color:#6b7280;">(blank = global)</span></div><div style="display:flex;gap:6px;margin-top:4px;"><label style="flex:1;min-width:0;font-size:10px;color:#6b7280;">Multiplier<input type="text" inputmode="decimal" data-pp="mult" placeholder="${h}" value="${y?Number(_):``}" style="${j}width:100%;margin-top:2px;"></label><label style="flex:1;min-width:0;font-size:10px;color:#6b7280;">$ / EE merit<input type="text" inputmode="numeric" data-pp="rate" placeholder="${g.toLocaleString(`en-US`)}" value="${b?Number(v).toLocaleString(`en-US`):``}" style="${j}width:100%;margin-top:2px;"></label></div><div data-pp="formula" style="font-size:10px;color:#6b7280;margin-top:3px;"></div>`:``)+`<div style="display:flex;gap:6px;margin-top:8px;"><input type="text" inputmode="numeric" data-pp="amt" placeholder="daily pay" value="${M?M.toLocaleString(`en-US`):``}" style="${j}flex:1;min-width:0;font-size:13px;padding:5px 6px;"><button type="button" data-pp="apply" style="border:1px solid rgba(96,165,250,.45);background:rgba(96,165,250,.12);color:#60a5fa;border-radius:4px;padding:5px 12px;font-size:12px;font-weight:700;cursor:pointer;touch-action:manipulation;">Apply</button></div>`+(O?`<button type="button" data-pp="restore" style="margin-top:6px;background:none;border:1px solid rgba(74,222,128,.4);color:#4ade80;border-radius:4px;padding:3px 8px;font-size:11px;cursor:pointer;width:100%;">↺ Back to last salary (${a(T.amount)} on ${o(T.date)})</button>`:``)+(s!=null||y||b?`<button type="button" data-pp="clear" style="margin-top:6px;background:none;border:1px solid #374151;color:#9ca3af;border-radius:4px;padding:3px 8px;font-size:11px;cursor:pointer;width:100%;">Reset to global rates</button>`:``)+`<div data-pp="hint" style="font-size:10px;color:#6b7280;margin-top:6px;"></div>`,
document.body.appendChild(k);let P=i.getBoundingClientRect(),L=k.offsetWidth,R=k.offsetHeight;k.style.left=Math.max(8,Math.min(window.innerWidth-L-8,P.right-L))+`px`,k.style.top=(P.bottom+R+8<window.innerHeight?P.bottom+4:Math.max(8,P.top-R-4))+`px`;let B=k.querySelector(`[data-pp="amt"]`),ee=k.querySelector(`[data-pp="mult"]`),V=k.querySelector(`[data-pp="rate"]`),te=k.querySelector(`[data-pp="formula"]`),
ne=k.querySelector(`[data-pp="hint"]`),H=e=>{let t=String(e||``).replace(/[^0-9.]/g,``);return t===``?null:Number(t)},U=()=>{let e=H(ee?.value);return e!=null&&isFinite(e)?e:h},re=()=>{let e=H(V?.value);return e!=null&&isFinite(e)?e:g},W=s!=null||!p,G=()=>{te&&(te.textContent=`${p.toLocaleString(`en-US`)} × ${U()} + ${m} EE × ${a(re())} = ${a(C(U(),re()))}`+(x&&S(U(),re())>x?` (capped at ${a(x)})`:``)),
ne.textContent=W?`Apply saves this exact amount as their custom salary and sends it to Torn.`:`Apply saves these rates for this employee and sends the salary to Torn.`},ie=()=>{W=!1,B.value=C(U(),re()).toLocaleString(`en-US`),B.style.borderColor=`#374151`,G()};ee?.addEventListener(`input`,ie),V?.addEventListener(`input`,()=>{let e=V.value.replace(/[^0-9]/g,``);V.value=e?Number(e).toLocaleString(`en-US`):``,
ie()}),B.addEventListener(`input`,()=>{let e=B.value.replace(/[^0-9]/g,``);B.value=e?Number(e).toLocaleString(`en-US`):``,W=!p||Number(e)!==C(U(),re()),G()}),G();let ae=()=>{let e=parseInt(B.value.replace(/[^0-9]/g,``));if(!e){B.style.borderColor=`#ef4444`;return}let t=I.getSalaryCustom();if(W)t[n]=e;else{delete t[n];let e=I.getWageMultipliers(),r=I.getMeritRates(),i=H(ee?.value),a=H(V?.value);i!=null&&i!==h?e[n]=i:delete e[n],
a!=null&&a!==g?r[n]=a:delete r[n],I.saveWageMultipliers(e),I.saveMeritRates(r)}I.saveSalaryCustom(t),F(),D(n,e),N(),z()};[B,ee,V].forEach(e=>e?.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.preventDefault(),ae()),e.key===`Escape`&&F()})),k.addEventListener(`click`,e=>{let t=e.target.closest(`[data-pp]`)?.dataset.pp;if(t===`close`)F();else if(t===`apply`)ae();else if(t===`restore`){let e=I.getSalaryCustom();
e[n]=T.amount,I.saveSalaryCustom(e),F(),D(n,T.amount),N(),z()}else if(t===`clear`){let e=I.getSalaryCustom();delete e[n],I.saveSalaryCustom(e);let t=I.getWageMultipliers();delete t[n],I.saveWageMultipliers(t);let r=I.getMeritRates();delete r[n],I.saveMeritRates(r),F(),l(`${u(n)}: back to the global multiplier and $/EE merit.`),N(),z()}});let K=e=>{k.isConnected?!k.contains(e.target)&&!e.target.closest?.(`.tcm-ea-payicon`)&&(F(),
document.removeEventListener(`pointerdown`,K,!0)):document.removeEventListener(`pointerdown`,K,!0)};setTimeout(()=>document.addEventListener(`pointerdown`,K,!0),0),window.matchMedia?.(`(pointer: coarse)`).matches||B.focus()}function R(e,t,n,r){let i=t?.querySelector(`:scope > .tcm-ea-payicon`),o=I.empPageOn(`salaryApply`)&&X.state?.employees?.[e]?.position!==`Director`;if(!t||!o&&!(r&&n)){i?.remove();
return}i||(getComputedStyle(t).position===`static`&&(t.style.position=`relative`),i=document.createElement(`button`),i.type=`button`,i.className=`tcm-ea-payicon`,i.style.cssText=`position:absolute;right:1px;top:50%;transform:translateY(-50%);width:18px;height:18px;padding:0;line-height:16px;border-radius:3px;border:1px solid #374151;background:#0d1117;font-size:11px;font-weight:700;text-align:center;z-index:2;touch-action:manipulation;`,
i.addEventListener(`click`,t=>{t.preventDefault(),t.stopPropagation(),I.empPageOn(`salaryApply`)&&(document.getElementById(`tcm-ea-paypop`)?.dataset.id===e?F():L(e,i))}),t.appendChild(i));let s=`$`,c=`#9ca3af`,l=`Set a custom salary`;if(r&&n){let e=n.cur!==n.target;s=e?`→`:`✓`,c=e?`#f59e0b`:`#4ade80`,l=(e?`Target `:`At target `)+a(n.target)+(n.custom?` (custom)`:``)+(o?` — tap to set a custom salary`:``)}
i.textContent!==s&&(i.textContent=s),i.dataset.c!==c&&(i.dataset.c=c,i.style.color=c,i.style.borderColor=c===`#9ca3af`?`#374151`:c),i.title!==l&&(i.title=l),i.style.cursor=o?`pointer`:`default`}function z(){let e=I.empPageOn(`rowLabels`),t=new Map((e&&r.roster&&I.empPageOn(`roster`)?x():[]).map(e=>[e.id,e])),n=new Map(E().map(e=>[e.id,e])),a=e&&I.empPageOn(`salary`);i().forEach(i=>{let o=i.getAttribute(`data-user`),
s=i.querySelector(`.rank`),c=i.querySelector(`.pay`);if(e&&r.roster&&I.empPageOn(`roster`)){let e=r.roster.roster.get(o);e?t.has(o)?P(s,`tcm-ea-lbl-r`,`→ `+e.posName,`#f59e0b`):P(s,`tcm-ea-lbl-r`,`✓ `+e.posName,`#4ade80`):P(s,`tcm-ea-lbl-r`,String(r.cat).startsWith(`backup:`)?`not in backup`:`no fit for any role`,`#6b7280`)}else P(s,`tcm-ea-lbl-r`,``,``);c?.querySelectorAll(`:scope > .tcm-ea-lbl-p, :scope > .tcm-ea-paybox`).forEach(e=>e.remove()),
R(o,c,n.get(o),a)})}function B(e){let t=e.target.closest(`[data-act]`);if(!t||t.disabled)return;e.preventDefault(),e.stopPropagation();let n=t.dataset.act;if(n===`roster-pick`)r.pickerOpen=!r.pickerOpen,r.pickerOpen&&A();else if(n===`cat`)v(t.dataset.cat);else if(n===`src-use`)v([t.dataset.id]);else if(n===`src-use-sel`)v(Array.from(r.srcSel));else if(n===`src-del`)I.deleteRosterSource(t.dataset.id),
r.srcSel.delete(String(t.dataset.id)),A();else if(n===`plan-preview`)r.previewOpen=!r.previewOpen;else if(n===`src-view`)r.viewSrc=r.viewSrc===String(t.dataset.id)?null:String(t.dataset.id);else if(n===`bk-make`){let e=h(String(t.closest(`.tcm-ea-row`)?.querySelector(`[data-f="bkname"]`)?.value??r.bkName??``).trim().slice(0,40)||`Manual backup`);r.bkName=``,l(`Backup "${e.label}" saved (${Object.keys(e.positions).length} employees).`)}
else if(n===`bk-rename`)r.bkEdit=t.dataset.id,r.backupOpen=!0;else if(n===`bk-rename-cancel`)r.bkEdit=null;else if(n===`bk-rename-save`){let e=String(t.closest(`.tcm-ea-row`)?.querySelector(`[data-f="bkrename"]`)?.value||``).trim().slice(0,40);e&&(I.renameRosterBackup(t.dataset.id,e),l(`Backup renamed to "${e}".`)),r.bkEdit=null}else if(n===`bk-toggle`)r.backupOpen=!r.backupOpen;else if(n===`bk-restore`)_(t.dataset.id);
else if(n===`bk-del`)I.deleteRosterBackup(t.dataset.id);else if(n===`src-refetch`)y(t.dataset.id);else if(n===`roster-step`){let e=x();if(!e.length)k();else{let t=S(e);g(),t.id in r.orig||(r.orig[t.id]=t.sel.value);let n=t.sel.options[t.sel.selectedIndex]?.textContent.trim()||`?`;C(t.li,t.sel,t.tv),l(`${u(t.id)}: ${n} → ${t.posName} (${e.length-1} left)`),console.log(`[TCM apply] move`,t.id,n,`→`,t.posName,`val`,
t.tv)}}else if(n===`roster-clear`)Object.entries(r.orig).forEach(([e,t])=>{let n=document.querySelector(`#employees li[data-user="${e}"]`),r=n?.querySelector(`select.employee-rank`);r&&r.value!==t&&C(n,r,t)}),Object.entries(r.origPay).forEach(([e,t])=>{let n=document.querySelector(`#employees li[data-user="${e}"]`),r=n?.querySelector(`input.employee-input-pay[type="text"]`),i=n?.querySelector(`input.employee-input-pay[type="hidden"]`);
r&&i&&(parseInt(String(i.value).replace(/[^0-9]/g,``))||0)!==t&&O({li:n,vis:r,hid:i,target:t})}),r.orig={},r.origPay={},r.roster=null,r.cat=null,r.payTargets=null,r.inactDirty=null,l(`Roster plan cleared, unsubmitted changes reverted.`);else if(n===`inact-zero`||n===`inact-restore`){let e=n===`inact-zero`?`zero`:`restore`,t=w(),i=T(),o=e===`zero`?H(t,X.state?.employees||{}):U(t,i),s=W(e,o.length,r.inactDirty);
if(s===`submit`)r.inactDirty=null,k();else if(s===`none`)l(e===`zero`?`No inactive employee left to set to $0.`:`No saved salaries to put back.`);else{let t=o[0],n=e===`zero`?0:t.target,s=document.querySelector(`#employees li[data-user="${t.id}"]`),c=s?.querySelector(`input.employee-input-pay[type="text"]`),d=s?.querySelector(`input.employee-input-pay[type="hidden"]`);!c||!d?l(`Pay field not found for `+u(t.id)+` — reload the Employees tab.`,
!0):(g(),e===`zero`&&I.set(`inactive_pay`,{...i,[t.id]:t.cur}),t.id in r.origPay||(r.origPay[t.id]=t.cur),O({li:s,vis:c,hid:d,target:n}),r.inactDirty=e,l(`${u(t.id)}: ${a(t.cur)} → ${a(n)} (${o.length-1} left, then Submit)`))}}else if(n===`sal-step`){let e=E().filter(e=>e.cur!==e.target);if(!e.length)k();else{let t=e[0];g(),t.id in r.origPay||(r.origPay[t.id]=t.cur),O(t),l(`${u(t.id)}: ${a(t.cur)} → ${a(t.target)} (${e.length-1} left)`),
console.log(`[TCM apply] pay`,t.id,t.cur,`→`,t.target,{hi:t.hi,mult:t.mult,merits:t.merits})}}else n===`submit`&&k();N(),z()}function ee(e){if(e.target.dataset?.src){let t=String(e.target.dataset.src);e.target.checked?r.srcSel.add(t):r.srcSel.delete(t),N();return}let t=e.target.dataset?.f;if(t===`bkname`)r.bkName=e.target.value;else if(t!==`bkrename`){if(t===`gmult`){let t=parseFloat(e.target.value);
isFinite(t)&&t>=0&&I.set(`global_wage_mult`,Math.round(t*100)/100)}else if(t===`mingain`){let t=I.getSettings();t.rosterMinGain=Math.max(0,parseFloat(e.target.value)||0),I.saveSettings(t),r.roster?.empList&&r.cat&&v(r.cat)}else if(t===`mrate`)I.set(`merit_salary_rate`,parseInt(String(e.target.value).replace(/[^0-9]/g,``))||0);else if(t===`maxsal`)I.set(`max_salary`,parseInt(String(e.target.value).replace(/[^0-9]/g,``))||0);
else return;N(),z()}}function V(){let e=document.getElementById(`employees`),t=e?.querySelector(`:scope > form`);if(!e||!t||!e.querySelector(`ul.employee-list`))return;let r=document.getElementById(n);if(!(I.empPageOn(`roster`)||I.empPageOn(`backup`)||I.empPageOn(`salary`)))r?.remove(),z();else{if(r)r.dataset.sig!==j()&&N();else{if(!document.getElementById(`tcm-ea-css`)){let e=document.createElement(`style`);
e.id=`tcm-ea-css`,e.textContent=`
#${n}{background:linear-gradient(180deg,#111c2b 0%,#0f1825 100%);border:1px solid #1e2a3a;border-radius:8px;padding:12px 14px;margin:8px 0;font-family:Inter,sans-serif;color:#e5e7eb;}
#${n} .tcm-ea-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0;}
#${n} .tcm-ea-sec:not(:first-child){border-top:1px solid #1e2a3a;padding-top:10px;margin-top:10px;}
#${n} .tcm-ea-t{font-size:12px;font-weight:700;color:#e5e7eb;flex:0 0 118px;}
#${n} .tcm-ea-plan{max-height:520px;overflow:auto;margin:8px 0 10px 126px;padding-right:4px;}
@media (max-width:600px){#${n} .tcm-ea-t{min-width:0;flex-basis:100%;} #${n} .tcm-ea-t:empty{display:none;} #${n} .tcm-ea-plan{margin-left:0;}}
#${n} .tcm-ea-btn{border:1px solid rgba(74,222,128,.4);background:rgba(74,222,128,.1);color:#4ade80;border-radius:4px;padding:5px 12px;cursor:pointer;font-size:12px;font-weight:700;font-family:Inter,sans-serif;}
#${n} .tcm-ea-btn.blue{border-color:rgba(96,165,250,.4);background:rgba(96,165,250,.1);color:#60a5fa;}
#${n} .tcm-ea-btn.sec{border-color:#374151;background:transparent;color:#9ca3af;}
#${n} .tcm-ea-btn[disabled]{opacity:.45;cursor:not-allowed;}
#${n} .tcm-ea-note{font-size:11px;color:#9ca3af;}
#${n} .tcm-ea-note.err{color:#f87171;}
#${n} .tcm-ea-in{background:#070a0e;border:1px solid #374151;border-radius:3px;color:#e5e7eb;padding:3px 6px;font-size:12px;width:70px;text-align:center;}
`,document.head.appendChild(e)}r=document.createElement(`div`),r.id=n,r.addEventListener(`click`,B),r.addEventListener(`change`,ee),r.addEventListener(`focusout`,()=>setTimeout(()=>{r._tcmPending&&N()},0)),e.insertBefore(r,t),N()}z()}}let te=new MutationObserver(e=>{ye(e)||(clearTimeout(te._t),te._t=setTimeout(V,350))});te.observe(document.body,{childList:!0,subtree:!0}),window.addEventListener(`tcm-settings-changed`,
()=>{document.getElementById(n)?.remove(),V()}),setTimeout(V,2e3),setInterval(V,5e3)}function Ae(){if(!window.location.href.includes(`companies.php`))return;let e=e=>parseFloat(String(e||``).replace(/,/g,``).replace(/[^0-9.]/g,``))||0,t={HISTORY_DAYS:7,MIN_DATA_POINTS:3,TARGET_DAYS_FAST:35,TARGET_DAYS_MEDIUM:40,TARGET_DAYS_SLOW:45,FAST_VELOCITY_PER_DAY:50,SLOW_VELOCITY_PER_DAY:10,WEIGHTS:{profit:.35,
velocity:.15,urgency:.5},OVERSTOCK_WEIGHT:1,OVERSTOCK_START_RATIO:1,OVERSTOCK_FULL_RATIO:4,PRIORITY_LABEL_HIGH:.6,PRIORITY_LABEL_MEDIUM:.25},n=async e=>{let t=new Date(Date.now()-2592e6).toISOString().slice(0,10),n=K.lastClosedDate();return(I.getPriceHistory()||[]).filter(r=>r.typeId===Number(e)&&r.date>=t&&r.date<n).map(e=>{let t={};return Object.entries(e.items||{}).forEach(([e,n])=>{t[e]={sold_amount:n.sold||0}
}),{date:e.date,typeId:e.typeId,products:t}})},r=(e,t,n)=>{let r=n>0?String(Math.floor(n)):``,i=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,`value`)?.set,a=(e,t)=>{e&&(i?i.call(e,t):e.value=t)};a(e,r),a(t,r);let o=(e,t)=>{if(e)try{e.dispatchEvent(t===`keyup`?new KeyboardEvent(`keyup`,{bubbles:!0,cancelable:!0,key:`0`,code:`Digit0`}):new Event(t,{bubbles:!0}))}catch{}};[`input`,`keyup`,`change`].forEach(t=>o(e,
t)),[`input`,`change`].forEach(e=>o(t,e))},i=(e,n)=>{if(!e)return{avg:null,points:0};let r=n.filter(t=>t.products&&t.products[e]).sort((e,t)=>e.date.localeCompare(t.date)).slice(-t.HISTORY_DAYS);return r.length?{avg:r.reduce((t,n)=>t+(n.products[e].sold_amount||0),0)/r.length,points:r.length}:{avg:null,points:0}},a=e=>e>=t.FAST_VELOCITY_PER_DAY?t.TARGET_DAYS_FAST:e<=t.SLOW_VELOCITY_PER_DAY?t.TARGET_DAYS_SLOW:t.TARGET_DAYS_MEDIUM,
o=()=>{let o=document.querySelector(`.clear-all`),s=!!document.querySelector(`.stock-list-wrap ul.stock-list.fm-list > li:not(.total) .quantity input`);if(!o||!s){document.getElementById(`tcm-smart-balance-btn`)?.remove();return}if(document.getElementById(`tcm-smart-balance-btn`))return;let c=`⚖ Smart Balance 100%`,l=document.createElement(`button`);l.id=`tcm-smart-balance-btn`,l.type=`button`,l.textContent=c,
Object.assign(l.style,{background:`rgba(74,222,128,0.15)`,color:`#4ade80`,border:`1px solid rgba(74,222,128,0.4)`,borderRadius:`5px`,padding:`7px 14px`,marginLeft:`10px`,fontWeight:`700`,fontSize:`13px`,cursor:`pointer`,fontFamily:`Inter, sans-serif`,letterSpacing:`0.04em`});let u=async(o,s,c,l)=>{o.preventDefault();let u=X.state?.typeInt??X.state?.profile?.company_type??null,d=X.state?.stock||{},f=await n(u),
p=0,m=0;document.querySelectorAll(`.stock-list-wrap ul.stock-list.fm-list > li:not(.total)`).forEach(t=>{let n=t.querySelector(`.quantity input`)?.getAttribute(`aria-label`)||t.querySelector(`.name`)?.getAttribute(`title`),r=e(t.querySelector(`.stock`)?.textContent.split(`:`).pop()),i=n?d[n]:null;i&&(p++,Math.abs((i.in_stock||0)-r)<=Math.max(50,r*.25)&&m++)}),(!p||m/p<.6)&&(d={},f=[]);let h=document.querySelector(`.storage-capacity .max`),
g=document.querySelector(`.storage-capacity .current`);if(!h||!g){alert(`Could not read storage capacity.`);return}let _=e(h.textContent),v=Array.from(document.querySelectorAll(`.stock-list-wrap ul.stock-list.fm-list > li:not(.total) .quantity input:not([type="hidden"])`)).reduce((t,n)=>t+e(n.value),0),y=g.getAttribute(`data-initial`),b=Math.max(0,y?e(y):e(g.getAttribute(`data-current`)||g.textContent)-v);
if(_-b<=0){alert(`Warehouse is full! (page: ${b.toLocaleString()} / ${_.toLocaleString()})`);return}let x=document.querySelector(`.stock-list-wrap`);if(!x){alert(`Stock list not found.`);return}let S=Array.from(x.querySelectorAll(`ul.stock-list.fm-list > li`)),C=[];if(S.forEach(n=>{if(n.classList.contains(`total`))return;let r=n.querySelector(`.quantity input[type="text"]`)||n.querySelector(`.quantity input:not([type="hidden"])`),
a=n.querySelector(`.quantity input[type="hidden"]`);if(!r)return;let o=r.getAttribute(`aria-label`)||n.querySelector(`.name`)?.getAttribute(`title`)||n.dataset.name||n.querySelector(`.name, .title`)?.textContent?.trim()||null,s=o?d[o]:null,c=parseFloat(n.dataset.baseStock)||e(n.querySelector(`.stock`)?.textContent.split(`:`).pop()),l=parseFloat(n.dataset.soldDaily)||e(n.querySelector(`.sold-daily`)?.textContent.split(`:`).pop()),
u=s?(s.in_stock||0)+(s.on_order||0):c,p=s?s.sold_amount||0:l,m=s?s.cost||0:e(n.querySelector(`.cost`)?.textContent.split(`:`).pop()),h=s?s.price||0:e(n.querySelector(`.rrp`)?.textContent.split(`:`).pop()),g=i(o,f),_=g.avg==null?p:g.avg,v=g.points===0&&p===0&&u===0,y=g.points<t.MIN_DATA_POINTS;C.push({input:r,hidden:a,name:o||`Unknown item`,stock:u,soldDaily:_,todaySold:p,cost:m,price:h,noData:v,lowConfidence:y,
dataPoints:g.points})}),!C.length){alert(`No orderable items found.`);return}C.forEach(e=>{e.dailyProfit=Math.max(0,e.price-e.cost)*e.soldDaily,e.targetDays=e.noData?0:a(e.soldDaily),e.targetUnits=e.soldDaily*e.targetDays,e.daysRemaining=e.stock<=0?0:e.soldDaily>0?e.stock/e.soldDaily:1/0,e.neededUnits=e.noData?0:Math.max(0,Math.round(e.targetUnits-e.stock));let n=e.targetUnits>0?e.stock/e.targetUnits:e.stock>0?1/0:0,
r=t.OVERSTOCK_FULL_RATIO-t.OVERSTOCK_START_RATIO;e.overstockPenalty=n<=t.OVERSTOCK_START_RATIO?0:Math.min(1,(n-t.OVERSTOCK_START_RATIO)/r),e.urgency=e.targetDays>0?Math.max(0,Math.min(1,(e.targetDays-e.daysRemaining)/e.targetDays)):0});let w=Math.max(1e-9,...C.map(e=>e.dailyProfit)),T=Math.max(1e-9,...C.map(e=>e.soldDaily)),E=t.WEIGHTS;C.forEach(e=>{let n=e.dailyProfit/w,r=e.soldDaily/T;e.priorityScore=e.noData?-1:n*E.profit+r*E.velocity+e.urgency*E.urgency-e.overstockPenalty*t.OVERSTOCK_WEIGHT}
);let D={profit:.4,weekly:.35,daily:.25},O=C.reduce((e,t)=>e+t.stock,0),k=Math.floor(_-Math.max(b,O)),A=Math.floor(k*c/100);if(C.forEach(e=>{e.recommended=0}),k<=0){alert(`Warehouse is full! (page: ${b.toLocaleString()}, stock + on order: ${O.toLocaleString()}, max: ${_.toLocaleString()})`);return}if(A<=0)return;let j=1.25;C.forEach(e=>{e.sigProfit=0,e.sigWeekly=e.soldDaily**j,e.sigDaily=e.todaySold**j}
);let M=[[`sigWeekly`,D.weekly],[`sigDaily`,D.daily]].map(([e,t])=>({k:e,w:t,total:C.reduce((t,n)=>t+n[e],0)})).filter(e=>e.total>0&&e.w>0),N=M.reduce((e,t)=>e+t.w,0);C.forEach(e=>{e.share=M.length?M.reduce((t,n)=>t+n.w/N*(e[n.k]/n.total),0):1/C.length});let P=e=>C.reduce((t,n)=>t+Math.max(0,n.share*e-n.stock),0),F=0,I=Math.max(1,O+A);for(let e=0;e<60&&P(I)<A;e++)I*=2;for(let e=0;e<80;e++){let e=(F+I)/2;
P(e)<A?F=e:I=e}C.forEach(e=>{e.rawQty=Math.max(0,e.share*I-e.stock),e.recommended=Math.floor(e.rawQty)});let L=A-C.reduce((e,t)=>e+t.recommended,0);C.filter(e=>e.rawQty>0).sort((e,t)=>t.rawQty-t.recommended-(e.rawQty-e.recommended)).forEach(e=>{L>0&&(e.recommended+=1,L--)}),C.forEach(e=>r(e.input,e.hidden,e.recommended));let R=C.filter(e=>e.recommended>0).length,z=C.filter(e=>e.noData).length;(e=>{
if(document.getElementById(`tcm-sb-warning`)?.remove(),!e)return;let t=document.createElement(`div`);t.id=`tcm-sb-warning`,Object.assign(t.style,{display:`flex`,alignItems:`center`,justifyContent:`space-between`,gap:`10px`,background:`rgba(245,158,11,0.15)`,color:`#fbbf24`,border:`1px solid rgba(245,158,11,0.4)`,borderRadius:`5px`,padding:`8px 12px`,margin:`8px 0`,fontSize:`12px`,fontFamily:`Inter, sans-serif`,
lineHeight:`1.4`});let n=document.createElement(`span`);n.textContent=`⚠ `+e;let r=document.createElement(`button`);r.type=`button`,r.textContent=`×`,Object.assign(r.style,{background:`transparent`,border:`none`,color:`#fbbf24`,fontSize:`20px`,lineHeight:`1`,cursor:`pointer`,minWidth:`28px`,minHeight:`28px`,padding:`0`}),r.addEventListener(`click`,e=>{e.preventDefault(),e.stopPropagation(),t.remove()}
),t.append(n,r);let i=document.querySelector(`.total-price`)||x;i.parentNode.insertBefore(t,i)})(C.some(e=>d[e.name])?C.every(e=>e.lowConfidence)?`Under 3 days of sales history, so quantities lean mostly on today's sales.`:null:`No company data for this company (no API access), so quantities are a rough estimate based only on the Sold Daily figures shown on this page.`);let B=C.reduce((e,t)=>e+t.recommended,
0);s.textContent=R?`✓ Filled ${R} item${R===1?``:`s`} · ${B.toLocaleString()} units`+(z?` (${z} need review)`:``):`✓ Nothing to fill`,setTimeout(()=>{s.textContent=l},4e3)};l.addEventListener(`click`,e=>u(e,l,100,c)),document.querySelectorAll(`.tcm-sb-extra`).forEach(e=>e.remove());let d=o;[25,50].forEach(e=>{let t=l.cloneNode(!1);t.id=`tcm-smart-balance-btn-`+e,t.className=`tcm-sb-extra`;let n=`⚖ ${e}%`;
t.textContent=n,t.addEventListener(`click`,r=>u(r,t,e,n)),d.parentNode.insertBefore(t,d.nextSibling),d=t}),d.parentNode.insertBefore(l,d.nextSibling)},s=new MutationObserver(e=>{ye(e)||(clearTimeout(s._t),s._t=setTimeout(o,500))});if(s.observe(document.body,{childList:!0,subtree:!0}),window.addEventListener(`hashchange`,()=>{document.getElementById(`tcm-smart-balance-btn`)?.remove(),setTimeout(o,700)}
),!window._tcmClickGap){window._tcmClickGap=1;let e=0;document.addEventListener(`click`,t=>{t.target.closest?.(`#tcm-train-inject-bar button, #tcm-emp-apply-bar button, #tcm-copy-roster-bar button, #tcm-smart-balance-btn`)&&(Date.now()-e<300?(t.preventDefault(),t.stopImmediatePropagation()):e=Date.now())},!0)}setInterval(o,1500),o()}function Fe(){let e=e=>(e||`0`).split(`.`).map(Number).reduce((e,t,
n)=>e+t*1e3**(2-n),0),t=t=>(t=(t||``).toString().trim(),t?(console.log(`[TCM] Update check: current=${p.VERSION} latest=${t}`),e(t)>e(p.VERSION)?(b.set(`TCM_update_available`,t),b.get(`TCM_update_dismissed_v`,``)!==t&&b.set(`TCM_update_dismissed_v`,``),Ie(t),!0):(b.set(`TCM_update_available`,``),console.log(`[TCM] Update check: already on latest`),!1)):!1);GM_xmlhttpRequest({method:`GET`,url:p.SCRIPT_URL+`?t=`+Date.now(),
timeout:15e3,onload(e){try{if(e.status<200||e.status>=300)throw Error(`HTTP `+e.status);let n=e.responseText.match(/@version\s+([\d.]+)/);if(!n)throw Error(`no @version tag`);t(n[1])}catch(e){console.warn(`[TCM] Update check failed:`,e.message)}},onerror(){console.warn(`[TCM] Update check: network error`)},ontimeout(){console.warn(`[TCM] Update check: timeout`)}})}function Ie(e){let t=e=>(e||`0`).split(`.`).map(Number).reduce((e,
t,n)=>e+t*1e3**(2-n),0);if(t(e)<=t(p.VERSION)){b.set(`TCM_update_pending_v`,``);return}b.set(`TCM_update_pending_v`,e),X._updateVersion=e,X._updateSnoozedUntil=b.get(`TCM_update_snooze_until`,0);let n=document.getElementById(`tcm-body`);if(n&&!document.getElementById(`tcm-update-notice`)){let e=X._updateBannerHTML?X._updateBannerHTML():``;if(e){n.insertAdjacentHTML(`afterbegin`,e),document.getElementById(`tcm-update-snooze`)?.addEventListener(`click`,
()=>{let e=Date.now()+36e5;b.set(`TCM_update_snooze_until`,e),X._updateSnoozedUntil=e,document.getElementById(`tcm-update-notice`)?.remove()}),document.getElementById(`tcm-update-dismiss-inline`)?.addEventListener(`click`,()=>{let e=X._updateVersion||b.get(`TCM_update_pending_v`,``);b.set(`TCM_update_dismissed_v`,e),b.set(`TCM_update_pending_v`,``),X._updateVersion=null,document.getElementById(`tcm-update-notice`)?.remove()}
);return}}X._currentTab&&X._renderTab(X._currentTab)}function Re(){if(!window.location.href.includes(`companies.php`))return;let e=!1,t=``,n=``,r={empId:null,plannedTotal:null,trainedCount:0},i=new Set,a=[],o=0,s=`idle`,c=new Set,l=!1,u=e=>{let t=X.state?.typeName;if(!t||!e)return null;let n=Y.positions(t);if(!n)return null;let r=null,i=-1;for(let[t,a]of Object.entries(n))a.primary===e&&a.priGain>i&&(i=a.priGain,
r=t);return r},d=(e,t)=>I.profilePosition(X.state?.typeName,t,t=>g(e,t)!==-1),f=e=>e.prof?`${e.prof.pri.toUpperCase()}${e.prof.sec?`/`+e.prof.sec.toUpperCase():``} profile`:e.stat?`${e.stat.toUpperCase()} rotation`:``,m=(e,t,n)=>{let r=Array.from(t?.options||[]).find(e=>e.value===n);I.saveTrainSnapshot(e,n,r?r.textContent.trim():``)},h=(e,t)=>I.getTrainSnapshots()[e]?.val||t,g=(e,t)=>{let n=q.normalize(t).toLowerCase();
for(let r=0;r<e.options.length;r++){let i=e.options[r].textContent.trim();if(q.normalize(i).toLowerCase()===n||i.toLowerCase()===t.toLowerCase())return r}return-1},_=(e,t,n)=>{let r=document.querySelector(`li[data-user="${e}"]`),i=r?.querySelector(`select.employee-rank`),a=r?.querySelector(`.update`);if(!i)return!1;n?i.selectedIndex=t:i.value=t,i.dispatchEvent(new Event(`change`,{bubbles:!0}));let o=r.querySelector(`.ui-selectmenu-status`);
if(o){let e=i.options[i.selectedIndex];e&&(o.textContent=e.textContent.trim())}return a&&(a.classList.remove(`d-hidden`,`t-hide`),a.classList.add(`t-show`)),!0};function v(){let e=X.state,t=e?.employees||{},n=Y.positions(e?.typeName),r=0;for(let e of Object.values(t))if(q.resolve(e.position,n)?.data?.special===`trainer`){let t=e.effectiveness?.working_stats||0;t>=p.EE_TIER_4?r+=3:t>=p.EE_TIER_3?r+=2:t>=p.EE_TIER_2&&(r+=1)}
let i=e?.profile?.rating||0,a=Math.min(20,i)+r,o=e?.detailed?.trains_available??null,s=I.tornDayStart(),c=Object.values(I.getTrainedLog()).reduce((e,t)=>{let n=new Set;return e+(t||[]).filter(e=>{if(!e.ts||e.ts<s)return!1;let t=e._logId||e.ts;return!n.has(t)&&(n.add(t),!0)}).length},0);return o===null?a:Math.max(a,o+c)}function y(){let e=I.getSettings(),t=e.rotationMode||`priority`,n=e.templateModeEnabled||!1,
r=X.state,i=r?.employees||{},a=r?.directorId,o=I.tornDayStart(),s=I.getTrainedLog(),c=e=>(s[e]||[]).filter(e=>e.ts&&e.ts>=o).length,l=v(),u=r?.detailed?.trains_available??l;if(n){let e=I.computeTodayPlan(i,a,l);return Object.entries(e.planned).filter(([e,t])=>t>c(e)).sort(([,e],[,t])=>t-e).map(([e,t])=>({empId:e,empName:i[e]?.name||`#${e}`,planned:t,done:c(e)}))}if(t===`contract_rotational`){I.getRotation();
let e=I.trainExclSet(i),t=I.runningSales(!0).filter(t=>t.active===!1||!i[t.buyerEmpId]||e.has(t.buyerEmpId)?!1:I.contractUsed(t,s)<t.totalTrains),n=t.map(e=>({empId:e.buyerEmpId,empName:i[e.buyerEmpId]?.name||e.buyerName,planned:e.dailyReservation||0,done:c(e.buyerEmpId)})).filter(e=>e.planned>e.done),o=I.reservedLeft(t),l=Math.max(0,u-o),d=I.getTrainQueue(i,l,`rotational`,a,r?.todayNews,r?.typeName),
f=new Set(n.map(e=>e.empId)),p=d.today.filter(e=>!e.done&&e.scheduled&&!f.has(e.empId)).map(e=>({empId:e.empId,empName:e.name,planned:e.planned,done:e.logged}));return[...n,...p]}let d=I.reservedLeft(I.runningSales(!0).filter(e=>e.active!==!1&&(e.dailyReservation||0)>0&&i[e.buyerEmpId])),f=Math.max(0,u-d);return I.getTrainQueue(i,f,t,a,r?.todayNews,r?.typeName).today.filter(e=>!e.done&&e.scheduled).map(e=>({
empId:e.empId,empName:e.name,planned:e.planned,done:e.logged}))}function x(){let e=I.getSettings(),t=e.rotationMode||`priority`,n=e.templateModeEnabled||!1,r=X.state,i=r?.employees||{},a=r?.directorId,o=I.tornDayStart(),s=I.getTrainedLog(),c=e=>(s[e]||[]).filter(e=>e.ts&&e.ts>=o).length,l=[];if(n){let e=I.computeTodayPlan(i,a,r?.detailed?.trains_available??0);l=Object.keys(i).filter(t=>i[t].position===`Director`||String(t)===String(a||``)?!1:(e.planned[t]||0)>0&&c(t)<(e.planned[t]||0))}
else if(t===`contract_rotational`){I.getRotation();let e=I.trainExclSet(i),t=I.runningSales(!0).filter(t=>t.active===!1||!i[t.buyerEmpId]||e.has(t.buyerEmpId)?!1:I.contractUsed(t,s)<t.totalTrains),n=t.filter(e=>{let t=c(e.buyerEmpId),n=e.dailyReservation||0;return n===0?t===0:t<n}).map(e=>e.buyerEmpId),o=I.reservedLeft(t),u=Math.max(0,(r?.detailed?.trains_available??0)-o),d=I.getTrainQueue(i,u,`rotational`,
a,r?.todayNews,r?.typeName).today.filter(e=>!e.done&&e.scheduled).map(e=>e.empId);l=[...n,...d.filter(e=>!n.includes(e))]}else{let e=Y.positions(r?.typeName),n=0;for(let t of Object.values(i))if(q.resolve(t.position,e)?.data?.special===`trainer`){let e=t.effectiveness?.working_stats||0;e>=p.EE_TIER_4?n+=3:e>=p.EE_TIER_3?n+=2:e>=p.EE_TIER_2&&(n+=1)}let o=r?.profile?.rating||0,s=Math.min(20,o)+n,c=r?.detailed?.trains_available??null,
u=c===null?s:c,d=I.runningSales(!0).filter(e=>e.active!==!1&&(e.dailyReservation||0)>0&&i[e.buyerEmpId]),f=c===null?d.reduce((e,t)=>e+(t.dailyReservation||0),0):I.reservedLeft(d),m=Math.max(0,u-f);l=I.getTrainQueue(i,m,t,a,r?.todayNews,r?.typeName).today.filter(e=>!e.done&&e.scheduled).map(e=>e.empId)}return l}let S=()=>{let e=document.getElementById(`tcm-train-next-btn`),t=document.getElementById(`tcm-tn-cancel`);
if(!e)return;e.disabled=!1;let n=(t,n,r)=>{e.style.borderColor=t,e.style.color=n,e.style.background=r},r=e=>{t&&(t.style.visibility=e?`visible`:`hidden`)};if(s===`idle`){e.textContent=`▶ Train Next`,e.title=``,n(`#4ade80`,`#4ade80`,`rgba(74,222,128,0.15)`),r(!1);return}if(r(!0),s===`done`){e.textContent=`✓ Done — Click to Reset`,e.title=``,n(`rgba(74,222,128,0.5)`,`#4ade80`,`rgba(74,222,128,0.12)`),
r(!1);return}let i=a[o],l=`${o+1}/${a.length}`;if(s===`switch`){let t=a.filter(e=>e.trainPosName),r=`${t.indexOf(i)+1} of ${t.length}`;e.textContent=`▶ Move ${r}: ${i?.empName} → ${i?.trainPosName}`,e.title=`Step 1, before any train: move ${r}, ${i?.empName} → ${i?.trainPosName}${i&&f(i)?` (${f(i)})`:``}. Trains come after the moves.`,n(`rgba(245,158,11,0.5)`,`#f59e0b`,`rgba(245,158,11,0.12)`)}else if(s===`train`){
let t=i&&i.plannedTrains>1?` (${(i.doneThisRun||0)+1}/${i.plannedTrains})`:``,r=i&&c.has(i.empId)&&i.trainPosName?` in ${i.trainPosName}`:``;e.textContent=`▶ Train ${l}: ${i?.empName}${t}`,e.title=`Train ${l}: ${i?.empName}${r}${t}`,n(`rgba(74,222,128,0.5)`,`#4ade80`,`rgba(74,222,128,0.15)`)}else if(s===`save`||s===`saveback`){let t=s===`save`?a.filter(e=>e.wantVal).length:a.filter(e=>e.setBack&&!e.savedBack).length;
e.textContent=`▶ Save ${t} ${s===`save`?`move`:`move back`}${t===1?``:`s`} (Submit Changes)`,e.title=s===`save`?`Presses Torn's Submit Changes once to save every move, then the trains start.`:`Presses Torn's Submit Changes once to save everyone back.`,n(`rgba(167,139,250,0.6)`,`#a78bfa`,`rgba(167,139,250,0.15)`)}else if(s===`restoring`){let t=a.filter(e=>e.origPosVal&&!e.gaveUp&&!e.setBack&&(e===i||c.has(e.empId))).length;
e.textContent=`▶ Move back: ${i?.empName} (${t} left)`,e.title=`Step 3, after the trains: move ${i?.empName} back to their old position (${t} left)`,n(`rgba(96,165,250,0.5)`,`#60a5fa`,`rgba(96,165,250,0.12)`)}},C=(e,t)=>{let n=new Map(y().map(e=>[String(e.empId),Math.max(0,(e.planned||0)-(e.done||0))])),r=I.activeTrainProfiles(),a=[],o=new Set;return x().forEach(s=>{if(o.has(s)||i.has(String(s)))return;
o.add(s);let c=document.querySelector(`li[data-user="${s}"]`)?.querySelector(`select.employee-rank`);if(!c)return;let l=r[s]?.pri?r[s]:null,u=l?d(c,l):t,f=u?g(c,u):-1;a.push({empId:s,empName:X.state?.employees?.[s]?.name||`#${s}`,origPosVal:h(s,c.value),trainPosName:f!==-1&&c.selectedIndex!==f?u:null,prof:l,stat:l?``:e,noProfPos:!(!l||u),plannedTrains:n.get(String(s))||1,doneThisRun:0})}),a};function w(){
let e=I.getSettings(),t=e.rotationMode||`priority`,n=X.state;if(!n)return null;let{employees:r,directorId:a}=n,o=I.tornDayStart(),s=I.getTrainedLog(),c=I.trainExclSet(r),l=Object.keys(r||{}).filter(e=>r[e].position!==`Director`&&String(e)!==String(a||``)&&!c.has(e));if(t===`contract_rotational`){I.getRotation();let e=I.trainExclSet(r),t=I.runningSales(!0).filter(t=>t.active!==!1&&r[t.buyerEmpId]&&!e.has(t.buyerEmpId)).filter(e=>I.contractUsed(e,
I.getTrainedLog())<e.totalTrains);for(let e of t){let t=(s[e.buyerEmpId]||[]).filter(e=>e.ts&&e.ts>=o).length,n=e.dailyReservation||0;if((n===0?t===0:t<n)&&!i.has(String(e.buyerEmpId)))return e.buyerEmpId}let c=I.reservedLeft(t),l=Math.max(0,(n.detailed?.trains_available??0)-c);return I.getTrainQueue(r,l,`rotational`,a,n.todayNews,n.typeName).today.find(e=>!e.done&&e.scheduled)?.empId||null}if(e.templateModeEnabled){
let e=I.trainToday(),t=n.detailed?.trains_available??0,o=I.computeTodayPlan(r,a,t),c=Object.entries(o.planned).filter(([,e])=>e>0).sort(([,e],[,t])=>t-e).map(([e])=>e);for(let t of c)if(!i.has(String(t))&&(s[t]||[]).filter(t=>t.date===e&&t.ts).length<(o.planned[t]||0))return t;return null}if(t===`priority`){let e=Y.positions(n.typeName),t=0;for(let n of Object.values(r||{}))if(q.resolve(n.position,
e)?.data?.special===`trainer`){let e=n.effectiveness?.working_stats||0;e>=p.EE_TIER_4?t+=3:e>=p.EE_TIER_3?t+=2:e>=p.EE_TIER_2&&(t+=1)}let c=Math.min(20,n.profile?.rating||0)+t,u=n.detailed?.trains_available??null,d=u===null?c:u,f=I.getTrainQueue(r,d,`priority`,a,n.todayNews,n.typeName).today.find(e=>!e.done&&e.scheduled&&!i.has(String(e.empId)));return f?f.empId:l.map(e=>{let t=r[e],n=t?.effectiveness?.total||t?.effectiveness?.working_stats||0,
i=[50,100,150,200].find(e=>e>n),a=(s[e]||[]).filter(e=>e.ts&&e.ts>=o).length;return{id:e,dist:i?i-n:999,todayDone:a}}).sort((e,t)=>e.dist-t.dist||e.todayDone-t.todayDone)[0]?.id||null}let u=Y.positions(n.typeName),d=0;for(let e of Object.values(r||{}))if(q.resolve(e.position,u)?.data?.special===`trainer`){let t=e.effectiveness?.working_stats||0;t>=p.EE_TIER_4?d+=3:t>=p.EE_TIER_3?d+=2:t>=p.EE_TIER_2&&(d+=1)}
let f=n.profile?.rating||0,m=Math.min(20,f)+d,h=n.detailed?.trains_available??null,g=h===null?m:h,_=I.runningSales(!0).filter(e=>e.active!==!1&&(e.dailyReservation||0)>0&&r[e.buyerEmpId]),v=h===null?_.reduce((e,t)=>e+(t.dailyReservation||0),0):I.reservedLeft(_),y=Math.max(0,g-v);return I.getTrainQueue(r,y,t,a,n.todayNews,n.typeName).today.find(e=>!e.done&&e.scheduled)?.empId||null}function T(){if(i.size>0){
let e=I.trainToday(),t=I.getTrainedLog();for(let n of[...i])(t[n]||[]).some(t=>t.date===e&&t.ts)&&i.delete(n)}if(b.get(`TCM_inject_bar_hidden`,!1)){if(document.getElementById(`tcm-train-inject-bar`)?.remove(),!document.getElementById(`tcm-inject-restore`)){let e=document.createElement(`button`);e.id=`tcm-inject-restore`,e.textContent=`⬡ Show SCM`,e.style.cssText=`position:fixed;bottom:60px;right:12px;z-index:99999;background:rgba(74,222,128,0.15);border:1px solid rgba(74,222,128,0.4);color:#4ade80;border-radius:4px;padding:5px 10px;cursor:pointer;font-size:11px;font-family:Inter,sans-serif;font-weight:700;`,
e.addEventListener(`click`,()=>{b.set(`TCM_inject_bar_hidden`,!1),e.remove(),T()}),document.body.appendChild(e)}return}document.getElementById(`tcm-inject-restore`)?.remove();let d=document.querySelectorAll(`a.train-action[href*="trainemp"], a[href*="trainemp2&ID="], a[href*="trainemp2"], a[href*="step=train"]`);if(!d.length)return;if(!document.getElementById(`tcm-train-inject-bar`)){let i=I.getSettings();
i.rotationMode,i.templateModeEnabled;let p=document.createElement(`div`);p.id=`tcm-train-inject-bar`,p.addEventListener(`click`,e=>{let t=e.target.closest?.(`#tcm-train-next-btn, #tcm-tn-cancel, #tcm-snap-restore, #tcm-ps-btn, #tcm-ps-restore`),n=t&&!t.disabled?ne(document):null;if(!n)return;e.preventDefault(),e.stopImmediatePropagation(),n.click();let r=document.getElementById(`tcm-ti-feedback`);r&&(r.textContent=`↪ Opened the Employees tab. Press again to go on.`,
r.style.color=`#60a5fa`)},!0),p.style.cssText=`margin:8px 0;padding:12px 14px;background:linear-gradient(180deg,#111c2b 0%,#0f1825 100%);border:1px solid #1e2a3a;border-radius:8px;font-family:Inter,sans-serif;color:#e5e7eb;box-sizing:border-box;`;let h=document.createElement(`div`);h.style.cssText=`display:flex;flex-direction:column;gap:8px;`;let v=document.createElement(`span`);v.className=`tcm-tb-lbl`,
v.textContent=`Training mode`,h.appendChild(v);let x=(e,t,n,r)=>{let i=document.createElement(`button`);return i.type=`button`,i.id=e,i.textContent=t,i.className=`tcm-tb-mode`+(n?` on`+(r===`#f59e0b`?` amber`:``):``),i},w=I.getSettings(),D=w.rotationMode||`priority`,O=w.templateModeEnabled||!1,A=`#4ade80`,j=x(`tcm-ti-priority`,`Priority`,!O&&D===`priority`,A),M=x(`tcm-ti-rotational`,`Rotational`,!O&&D===`rotational`,
A),N=x(`tcm-ti-contract-rot`,`Contracts`,!O&&D===`contract_rotational`,`#f59e0b`),P=x(`tcm-ti-manual`,`Manual`,O,A),F=document.createElement(`select`);F.id=`tcm-ti-contract-pick`,F.title=`Which contract Train Next trains. All contracts: each buyer gets their daily trains, the rest go to the rotation.`,F.style.cssText=`background:#0d1117;border:1px solid rgba(245,158,11,0.5);color:#f59e0b;border-radius:4px;padding:3px 6px;font-size:11px;font-weight:700;`;
let L=()=>{let e=I.getSettings(),t=I.runningSales(),n=!e.templateModeEnabled&&e.rotationMode===`contract_rotational`&&t.length>1;if(F.style.display=n?``:`none`,!n)return;let r=t.some(t=>t.id===e.contractPick)?e.contractPick:``;F.innerHTML=`<option value="">All contracts</option>`+t.map(e=>`<option value="${E.esc(e.id)}">Only ${E.esc(e.buyerName||e.buyerEmpId)} (${e.dailyReservation||0} a day)</option>`).join(``),
F.value=r};L(),F.addEventListener(`change`,n=>{n.stopPropagation();let r=I.getSettings();r.contractPick=F.value,I.saveSettings(r),e=!1,t=``,setTimeout(T,50)});let R=document.createElement(`select`);R.id=`tcm-tn-stat`,R.title=`Stat rotation: move everyone into the best position for this stat before their trains, then back. Employees with a Training stat profile (dashboard → Training, when ON) use their own profile instead.`,
R.style.cssText=`background:#0d1117;border:1px solid rgba(167,139,250,0.5);color:#a78bfa;border-radius:4px;padding:3px 6px;font-size:11px;font-weight:700;`,R.innerHTML=`<option value="">Stat: current position</option><option value="man">Stat: MAN</option><option value="int">Stat: INT</option><option value="end">Stat: END</option>`;let z=document.createElement(`button`);z.type=`button`,z.id=`tcm-train-next-btn`,
z.textContent=`▶ Train Next`,z.style.cssText=`width:260px;max-width:100%;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;flex:0 0 auto;padding:3px 12px;border-radius:4px;border:1px solid #4ade80;background:rgba(74,222,128,0.15);color:#4ade80;font-size:12px;font-weight:700;cursor:pointer;font-family:Inter,sans-serif;`;let B=document.createElement(`button`);
B.type=`button`,B.id=`tcm-tn-cancel`,B.textContent=`✕ Cancel`,B.style.cssText=`padding:3px 8px;border-radius:4px;border:1px solid #374151;background:transparent;color:#6b7280;font-size:11px;cursor:pointer;font-family:Inter,sans-serif;flex:0 0 auto;visibility:hidden;`;let H=document.createElement(`div`);H.id=`tcm-ti-feedback`,H.className=`tcm-tb-fb`,H.style.cssText=`width:100%;height:32px;line-height:16px;overflow:hidden;font-size:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word;`;
let U=()=>{let e=I.getSettings(),t=e.rotationMode||`priority`,n=e.templateModeEnabled||!1;[[`tcm-ti-priority`,!n&&t===`priority`,`#4ade80`],[`tcm-ti-rotational`,!n&&t===`rotational`,`#4ade80`],[`tcm-ti-contract-rot`,!n&&t===`contract_rotational`,`#f59e0b`],[`tcm-ti-manual`,n,`#4ade80`]].forEach(([e,t,n])=>{let r=document.getElementById(e);r&&(r.className=`tcm-tb-mode`+(t?` on`+(n===`#f59e0b`?` amber`:``):``))}
),L()};j.addEventListener(`click`,n=>{n.preventDefault(),n.stopPropagation();let r=I.getSettings();r.rotationMode=`priority`,r.templateModeEnabled=!1,I.saveSettings(r),e=!1,t=``,U(),setTimeout(T,50)}),M.addEventListener(`click`,n=>{n.preventDefault(),n.stopPropagation();let r=I.getSettings();r.rotationMode=`rotational`,r.templateModeEnabled=!1,I.saveSettings(r),e=!1,t=``,U(),setTimeout(T,50)}),N.addEventListener(`click`,
n=>{n.preventDefault(),n.stopPropagation();let r=I.getSettings();r.rotationMode=`contract_rotational`,r.templateModeEnabled=!1,I.saveSettings(r),e=!1,t=``,U(),setTimeout(T,50)}),P.addEventListener(`click`,n=>{n.preventDefault(),n.stopPropagation();let r=I.getSettings();r.templateModeEnabled=!0,r.rotationMode=`rotational`,I.saveSettings(r),e=!1,t=``,U(),setTimeout(T,50)}),z.addEventListener(`click`,
e=>{if(e.preventDefault(),e.stopPropagation(),!z||z.disabled)return;if(l){B.click();return}let t=(e,t)=>{for(let n=e;n<a.length;n++)if(t(a[n]))return n;return-1},n=()=>{o=0,s=a.length?`train`:`done`},r=()=>{te(a,e=>document.querySelector(`li[data-user="${e}"] select.employee-rank`)?.value??null).forEach(e=>c.add(e));let e=t(0,e=>c.has(e.empId)&&e.origPosVal&&!e.gaveUp&&!e.setBack);e===-1?(o=0,s=a.some(e=>e.setBack&&!e.savedBack)?`saveback`:`done`):(o=e,
s=`restoring`)};if(s===`idle`||s===`done`){let e=R?.value||``,r=e?u(e):null;if(e&&!r){H&&(H.textContent=`⚠ No position with ${e.toUpperCase()} as primary found.`,H.style.color=`#ef4444`);return}if(a=C(e,r),!a.length){H&&(H.textContent=`⚠ No employees scheduled today in current mode.`,H.style.color=`#ef4444`);return}c.clear();let i=I.getTrainSnapshots();a.forEach(e=>{i[e.empId]&&c.add(e.empId)});let l=t(0,
e=>e.trainPosName);if(l===-1?n():(o=l,s=`switch`),H){let e=a.filter(e=>e.trainPosName),t=a.filter(e=>e.noProfPos),n=[];e.length?n.push(`${e.length} to move: `+e.map(e=>`${e.empName} → ${e.trainPosName} (${f(e)})`).join(`, `)):n.push(`No position changes needed — training in current positions.`),t.length&&n.push(`no free ${t.length===1?`role`:`roles`} for the profile of ${t.map(e=>e.empName).join(`, `)} — current position`),
H.textContent=n.join(` · `),H.style.color=t.length?`#f59e0b`:`#a78bfa`,H.title=H.textContent}S();return}let i=a[o];if(!i){s=`done`,S();return}let d=document.querySelector(`li[data-user="${i.empId}"]`),p=d?.querySelector(`select.employee-rank`),h=d?.querySelector(`a.train-action[href*="trainemp"]`)||d?.querySelector(`a[href*="trainemp"]`),v=(e,t)=>{H&&(H.textContent=e,H.style.color=t)},y=()=>{let e=t(o+1,
e=>e.trainPosName);e===-1?a.some(e=>e.wantVal)?s=`save`:n():o=e,S()},b=e=>document.querySelector(`li[data-user="${e}"] select.employee-rank`)?.value??null,x=e=>{let t=document.querySelector(`#employees .submit-changes button.torn-btn`);t?(t.click(),z.disabled=!0,v(`Saving in Torn…`,`#60a5fa`),setTimeout(()=>{e(),S()},1500)):v(`⚠ Torn's Submit Changes button not found. Reload the Employees tab.`,`#ef4444`)}
;if(s===`save`){let e=a.filter(e=>e.wantVal);x(()=>{let t=new Set(ee(e.map(e=>({empId:e.empId,want:e.wantVal})),b));e.forEach(e=>{t.has(e.empId)&&(e.trainPosName=null)}),v(t.size?`⚠ Torn did not save the move of ${e.filter(e=>t.has(e.empId)).map(e=>e.empName).join(`, `)}: they train in their current position.`:`✓ ${e.length} move${e.length===1?``:`s`} saved. Now the trains.`,t.size?`#f59e0b`:`#4ade80`),
n()})}else if(s===`saveback`){let e=a.filter(e=>e.setBack&&!e.savedBack);x(()=>{let t=new Set(ee(e.map(e=>({empId:e.empId,want:e.origPosVal})),b));e.forEach(e=>{e.savedBack=!0,t.has(e.empId)||(I.clearTrainSnapshot(e.empId),c.delete(e.empId))}),v(t.size?`⚠ Torn did not save ${e.filter(e=>t.has(e.empId)).map(e=>e.empName).join(`, `)} back. Use ↩ Restore saved positions.`:`✓ Everyone is back in their old position.`,
t.size?`#ef4444`:`#60a5fa`),o=0,s=`done`})}else if(s===`switch`){let e=p?g(p,i.trainPosName):-1;if(e===-1){H&&(H.textContent=`⚠ Couldn't move ${i.empName} to ${i.trainPosName} — training in current position.`,H.style.color=`#f59e0b`),i.trainPosName=null,y();return}i.origPosVal=i.origPosVal||p.value,m(i.empId,p,i.origPosVal),_(i.empId,e,!0),i.wantVal=p.options[e]?.value,c.add(i.empId);let t=a.filter((e,
t)=>t>o&&e.trainPosName).length;v(`${i.empName} set to ${i.trainPosName} in the list (not saved yet). ${t?`${t} more to set.`:`Next press saves all moves (Submit Changes).`}`,`#f59e0b`),y()}else if(s===`train`){if(!h){H&&(H.textContent=`⚠ Train link not found for `+i.empName+`.`,H.style.color=`#ef4444`),o++,o>=a.length&&r(),S();return}if((X.state?.detailed?.trains_available??0)<=0){H&&(H.textContent=`⚠ No trains left today.`,
H.style.color=`#ef4444`),r(),S();return}h.click(),I.logTrained(i.empId,i.empName,Math.floor(Date.now()/1e3),null,X.state?.employees?.[i.empId]?.position||``),X.state?.detailed&&X.state.detailed.trains_available!=null&&(X.state.detailed.trains_available=Math.max(0,X.state.detailed.trains_available-1)),i.doneThisRun=(i.doneThisRun||0)+1,i.doneThisRun>=i.plannedTrains&&o++;let e=X.state?.detailed?.trains_available??0;
(o>=a.length||e<=0)&&r(),S()}else if(s===`restoring`){if(!p){H&&(H.textContent=`⚠ Dropdown not found — reload page.`);return}let e=I.getTrainSnapshots()[i.empId]?.name||``,t=V(p,i.origPosVal,e);if(t==null){i.gaveUp=!0,v(`⚠ ${i.empName}'s old position${e?` (${e})`:``} is not in the list. Set it by hand; SCM moved on.`,`#f59e0b`),r(),S();return}i.origPosVal=t,_(i.empId,t,!1),i.setBack=!0,r(),v(`${i.empName} set back${e?` to ${e}`:``} in the list (not saved yet). ${s===`saveback`?`Next press saves (Submit Changes).`:``}`,`#60a5fa`),
S()}}),B.addEventListener(`click`,()=>{let e=e=>!!a.find(t=>t.empId===e)?.origPosVal,t=[...c].find(e);if(t){let e=a.find(e=>e.empId===t).origPosVal;c.delete(t),_(t,e,!1),setTimeout(()=>{let e=document.querySelector(`li[data-user="${t}"] .update button`);e&&(e.click(),I.clearTrainSnapshot(t))},400)}let n=[...c].filter(e).length;H&&(H.textContent=t?n?`Restored 1 position. ${n} left: press Restore again.`:`Restored the last position.`:``,
H.style.color=`#60a5fa`),B.textContent=n?`↩ Restore (${n} left)`:`✕ Cancel`,l=!!n,n||(c.clear(),a=[],o=0,s=`idle`,S())});let re=!b.get(`TCM_highlights_hidden`,!1),W=document.createElement(`button`);W.type=`button`,W.id=`tcm-hl-toggle`,W.textContent=re?`● Highlights`:`○ Highlights`,W.style.cssText=`padding:3px 8px;border-radius:4px;border:1px solid ${re?`rgba(74,222,128,0.3)`:`#374151`};background:${re?`rgba(74,222,128,0.1)`:`transparent`};color:${re?`#4ade80`:`#6b7280`};font-size:11px;cursor:pointer;font-family:Inter,sans-serif;`,
W.addEventListener(`click`,()=>{let e=b.get(`TCM_highlights_hidden`,!1);b.set(`TCM_highlights_hidden`,!e);let t=e;W.textContent=t?`● Highlights`:`○ Highlights`,W.style.borderColor=t?`rgba(74,222,128,0.3)`:`#374151`,W.style.background=t?`rgba(74,222,128,0.1)`:`transparent`,W.style.color=t?`#4ade80`:`#6b7280`,t||document.querySelectorAll(`[data-tcm-flagged]`).forEach(e=>{e.hasAttribute(`data-tcm-next-row`)||(e.style.outline=``,
e.style.outlineOffset=``,e.querySelector(`.tcm-flag-badge`)?.remove())})});let G=document.createElement(`button`);G.type=`button`,G.textContent=`✕ Hide Bar`,G.style.cssText=`padding:3px 8px;border-radius:4px;border:1px solid #374151;background:transparent;color:#6b7280;font-size:11px;cursor:pointer;font-family:Inter,sans-serif;margin-left:4px;`,G.addEventListener(`click`,()=>{b.set(`TCM_inject_bar_hidden`,
!0),document.getElementById(`tcm-train-inject-bar`)?.remove(),T()});let ie=`display:flex;align-items:center;gap:8px;flex-wrap:wrap;width:100%;`,ae=document.createElement(`div`);ae.style.cssText=ie;let K=document.createElement(`div`);K.style.cssText=ie,h.removeChild(v),ae.appendChild(v),ae.appendChild(j),ae.appendChild(M),ae.appendChild(N),ae.appendChild(P),ae.appendChild(F),ae.appendChild(R);let oe=document.createElement(`label`);
oe.style.cssText=`display:inline-flex;align-items:center;gap:4px;font-size:11px;color:#9ca3af;cursor:pointer;`,oe.title=`Leave out employees who have the inactivity penalty on their effectiveness. Trains they miss are not paid back later.`,oe.innerHTML=`<input type="checkbox" id="tcm-tn-excl-inactive"${I.getSettings().excludeInactive?` checked`:``}> Exclude inactives`,oe.addEventListener(`click`,e=>e.stopPropagation()),
oe.querySelector(`input`).addEventListener(`change`,e=>{let t=I.getSettings();t.excludeInactive=e.target.checked,I.saveSettings(t),window.dispatchEvent(new Event(`tcm-settings-changed`)),setTimeout(T,50)}),ae.appendChild(oe);let J=X.state?.detailed?.trains_available,se=J!=null&&X.state?k(J,X._trainBudget(X.state).total):0;if(se>0){let e=document.createElement(`span`);e.style.cssText=`font-size:11px;color:#f59e0b;font-weight:700;`,
e.textContent=`⚠ ${se} train${se>1?`s`:``} will be lost at the reset: use ${se} today`,ae.appendChild(e)}let ce=document.createElement(`span`);ce.className=`tcm-tb-lbl`,ce.textContent=`Today`,K.appendChild(ce),K.appendChild(z),K.appendChild(B),h.appendChild(ae),h.appendChild(K),h.appendChild(H);let le=document.createElement(`button`);le.type=`button`,le.id=`tcm-snap-restore`,le.style.cssText=`padding:3px 10px;border-radius:4px;border:1px solid rgba(96,165,250,0.6);background:rgba(96,165,250,0.15);color:#60a5fa;font-size:11px;font-weight:700;cursor:pointer;font-family:Inter,sans-serif;flex:0 0 auto;visibility:hidden;`,
le.addEventListener(`click`,e=>{if(e.preventDefault(),e.stopPropagation(),le.disabled)return;let t=I.getTrainSnapshots();for(let[e,n]of Object.entries(t)){let t=document.querySelector(`li[data-user="${e}"]`),r=t?.querySelector(`select.employee-rank`);if(!r){X.state?.employees?.[e]||I.clearTrainSnapshot(e);continue}let i=Array.from(r.options).findIndex(e=>e.value===n.val);if(i===-1&&n.name&&(i=g(r,n.name)),
i===-1||r.selectedIndex===i){I.clearTrainSnapshot(e);continue}let a=X.state?.employees?.[e]?.name||`#${e}`;_(e,i,!0),le.disabled=!0,setTimeout(()=>{let r=t.querySelector(`.update`),i=r?.querySelector(`button`);i&&r.classList.contains(`t-show`)&&!r.classList.contains(`d-hidden`)&&(i.click(),I.clearTrainSnapshot(e)),H&&(H.textContent=`↩ ${a} moved back to ${n.name||`their old position`}.`,H.style.color=`#60a5fa`),
le.disabled=!1,T()},400);return}T()}),K.appendChild(W),K.appendChild(G),K.appendChild(le);let ue=document.createElement(`div`);ue.style.cssText=`display:flex;align-items:center;gap:8px;flex-wrap:wrap;width:100%;margin-top:2px;padding-top:10px;border-top:1px solid #1e2a3a;`,ue.innerHTML=`
<span class="tcm-tb-lbl">Train in position</span>
<select id="tcm-ps-emp" style="background:#0d1117;border:1px solid #374151;color:#e5e7eb;border-radius:4px;padding:3px 6px;font-size:11px;"><option value="">— Employee —</option></select>
<select id="tcm-ps-stat" style="background:#0d1117;border:1px solid rgba(245,158,11,0.5);color:#f59e0b;border-radius:4px;padding:3px 6px;font-size:11px;font-weight:700;"><option value="">— Stat —</option><option value="man">MAN</option><option value="int">INT</option><option value="end">END</option></select>
<select id="tcm-ps-pos" style="background:#0d1117;border:1px solid #374151;color:#e5e7eb;border-radius:4px;padding:3px 6px;font-size:11px;"><option value="">— Position —</option></select>
<button id="tcm-ps-btn" type="button" style="padding:3px 12px;border-radius:4px;border:1px solid rgba(245,158,11,0.5);background:rgba(245,158,11,0.12);color:#f59e0b;font-size:11px;font-weight:700;cursor:pointer;font-family:Inter,sans-serif;">▶ Quick Train</button>
<button id="tcm-ps-restore" type="button" style="padding:3px 12px;border-radius:4px;border:1px solid rgba(96,165,250,0.4);background:rgba(96,165,250,0.1);color:#60a5fa;font-size:11px;font-weight:700;cursor:pointer;font-family:Inter,sans-serif;">↩ Restore Position</button>
<span id="tcm-ps-status" class="tcm-tb-fb" style="display:block;width:100%;height:16px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px;color:#6b7280;"></span>`,h.appendChild(ue),p.appendChild(h);function de(e,t){let n=X.state?.typeName;if(!n||!e)return null;let r=Y.positions(n);if(!r)return null;let i=[];for(let[t,n]of Object.entries(r))n.primary===e&&i.push({
name:t,gain:n.priGain,req:n.priReq});return i.length?(i.sort((e,t)=>Math.abs(e.gain-t.gain)/Math.max(e.gain,t.gain,1)>.1?t.gain-e.gain:e.req-t.req),i[0]?.name||null):null}function fe(e,t){let n=p.querySelector(`#tcm-ps-pos`);if(!n)return;n.innerHTML=`<option value="">— Position —</option>`;let r=document.querySelector(`li[data-user="${e}"]`)?.querySelector(`select.employee-rank`);if(!r)return;let i=null,
a=(t||``).toLowerCase(),o=q.normalize(t||``).toLowerCase();if(Array.from(r.options).forEach(e=>{let r=document.createElement(`option`);if(r.value=e.value,r.textContent=e.textContent.trim(),n.appendChild(r),t){let t=e.textContent.trim().toLowerCase(),n=q.normalize(e.textContent.trim()).toLowerCase();(t===a||n===a||t===o||n===o)&&(i=e.value)}}),i!==null&&(n.value=i,!n.value)){for(let e=0;e<n.options.length;
e++)if(n.options[e].textContent.trim().toLowerCase()===a||q.normalize(n.options[e].textContent.trim()).toLowerCase()===a){n.selectedIndex=e;break}}n.value||=r.value,e&&r.value&&b.set(`TCM_ps_orig_`+e,r.value)}p.querySelector(`#tcm-ps-emp`)?.addEventListener(`change`,()=>{let n=p.querySelector(`#tcm-ps-emp`)?.value;e=!!n,t=n||``,r={empId:null,plannedTotal:null,trainedCount:0};let i=p.querySelector(`#tcm-ps-stat`)?.value;
if(n&&fe(n,i?de(i,n):I.profilePosition(X.state?.typeName,I.activeTrainProfiles()[n])),document.querySelectorAll(`[data-tcm-ps-sel],[data-tcm-next-row]`).forEach(e=>{e.style.outline=``,e.style.outlineOffset=``,e.removeAttribute(`data-tcm-ps-sel`),e.removeAttribute(`data-tcm-next-row`)}),n){let e=new Set;document.querySelectorAll(`a[href*="trainemp2&ID="]`).forEach(t=>{let r=(t.href||``).match(/[&?]ID=(\d+)/);
if(!r||r[1]!==String(n))return;let i=t.closest(`[data-user]`)||t.closest(`tr`)||t.closest(`li`)||t.parentElement?.parentElement?.parentElement||t.parentElement?.parentElement;i&&!e.has(i)&&(e.add(i),i.style.outline=`2px solid rgba(74,222,128,0.65)`,i.style.outlineOffset=`-2px`,i.setAttribute(`data-tcm-ps-sel`,`1`))})}}),p.querySelector(`#tcm-ps-stat`)?.addEventListener(`change`,()=>{let e=p.querySelector(`#tcm-ps-emp`)?.value,
t=p.querySelector(`#tcm-ps-stat`)?.value;n=t||``;let r=de(t,e),i=p.querySelector(`#tcm-ps-status`);e&&fe(e,r),i&&(r?(i.textContent=`Best ${t.toUpperCase()} position: ${r}`,i.style.color=`#f59e0b`):t?(i.textContent=`No ${t.toUpperCase()} position found for this company type.`,i.style.color=`#ef4444`):i.textContent=``)}),p.querySelector(`#tcm-ps-btn`)?.addEventListener(`click`,()=>{let e=p.querySelector(`#tcm-ps-emp`),
t=p.querySelector(`#tcm-ps-pos`),n=p.querySelector(`#tcm-ps-status`),i=p.querySelector(`#tcm-ps-btn`),a=e?.value,o=t?.value;if(!a||!o){n&&(n.textContent=`⚠ Pick an employee and position first.`,n.style.color=`#ef4444`);return}let s=document.querySelector(`li[data-user="${a}"]`);if(!s){n&&(n.textContent=`⚠ Employee row not on page — reload.`,n.style.color=`#ef4444`);return}let c=s.querySelector(`select.employee-rank`),
l=s.querySelector(`.update`),u=l?.querySelector(`button`),d=s.querySelector(`a.train-action[href*="trainemp"]`)||s.querySelector(`a[href*="trainemp"]`);if(!c){n&&(n.textContent=`⚠ Position dropdown not found.`,n.style.color=`#ef4444`);return}b.get(`TCM_ps_orig_`+a,c.value);let f=document.getElementById(`emp_message`);f&&f.innerText.trim()!==``&&!i._pendingSubmit&&!i._pendingRestore&&(f.remove(),l&&(l.classList.remove(`t-show`),
l.classList.add(`d-hidden`)));let m=l&&l.classList.contains(`t-show`)&&!l.classList.contains(`d-hidden`),h=X.state?.detailed?.trains_available??1;if(!i._locked){if(i._locked=!0,setTimeout(()=>{i._locked=!1},600),c.value!==o&&!i._pendingRestore){b.set(`TCM_ps_orig_`+a,c.value),c.value=o,c.dispatchEvent(new Event(`change`,{bubbles:!0}));let e=s.querySelector(`.ui-selectmenu-status`);if(e){let t=c.options[c.selectedIndex];
t&&(e.textContent=t.textContent.trim())}l&&(l.classList.remove(`d-hidden`,`t-hide`),l.classList.add(`t-show`)),i._pendingSubmit=!0;let t=y().find(e=>String(e.empId)===String(a)),u=t?Math.max(0,(t.planned||0)-(t.done||0)):0;r={empId:a,plannedTotal:u>0?u:null,trainedCount:0},n&&(n.textContent=`1/3 Position changed — click again to submit.`,n.style.color=`#f59e0b`)}else if((m||i._pendingRestore)&&u)i._pendingSubmit=!1,
i._pendingRestore=!1,u.click(),n&&(n.textContent=`2/3 Submitted — click again to train.`,n.style.color=`#f59e0b`);else if(h>0){if(r.empId===a&&r.plannedTotal!==null&&r.trainedCount>=r.plannedTotal){n&&(n.textContent=`✓ All ${r.plannedTotal}/${r.plannedTotal} trains done — click ↩ Restore Position when ready.`,n.style.color=`#4ade80`);return}if(!d||d.classList.contains(`disabled`)){n&&(n.textContent=`⚠ Train link not available.`,
n.style.color=`#ef4444`);return}d.click();let t=X.state?.employees?.[a]?.name||e?.options[e.selectedIndex]?.textContent?.trim()||a;I.logTrained(a,t,Math.floor(Date.now()/1e3),null,X.state?.employees?.[a]?.position||``),X.state?.detailed&&X.state.detailed.trains_available!=null&&(X.state.detailed.trains_available=Math.max(0,X.state.detailed.trains_available-1)),r.empId===a&&r.trainedCount++;let o=d.closest(`[data-user]`)||d.closest(`tr`)||d.closest(`li`);
if(o){document.querySelectorAll(`.tcm-train-sent-badge`).forEach(e=>e.remove());let e=document.createElement(`span`);e.className=`tcm-train-sent-badge`,e.textContent=`✓ Trained · Quick Train`,Object.assign(e.style,{position:`absolute`,top:`4px`,right:`4px`,background:`rgba(0,0,0,0.88)`,border:`1px solid #f59e0b`,color:`#f59e0b`,fontSize:`10px`,fontWeight:`700`,padding:`2px 8px`,borderRadius:`3px`,fontFamily:`Inter, sans-serif`,
zIndex:`9999`,pointerEvents:`none`,transition:`opacity 1s`}),o.style.position=`relative`,o.appendChild(e),setTimeout(()=>{e.style.opacity=`0`},2500),setTimeout(()=>{e.remove()},3600)}let s=r.empId===a&&r.plannedTotal!==null&&r.trainedCount>=r.plannedTotal;n&&(n.textContent=s?`✓ All ${r.plannedTotal}/${r.plannedTotal} trains done! Use ↩ Restore Position when ready.`:r.empId===a&&r.plannedTotal!==null?`✓ Trained (${r.trainedCount}/${r.plannedTotal})! Click Quick Train to continue, or ↩ Restore Position when done.`:`✓ Trained! Click Quick Train to train again, or use ↩ Restore Position when done.`,
n.style.color=`#4ade80`),i.disabled=!0,setTimeout(()=>{i&&(i.disabled=!1)},2e3)}else n&&(n.textContent=`⚠ No trains left today. Use ↩ Restore Position when ready.`,n.style.color=`#ef4444`)}}),p.querySelector(`#tcm-ps-restore`)?.addEventListener(`click`,()=>{let e=p.querySelector(`#tcm-ps-emp`),t=p.querySelector(`#tcm-ps-status`),n=e?.value;if(!n){t&&(t.textContent=`⚠ Select an employee first.`,t.style.color=`#ef4444`);
return}let r=b.get(`TCM_ps_orig_`+n,``);if(!r){t&&(t.textContent=`⚠ No saved position — use Quick Train first, or move manually in Torn.`,t.style.color=`#f59e0b`);return}let i=document.querySelector(`li[data-user="${n}"]`),a=i?.querySelector(`select.employee-rank`),o=i?.querySelector(`.update`),s=o?.querySelector(`button`);if(!a){t&&(t.textContent=`⚠ Position dropdown not found — reload the page.`,
t.style.color=`#ef4444`);return}if(a.value===r){t&&(t.textContent=`✓ Already in original position.`,t.style.color=`#4ade80`);return}a.value=r,a.dispatchEvent(new Event(`change`,{bubbles:!0}));let c=i?.querySelector(`.ui-selectmenu-status`);if(c){let e=a.options[a.selectedIndex];e&&(c.textContent=e.textContent.trim())}o&&(o.classList.remove(`d-hidden`,`t-hide`),o.classList.add(`t-show`)),t&&(t.textContent=`↩ Restoring…`,
t.style.color=`#60a5fa`),setTimeout(()=>{s?.click(),setTimeout(()=>{t&&(t.textContent=`✓ Position restored.`,t.style.color=`#4ade80`)},600)},400)});let pe=Array.from(document.querySelectorAll(`.title-black.top-round`)).find(e=>e.textContent.trim()===`Manage Company`);if(pe)pe.parentElement.insertBefore(p,pe);else{let e=d[0]?.closest(`#company-wrapper, .company-wrap`)||document.querySelector(`#employees`)?.parentElement||document.querySelector(`#company-wrapper`)||document.body,
t=e?.querySelector(`#employees, ul.members-list, .manage-train-wrap`)||e?.firstElementChild;t&&t.parentElement===e?e.insertBefore(p,t):e?.insertAdjacentElement(`afterbegin`,p)}}let h=document.getElementById(`tcm-ps-emp`);if(h&&h.options.length<=1&&X.state?.employees){let r=X.state.employees,i=X.state.directorId;if(Object.entries(r).forEach(([e,t])=>{if(t.position===`Director`||String(e)===String(i||``))return;
let n=document.createElement(`option`);n.value=e,n.textContent=t.name,h.appendChild(n)}),t){h.value=t,e=!!h.value;let r=document.getElementById(`tcm-ps-stat`);r&&n&&(r.value=n);let i=document.getElementById(`tcm-ps-pos`);if(i&&h.value&&i.options.length<=1){let e=document.querySelector(`li[data-user="${t}"]`)?.querySelector(`select.employee-rank`);e&&(i.innerHTML=`<option value="">— Position —</option>`,
Array.from(e.options).forEach(e=>{let t=document.createElement(`option`);t.value=e.value,t.textContent=e.textContent.trim(),i.appendChild(t)}),i.value=e.value)}}}let v=s===`idle`||s===`done`;{let e=document.getElementById(`tcm-snap-restore`);if(e&&!e.disabled){let t=Object.entries(I.getTrainSnapshots()).filter(([e,t])=>{let n=document.querySelector(`li[data-user="${e}"] select.employee-rank`);if(!n)return!1;
let r=Array.from(n.options).findIndex(e=>e.value===t.val);return r===-1&&t.name&&(r=g(n,t.name)),r===-1||n.selectedIndex===r?(v&&I.clearTrainSnapshot(e),!1):!0}).map(([e])=>e),n=t.length>0&&v&&!0,r=`↩ Restore ${t.length} saved position${t.length===1?``:`s`}`;e.textContent!==r&&(e.textContent=r),e.title=t.map(e=>`${X.state?.employees?.[e]?.name||`#`+e} → ${I.getTrainSnapshots()[e].name||`?`}`).join(`
`),e.style.visibility=n?`visible`:`hidden`}}let x=v?w():null;document.getElementById(`tcm-ti-feedback`),document.querySelectorAll(`[data-tcm-next-row]`).forEach(e=>{e.removeAttribute(`data-tcm-next-row`),e.style.boxShadow=``,e.hasAttribute(`data-tcm-ps-sel`)||(e.hasAttribute(`data-tcm-flagged`)?(e.style.outline=`2px solid rgba(239,68,68,0.6)`,e.style.outlineOffset=`-2px`):(e.style.outline=``,e.style.outlineOffset=``))}
),e!==void 0&&e||document.querySelectorAll(`[data-tcm-ps-sel]`).forEach(e=>{e.style.outline=``,e.style.outlineOffset=``,e.removeAttribute(`data-tcm-ps-sel`)});let D={};d.forEach(e=>{let t=(e.href||``).match(/ID=(\d+)/);if(!t)return;let n=t[1];D[n]||(D[n]=[]),D[n].push(e)});let O=null,A=null;if(x&&D[x]){let t=D[x],n=X.state?.employees?.[x];O=n?.name||`#${x}`;let r=t[0];if(t.length>1&&n){let e=n.company_type||X.state?.profile?.company_type||X.state?.profile?.type,
i=p.TYPE_MAP[e],a=i?Y.positions(i):null,o=(a?q.resolve(n.position,a):null)?.data?.primary;if(o){let e={man:`manual`,int:`intelligence`,end:`endurance`}[o]||o,n=t.find(t=>t.href.toLowerCase().includes(o)||t.href.toLowerCase().includes(e));n&&(r=n)}}r.href,A=r;let i=r.closest(`[data-user]`)||r.closest(`tr`)||r.closest(`li`)||r.parentElement?.parentElement?.parentElement||r.parentElement?.parentElement;
i&&(e===void 0||!e)&&(i.setAttribute(`data-tcm-next-row`,`1`),i.hasAttribute(`data-tcm-flagged`)?(i.style.outline=`2px solid rgba(239,68,68,0.6)`,i.style.outlineOffset=`-2px`,i.style.boxShadow=`inset 0 0 0 3px rgba(74,222,128,0.55)`):(i.style.outline=`2px solid rgba(74,222,128,0.5)`,i.style.outlineOffset=`-2px`))}let j=document.getElementById(`tcm-train-next-btn`);if(j&&v){let t=x,n=O,r=A,i=e&&document.getElementById(`tcm-ps-emp`)?.value||``;
i&&D[i]&&(t=i,n=X.state?.employees?.[i]?.name||`#${i}`,r=D[i][0],document.querySelectorAll(`[data-tcm-next-row]`).forEach(e=>{e.removeAttribute(`data-tcm-next-row`),e.style.boxShadow=``,!e.hasAttribute(`data-tcm-ps-sel`)&&!e.hasAttribute(`data-tcm-flagged`)&&(e.style.outline=``)}));let a=!!i;r&&r.offsetParent===null&&(r=(D[t]||[]).find(e=>e.offsetParent!==null)||r);let o=r&&!r.closest(`[class*="disabled"]`)&&!r.closest(`[class*="done"]`),
s=document.getElementById(`tcm-tn-stat`)?.value||``,c=!a&&t?C(s,s?u(s):null).find(e=>e.trainPosName):null;t&&ne(document)?(j.disabled=!1,j.textContent=`▶ Open Employees tab`,j.title=`Train Next works on the Employees tab. This press only opens it.`,j.style.borderColor=`#60a5fa`,j.style.color=`#60a5fa`,j.style.background=`rgba(96,165,250,0.15)`):c?(j.disabled=!1,j.textContent=`▶ Start: move ${c.empName} to ${c.trainPosName}`,
j.title=`First press plans the run; the next press makes this move. Nobody has been trained yet.`,j.style.borderColor=`#f59e0b`,j.style.color=`#f59e0b`,j.style.background=`rgba(245,158,11,0.15)`):t&&r&&o?(j.disabled=!1,j.title=``,j.textContent=`▶ Train ${n}`,j.style.borderColor=a?`#f59e0b`:`#4ade80`,j.style.color=a?`#f59e0b`:`#4ade80`,j.style.background=a?`rgba(245,158,11,0.15)`:`rgba(74,222,128,0.15)`,
j._nextId=t,j._nextName=n,j._nextHref=r?.href,j._nextLink=r):(j.disabled=!0,j.textContent=X.state?t&&!o?`⚠ Train link not found`:`✓ All done`:`… Loading SCM data`,j.style.borderColor=`#374151`,j.style.color=`#6b7280`,j.style.background=`transparent`)}}let D=new MutationObserver(e=>{ye(e)||(clearTimeout(D._t),D._t=setTimeout(T,document.getElementById(`tcm-train-inject-bar`)?600:150))});D.observe(document.body,
{childList:!0,subtree:!0}),window.addEventListener(`tcm-settings-changed`,()=>T()),T(),setInterval(T,1e4)}C.whenActive(()=>{Re(),Ae(),fe()}),I.pageAllowed()&&($.init(),window.addEventListener(`pageshow`,e=>{e.persisted&&(console.warn(`[TCM] Page restored from bfcache — forcing a fresh refresh.`),$._pendingLoad=!1,$.refresh(!1).catch(e=>console.error(`[TCM] bfcache refresh failed:`,e)))}))})()})();