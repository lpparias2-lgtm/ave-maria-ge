"use client"
import {useEffect,useRef,useState, type FormEvent} from "react"
import {X,Check,ChevronDown} from "lucide-react"
import {type Projet,celebrations,ensembles, today} from "@/lib/mariages"

const empty={date_mariage:"",lieu:"",celebration:celebrations[2],budget:"",message:"",noms:"",email:""} as Omit<Projet,"formation">
type Props={open:boolean,onClose:()=>void,choice:string,onChoice:(s:string)=>void,onCreated:(id:string)=>void}
export default function Enquiry({open,onClose,choice,onChoice,onCreated}:Props){
  const [values,setValues]=useState({...empty})
  const [stage,setStage]=useState(1),[busy,setBusy]=useState(false),[error,setError]=useState("")
  const [consent,setConsent]=useState(false)
  const dlg=useRef<HTMLDialogElement>(null), key=useRef<string>("")
  const inner=useRef<HTMLDivElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const remaining=1800
  useEffect(()=>{
    const d=dlg.current
    if(open&&!d?.open){d?.showModal();setError("")}
    if(!open&&d?.open)d.close()
    if(open){heading.current?.focus({preventScroll:true});if(inner.current)inner.current.scrollTop=0}
  },[open,stage])
  function field(k:keyof typeof empty) {
    return {name:k,value:values[k],onChange:(evt:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>)=>setValues(prev=>({...prev,[k]:evt.target.value}))}
  }
  function close(){
    if(busy)return
    if(stage===3)setStage(1)
    onClose()
  }
  async function submit(evt:FormEvent<HTMLFormElement>){
    evt.preventDefault()
    if(busy)return
    if(stage===1){
      if(!values.lieu.trim()){setError("Veuillez indiquer au moins la commune.");return}
      if(values.message.length>remaining){setError("Raccourcissez votre message.");return}
      setStage(2);setError("");return
    }
    const form=new FormData(evt.currentTarget)
    setBusy(true);setError("")
    try{
      key.current=key.current||crypto.randomUUID()
      const answer=await fetch("/api/demandes",{method:"POST",headers:{"Content-Type":"application/json","X-Demande":"1"},body:JSON.stringify({
        ...values,id:key.current,formation:choice,accord:consent,website:form.get("website")||"",message:values.message.trim()
      })})
      const result=await answer.json() as {ok?:boolean,error?:string}
      if(answer.ok&&result.ok){
        onCreated(key.current);key.current="";setStage(3);setValues({...empty});setConsent(false);onChoice(ensembles[4])
      }else setError(result.error||"La demande n’a pas pu être enregistrée.")
    }catch{setError("Impossible de confirmer la réception. Réessayez sans fermer ce formulaire.")}
    finally{setBusy(false)}
  }
  return <dialog ref={dlg} className="enquiry" aria-labelledby="enquiry-title"
    onCancel={event=>{event.preventDefault();close()}} onClick={e=>{if(e.target===dlg.current)close()}}>
    <div className="dialog-inner" ref={inner}>
      <button type="button" className="close" disabled={busy} aria-label="Fermer la demande" onClick={close}><X size={22}/></button>
      {stage===3?<div className="success">
        <span className="done"><Check size={29}/></span><h2 id="enquiry-title" ref={heading} tabIndex={-1}>Demande enregistrée</h2>
        <p>La fiche est disponible dans la liste des demandes. Aucun message n’a été envoyé.</p>
        <button className="btn red" onClick={close}>Retour aux demandes</button>
      </div>:<>
        <p className="kicker">Demande de devis · {stage} sur 2</p>
        <h2 id="enquiry-title" ref={heading} tabIndex={-1}>{stage===1?"Mariage":"Coordonnées du couple"}</h2>
        <form onSubmit={submit}>
          {stage===1?<div className="fields" key="projet">
            <label className="wide">Lieu de la célébration *<input autoComplete="off" placeholder="Commune et, si possible, église" required maxLength={160} {...field("lieu")}/></label>
            <label>Date envisagée<input type="date" min={today()} {...field("date_mariage")}/></label>
            <label>Célébration<span className="select"><select {...field("celebration")}>{celebrations.map(type=><option key={type}>{type}</option>)}</select><ChevronDown/></span></label>
            <label>Formation souhaitée<span className="select"><select value={choice} onChange={e=>onChoice(e.target.value)}>{ensembles.map(t=><option key={t}>{t}</option>)}</select><ChevronDown/></span></label>
            <label>Budget indicatif<input placeholder="Montant ou fourchette" maxLength={65} {...field("budget")}/></label>
            <label className="wide">Musique souhaitée et précisions<textarea rows={3} placeholder="Un chant de famille, un organiste déjà sur place, une question…" maxLength={remaining} {...field("message")}/></label>
          </div>:<div className="fields" key="coordonnees">
            <div className="recap wide">{values.lieu} · {choice}</div>
            <label className="wide">Prénom(s) du couple *<input placeholder="Prénoms" required pattern=".*\S.*" autoComplete="off" maxLength={110} {...field("noms")}/></label>
            <label className="wide">E-mail de contact *<input type="email" placeholder="Adresse e-mail" required autoComplete="off" maxLength={254} {...field("email")}/></label>
            <div hidden><input name="website" tabIndex={-1} autoComplete="off" aria-label="Laisser vide"/></div>
            <label className="wide approval"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/> <span>Je confirme avoir informé le couple de l’utilisation de ses données et recueilli son accord pour enregistrer cette demande et le recontacter. *</span></label>
            <p className="wide discreete">Cette demande est sans engagement. Seul le responsable d’Ave Maria'ge y a accès. Les coordonnées du couple ne sont pas transmises automatiquement aux musiciens.</p>
          </div>}
          {error&&<p role="alert" className="error">{error}</p>}
          <div className="dialog-actions">
            {stage===1?<small>* Champ obligatoire</small>:<button type="button" className="text-link" disabled={busy} onClick={()=>{setStage(1);setError("")}}>Retour</button>}
            <button type="submit" className="btn red" disabled={busy}>{stage===1?"Continuer":busy?"Envoi…":"Enregistrer la demande"}</button>
          </div>
        </form>
      </>}
    </div>
  </dialog>
}
