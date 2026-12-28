const headers = {
  "Access-Control-Allow-Origin":"https://dittogame777.github.io",
  "Access-Control-Allow-Headers":"apikey,content-type",
  "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
  "Cache-Control":"no-store"
};
Deno.serve(async req=>{
  const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
  if(req.method==="OPTIONS") return new Response(null,{headers});
  if(req.headers.get("apikey")!=="sb_publishable_7CVNOi3Bk3J5E9teIO8Njg_1JNYHfKi") return reply({},401);
  const args:Record<string,unknown>={m:new URL(req.url).searchParams.get("mode")};
  if(req.method==="POST"){
    if(!req.headers.get("content-type")?.startsWith("application/json") || Number(req.headers.get("content-length"))>512) return reply({},400);
    try{
      const {mode,name,value}=await req.json();
      if(typeof name!=="string" || !name.trim() || name.length>12 || !Number.isSafeInteger(value)) return reply({},400);
      Object.assign(args,{m:mode,n:name.trim(),v:value});
    }catch{return reply({},400)}
  }else if(req.method!=="GET") return reply({},405);
  const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const result=await fetch(Deno.env.get("SUPABASE_URL")+"/rest/v1/rpc/kanji_board",{
    method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(args)
  });
  return result.ok?reply(await result.json()):reply({},result.status>=500?503:400);
});
