"use client"
import { useState,useEffect } from "react"
import Enquiry from "../enquiry"
import {ensembles,statuts,humanDate,type Demande} from "@/lib/mariages"
import {Mail,RefreshCw,ChevronDown,Copy,Trash2} from "lucide-react"

async function api(method="GET",body?:unknown){
  const res=await fetch("/api/demandes",{method,cache:"no-store",headers:{"X-Demande":"1","Content-Type":"application/json"},body:body?JSON.stringify(body):undefined})
  const data=await res.json().catch(()=>({})) as {demandes?:Demande[],ok?:boolean,error?:string}
  if(!res.ok||!(data.ok||data.demandes))throw Error(data.error||"Impossible de charger les demandes.")
  return data
}
export default function Inbox(){
  const [open,setOpen]=useState(false),[choice,setChoice]=useState<string>(ensembles[4])
  const [leads,setLeads]=useState<Demande[]>([]),[filter,setFilter]=useState("Toutes"),[query,setQuery]=useState("")
  const [loading,setLoading]=useState(true),[error,setError]=useState(""),[focus,setFocus]=useState<string>("")
  const [dirty,setDirty]=useState(false)
  const keep=()=>!dirty||window.confirm("Abandonner les modifications non enregistrées ?")
  async function load(){
    if(!keep())return
    setLoading(true);setError("");setDirty(false)
    try{const data=await api();setLeads(data.demandes||[])}catch(e){setError((e as Error).message)}
    finally{setLoading(false)}
  }
  useEffect(()=>{void load()},[])
  useEffect(()=>{
    if(!dirty)return
    function confirmExit(e:BeforeUnloadEvent){e.preventDefault();e.returnValue=true}
    window.addEventListener("beforeunload",confirmExit)
    return ()=>window.removeEventListener("beforeunload",confirmExit)
  },[dirty])
  const match=leads.filter(d=>(filter==="Toutes"||filter===d.statut)&&[d.lieu,d.email,d.noms,d.date_mariage,d.formation].join(" ").toLocaleLowerCase().includes(query.toLocaleLowerCase().trim()))
  const active=match.find(d=>d.id===focus)||match[0]
  return <section className="inbox">
    <p className="kicker">Espace privé</p><h1>Demandes de mariage</h1>
    <button type="button" className="btn red" style={{marginTop:22}} onClick={()=>{if(!dirty)setOpen(true);else window.alert("Enregistrez vos modifications avant de créer une demande.")}}>Nouvelle demande</button>
    {open&&<Enquiry open={open} onClose={()=>setOpen(false)} choice={choice} onChoice={setChoice} onCreated={id=>{setQuery("");setFilter("Toutes");setFocus(id);void load()}}/>}
    <div className="filters">
      <input type="search" placeholder="Rechercher un nom, une ville…" aria-label="Rechercher" value={query} onChange={e=>{if(keep()){setDirty(false);setFocus("");setQuery(e.target.value)}}}/>
      <div className="select"><select aria-label="Filtrer par statut" value={filter} onChange={e=>{if(keep()){setDirty(false);setFocus("");setFilter(e.target.value)}}}>{["Toutes",...statuts].map(s=><option key={s}>{s}</option>)}</select><ChevronDown/></div>
      <button className="btn outline" disabled={loading} onClick={load}><RefreshCw size={17}/>Actualiser</button>
    </div>
    {error?<p role="alert" className="error">{error}</p>:loading?<p>Chargement…</p>:!active?<div className="blank"><h2>{leads.length?"Aucun résultat":"Aucune demande pour le moment"}</h2><p>{leads.length?"Modifiez les filtres pour retrouver un projet.":"Cliquez sur « Nouvelle demande » pour enregistrer un premier contact."}</p></div>:
      <div className="inbox-grid">
        <aside aria-label="Demandes reçues">{match.map(d=><button key={d.id} aria-pressed={d===active} onClick={()=>{if(d.id!==active.id&&keep()){setFocus(d.id);setDirty(false)}}}><small>{d.statut}</small><strong>{d.noms}</strong>{d.lieu}<br/>{humanDate(d.date_mariage)}</button>)}</aside>
        <Details key={active.id+"-"+active.revision} d={active} onChange={setDirty} onSave={v=>{
          setDirty(false)
          if(!v){setLeads(prev=>prev.filter(l=>l.id!==active.id));setFocus("");return}
          setLeads(prev=>prev.map(l=>l.id===active.id?v:l));setFilter("Toutes");setFocus(v.id)
        }}/>
      </div>}
  </section>
}

