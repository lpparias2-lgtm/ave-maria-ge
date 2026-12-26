declare namespace Cloudflare {
  interface Env {
    DB: D1Database
    OWNER_EMAIL?: string
    ACCESS_ISSUER?: string
    ACCESS_AUD?: string
    PUBLIC_PROFILE?: string
  }
}
