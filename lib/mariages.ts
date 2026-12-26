export const formations = [
  { title: "Voix & orgue", description: "Une voix soliste guide les chants de l’assemblée. L’orgue accompagne les refrains et fait résonner les grandes entrées.", image: "Un organiste au clavier", example:"Pour une prière à Marie, une voix de soprano peut chanter l’Ave Maria de Gounod, soutenue par l’orgue." },
  { title: "Chœur de chambre", description: "À quatre voix ou davantage, un petit chœur alterne les motets a cappella et les chants repris par vos proches.", image: "Trois choristes chantent ensemble", example:"À la communion, les voix peuvent se rejoindre dans l’Ave verum corpus de Mozart, avec accompagnement." },
  { title: "Voix & instruments", description: "Un violon, un violoncelle ou une trompette se joint aux voix. Chaque instrument apporte sa couleur au cortège et à la sortie.", image: "Un violoniste à l’église", example:"Un violon peut dialoguer avec l’orgue à l’entrée du cortège, puis reprendre la mélodie d’un chant choisi avec vous." },
] as const
export const ensembles = [...formations.map(f=>f.title), "Autre formation", "À définir ensemble"] as const
export const celebrations = ["Messe de mariage", "Célébration sans messe", "À préciser"] as const
export const statuts = ["Nouvelle", "Recherche en cours", "Proposition envoyée", "Confirmée", "Clôturée"] as const
export type Projet = {
  noms: string
  email: string
  date_mariage: string
  lieu: string
  celebration: string
  formation: string
  budget: string
  message: string
}
export type Demande = Projet & {id:string, created_at:number, statut:typeof statuts[number], notes:string, revision:number}
export function today() {
  const segments = new Intl.DateTimeFormat("en-CA", {year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Europe/Paris"}).formatToParts(new Date())
  return ["year","month","day"].map(n=>segments.find(v=>v.type===n)?.value).join("-")
}
export function humanDate(value:string) {
  return value ? new Date(value+"T12:00:00Z").toLocaleDateString("fr-FR", {day:"numeric", month:"long",year:"numeric", timeZone:"Europe/Paris"}) : "Date à préciser"
}
