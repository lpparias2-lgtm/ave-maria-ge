import {generateKeyPair,SignJWT} from "jose"
import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import ts from "typescript"
import { DatabaseSync } from "node:sqlite"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
function moduleTest(path,modules={}) {
  const script=ts.transpileModule(fs.readFileSync(path,"utf8"), {
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
  }).outputText
  const out={}
  new Function("exports","require",script)(out,key=>modules[key]||require(key))
  return out
}

test("Demande de mariage, refus des accès visiteurs et suivi du dossier",async()=>{
  const db=new DatabaseSync(":memory:")
  db.exec(fs.readFileSync("drizzle/0000_demandes.sql","utf8"))
  let token=null
  const issuer="https://test.cloudflareaccess.com"
  const {publicKey,privateKey}=await generateKeyPair("RS256")
  const sign=(email,aud="app",exp="1h")=>new SignJWT({email,type:"app"}).setProtectedHeader({alg:"RS256"}).setSubject("test").setIssuer(issuer).setAudience(aud).setIssuedAt().setExpirationTime(exp).sign(privateKey)
  const env={ACCESS_ISSUER:issuer,ACCESS_AUD:"app",OWNER_EMAIL:"owner@example.invalid",DB:{prepare(sql){
    const statement=db.prepare(sql)
    return {
      bind:(...values)=>({run:()=>({meta:statement.run(...values)})}),
      all:()=>({results:statement.all()})
    }
  }}}
  const workers={"cloudflare:workers":{env}}
  const userModule={"next/headers":{headers:async()=>new Headers({"oai-authenticated-user-id":"forged","oai-authenticated-user-email":env.OWNER_EMAIL,...(token?{"cf-access-jwt-assertion":token}:{})})},jose:{...require("jose"),createRemoteJWKSet:()=>publicKey}}
  const guard=moduleTest("lib/guard.ts",{...workers,...userModule})
  const model=moduleTest("lib/mariages.ts")
  const {POST,GET,PATCH,DELETE}=moduleTest("app/api/demandes/route.ts",{...workers,"@/lib/guard":guard,"@/lib/mariages":model})
  const make=(body,method="POST")=>new Request("https://example.invalid/api/demandes",{
    method,headers:{"X-Demande":"1","Content-Type":"application/json"},body:JSON.stringify(body)
  })
  const sample={id:crypto.randomUUID(),noms:"Essai",email:"test@example.invalid",date_mariage:"",lieu:"Ville d’essai",celebration:"À préciser",formation:"À définir ensemble",budget:"",message:"Choix musicaux\nAve Maria",accord:true,website:""}
  for(const candidate of [null,"invalid",await sign(env.OWNER_EMAIL,"other"),await sign(env.OWNER_EMAIL,"app",1),await sign("guest@example.invalid")]){
    token=candidate
    assert.equal((await POST(make(sample))).status,403)
    assert.equal((await GET()).status,403)
  }
  token=await sign(env.OWNER_EMAIL)
  for (const bad of [{noms:"  "},{email:"faux"},{date_mariage:"1990-01-01"},{date_mariage:"2031-02-29"},{accord:false},{website:"spam"},{formation:"?"},{notes:"Non admis"}]){
    assert.equal((await POST(make({...sample,...bad}))).status,400)
  }
  assert.equal((await POST(make(sample))).status,201)
  assert.equal((await POST(make(sample))).status,201)
  const key={id:sample.id,revision:0}
  const follow={...key,statut:"Recherche en cours",notes:"Activer le réseau"}
  token=await sign("guest@example.invalid")
  assert.equal((await GET()).status,403)
  assert.equal((await PATCH(make(follow,"PATCH"))).status,403)
  assert.equal((await DELETE(make(key,"DELETE"))).status,403)
  token=await sign("OWNER@example.invalid")
  const list=async()=> (await (await GET()).json()).demandes
  assert.equal((await list()).length,1)
  assert.equal((await list())[0].message,sample.message)
  assert.equal((await PATCH(make(follow,"PATCH"))).status,200)
  assert.equal((await list())[0].notes,follow.notes)
  assert.equal((await list())[0].statut,follow.statut)
  assert.equal((await PATCH(make(follow,"PATCH"))).status,409)
  assert.equal((await DELETE(make(key,"DELETE"))).status,409)
  assert.equal((await DELETE(make({...key,revision:1},"DELETE"))).status,200)
  assert.deepEqual(await list(),[])
  delete env.OWNER_EMAIL
  assert.equal((await GET()).status,403)
  db.close()
})
