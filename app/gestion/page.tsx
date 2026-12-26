import {isOwner} from "@/lib/guard"
import {chatGPTSignInPath} from "../chatgpt-auth"
import Inbox from "./inbox"
export const dynamic = "force-dynamic"
export const metadata={title:"Demandes · Ave Maria'ge"}
export default async function Gestion(){
  const allowed=await isOwner()
  return <main className="backoffice">
    <div className="shell">
      <div className="manage-top"><a className="brand" href="/"><img src="/ave-mariage.svg" width="558" height="128" alt="Ave Maria'ge"/></a><a href="/" className="text-link">Voir le site</a></div>
      {allowed?<Inbox/>:<section className="restricted"><h1>Espace privé</h1><p>Connectez-vous avec le compte propriétaire du site pour consulter les demandes de mariage.</p><a className="btn red" href={chatGPTSignInPath("/gestion")} target="_top">Se connecter</a></section>}
    </div>
  </main>
}
