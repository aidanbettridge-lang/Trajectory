/* Isolated regression tests of the actual server/proxy source, using mocked
 * framework/SDK adapters. Does not replace a real Next.js/Supabase integration test. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function load(file, modules) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const result = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, strict: true },
    reportDiagnostics: true,
  });
  assert.equal(result.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
  const exports = {};
  vm.runInNewContext(result.outputText, {
    exports, process, Error,
    require(name) { assert.ok(Object.hasOwn(modules, name), `Unexpected import: ${name}`); return modules[name]; },
  });
  return exports;
}
function jar(initial = []) {
  const map = new Map(initial.map(c => [c.name, {...c}]));
  return {
    getAll: () => [...map.values()],
    set(name, value, options) {
      const cookie = typeof name === 'object' ? {...name} : {name, value, ...options};
      map.set(cookie.name, cookie);
    },
  };
}
const env = {authMode:'supabase', supabase:{url:'https://test.invalid', anonKey:'test-key'}};
const options = {httpOnly:true, secure:true, sameSite:'lax', path:'/'};
const refresh = [{name:'sb-auth.0', value:'refreshed', options}, {name:'sb-auth.1', value:'', options:{...options,maxAge:0}}];
(async () => {
  let store = jar();
  let config;
  const server = load('lib/supabase/server.ts', {
    'next/headers':{cookies:async()=>store},
    '@supabase/ssr':{createServerClient:(_url,_key,opts)=>{config=opts;return {}; }},
    '@/lib/config/env':{env},
  });
  await server.createSupabaseServerClient();
  config.cookies.setAll(refresh);
  assert.equal(store.getAll()[0].value,'refreshed');
  assert.equal(store.getAll()[0].httpOnly,true);
  assert.equal(store.getAll()[1].maxAge,0);
  store = {getAll:()=>[],set:()=>{throw new Error('Cookies can only be modified in a Server Action or Route Handler.');}};
  await server.createSupabaseServerClient();
  assert.doesNotThrow(()=>config.cookies.setAll(refresh));
  store = {getAll:()=>[],set:()=>{throw new Error('Unexpected write failure');}};
  await server.createSupabaseServerClient();
  assert.throws(()=>config.cookies.setAll(refresh),/Unexpected write failure/);
  let authCalls = 0;
  const {proxy} = load('proxy.ts', {
    '@supabase/ssr':{createServerClient:(_url,_key,opts)=>({auth:{getUser:async()=>{
      authCalls++;
      assert.equal(opts.cookies.getAll()[0].value,'old');
      opts.cookies.setAll([refresh[0]]);
      opts.cookies.setAll([refresh[1]]);
    }}})},
    'next/server':{NextResponse:{next:({request})=>({requestCookies:request.cookies.getAll().map(c=>({...c})),cookies:jar(),headers:new Map()})}},
    '@/lib/config/env':{env},
  });
  const request = pathname=>({nextUrl:{pathname},cookies:jar([{name:'sb-auth.0',value:'old'}])});
  const req = request('/dashboard');
  const res = await proxy(req);
  assert.equal(req.cookies.getAll()[0].value,'refreshed');
  assert.equal(res.requestCookies[0].value,'refreshed');
  assert.equal(res.cookies.getAll().length,2);
  assert.equal(res.cookies.getAll()[0].httpOnly,true);
  assert.equal(res.cookies.getAll()[1].maxAge,0);
  assert.equal(res.headers.get('Cache-Control'),'private, no-store');
  for (const pathname of ['/api/health','/api/auth/login','/api/auth/register','/api/auth/logout']) await proxy(request(pathname));
  assert.equal(authCalls,1);
  env.authMode='demo';
  await proxy(request('/dashboard'));
  assert.equal(authCalls,1);
  console.log('PASS: writable and read-only cookie stores, unexpected error propagation, refreshed request cookies, response cookie preservation/deletion, cache control and auth/health bypass.');
})().catch(err=>{console.error(err);process.exitCode=1;});
