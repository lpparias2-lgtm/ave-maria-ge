import {env} from "cloudflare:workers"
import {z} from "zod"
import {isOwner} from "@/lib/guard"
import {celebrations, ensembles, statuts, today} from "@/lib/mariages"
export const dynamic = "force-dynamic"

const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0"}})
const error=(message:string,status=400)=>reply({error:message},status)
const forbidden=()=>error("Cet espace est réservé au responsable du site.",403)
const unavailable=()=>error("Service momentanément indisponible. Veuillez réessayer.",503)
const id = z.string().uuid()
const line = (max:number)=>z.string().trim().max(max).regex(/^[^\n\r]*$/)
const date=z.string().refine(value=>{
  if(!value) return true
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < today()) return false
  const d=new Date(value+"T12:00Z")
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10)===value
})
const schema=z.object({
  id,noms:line(110).refine(Boolean), email:z.string().trim().max(254).email(),lieu:line(160).refine(Boolean),
  date_mariage:date,celebration:z.enum(celebrations),formation:z.enum(ensembles as unknown as [string, ...string[]]),
  budget:line(65),message:z.string().trim().max(1800),accord:z.literal(true),website:z.literal("")
}).strict()
const key=z.object({id,revision:z.number().int().nonnegative()})
const update=key.extend({statut:z.enum(statuts),notes:z.string().trim().max(3500)}).strict()
async function read(req:Request){
  if(req.headers.get("sec-fetch-site")==="cross-site"||req.headers.get("x-demande")!=="1"||!req.headers.get("content-type")?.startsWith("application/json"))return null
  if(Number(req.headers.get("content-length"))>22000) return null
  try{const s=await req.text();return s.length<=22000?JSON.parse(s):null}catch{return null}
}

export async function POST(req:Request){
  if(!await isOwner())return forbidden()
  const payload=schema.safeParse(await read(req))
  if(!payload.success)return error("Vérifiez vos coordonnées, le lieu et la date de votre mariage.")
  const d=payload.data
  try{
    await env.DB.prepare("INSERT INTO demandes(id, created_at, noms, email, date_mariage, lieu, celebration, formation, budget, message) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING")
      .bind(d.id,Date.now(),d.noms,d.email,d.date_mariage,d.lieu,d.celebration,d.formation,d.budget,d.message).run()
    return reply({ok:true},201)
  }catch{return unavailable()}
}
export async function GET(){
  if(!await isOwner())return forbidden()
  try{
    const rows=await env.DB.prepare("SELECT * FROM demandes ORDER BY created_at DESC").all()
    return reply({demandes:rows.results})
  }catch{return unavailable()}
}
const stale=()=>error("La fiche a changé. Actualisez la liste avant de réessayer.",409)
export async function PATCH(req:Request){
  if(!await isOwner())return forbidden()
  const r=update.safeParse(await read(req))
  if(!r.success)return error("Vérifiez le statut et les notes.")
  const {id,statut,notes,revision}=r.data
  try{
    const res=await env.DB.prepare("UPDATE demandes SET statut=?, notes=?, revision=revision+1 WHERE id=? AND revision=?").bind(statut,notes,id,revision).run()
    return res.meta.changes?reply({ok:true}):stale()
  }catch{return unavailable()}
}
export async function DELETE(req:Request){
  if(!await isOwner())return forbidden()
  const r=key.strict().safeParse(await read(req))
  if(!r.success)return error("Fiche non identifiée.")
  try{
    const res=await env.DB.prepare("DELETE FROM demandes WHERE id=? AND revision=?").bind(r.data.id,r.data.revision).run()
    return res.meta.changes?reply({ok:true}):stale()
  }catch{return unavailable()}
}
