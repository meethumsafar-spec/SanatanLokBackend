import{A as e,Bt as t,D as n,L as r,O as i,R as a,Rt as o,W as s,Xt as c,a as l,an as u,i as d,in as f,j as p,jt as m,q as h,w as g,wt as _}from"./index-1tjicMqX.js";var v=u(f(),1),y=c(),b=()=>{let{accessToken:c}=l(),u=()=>{let e=c||sessionStorage.getItem(`accessToken`)||localStorage.getItem(`token`);return e?{Authorization:`Bearer ${e}`}:{}},[f,b]=(0,v.useState)([]),[x,S]=(0,v.useState)(!0),[C,w]=(0,v.useState)(!1),[T,E]=(0,v.useState)(``),[D,O]=(0,v.useState)(``),[k,A]=(0,v.useState)(``),[j,M]=(0,v.useState)(1),[N]=(0,v.useState)(10),[P,F]=(0,v.useState)({page:1,limit:10,total:0,pages:1}),[ee,I]=(0,v.useState)(!1),[L,R]=(0,v.useState)(!1),[z,B]=(0,v.useState)(null),[V,H]=(0,v.useState)(null),[U,W]=(0,v.useState)({tag:``,title:``,visibility:`public`,publishedAt:``,active:!0,file:null}),G=async()=>{try{S(!0),E(``);let e=await d.get(`/doc`,{params:{page:j,limit:N,visibility:`public`},headers:{...u()}}),t=e?.data?.data??e?.data??{};b(t?.documents||[]),F(t?.pagination||{page:1,limit:N,total:0,pages:1})}catch(e){console.error(e),E(e?.response?.data?.message||e.message||`Failed to load documents`)}finally{S(!1)}};(0,v.useEffect)(()=>{G()},[j,c]);let K=e=>{let{name:t,value:n,type:r,checked:i,files:a}=e.target;if(r===`checkbox`){W(e=>({...e,[t]:i}));return}if(r===`file`){W(e=>({...e,file:a?.[0]||null}));return}W(e=>({...e,[t]:n}))},q=()=>{W({tag:``,title:``,visibility:`public`,publishedAt:``,active:!0,file:null}),B(null),R(!1)},J=()=>{q(),I(!0)},Y=e=>{B(e),W({tag:e.tag||``,title:e.title||``,visibility:e.visibility||`public`,publishedAt:e.publishedAt?e.publishedAt.substring(0,10):``,active:e.active===void 0||e.active,file:null}),R(!0),I(!0)},X=async e=>{e.preventDefault();try{if(w(!0),E(``),O(``),!L&&!U.file){E(`Please select a document file.`),w(!1);return}let e=new FormData;e.append(`tag`,U.tag.trim()),e.append(`title`,U.title.trim()),e.append(`visibility`,U.visibility),U.publishedAt&&e.append(`publishedAt`,U.publishedAt),e.append(`active`,U.active.toString()),U.file&&e.append(`file`,U.file);let t=L?`/doc/${z._id}`:`/doc`,n=await d({method:L?`put`:`post`,url:t,data:e,headers:{...u()}});n?.data?.data??n?.data,O(L?`Legal document updated successfully.`:`Legal document created successfully.`),I(!1),q(),await G()}catch(e){console.error(e),E(e.message||`Something went wrong. Please try again.`)}finally{w(!1)}},Z=async e=>{if(window.confirm(`Are you sure you want to delete this legal document?`))try{E(``),O(``),await d.delete(`/doc/${e}`,{headers:{...u()}}),O(`Legal document deleted successfully.`),await G()}catch(e){console.error(e),E(e.message||`Failed to delete document.`)}},Q=async e=>{try{if(E(``),e.url){H({...e,previewUrl:e.url});return}let t=await d.get(`/doc/${e._id}/url`,{headers:{...u()}}),n=t?.data?.data??t?.data??{};H({...e,previewUrl:n.url})}catch(e){console.error(e),E(e.message||`Unable to open document.`)}},$=f.filter(e=>{let t=k.toLowerCase();return e.title?.toLowerCase().includes(t)||e.tag?.toLowerCase().includes(t)||e.fileName?.toLowerCase().includes(t)}),te=e=>e?e<1024?`${e} B`:e<1048576?`${(e/1024).toFixed(1)} KB`:`${(e/1048576).toFixed(1)} MB`:`0 KB`,ne=e=>e?new Date(e).toLocaleDateString(`en-IN`,{day:`2-digit`,month:`short`,year:`numeric`}):`-`;return(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(`style`,{children:`
        .modal-scrollbar-hidden {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .modal-scrollbar-hidden::-webkit-scrollbar {
          display: none;
        }
      `}),(0,y.jsxs)(`div`,{className:`space-y-6`,children:[(0,y.jsxs)(`div`,{className:`flex flex-col justify-between gap-4 md:flex-row md:items-center`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`p`,{className:`text-sm font-semibold uppercase tracking-wider text-[var(--color-primary)]`,children:`Administration`}),(0,y.jsx)(`h1`,{className:`mt-1 text-3xl font-black text-[var(--color-dark)]`,children:`Legal Documents`}),(0,y.jsx)(`p`,{className:`mt-1 text-sm text-slate-500`,children:`Manage privacy policies, terms, disclaimers and other legal documents.`})]}),(0,y.jsxs)(`button`,{onClick:J,className:`\r
            inline-flex\r
            items-center\r
            justify-center\r
            gap-2\r
            rounded-xl\r
            bg-[var(--color-primary)]\r
            px-5\r
            py-3\r
            text-sm\r
            font-semibold\r
            text-white\r
            shadow-lg\r
            shadow-orange-500/20\r
            transition\r
            hover:bg-[var(--color-primary-dark)]\r
            hover:-translate-y-0.5\r
          `,children:[(0,y.jsx)(_,{}),`Add Document`]})]}),T&&(0,y.jsxs)(`div`,{className:`flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600`,children:[(0,y.jsx)(`span`,{children:T}),(0,y.jsx)(`button`,{onClick:()=>E(``),className:`text-red-400 hover:text-red-600`,children:(0,y.jsx)(o,{})})]}),D&&(0,y.jsxs)(`div`,{className:`flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700`,children:[(0,y.jsx)(`span`,{children:D}),(0,y.jsx)(`button`,{onClick:()=>O(``),className:`text-green-500 hover:text-green-700`,children:(0,y.jsx)(o,{})})]}),(0,y.jsxs)(`div`,{className:`grid gap-4 md:grid-cols-3`,children:[(0,y.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm`,children:(0,y.jsxs)(`div`,{className:`flex items-center justify-between`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Total Documents`}),(0,y.jsx)(`h3`,{className:`mt-1 text-2xl font-black text-[var(--color-dark)]`,children:P.total})]}),(0,y.jsx)(`div`,{className:`flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-blue-bg)] text-[var(--color-nav)]`,children:(0,y.jsx)(h,{})})]})}),(0,y.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm`,children:(0,y.jsxs)(`div`,{className:`flex items-center justify-between`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Current Page`}),(0,y.jsx)(`h3`,{className:`mt-1 text-2xl font-black text-[var(--color-dark)]`,children:P.page})]}),(0,y.jsx)(`div`,{className:`flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[var(--color-primary)]`,children:(0,y.jsx)(e,{})})]})}),(0,y.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm`,children:(0,y.jsxs)(`div`,{className:`flex items-center justify-between`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Active Documents`}),(0,y.jsx)(`h3`,{className:`mt-1 text-2xl font-black text-[var(--color-dark)]`,children:f.filter(e=>e.active).length})]}),(0,y.jsx)(`div`,{className:`flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[var(--color-accent)]`,children:(0,y.jsx)(g,{})})]})})]}),(0,y.jsxs)(`div`,{className:`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm`,children:[(0,y.jsxs)(`div`,{className:`flex flex-col gap-4 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`h2`,{className:`font-bold text-[var(--color-dark)]`,children:`All Documents`}),(0,y.jsx)(`p`,{className:`text-xs text-slate-400`,children:`Manage uploaded legal documents`})]}),(0,y.jsxs)(`div`,{className:`relative w-full md:w-72`,children:[(0,y.jsx)(m,{className:`absolute left-3 top-1/2 -translate-y-1/2 text-slate-400`}),(0,y.jsx)(`input`,{type:`text`,value:k,onChange:e=>A(e.target.value),placeholder:`Search documents...`,className:`\r
                w-full\r
                rounded-xl\r
                border\r
                border-slate-200\r
                bg-slate-50\r
                py-2.5\r
                pl-10\r
                pr-4\r
                text-sm\r
                outline-none\r
                transition\r
                focus:border-[var(--color-primary)]\r
                focus:bg-white\r
                focus:ring-2\r
                focus:ring-orange-100\r
              `})]})]}),x?(0,y.jsx)(`div`,{className:`flex min-h-64 items-center justify-center`,children:(0,y.jsx)(`div`,{className:`h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[var(--color-primary)]`})}):$.length===0?(0,y.jsxs)(`div`,{className:`flex min-h-64 flex-col items-center justify-center px-6 text-center`,children:[(0,y.jsx)(`div`,{className:`flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-blue-bg)] text-2xl text-[var(--color-nav)]`,children:(0,y.jsx)(h,{})}),(0,y.jsx)(`h3`,{className:`mt-4 font-bold text-[var(--color-dark)]`,children:`No legal documents found`}),(0,y.jsx)(`p`,{className:`mt-1 text-sm text-slate-400`,children:`Add your first legal document.`})]}):(0,y.jsx)(`div`,{className:`overflow-x-auto`,children:(0,y.jsxs)(`table`,{className:`w-full min-w-[950px]`,children:[(0,y.jsx)(`thead`,{children:(0,y.jsxs)(`tr`,{className:`border-b border-slate-200 bg-slate-50 text-left`,children:[(0,y.jsx)(`th`,{className:`px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-400`,children:`Document`}),(0,y.jsx)(`th`,{className:`px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-400`,children:`Tag`}),(0,y.jsx)(`th`,{className:`px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-400`,children:`Visibility`}),(0,y.jsx)(`th`,{className:`px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-400`,children:`Status`}),(0,y.jsx)(`th`,{className:`px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-400`,children:`Published`}),(0,y.jsx)(`th`,{className:`px-5 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-400`,children:`Actions`})]})}),(0,y.jsx)(`tbody`,{children:$.map(e=>(0,y.jsxs)(`tr`,{className:`border-b border-slate-100 transition hover:bg-slate-50`,children:[(0,y.jsx)(`td`,{className:`px-5 py-4`,children:(0,y.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,y.jsx)(`div`,{className:`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[var(--color-primary)]`,children:(0,y.jsx)(h,{})}),(0,y.jsxs)(`div`,{className:`min-w-0`,children:[(0,y.jsx)(`p`,{className:`truncate font-semibold text-[var(--color-dark)]`,children:e.title}),(0,y.jsx)(`p`,{className:`mt-1 max-w-xs truncate text-xs text-slate-400`,children:e.fileName||`No file name`}),(0,y.jsx)(`p`,{className:`mt-0.5 text-[11px] text-slate-400`,children:te(e.fileSize)})]})]})}),(0,y.jsx)(`td`,{className:`px-5 py-4`,children:(0,y.jsx)(`span`,{className:`rounded-lg bg-[var(--color-blue-bg)] px-3 py-1 text-xs font-semibold capitalize text-[var(--color-nav)]`,children:e.tag})}),(0,y.jsx)(`td`,{className:`px-5 py-4`,children:(0,y.jsx)(`span`,{className:`
                            rounded-full
                            px-3 py-1
                            text-xs
                            font-semibold
                            capitalize

                            ${e.visibility===`public`?`bg-green-50 text-[var(--color-accent)]`:`bg-orange-50 text-[var(--color-primary)]`}
                          `,children:e.visibility})}),(0,y.jsx)(`td`,{className:`px-5 py-4`,children:e.active?(0,y.jsxs)(`span`,{className:`inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-accent)]`,children:[(0,y.jsx)(`span`,{className:`h-2 w-2 rounded-full bg-[var(--color-accent)]`}),`Active`]}):(0,y.jsxs)(`span`,{className:`inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400`,children:[(0,y.jsx)(`span`,{className:`h-2 w-2 rounded-full bg-slate-300`}),`Inactive`]})}),(0,y.jsx)(`td`,{className:`px-5 py-4 text-sm text-slate-500`,children:ne(e.publishedAt)}),(0,y.jsx)(`td`,{className:`px-5 py-4`,children:(0,y.jsxs)(`div`,{className:`flex justify-end gap-2`,children:[(0,y.jsx)(`button`,{onClick:()=>Q(e),title:`View`,className:`\r
                              flex h-9 w-9\r
                              items-center justify-center\r
                              rounded-lg\r
                              bg-[var(--color-blue-bg)]\r
                              text-[var(--color-nav)]\r
                              transition\r
                              hover:bg-[var(--color-nav)]\r
                              hover:text-white\r
                            `,children:(0,y.jsx)(s,{})}),(0,y.jsx)(`button`,{onClick:()=>Y(e),title:`Edit`,className:`\r
                              flex h-9 w-9\r
                              items-center justify-center\r
                              rounded-lg\r
                              bg-orange-50\r
                              text-[var(--color-primary)]\r
                              transition\r
                              hover:bg-[var(--color-primary)]\r
                              hover:text-white\r
                            `,children:(0,y.jsx)(a,{})}),(0,y.jsx)(`button`,{onClick:()=>Z(e._id),title:`Delete`,className:`\r
                              flex h-9 w-9\r
                              items-center justify-center\r
                              rounded-lg\r
                              bg-red-50\r
                              text-[var(--color-deep)]\r
                              transition\r
                              hover:bg-[var(--color-deep)]\r
                              hover:text-white\r
                            `,children:(0,y.jsx)(t,{})})]})})]},e._id))})]})}),!x&&P.pages>1&&(0,y.jsxs)(`div`,{className:`flex items-center justify-between border-t border-slate-200 px-5 py-4`,children:[(0,y.jsxs)(`p`,{className:`text-sm text-slate-400`,children:[`Page`,` `,(0,y.jsx)(`span`,{className:`font-semibold text-slate-600`,children:P.page}),` `,`of`,` `,(0,y.jsx)(`span`,{className:`font-semibold text-slate-600`,children:P.pages})]}),(0,y.jsxs)(`div`,{className:`flex gap-2`,children:[(0,y.jsx)(`button`,{disabled:j<=1,onClick:()=>M(e=>Math.max(e-1,1)),className:`\r
                    flex h-9 w-9\r
                    items-center justify-center\r
                    rounded-lg\r
                    border\r
                    border-slate-200\r
                    text-slate-500\r
                    transition\r
                    hover:bg-slate-50\r
                    disabled:cursor-not-allowed\r
                    disabled:opacity-40\r
                  `,children:(0,y.jsx)(n,{})}),(0,y.jsx)(`button`,{disabled:j>=P.pages,onClick:()=>M(e=>Math.min(e+1,P.pages)),className:`\r
                    flex h-9 w-9\r
                    items-center justify-center\r
                    rounded-lg\r
                    border\r
                    border-slate-200\r
                    text-slate-500\r
                    transition\r
                    hover:bg-slate-50\r
                    disabled:cursor-not-allowed\r
                    disabled:opacity-40\r
                  `,children:(0,y.jsx)(i,{})})]})]})]}),ee&&(0,y.jsx)(`div`,{className:`\r
            fixed\r
            inset-0\r
            z-[100]\r
            flex\r
            items-center\r
            justify-center\r
            bg-[var(--color-nav-dark)]/70\r
            p-4\r
            backdrop-blur-sm\r
          `,children:(0,y.jsxs)(`div`,{className:`\r
              modal-scrollbar-hidden\r
              max-h-[90vh]\r
              w-full\r
              max-w-2xl\r
              overflow-y-auto\r
              rounded-2xl\r
              bg-white\r
              shadow-2xl\r
            `,style:{scrollbarWidth:`none`,msOverflowStyle:`none`},children:[(0,y.jsxs)(`div`,{className:`sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`h2`,{className:`text-xl font-bold text-[var(--color-dark)]`,children:L?`Update Legal Document`:`Add Legal Document`}),(0,y.jsx)(`p`,{className:`mt-1 text-xs text-slate-400`,children:L?`Update document details or replace the file.`:`Upload and publish a legal document.`})]}),(0,y.jsx)(`button`,{onClick:()=>{I(!1),q()},className:`flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-slate-200`,children:(0,y.jsx)(o,{})})]}),(0,y.jsxs)(`form`,{onSubmit:X,className:`space-y-5 p-6`,children:[(0,y.jsxs)(`div`,{className:`grid gap-5 md:grid-cols-2`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsxs)(`label`,{className:`mb-2 block text-sm font-semibold text-slate-700`,children:[`Tag`,(0,y.jsxs)(`span`,{className:`text-red-500`,children:[` `,`*`]})]}),(0,y.jsx)(`input`,{type:`text`,name:`tag`,value:U.tag,onChange:K,placeholder:`privacy-policy`,required:!0,className:`\r
                      w-full\r
                      rounded-xl\r
                      border\r
                      border-slate-200\r
                      bg-slate-50\r
                      px-4 py-3\r
                      text-sm\r
                      outline-none\r
                      transition\r
                      focus:border-[var(--color-primary)]\r
                      focus:bg-white\r
                      focus:ring-2\r
                      focus:ring-orange-100\r
                    `}),(0,y.jsx)(`p`,{className:`mt-1 text-[11px] text-slate-400`,children:`Example: privacy-policy, terms-conditions`})]}),(0,y.jsxs)(`div`,{children:[(0,y.jsxs)(`label`,{className:`mb-2 block text-sm font-semibold text-slate-700`,children:[`Title`,(0,y.jsxs)(`span`,{className:`text-red-500`,children:[` `,`*`]})]}),(0,y.jsx)(`input`,{type:`text`,name:`title`,value:U.title,onChange:K,placeholder:`Privacy Policy`,required:!0,className:`\r
                      w-full\r
                      rounded-xl\r
                      border\r
                      border-slate-200\r
                      bg-slate-50\r
                      px-4 py-3\r
                      text-sm\r
                      outline-none\r
                      transition\r
                      focus:border-[var(--color-primary)]\r
                      focus:bg-white\r
                      focus:ring-2\r
                      focus:ring-orange-100\r
                    `})]})]}),(0,y.jsxs)(`div`,{className:`grid gap-5 md:grid-cols-2`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`label`,{className:`mb-2 block text-sm font-semibold text-slate-700`,children:`Visibility`}),(0,y.jsxs)(`select`,{name:`visibility`,value:U.visibility,onChange:K,className:`\r
                      w-full\r
                      rounded-xl\r
                      border\r
                      border-slate-200\r
                      bg-slate-50\r
                      px-4 py-3\r
                      text-sm\r
                      outline-none\r
                      focus:border-[var(--color-primary)]\r
                      focus:ring-2\r
                      focus:ring-orange-100\r
                    `,children:[(0,y.jsx)(`option`,{value:`public`,children:`Public`}),(0,y.jsx)(`option`,{value:`private`,children:`Private`})]})]}),(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`label`,{className:`mb-2 block text-sm font-semibold text-slate-700`,children:`Published At`}),(0,y.jsx)(`input`,{type:`date`,name:`publishedAt`,value:U.publishedAt,onChange:K,className:`\r
                      w-full\r
                      rounded-xl\r
                      border\r
                      border-slate-200\r
                      bg-slate-50\r
                      px-4 py-3\r
                      text-sm\r
                      outline-none\r
                      focus:border-[var(--color-primary)]\r
                      focus:ring-2\r
                      focus:ring-orange-100\r
                    `})]})]}),(0,y.jsxs)(`div`,{children:[(0,y.jsxs)(`label`,{className:`mb-2 block text-sm font-semibold text-slate-700`,children:[`Document File`,!L&&(0,y.jsxs)(`span`,{className:`text-red-500`,children:[` `,`*`]})]}),(0,y.jsxs)(`label`,{className:`\r
                    flex\r
                    cursor-pointer\r
                    flex-col\r
                    items-center\r
                    justify-center\r
                    rounded-2xl\r
                    border-2\r
                    border-dashed\r
                    border-slate-200\r
                    bg-slate-50\r
                    px-6\r
                    py-8\r
                    text-center\r
                    transition\r
                    hover:border-[var(--color-primary)]\r
                    hover:bg-orange-50/30\r
                  `,children:[(0,y.jsx)(p,{className:`text-3xl text-[var(--color-primary)]`}),(0,y.jsx)(`p`,{className:`mt-3 text-sm font-semibold text-slate-700`,children:U.file?U.file.name:L?`Choose a new file to replace the current one`:`Click to upload document`}),(0,y.jsx)(`p`,{className:`mt-1 text-xs text-slate-400`,children:`PDF, DOC, DOCX or other supported document`}),(0,y.jsx)(`input`,{type:`file`,name:`file`,onChange:K,className:`hidden`})]}),L&&z?.fileName&&(0,y.jsxs)(`p`,{className:`mt-2 text-xs text-slate-400`,children:[`Current file:`,` `,(0,y.jsx)(`span`,{className:`font-medium text-slate-600`,children:z.fileName})]})]}),(0,y.jsxs)(`label`,{className:`flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4`,children:[(0,y.jsx)(`input`,{type:`checkbox`,name:`active`,checked:U.active,onChange:K,className:`\r
                    h-4\r
                    w-4\r
                    rounded\r
                    border-slate-300\r
                    text-[var(--color-primary)]\r
                    focus:ring-[var(--color-primary)]\r
                  `}),(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`p`,{className:`text-sm font-semibold text-slate-700`,children:`Active Document`}),(0,y.jsx)(`p`,{className:`text-xs text-slate-400`,children:`Make this document active and available.`})]})]}),(0,y.jsxs)(`div`,{className:`flex justify-end gap-3 border-t border-slate-100 pt-5`,children:[(0,y.jsx)(`button`,{type:`button`,onClick:()=>{I(!1),q()},className:`\r
                    rounded-xl\r
                    border\r
                    border-slate-200\r
                    px-5\r
                    py-3\r
                    text-sm\r
                    font-semibold\r
                    text-slate-600\r
                    transition\r
                    hover:bg-slate-50\r
                  `,children:`Cancel`}),(0,y.jsx)(`button`,{type:`submit`,disabled:C,className:`\r
                    inline-flex\r
                    min-w-32\r
                    items-center\r
                    justify-center\r
                    gap-2\r
                    rounded-xl\r
                    bg-[var(--color-primary)]\r
                    px-5\r
                    py-3\r
                    text-sm\r
                    font-semibold\r
                    text-white\r
                    shadow-lg\r
                    shadow-orange-500/20\r
                    transition\r
                    hover:bg-[var(--color-primary-dark)]\r
                    disabled:cursor-not-allowed\r
                    disabled:opacity-60\r
                  `,children:C?(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(`span`,{className:`h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white`}),`Saving...`]}):L?(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(a,{}),`Update Document`]}):(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(_,{}),`Create Document`]})})]})]})]})}),V&&(0,y.jsx)(`div`,{className:`\r
            fixed\r
            inset-0\r
            z-[110]\r
            flex\r
            items-center\r
            justify-center\r
            bg-[var(--color-nav-dark)]/80\r
            p-4\r
            backdrop-blur-sm\r
          `,children:(0,y.jsxs)(`div`,{className:`modal-scrollbar-hidden flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`,style:{scrollbarWidth:`none`,msOverflowStyle:`none`},children:[(0,y.jsxs)(`div`,{className:`flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4`,children:[(0,y.jsxs)(`div`,{className:`min-w-0`,children:[(0,y.jsx)(`h2`,{className:`truncate font-bold text-[var(--color-dark)]`,children:V.title}),(0,y.jsx)(`p`,{className:`text-xs text-slate-400`,children:V.fileName})]}),(0,y.jsxs)(`div`,{className:`flex items-center gap-2`,children:[V.previewUrl&&(0,y.jsxs)(`a`,{href:V.previewUrl,target:`_blank`,rel:`noopener noreferrer`,className:`\r
                      flex\r
                      h-9\r
                      items-center\r
                      gap-2\r
                      rounded-lg\r
                      bg-[var(--color-primary)]\r
                      px-4\r
                      text-xs\r
                      font-semibold\r
                      text-white\r
                      transition\r
                      hover:bg-[var(--color-primary-dark)]\r
                    `,children:[(0,y.jsx)(r,{}),`Open`]}),(0,y.jsx)(`button`,{onClick:()=>H(null),className:`flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200`,children:(0,y.jsx)(o,{})})]})]}),(0,y.jsx)(`div`,{className:`min-h-0 flex-1 bg-slate-100`,children:V.previewUrl?(0,y.jsx)(`iframe`,{src:V.previewUrl,title:V.title,className:`h-full w-full border-0`}):(0,y.jsx)(`div`,{className:`flex h-full items-center justify-center`,children:(0,y.jsx)(`p`,{className:`text-sm text-slate-400`,children:`Document preview unavailable.`})})})]})})]})]})};export{b as default};