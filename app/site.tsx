"use client"
import {useEffect, useRef, useState} from "react"
import { Menu, X, CalendarDays, Play, Pause, Plus, Check, Mail, Music2, MessagesSquare, UsersRound, BookOpen, RotateCcw } from "lucide-react"
import {formations,ensembles} from "@/lib/mariages"
import type {Profile} from "./page"

const links=[["formations","Les formations"],["demarche","Ma démarche"],["repertoire","Le répertoire"],["questions","Questions fréquentes"]]
const moments=[
  {name:"Entrée", title:"Le cortège", intro:"Quand les portes s’ouvrent, une pièce instrumentale laisse à chacun le temps d’avancer dans la nef. Les musiciens ajustent la durée au cortège.",pieces:[["Canon en ré","Johann Pachelbel","Cordes et orgue"],["Marche du Prince de Danemark","Jeremiah Clarke","Trompette et orgue"]]},
  {name:"Prière à Marie",title:"Auprès de Marie",intro:"Si vous souhaitez confier votre foyer à la Vierge, une voix seule ou un chant de l’assemblée peut accompagner ce moment de recueillement.",pieces:[["Ave Maria","Charles Gounod, sur un prélude de Bach","Voix et orgue"],["Salve Regina","Chant grégorien","Voix à l’unisson"]]},
  {name:"Communion",title:"La communion",intro:"Lors d’une messe de mariage, un motet peut prolonger le chant de communion. Le chœur ménage aussi un temps de silence.",pieces:[["Ave verum corpus","Wolfgang Amadeus Mozart","Chœur et accompagnement"],["Panis angelicus","César Franck","Voix, orgue et violoncelle"]]},
  {name:"Sortie",title:"La sortie des mariés",intro:"Après la bénédiction, le plein jeu de l’orgue ou l’éclat d’une trompette peut accompagner vos premiers pas de jeunes mariés.",pieces:[["Toccata de la Symphonie n° 5","Charles-Marie Widor","Grand orgue"],["Prélude du Te Deum","Marc-Antoine Charpentier","Trompette et orgue"]]}
]
const steps=[
  {icon:MessagesSquare,title:"Vous me racontez votre mariage",desc:"Où aura lieu la célébration ? Qui chantera dans l’assemblée ? Nous partons de vos envies, des possibilités de l’église et de votre budget."},
  {icon:UsersRound,title:"Je réunis les musiciens",desc:"Je contacte personnellement les chanteurs et instrumentistes de mon carnet d’adresses. Je vérifie leurs disponibilités et vous propose une formation avec un devis."},
  {icon:BookOpen,title:"Nous préparons le programme",desc:"Ensemble, nous choisissons les chants et les pièces instrumentales. Vous validez le programme avec votre paroisse, puis je coordonne les musiciens pour le jour du mariage."}
]
const questions=[
  ["Combien coûte la musique d’un mariage à l’église ?", "Le tarif dépend du nombre de musiciens, des déplacements et des répétitions nécessaires. Si vous avez une enveloppe en tête, indiquez-la dans votre demande. Je pourrai en tenir compte avant de vous proposer un devis."],
  ["Pouvons-nous garder l’organiste de notre paroisse ?", "Oui. Indiquez-moi les musiciens déjà présents et ce que vous souhaitez ajouter. Vous pouvez par exemple inviter une soprano à chanter avec l’organiste de votre église."],
  ["Faut-il déjà connaître les chants ?", "Vous pouvez partir d’une seule mélodie ou d’une ambiance. Nous distinguerons les chants que vos proches pourront reprendre et les pièces confiées aux musiciens. La paroisse vous guidera pour les choix liturgiques."],
  ["Et si nous nous marions sans messe ?", "Les musiciens peuvent accompagner une célébration avec ou sans eucharistie. Le programme s’adapte au déroulement retenu avec le célébrant."],
  ["Où les musiciens se déplacent-ils ?", "Précisez la commune et, si vous la connaissez, l’église. Je vérifie au cas par cas quels musiciens peuvent venir et les éventuels frais de déplacement."],
  ["Quand la réservation est-elle confirmée ?", "La demande est sans engagement. Avant toute confirmation, nous convenons par écrit de la formation, de la date, du lieu, du tarif et des modalités de la prestation."]
]
function Neumes(){
  return <svg aria-hidden className="neumes" viewBox="0 0 100 30" fill="none">
    {[0,6,12,18].map(y=><path key={y} d="M1 8 Q27 11 50 6 T99 3" transform={"translate(0 "+y+")"} stroke="currentColor" strokeWidth="1.1"/>)}
    <g fill="currentColor" transform="rotate(-7 50 15)"><path d="M22 14l6 -1v6l-6 1zm16-6 6-1v6l-6 1zm6 6 6-1v6l-6 1zm16-12 6-1v6l-6 1zm12 6 6-1v6l-6 1z"/><path d="M43 10h1v8h-1zm22-7h1v13h-1z"/></g></svg>
}
function Listen(){
  const ref = useRef<HTMLAudioElement>(null)
  const [playing,setPlaying]=useState(false),[shown,setShown]=useState(false),[time,setTime]=useState(0),[err,setErr]=useState(false)
  const duration=ref.current?.duration||18.5
  const toggle=async()=>{
    const track=ref.current
    if(!track)return
    if(!track.paused){track.pause();return}
    setShown(true);setErr(false)
    try{await track.play()}catch{setErr(true)}
  }
  return <div className="listen">
    <audio ref={ref} preload="none" src="/prelude.mp3" onTimeUpdate={e=>setTime(e.currentTarget.currentTime)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>{setPlaying(false);setTime(0)}} />
    <button className="hear" aria-pressed={playing} onClick={toggle}>
      <span className="disc">{playing?<Pause size={15} fill="currentColor"/>:<Play size={15} fill="currentColor" style={{marginLeft:2}}/>}</span>
      {playing?"Mettre en pause":time>0?"Reprendre l’écoute":"Écouter un extrait"}
    </button>
    {shown&&<div className="audio-info">
      {err?<a href="/prelude.mp3">Ouvrir le prélude pour orgue</a>:<><span>Prélude pour orgue · Illustration sonore générée par IA</span><div className="audio-controls">
        <input aria-label="Position dans le prélude" type="range" min="0" max={duration} step="0.05" value={time} onChange={e=>{if(ref.current&&ref.current.readyState>0)ref.current.currentTime=+e.target.value}}/>
        <span>0:{String(Math.floor(time)).padStart(2,"0")} / 0:18</span>
        <button aria-label="Revenir au début" onClick={()=>{if(ref.current)ref.current.currentTime=0}}><RotateCcw size={15}/></button>
      </div></>}
      <button className="dismiss" aria-label="Fermer le lecteur" onClick={()=>{ref.current?.pause();setShown(false)}}><X size={15}/></button>
    </div>}
  </div>
}
export default function Home({profile:p}:{profile:Profile}){
  const [menu,setMenu]=useState(false)
  const [moment,setMoment]=useState(0),[pieces,setPieces]=useState<string[]>([])
  const [choice,setChoice]=useState<string>(ensembles[4])
  const [expanded,setExpanded]=useState(-1)
  const contact=useRef<HTMLDialogElement>(null)
  const legal=useRef<HTMLDialogElement>(null)
  const body=["Bonjour,","","Nous préparons notre mariage à l’église.","Formation souhaitée : "+choice,"Pièces souhaitées :",...(pieces.length?pieces:["À définir ensemble"]),"","Date et lieu : ","Merci pour votre retour."].join("\r\n")
  const mail="mailto:"+p.email+"?subject="+encodeURIComponent("Mariage • "+choice)+"&body="+encodeURIComponent(body)
  const privacy=useRef<HTMLDialogElement>(null)
  const current=moments[moment]
  const request=(selection?:string)=>{setMenu(false);if(selection)setChoice(selection);contact.current?.showModal()}
  useEffect(()=>{
    const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setMenu(false)}
    window.addEventListener("keydown",close)
    return ()=>window.removeEventListener("keydown",close)
  },[])
  return <>
    <a className="skip" href="#contenu">Aller au contenu</a>
    <header className="top" id="accueil">
      <div className="nav-wrap">
        <a href="#accueil" onClick={()=>setMenu(false)} className="brand"><img src="/ave-mariage.svg" width="558" height="128" alt="Ave Maria'ge, accueil" /></a>
        <nav id="navigation" aria-label="Navigation principale" className={menu?"shown":""}>
          {links.map(([id,text])=><a key={id} href={"#"+id} onClick={()=>setMenu(false)}>{text}</a>)}
        </nav>
        <button onClick={()=>request()} className="btn red header-cta" aria-label="Me contacter"><Mail size={18}/><span>Me contacter</span></button>
        <button className="mobile-toggle" aria-label={menu?"Fermer le menu":"Ouvrir le menu"} aria-controls="navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
      </div>
    </header>
    <main id="contenu" onClick={()=>menu&&setMenu(false)}>
      <section className="hero" aria-labelledby="titre">
        <img className="cover" src={p.hero?.url||"/celebration.webp"} width="1774" height="887" fetchPriority="high" alt={p.hero?.alt||"Des choristes chantent pendant un mariage à l’église."}/>
        <div className="shell hero-body">
          <h1 id="titre">La musique sacrée<br/>pour votre mariage</h1>
          <p>Je réunis pour vous les chanteurs et les musiciens qui accompagneront votre célébration à l’église.</p>
          <div className="hero-actions"><button onClick={()=>request()} className="btn light"><CalendarDays size={19}/>Préparer mon mariage</button><Listen/></div>
        </div>
      </section>
      <section id="formations" className="shell formations sec">
        <Neumes/><h2>Les formations musicales</h2>
        <div className="performers">
          {formations.map((f,i)=><article key={f.title}>
            <div className="performer-img">{p.formations?<img className="real-photo" src={p.formations[i].url} alt={p.formations[i].alt}/>:<img src="/musiciens.webp" width="2172" height="724" alt={f.image} style={{left:(-i*100)+"%"}}/>}</div>
            <h3>{f.title}</h3>
            <p>{f.description}</p>
            <button type="button" className="text-link" onClick={()=>request(f.title)} aria-label={"Choisir la formation "+f.title}>Choisir cette formation</button>
          </article>)}
        </div>
      </section>
      {p.firstName&&<section className="shell about">
        {p.portrait&&<figure><img alt={p.portrait.alt} src={p.portrait.url}/><figcaption>Photo © {p.portrait.credit}</figcaption></figure>}
        <div><h2>Je suis {p.firstName}</h2><p>Je vous accompagne dans le choix des chants et je contacte moi-même les musiciens qui correspondent à votre projet, à votre église et à votre budget.</p></div>
      </section>}
      <section id="demarche" className="approach sec"><div className="shell halves">
        <div><p className="kicker">Ma démarche</p><h2>Un seul interlocuteur, de la première idée au jour du mariage</h2>
        <button className="btn light" onClick={()=>request()}>Parler de mon projet</button></div>
        <div className="steps">{steps.map(({title,desc,icon:Icon})=><div key={title}><Icon className="step-icon" strokeWidth={1.35} size={29}/><div><h3>{title}</h3><p>{desc}</p></div></div>)}</div>
      </div></section>
      <section id="repertoire" className="shell sec repertoire">
        <Neumes/><h2>Au fil de la célébration</h2>
        <p className="intro">Explorez quelques idées de répertoire à discuter avec votre paroisse. Sélectionnez les pièces à joindre à votre e-mail.</p>
        <div className="moments" role="group" aria-label="Moment de la célébration">
          {moments.map((m,i)=><button key={m.name} aria-pressed={i===moment} onClick={()=>setMoment(i)}>{m.name}</button>)}
        </div>
        <div className="repertoire-detail" aria-live="polite">
          <div><h3>{current.title}</h3><p>{current.intro}</p></div>
          <div className="pieces">{current.pieces.map(([name,author,instr])=>{
            const value=current.name+" · "+name+" ("+author+")",included=pieces.includes(value)
            return <button key={name} onClick={()=>setPieces(prev=>included?prev.filter(p=>p!==value):[...prev,value])} aria-pressed={included} aria-label={(included?"Retirer ":"Ajouter ")+name}>
              <Music2 size={20} aria-hidden/><span><strong>{name}</strong><span>{author}</span><small>{instr}</small></span><i>{included?<Check size={18}/>:<Plus size={18}/>}</i>
            </button>
          })}</div>
        </div>
        {pieces.length>0&&<div className="send-chosen"><button className="btn red" onClick={()=>request()}>Me contacter ({pieces.length} {pieces.length>1?"pièces":"pièce"})</button></div>}
      </section>
      <section className="faq sec" id="questions"><div className="shell halves">
        <div><h2>Questions fréquentes</h2><p>Une autre question sur votre célébration ?</p><button className="text-link" onClick={()=>request()}>Écrivez-moi</button></div>
        <div>{questions.map(([q,a],i)=><div className="faq-item" key={q}><h3><button aria-expanded={expanded===i} aria-controls={"faq"+i} onClick={()=>setExpanded(expanded===i?-1:i)}>{q}<Plus size={21}/></button></h3><p id={"faq"+i} hidden={expanded!==i}>{a}</p></div>)}</div>
      </div></section>
    {p.partners.length>0&&<section className="shell sec repertoire"><h2>Photographes partenaires</h2>{p.partners.map(q=><a key={q.url} className="text-link partner" href={q.url} rel="noreferrer" target="_blank">{q.name}</a>)}</section>}
    </main>
    <footer><div className="shell">
      <div className="end-links"><a className="brand" href="#accueil"><img width="558" height="128" src="/ave-mariage.svg" alt="Ave Maria'ge, retour à l’accueil"/></a><button onClick={()=>legal.current?.showModal()}>Mentions légales</button><button onClick={()=>privacy.current?.showModal()}>Confidentialité et crédits</button><button className="btn red" onClick={()=>request()}>Me contacter</button></div>
    </div></footer>
    <dialog className="info-dialog" ref={contact} aria-labelledby="contact-title"><div className="dialog-inner">
      <button className="close" aria-label="Fermer" onClick={()=>contact.current?.close()}><X/></button>
      <h2 id="contact-title">Parlons de votre mariage</h2>
      <p>{choice}</p>{pieces.length>0&&<ul>{pieces.map(x=><li key={x}>{x}</li>)}</ul>}
      {p.email&&<p><a className="text-link" href={mail}>{p.email}</a></p>}
      {p.phone&&<p><a className="text-link" href={"tel:"+p.phone.replace(/[^+0-9]/g,"")}>{p.phone}</a></p>}
      {!p.phone&&!p.email&&<p>Les coordonnées seront disponibles à l’ouverture du service.</p>}
      <button className="btn red" style={{marginTop:20}} onClick={()=>{contact.current?.close();document.getElementById("repertoire")?.scrollIntoView()}}>Choisir les pièces</button>
    </div></dialog>
    <dialog className="info-dialog" ref={legal} aria-labelledby="legal-title"><div className="dialog-inner">
      <button className="close" aria-label="Fermer" onClick={()=>legal.current?.close()}><X/></button>
      <h2 id="legal-title">Mentions légales</h2>
      <p>Éditeur du site Ave Maria'ge — {p.publisher||"Informations en cours de préparation"}</p>
      <p>Responsable de publication — {p.director||"À préciser avant ouverture"}</p>
      <p>{p.email} {p.phone}</p>
      <p>Hébergement — {p.host||"Cloudflare Workers, coordonnées à confirmer"}</p>
      <p>Les droits sur les photographies restent à leurs auteurs. Pour toute réutilisation, contactez l’éditeur.</p>
    </div></dialog>
    <dialog className="info-dialog" ref={privacy} aria-labelledby="infos"><div className="dialog-inner">
      <button className="close" aria-label="Fermer" onClick={()=>privacy.current?.close()}><X/></button>
      <h2 id="infos">Confidentialité et crédits</h2><p>{p.publisher||"Le responsable d’Ave Maria'ge"} conserve vos coordonnées et les informations nécessaires pour répondre à votre demande et organiser la prestation. Votre sélection reste dans votre navigateur jusqu’à l’envoi de votre e-mail. Seul le responsable saisit ensuite une fiche dans la base Cloudflare D1.</p>
      <p>Durée de conservation — {p.retention||"Les fiches de demande et échanges sont conservés au maximum douze mois après le dernier échange ou la prestation, puis supprimés."}</p>
      <p>Pour consulter, rectifier ou faire effacer vos données, écrivez depuis l’adresse utilisée lors du premier contact {p.email?<a href={"mailto:"+p.email+"?subject=Effacement%20des%20donn%C3%A9es"}>à {p.email}</a>:"à l’éditeur du site"}. Indiquez la date du mariage pour identifier votre dossier.</p>
      <p>Le prélude pour orgue et les images sans crédit sont des illustrations générées par IA.</p>
      {p.hero&&<p>Accueil © {p.hero.credit}</p>}
      {p.formations?.map((q,i)=><p key={i}>{formations[i].title} © {q.credit}</p>)}
      <p>Polices sous licence libre <a href="/fonts/cormorant-garamond-OFL.txt">Cormorant Garamond</a> et <a href="/fonts/dm-sans-OFL.txt">DM Sans</a>.</p>
    </div></dialog>
  </>
}
