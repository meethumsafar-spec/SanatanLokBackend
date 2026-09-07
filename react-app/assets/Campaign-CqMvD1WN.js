import{$ as e,Qt as t,Zt as n,_ as r,an as i,i as a,l as o,on as s,y as c}from"./index-jU78-Okb.js";import{n as l,t as u}from"./Footer-I2IV0pK8.js";var d=s(i(),1),f=(e,t=100)=>e?e.length<=t?e:e.slice(0,t).trimEnd()+`...`:``,p=e=>{let t=new Date,n=new Date(e);t.setHours(0,0,0,0),n.setHours(0,0,0,0);let r=n-t;return Math.max(Math.ceil(r/864e5),0)},m=e=>{let t=p(e);return t>0?`${t} days`:`Campaign ended`},h=n();function g(){let[n,i]=(0,d.useState)(`All`),[s,p]=(0,d.useState)([]),[g,_]=(0,d.useState)(!0),[v,y]=(0,d.useState)(!1),[b,x]=(0,d.useState)(`all`),[S,C]=(0,d.useState)(1),[w,T]=(0,d.useState)(1),[E,D]=(0,d.useState)(``),O=n===`All`?s:s.filter(e=>e?.status?.toLowerCase()===n?.toLowerCase()),k=async(e=1,t=b,n=!1)=>{try{n?y(!0):_(!0),D(``);let r=`/campaign?page=${e}&limit=6`;t&&t!==`all`&&(r+=`&status=${encodeURIComponent(t)}`);let i=await a.get(r);if(i.data?.success){let t=i.data?.data,r=t?.campaigns||[],a=t?.pagination||{};p(n?e=>[...e,...r]:r),C(a.page||e),T(a.totalPages||a.pages||1)}else p([]),D(i.data?.message||`Unable to load campaigns.`)}catch(e){console.error(`Campaign fetch error:`,e),D(e?.response?.data?.message||`Unable to load campaigns.`)}finally{_(!1),y(!1)}};(0,d.useEffect)(()=>{k(1,b,!1)},[]);let A=e=>{i(e);let t=e.toLowerCase();x(t),C(1),k(1,t,!1)};return(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(l,{}),(0,h.jsxs)(`section`,{className:`relative overflow-hidden py-10 sm:py-12 lg:py-14`,children:[(0,h.jsx)(`div`,{className:`absolute inset-0 bg-cover bg-center`,style:{backgroundImage:`url('https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=2000&q=90')`}}),(0,h.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/75 to-[#0F172A]/45`}),(0,h.jsx)(`div`,{className:`relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8`,children:(0,h.jsxs)(`div`,{className:`max-w-2xl text-left`,children:[(0,h.jsxs)(`div`,{className:`mb-2 flex items-center gap-2`,children:[(0,h.jsx)(`span`,{className:`h-[2px] w-8 bg-[var(--color-primary)]`}),(0,h.jsx)(`span`,{className:`text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-primary-2)]`,children:`Fundraising Campaigns`})]}),(0,h.jsxs)(`h1`,{className:`text-2xl font-extrabold leading-[1.15] text-white sm:text-3xl lg:text-4xl`,children:[`Support Our`,` `,(0,h.jsx)(`span`,{className:`text-[var(--color-primary)]`,children:`Fundraising Campaigns`})]}),(0,h.jsx)(`p`,{className:`mt-3 max-w-xl text-xs leading-5 text-white/85 sm:text-sm sm:leading-6`,children:`Every contribution helps us serve society through education, healthcare, Gau Seva, food distribution, temple restoration, and disaster relief.`}),(0,h.jsxs)(`div`,{className:`mt-5 flex items-center gap-2`,children:[(0,h.jsx)(`span`,{className:`h-[3px] w-10 rounded-full bg-[var(--color-primary)]`}),(0,h.jsx)(`span`,{className:`h-[3px] w-3 rounded-full bg-[var(--color-primary-2)]`})]})]})})]}),(0,h.jsxs)(`section`,{className:`relative overflow-hidden bg-[#fffaf5] py-12 sm:py-14 lg:py-16`,children:[(0,h.jsx)(`div`,{className:`absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#f26c0c]/10 blur-[110px]`}),(0,h.jsx)(`div`,{className:`absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-[#ff9f43]/10 blur-[110px]`}),(0,h.jsxs)(`div`,{className:`relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-8`,children:[(0,h.jsx)(`div`,{className:`mb-10 flex flex-wrap items-center justify-start gap-2 sm:gap-3`,children:[`All`,`Active`,`Completed`].map(e=>{let n=b?.toLowerCase()===e?.toLowerCase();return(0,h.jsx)(t,{to:`?status=${e.toLowerCase()}`,onClick:()=>A(e),className:`
                      inline-flex
                      cursor-pointer
                      items-center
                      justify-center
                      rounded-lg
                      border
                      px-5
                      py-2.5
                      text-sm
                      font-semibold
                      transition-all
                      duration-300
                      ${n?`border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-md shadow-orange-500/20`:`border-gray-200 bg-white text-gray-600 hover:border-[var(--color-primary)] hover:bg-orange-50 hover:text-[var(--color-primary)]`}
                    `,children:e},e)})}),!g&&E&&(0,h.jsxs)(`div`,{className:`mb-10 rounded-2xl border border-red-100 bg-white px-6 py-12 text-center shadow-sm`,children:[(0,h.jsx)(`div`,{className:`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl font-bold text-red-500`,children:`!`}),(0,h.jsx)(`h3`,{className:`text-lg font-bold text-gray-800`,children:`Unable to Load Campaigns`}),(0,h.jsx)(`p`,{className:`mx-auto mt-2 max-w-md text-sm text-gray-500`,children:E}),(0,h.jsx)(`button`,{type:`button`,onClick:()=>k(1,b,!1),className:`mt-5 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-dark)]`,children:`Try Again`})]}),g&&(0,h.jsx)(`div`,{className:`grid gap-6 sm:grid-cols-2 lg:grid-cols-3`,children:Array.from({length:6}).map((e,t)=>(0,h.jsxs)(`div`,{className:`overflow-hidden rounded-2xl bg-white shadow-md`,children:[(0,h.jsx)(`div`,{className:`h-56 animate-pulse bg-gray-200`}),(0,h.jsxs)(`div`,{className:`space-y-4 p-5`,children:[(0,h.jsx)(`div`,{className:`h-5 w-3/4 animate-pulse rounded bg-gray-200`}),(0,h.jsx)(`div`,{className:`h-3 w-full animate-pulse rounded bg-gray-200`}),(0,h.jsx)(`div`,{className:`h-3 w-5/6 animate-pulse rounded bg-gray-200`}),(0,h.jsx)(`div`,{className:`h-3 w-full animate-pulse rounded bg-gray-200`}),(0,h.jsx)(`div`,{className:`h-2 w-full animate-pulse rounded-full bg-gray-200`}),(0,h.jsxs)(`div`,{className:`flex gap-3`,children:[(0,h.jsx)(`div`,{className:`h-10 flex-1 animate-pulse rounded-lg bg-gray-200`}),(0,h.jsx)(`div`,{className:`h-10 w-12 animate-pulse rounded-lg bg-gray-200`})]})]})]},t))}),!g&&!E&&O.length>0&&(0,h.jsx)(`div`,{className:`grid gap-6 sm:grid-cols-2 lg:grid-cols-3`,children:O.map(n=>{let i=Number(n?.raised||0),a=Number(n?.fundraisingGoal||n?.goal||0),s=a>0?Math.min(i/a*100,100):0,l=n?.status?.toLowerCase();return(0,h.jsxs)(`div`,{className:`\r
                          group\r
                          relative\r
                          overflow-hidden\r
                          rounded-2xl\r
                          bg-white\r
                          shadow-md\r
                          transition-all\r
                          duration-500\r
                          hover:-translate-y-1\r
                          hover:shadow-xl\r
                        `,children:[(0,h.jsx)(`div`,{className:`absolute left-0 right-0 top-0 z-10 h-1 bg-gradient-to-r from-[var(--color-primary-dark)] via-[var(--color-primary)] to-[var(--color-primary-2)]`}),(0,h.jsxs)(`div`,{className:`relative h-56 overflow-hidden`,children:[(0,h.jsx)(`img`,{src:n?.heroImage?.url,alt:n?.title||`Campaign`,className:`\r
                              h-full\r
                              w-full\r
                              object-cover\r
                              transition\r
                              duration-700\r
                              group-hover:scale-105\r
                            `}),(0,h.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent`}),(0,h.jsx)(`span`,{className:`
                              absolute
                              left-4
                              top-4
                              rounded-md
                              px-3
                              py-1.5
                              text-[10px]
                              font-bold
                              uppercase
                              tracking-wider
                              shadow-sm
                              ${l===`active`?`bg-[var(--color-primary)] text-white`:`bg-[var(--color-dark)] text-white`}
                            `,children:n?.status}),(0,h.jsx)(`div`,{className:`absolute bottom-4 left-4 flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary)] text-sm text-white shadow-lg`,children:(0,h.jsx)(r,{})})]}),(0,h.jsxs)(`div`,{className:`p-5`,children:[(0,h.jsx)(`h3`,{className:`line-clamp-2 text-xl font-bold leading-tight text-[var(--color-ink)] transition duration-300 group-hover:text-[var(--color-primary)]`,children:n?.title}),(0,h.jsx)(`p`,{className:`mt-3 line-clamp-3 text-sm leading-6 text-gray-600`,children:f(n?.description)}),(0,h.jsxs)(`div`,{className:`mt-5`,children:[(0,h.jsxs)(`div`,{className:`mb-2 flex items-center justify-between text-xs font-semibold`,children:[(0,h.jsxs)(`span`,{className:`text-[var(--color-ink)]`,children:[`₹`,i.toLocaleString(`en-IN`),` `,`Raised`]}),(0,h.jsxs)(`span`,{className:`text-[var(--color-primary)]`,children:[Math.round(s),`%`]})]}),(0,h.jsx)(`div`,{className:`h-2 w-full overflow-hidden rounded-full bg-gray-200`,children:(0,h.jsx)(`div`,{className:`\r
                                  h-full\r
                                  rounded-full\r
                                  bg-gradient-to-r\r
                                  from-[var(--color-primary-dark)]\r
                                  to-[var(--color-primary-bright)]\r
                                  transition-all\r
                                  duration-700\r
                                `,style:{width:`${s}%`}})}),(0,h.jsxs)(`div`,{className:`mt-2 flex items-center justify-between text-xs text-gray-500`,children:[(0,h.jsxs)(`span`,{children:[`Goal ₹`,a.toLocaleString(`en-IN`)]}),l===`active`?(0,h.jsx)(`span`,{className:`font-medium text-[var(--color-primary)]`,children:m(n?.endDate)}):(0,h.jsx)(`span`,{className:`font-semibold text-[var(--color-primary)]`,children:`Completed`})]})]}),(0,h.jsxs)(`div`,{className:`mt-5 flex items-center gap-2 border-t border-gray-100 pt-4 text-xs text-gray-500`,children:[(0,h.jsx)(c,{className:`shrink-0 text-[var(--color-primary)]`}),(0,h.jsx)(`span`,{children:l===`active`?`Ends in ${m(n?.endDate)}`:`Campaign Successfully Completed`})]}),(0,h.jsxs)(`div`,{className:`mt-5 flex gap-2`,children:[(0,h.jsxs)(t,{to:`/donation?campaign=${n?._id||n?.id}`,className:`\r
                                flex\r
                                flex-1\r
                                cursor-pointer\r
                                items-center\r
                                justify-center\r
                                gap-2\r
                                rounded-lg\r
                                bg-[var(--color-primary)]\r
                                px-4\r
                                py-3\r
                                text-sm\r
                                font-semibold\r
                                text-white\r
                                transition-all\r
                                duration-300\r
                                hover:bg-[var(--color-primary-dark)]\r
                                hover:shadow-md\r
                              `,children:[(0,h.jsx)(e,{}),`Donate Now`]}),(0,h.jsx)(t,{to:`/campaigns/${n?._id||n?.id}`,className:`\r
                                flex\r
                                h-11\r
                                w-11\r
                                cursor-pointer\r
                                items-center\r
                                justify-center\r
                                rounded-lg\r
                                border\r
                                border-[var(--color-primary)]\r
                                text-[var(--color-primary)]\r
                                transition-all\r
                                duration-300\r
                                hover:bg-[var(--color-primary)]\r
                                hover:text-white\r
                              `,"aria-label":`View campaign details`,children:(0,h.jsx)(o,{})})]})]})]},n?._id||n?.id)})}),!g&&!E&&O.length===0&&(0,h.jsx)(`div`,{className:`flex min-h-[280px] items-center justify-center rounded-2xl bg-white px-6 text-center shadow-sm`,children:(0,h.jsxs)(`div`,{children:[(0,h.jsx)(`div`,{className:`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-[var(--color-primary)]`,children:(0,h.jsx)(r,{})}),(0,h.jsx)(`h3`,{className:`text-xl font-bold text-[var(--color-ink)]`,children:`No Campaigns Available`}),(0,h.jsx)(`p`,{className:`mt-2 text-sm text-gray-500`,children:`There are currently no campaigns available for this category.`})]})}),!g&&!E&&S<w&&(0,h.jsx)(`div`,{className:`mt-10 flex justify-center`,children:(0,h.jsx)(`button`,{type:`button`,onClick:()=>k(S+1,b,!0),disabled:v,className:`\r
                    inline-flex\r
                    min-w-[140px]\r
                    cursor-pointer\r
                    items-center\r
                    justify-center\r
                    rounded-lg\r
                    border\r
                    border-[var(--color-primary)]\r
                    bg-[var(--color-primary)]\r
                    px-6\r
                    py-3\r
                    text-sm\r
                    font-semibold\r
                    text-white\r
                    transition-all\r
                    duration-300\r
                    hover:bg-[var(--color-primary-dark)]\r
                    disabled:cursor-not-allowed\r
                    disabled:opacity-60\r
                  `,children:v?(0,h.jsxs)(`span`,{className:`flex items-center gap-2`,children:[(0,h.jsx)(`span`,{className:`h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white`}),`Loading...`]}):`Load More`})})]})]}),(0,h.jsx)(u,{})]})}export{g as default};