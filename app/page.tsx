import {env} from "cloudflare:workers"
import {z} from "zod"
import Home from "./site"

export const dynamic = "force-dynamic"
const web=z.string().url().startsWith("https://")
const photo=z.object({url:web,credit:z.string().min(1),alt:z.string().min(1)})
const profile=z.object({
  email:z.string().email().optional(),phone:z.string().regex(/^\+?[0-9 .()-]{6,24}$/).optional(),
  firstName:z.string().optional(),portrait:photo.optional(),hero:photo.optional(),
  formations:z.array(photo).length(3).optional(),
  partners:z.array(z.object({name:z.string().min(1),url:web})).default([]),
  publisher:z.string().optional(),director:z.string().optional(),host:z.string().optional(),
  retention:z.string().optional()
})
export type Profile=z.infer<typeof profile>
export default function Page(){
  let data:unknown
  try{data=JSON.parse(env.PUBLIC_PROFILE||"{}")}catch{data={}}
  const parsed=profile.safeParse(data)
  return <Home profile={parsed.success?parsed.data:{partners:[]}}/>
}
