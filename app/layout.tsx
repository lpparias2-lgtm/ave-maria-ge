import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title:"Ave Maria'ge · Musique sacrée pour votre mariage",
  description:"Soliste, chœur, orgue ou cordes. Je réunis les chanteurs et les instrumentistes pour votre mariage à l’église et vous aide à préparer le programme avec votre paroisse.",
  icons: {icon:"/favicon.svg"},
  robots: { index:false, follow:false }
}

export default function RootLayout({children}: Readonly<{children:React.ReactNode}>) {
  return <html lang="fr"><body>{children}</body></html>
}
