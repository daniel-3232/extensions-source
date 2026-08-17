const S="search_history";const k=document.getElementById("mobile-back-btn");k?.addEventListener("click",()=>{history.length>1?history.back():window.location.href="/"});function H(){try{const t=localStorage.getItem(S);return t?JSON.parse(t):[]}catch{return[]}}function O(t){if(!t||typeof t!="string")return;const e=t.trim();if(e)try{let s=H();s=s.filter(a=>a!==e),s.unshift(e),s.length>10&&(s=s.slice(0,10)),localStorage.setItem(S,JSON.stringify(s))}catch{}}function N(){try{localStorage.removeItem(S)}catch{}}function C(){const t=document.getElementById("search-history-list"),e=document.getElementById("search-history-empty"),s=document.getElementById("clear-history-btn"),a=document.getElementById("search-default-view");if(!t||!e||!a)return;const r=a.dataset.searchAction||"/search",d=H();if(d.length===0){t.classList.add("hidden"),t.innerHTML="",e.classList.remove("hidden"),s?.classList.add("hidden");return}e.classList.add("hidden"),s?.classList.remove("hidden"),t.classList.remove("hidden"),t.classList.add("flex","flex-wrap","gap-2"),t.innerHTML=d.map(i=>`
      <a 
        href="${r}?q=${encodeURIComponent(i)}"
        class="px-3 py-1.5 text-sm bg-muted hover:bg-muted/80 text-foreground rounded-full transition-colors"
      >${l(i)}</a>
    `).join("")}const P=document.getElementById("clear-history-btn");P?.addEventListener("click",()=>{N(),C()});const R=new URLSearchParams(window.location.search),L=decodeURIComponent(R.get("q")||""),B=20,v=100;let g=1,w=1,x=!1;const $=document.getElementById("search-results-container"),j=$?.dataset.localePrefix||"",D=$?.dataset.tUpdated||"更新",Y=$?.dataset.tStatusOngoing||"连载中",q=$?.dataset.tStatusCompleted||"完结",E=document.getElementById("search-skeleton"),f=document.getElementById("search-results-list"),u=document.getElementById("search-load-trigger"),b=document.getElementById("search-no-more"),M=document.getElementById("search-empty"),T=document.getElementById("search-error"),A=document.getElementById("search-total");L?(O(L),_(L,1,!1)):(E?.classList.add("hidden"),C());const W=new IntersectionObserver(t=>{t.forEach(e=>{e.isIntersecting&&!x&&g<w&&g<v&&_(L,g+1,!0)})},{rootMargin:"200px",threshold:0});u&&W.observe(u);async function _(t,e,s){if(x)return;const a=Math.min(Math.max(1,Number(e)||1),v);if(a===e){x=!0,s||(E?.classList.remove("hidden"),f?.classList.add("hidden"),u?.classList.add("hidden"),b?.classList.add("hidden"),M?.classList.add("hidden"),T?.classList.add("hidden"));try{const r="https://hipapi1.s3file.top",d=r.endsWith("/v1")?r:r.endsWith("/")?`${r}v1`:`${r}/v1`,i=new URL(`${d}/search`);i.searchParams.set("q",t),i.searchParams.set("page",String(a)),i.searchParams.set("page_size",String(B));const o=await fetch(i.toString(),{method:"GET",headers:{"Content-Type":"application/json"}});if(!o.ok)throw new Error(`HTTP ${o.status}`);const n=await o.json();let c;if(n?.code===200&&n?.data)c=n.data;else if(n?.data&&typeof n.total<"u")c=n;else throw new Error("Invalid response format");const{data:h,total:m,page:p,total_pages:y}=c;if(g=Math.min(v,Math.max(1,Number(p)||1)),w=Math.min(v,Math.max(1,Number(y)||Math.ceil(Number(m||0)/B))),A&&(A.textContent=m.toLocaleString()),E?.classList.add("hidden"),!Array.isArray(h)||h.length===0){s?(b?.classList.remove("hidden"),u?.classList.add("hidden")):M?.classList.remove("hidden"),x=!1;return}V(h,s),g<w&&g<v?(u?.classList.remove("hidden"),b?.classList.add("hidden")):(u?.classList.add("hidden"),b?.classList.remove("hidden"))}catch{E?.classList.add("hidden"),u?.classList.add("hidden"),s||T?.classList.remove("hidden")}x=!1}}function X(t){try{return!t||typeof t!="string"?"/assets/images/defaultCover.webp":t.startsWith("http://")||t.startsWith("https://")?t:`https://cover.s3imgs.top${t}`}catch{return"/assets/images/defaultCover.webp"}}function z(t){if(!t)return"";try{const e=new Date(t),s=e.getFullYear().toString().slice(-2),a=String(e.getMonth()+1).padStart(2,"0"),r=String(e.getDate()).padStart(2,"0");return`${s}.${a}.${r}`}catch{return""}}function G(t){return t==="completed"?q:t==="ongoing"?Y:""}function J(t){return!Array.isArray(t)||t.length===0?"":t[0]?.name||""}function F(t){return!Array.isArray(t)||t.length===0?"":t[0]?.name||""}function K(t,e=""){const s=[],a=new Set,r=String(e||"").trim();r&&a.add(r);const d=o=>{const n=String(o||"").trim();!n||a.has(n)||s.length>=4||(a.add(n),s.push(n))},i=(o,n=0)=>{if(!(s.length>=4||n>3||o==null)){if(typeof o=="string"||typeof o=="number"){d(o);return}if(Array.isArray(o)){o.forEach(c=>i(c,n+1));return}typeof o=="object"&&Object.values(o).forEach(c=>i(c,n+1))}};return i(t),s.join(" / ")}function l(t){const e=document.createElement("div");return e.textContent=t,e.innerHTML}function V(t,e=!1){if(!f)return;e||(f.innerHTML="");const s='<span class="inline-block w-1 h-1 rounded-full bg-muted-foreground/25 mx-1"></span>',a=f.children.length;t.forEach((r,d)=>{const i=r.id||"",o=r.vertical_image_url||r.cover_image_url||"",n=X(o),c=J(r.authors||[]),h=F(r.genres||[]),m=K(r.alt_titles,r.title||""),p=z(r.updated_at||""),y=G(r.status||""),U=`${j}/works/${i}`,I=document.createElement("div");I.innerHTML=`
        <a href="${U}" class="flex rounded-lg py-2 hover:bg-muted/30 transition-colors">
          <div class="flex items-center flex-1 min-w-0">
            <div class="relative overflow-hidden w-20 h-28 shrink-0 rounded-lg bg-muted">
              <img
                alt="${l(r.title||"")}"
                width="80"
                height="112"
                loading="${a+d>=6?"lazy":"eager"}"
                decoding="${a+d>=6?"async":"auto"}"
                class="absolute inset-0 w-full h-full object-cover"
                src="${l(n)}"
                onerror="this.src='/assets/images/defaultCover.webp'"
              />
              <div class="absolute inset-0 border border-green-400 rounded-lg pointer-events-none"></div>
            </div>
            
            <div class="flex flex-col flex-1 min-w-0 ml-4">
              <h3 class="font-semibold text-base line-clamp-2 mb-1.5 text-foreground break-words">
                ${l(r.title||"")}
              </h3>

              ${m?`
                <div class="max-w-[13rem] truncate text-xs text-foreground/55 mb-1.5 md:max-w-[16rem] lg:max-w-[18rem]" title="${l(m)}">
                  ${l(m)}
                </div>
              `:""}
              
              <div class="line-clamp-1 text-sm text-muted-foreground mb-3 flex items-center flex-wrap">
                ${h?`<span>${l(h)}</span>`:""}
                ${h&&c?s:""}
                ${c?`<span>${l(c)}</span>`:""}
              </div>
              
              <div class="line-clamp-1 text-xs text-muted-foreground flex items-center flex-wrap">
                ${p?`<span>${l(p)} ${D}</span>`:""}
                ${p&&y?s:""}
                ${y?`<span>${l(y)}</span>`:""}
              </div>
            </div>
          </div>
        </a>
      `,f.appendChild(I)}),f.classList.remove("hidden")}
