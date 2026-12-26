"use client"
import {useEffect,useRef,useState, type FormEvent} from "react"
import {X,Check,ChevronDown} from "lucide-react"
import {type Projet,celebrations,ensembles, today} from "@/lib/mariages"

const empty={date_mariage:"",lieu:"",celebration:celebrations[2],budget:"",message:"",noms:"",email:""} as Omit<Projet,"formation">
type Props={open:boolean,onClose:()=>void,choice:string,onChoice:(s:string)=>void,pieces:string[],setPieces:(arr:string[])=>void}
export default function Enquiry({open,onClose,choice,onChoice,pieces,setPieces}:Props){
  const [values,setValues]=useState({...empty})
  const [stage,setStage]=useState(1),[busy,setBusy]=useState(false),[error,setError]=useState("")
  const [consent,setConsent]=useState(false)
  const dlg=useRef<HTMLDialogElement>(null), key=useRef<string>("")
  const inner=useRef<HTMLDivElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const suffix=pieces.length?"Choix musicaux\n"+pieces.join("\n"):""
  const remaining=1800-suffix.length-2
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
      if(values.message.length>remaining){setError("Raccourcissez votre message ou retirez une pièce.");return}
      setStage(2);setError("");return
    }
    const form=new FormData(evt.currentTarget)
    setBusy(true);setError("")
    try{
      key.current=key.current||crypto.randomUUID()
      const answer=await fetch("/api/demandes",{method:"POST",headers:{"Content-Type":"application/json","X-Demande":"1"},body:JSON.stringify({
        ...values,id:key.current,formation:choice,accord:consent,website:form.get("website")||"",message:[values.message.trim(),suffix].filter(Boolean).join("\n\n")
      })})
      const result=await answer.json() as {ok?:boolean,error?:string}
      if(answer.ok&&result.ok){
        key.current="";setStage(3);setValues({...empty});setConsent(false);onChoice(ensembles[4]);setPieces([])
      }else setError(result.error||"La demande n’a pas pu être enregistrée.")
    }catch{setError("Impossible de confirmer la réception. Réessayez sans fermer ce formulaire.")}
    finally{setBusy(false)}
  }
  return <dialog ref={dlg} className="enquiry" aria-labelledby="enquiry-title"
    onCancel={event=>{event.preventDefault();close()}} onClick={e=>{if(e.target===dlg.current)close()}}>
    <div className="dialog-inner" ref={inner}>
      <button type="button" className="close" disabled={busy} aria-label="Fermer la demande" onClick={close}><X size={22}/></button>
      {stage===3?<div className="success">
        <span className="done"><Check size={29}/></span><h2 id="enquiry-title" ref={heading} tabIndex={-1}>Merci pour votre demande</h2>
        <p>Votre projet a bien été enregistré. Je prendrai contact avec vous par e-mail pour préparer une proposition musicale. Aucune réservation n’est encore engagée.</p>
        <button className="btn red" onClick={close}>Retour au site</button>
      </div>:<>
        <p className="kicker">Demande de devis · {stage} sur 2</p>
        <h2 id="enquiry-title" ref={heading} tabIndex={-1}>{stage===1?"Votre mariage":"Vos coordonnées"}</h2>
        <form onSubmit={submit}>
          {stage===1?<div className="fields" key="projet">
            <label className="wide">Lieu de la célébration *<input autoComplete="address-level2" placeholder="Commune et, si possible, église" required maxLength={160} {...field("lieu")}/></label>
            <label>Date envisagée<input type="date" min={today()} {...field("date_mariage")}/></label>
            <label>Célébration<span className="select"><select {...field("celebration")}>{celebrations.map(type=><option key={type}>{type}</option>)}</select><ChevronDown/></span></label>
            <label>Formation souhaitée<span className="select"><select value={choice} onChange={e=>onChoice(e.target.value)}>{ensembles.map(t=><option key={t}>{t}</option>)}</select><ChevronDown/></span></label>
            <label>Budget indicatif<input placeholder="Montant ou fourchette" maxLength={65} {...field("budget")}/></label>
            {pieces.length>0&&<div className="wide selected"><b>Votre sélection</b>{pieces.map(p=><button type="button" key={p} aria-label={"Retirer "+p} onClick={()=>setPieces(pieces.filter(q=>q!==p))}>{p}<X size={16}/></button>)}</div>}
            <label className="wide">Vos envies<textarea rows={3} placeholder="Un chant de famille, un organiste déjà sur place, une question…" maxLength={remaining} {...field("message")}/></label>
          </div>:<div className="fields" key="coordonnees">
            <div className="recap wide">{values.lieu} · {choice}</div>
            <label className="wide">Votre prénom ou vos deux prénoms *<input placeholder="Camille et Gabriel" required pattern=".*\S.*" autoComplete="name" maxLength={110} {...field("noms")}/></label>
            <label className="wide">Votre adresse e-mail *<input type="email" placeholder="prenom@exemple.fr" required autoComplete="email" maxLength={254} {...field("email")}/></label>
            <div hidden><input name="website" tabIndex={-1} autoComplete="off" aria-label="Laisser vide"/></div>
            <label className="wide approval"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/> <span>J’accepte qu’Ave Maria'ge utilise ces informations pour étudier ma demande et me recontacter par e-mail. *</span></label>
            <p className="wide discreete">Cette demande est sans engagement. Seul le responsable d’Ave Maria'ge y a accès. Vos coordonnées ne sont pas transmises automatiquement aux musiciens.</p>
          </div>}
          {error&&<p role="alert" className="error">{error}</p>}
          <div className="dialog-actions">
            {stage===1?<small>* Champ obligatoire</small>:<button type="button" className="text-link" disabled={busy} onClick={()=>{setStage(1);setError("")}}>Retour</button>}
            <button type="submit" className="btn red" disabled={busy}>{stage===1?"Continuer":busy?"Envoi…":"Envoyer ma demande"}</button>
          </div>
        </form>
      </>}
    </div>
  </dialog>
}
