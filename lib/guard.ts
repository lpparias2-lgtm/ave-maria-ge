import {env} from "cloudflare:workers"
import {headers} from "next/headers"
import {createRemoteJWKSet,jwtVerify} from "jose"

let keys: ReturnType<typeof createRemoteJWKSet> | undefined
let issuerKey = ""

export async function isOwner(){
  try {
    const issuer=env.ACCESS_ISSUER?.trim()
    const audience=env.ACCESS_AUD?.trim()
    const owner=env.OWNER_EMAIL?.trim().toLowerCase()
    const token=(await headers()).get("cf-access-jwt-assertion")
    if(!issuer || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer) ||
       !audience || !owner || !token) return false
    if(!keys || issuerKey!==issuer){
      keys=createRemoteJWKSet(new URL("/cdn-cgi/access/certs",issuer))
      issuerKey=issuer
    }
    const {payload}=await jwtVerify(token,keys,{
      algorithms:["RS256"],issuer,audience,requiredClaims:["exp","iat","sub","email"]
    })
    return payload.type==="app" && !!payload.sub && typeof payload.email==="string" &&
      payload.email.trim().toLowerCase()===owner
  } catch {
    return false
  }
}