function Details({d,onChange,onSave}:{d:Demande,onChange:(v:boolean)=>void,onSave:(v:Demande|null)=>void}){
  const [notes,setNotes]=useState(d.notes),[status,setStatus]=useState(d.statut),[error,setError]=useState(""),[wait,setWait]=useState(false),[copied,setCopied]=useState(false),[show,setShow]=useState(false)
  const key={id:d.id,revision:d.revision}
  const when=d.date_mariage?"le "+humanDate(d.date_mariage):"à une date encore à préciser"
  const text="Bonjour,\n\nJe prépare un mariage à "+d.lieu+" "+when+". "+(d.formation==="À définir ensemble"||d.formation==="Autre formation"?"La formation reste à préciser.":"La formation envisagée est « "+d.formation+" ».")+"\nPourriez-vous m’indiquer vos disponibilités, votre tarif et vos éventuels frais de déplacement ?\n\nMerci beaucoup,\nAve Maria'ge"
  const [draft,setDraft]=useState(text)
  async function act(remove=false){
    if(wait||(remove&&!confirm("Supprimer définitivement la demande et les notes associées ?")))return
    setWait(true);setError("")
    try{
      if(remove){await api("DELETE",key);onSave(null)}
      else{await api("PATCH",{...key,statut:status,notes});onSave({...d,statut:status,notes:notes.trim(),revision:d.revision+1})}
    }catch(e){setError((e as Error).message)}finally{setWait(false)}
  }
  return <article className="file">
    <div><small>Reçue le {new Date(d.created_at).toLocaleDateString("fr-FR")}</small><h2>{d.noms}</h2><a className="email" href={"mailto:"+encodeURIComponent(d.email).replace("%40","@")+"?subject="+encodeURIComponent("Votre mariage à "+d.lieu+" · Ave Maria'ge")}><Mail size={18}/>{d.email}</a></div>
    <dl>{[["Mariage",humanDate(d.date_mariage)],["Lieu",d.lieu],["Célébration",d.celebration],["Formation",d.formation],["Budget",d.budget||"Non précisé"],["Message",d.message||"—"]].map(([label,v])=><div key={label}><dt>{label}</dt><dd>{v}</dd></div>)}</dl>
    <button className="text-link" onClick={()=>setShow(!show)} aria-expanded={show}>{show?"Masquer le brouillon":"Préparer un message aux musiciens"}</button>
    {show&&<div className="draft">
      <p>Relisez le lieu et la date avant de partager ce texte. Les prénoms, les coordonnées, le budget et les notes privées sont exclus du brouillon.</p>
      <textarea rows={7} aria-label="Brouillon pour les artistes" value={draft} onChange={e=>{setDraft(e.target.value);setCopied(false)}}/>
      <button className="btn outline" onClick={async()=>{try{await navigator.clipboard.writeText(draft);setCopied(true)}catch{setError("Sélectionnez le texte et copiez-le manuellement.")}}}><Copy size={17}/>{copied?"Copié":"Copier le message"}</button>
    </div>}
    <div className="follow"><label>Avancement<span className="select"><select value={status} onChange={e=>{setStatus(e.target.value as Demande["statut"]);onChange(true)}}>{statuts.map(s=><option key={s}>{s}</option>)}</select><ChevronDown/></span></label>
      <label>Notes privées<textarea rows={4} maxLength={3500} value={notes} onChange={e=>{setNotes(e.target.value);onChange(true)}} placeholder="Disponibilités, relances et devis…"/></label>
    </div>
    {error&&<p role="alert" className="error">{error}</p>}
    <div className="dialog-actions"><button disabled={wait} onClick={()=>act(true)} className="danger"><Trash2 size={17}/>Supprimer</button><button className="btn red" disabled={wait||(d.statut===status&&d.notes===notes)} onClick={()=>act()}>{wait?"En cours…":d.statut===status&&d.notes===notes?"Enregistré":"Enregistrer"}</button></div>
  </article>
}
