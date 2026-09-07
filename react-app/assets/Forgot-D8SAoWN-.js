import{Qt as e,Zt as t,an as n,i as r,l as i,on as a,w as o,z as s}from"./index-o_UTXU23.js";import{n as c,t as l}from"./Footer-BI3fE6ZR.js";var u=a(n(),1),d=t();function f(){let[t,n]=(0,u.useState)(``),[a,f]=(0,u.useState)(!1),[p,m]=(0,u.useState)(``),[h,g]=(0,u.useState)(``);return(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)(c,{}),(0,d.jsx)(`section`,{className:`min-h-[85vh] flex items-center justify-center bg-gradient-to-b from-[#fff8f2] via-white to-[#fff8f2] px-4 py-16`,children:(0,d.jsxs)(`div`,{className:`w-full max-w-4xl bg-white rounded-2xl overflow-hidden shadow-2xl grid lg:grid-cols-2`,children:[(0,d.jsxs)(`div`,{className:`hidden lg:flex flex-col justify-center bg-gradient-to-br from-[#ff7a00] via-[#ff8f1f] to-[#ffb347] text-white p-12 relative overflow-hidden`,children:[(0,d.jsx)(`div`,{className:`absolute -top-20 -right-20 w-72 h-72 bg-white/10 rounded-full`}),(0,d.jsx)(`div`,{className:`absolute -bottom-24 -left-20 w-80 h-80 bg-white/10 rounded-full`}),(0,d.jsxs)(`div`,{className:`relative z-10`,children:[(0,d.jsx)(`h2`,{className:`text-4xl font-bold`,children:`Forgot Password?`}),(0,d.jsx)(`p`,{className:`mt-4 text-white/90 leading-7`,children:`Don't worry. Enter your registered email address and we'll send you a secure link to reset your password.`})]})]}),(0,d.jsx)(`div`,{className:`p-8 md:p-12`,children:p?(0,d.jsxs)(`div`,{className:`text-center py-6`,children:[(0,d.jsx)(`div`,{className:`\r
                  mx-auto\r
                  w-16\r
                  h-16\r
                  rounded-full\r
                  bg-green-100\r
                  flex\r
                  items-center\r
                  justify-center\r
                `,children:(0,d.jsx)(o,{className:`text-green-600 text-3xl`})}),(0,d.jsx)(`h2`,{className:`\r
                  mt-6\r
                  text-3xl\r
                  font-bold\r
                  text-[#5a0d0d]\r
                `,children:`Check Your Email`}),(0,d.jsx)(`p`,{className:`\r
                  mt-3\r
                  text-gray-500\r
                  leading-7\r
                `,children:p}),(0,d.jsx)(`p`,{className:`\r
                  mt-4\r
                  text-sm\r
                  text-gray-400\r
                `,children:`Please check your inbox and spam folder.`}),(0,d.jsx)(e,{to:`/auth/sign-in`,className:`\r
                    inline-flex\r
                    items-center\r
                    justify-center\r
                    mt-8\r
                    px-6\r
                    py-3\r
                    rounded-lg\r
                    bg-[var(--color-primary)]\r
                    hover:bg-[var(--color-primary-dark)]\r
                    text-white\r
                    font-semibold\r
                    transition\r
                  `,children:`Back to Sign In`})]}):(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)(`h2`,{className:`text-3xl font-bold text-[#5a0d0d]`,children:`Forgot Password`}),(0,d.jsx)(`p`,{className:`text-gray-500 mt-2`,children:`Enter your registered email address to receive a password reset link.`}),(0,d.jsxs)(`form`,{onSubmit:async e=>{e.preventDefault(),g(``),m(``);let n=t.trim().toLowerCase();if(!n){g(`Email address is required.`);return}f(!0);try{let e=await r.post(`/user/forgot-password`,{email:n});e?.data?.success?m(e?.data?.message||`Password reset link has been sent to your registered email.`):g(e?.data?.message||`Unable to send password reset link.`)}catch(e){console.error(`Forgot password error:`,e),g(e?.response?.data?.message||`Something went wrong. Please try again later.`)}finally{f(!1)}},className:`mt-8 space-y-6`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`label`,{className:`block mb-2 font-medium text-gray-700`,children:`Email Address`}),(0,d.jsxs)(`div`,{className:`relative`,children:[(0,d.jsx)(s,{className:`\r
                          absolute\r
                          left-4\r
                          top-1/2\r
                          -translate-y-1/2\r
                          text-[var(--color-primary)]\r
                        `}),(0,d.jsx)(`input`,{type:`email`,name:`email`,value:t,onChange:e=>{n(e.target.value),g(``),m(``)},placeholder:`Enter your email`,autoComplete:`email`,className:`\r
                          w-full\r
                          pl-11\r
                          pr-4\r
                          py-3\r
                          rounded-lg\r
                          border\r
                          border-gray-300\r
                          focus:border-[var(--color-primary)]\r
                          focus:ring-2\r
                          focus:ring-[var(--color-primary-6)]\r
                          outline-none\r
                          transition\r
                        `})]})]}),h&&(0,d.jsx)(`div`,{className:`\r
                      rounded-lg\r
                      bg-red-50\r
                      border\r
                      border-red-200\r
                      text-red-600\r
                      px-4\r
                      py-3\r
                      text-sm\r
                    `,children:h}),(0,d.jsx)(`button`,{type:`submit`,disabled:a,className:`\r
                      group\r
                      w-full\r
                      py-3\r
                      rounded-lg\r
                      bg-gradient-to-r\r
                      from-[var(--color-primary-bright)]\r
                      to-[var(--color-primary-2)]\r
                      text-white\r
                      font-semibold\r
                      flex\r
                      items-center\r
                      justify-center\r
                      gap-2\r
                      hover:shadow-xl\r
                      transition\r
                      disabled:opacity-60\r
                      disabled:cursor-not-allowed\r
                    `,children:a?`Sending...`:(0,d.jsxs)(d.Fragment,{children:[`Send Reset Link`,(0,d.jsx)(i,{className:`\r
                            group-hover:translate-x-1\r
                            transition\r
                          `})]})}),(0,d.jsxs)(`p`,{className:`text-center text-gray-600`,children:[`Remember your password?`,` `,(0,d.jsx)(e,{to:`/auth/sign-in`,className:`\r
                        text-[var(--color-primary)]\r
                        font-semibold\r
                        hover:text-[var(--color-primary-dark)]\r
                      `,children:`Back to Sign In`})]})]})]})})]})}),(0,d.jsx)(l,{})]})}export{f as default};