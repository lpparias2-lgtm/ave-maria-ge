import { env } from "cloudflare:workers"
import { getChatGPTUser } from "../app/chatgpt-auth"

export async function isOwner(){
  const user = await getChatGPTUser()
  const address = env.OWNER_EMAIL?.trim().toLowerCase()
  return Boolean(address && user?.userId && user.email.trim().toLowerCase() === address)
}
