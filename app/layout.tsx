import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "KOEE",
  icons: { icon: { url: "/icon.svg", type: "image/svg+xml" } },
  description:
    "A little listening. A little progress. Practice Japanese numbers from 1 to 260.",
}
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
