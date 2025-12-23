export const metadata = {
  title: 'P2P Exchange',
}

import './globals.css'
import { Footer, Navbar } from './components/SiteChrome'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-ink-950 text-white antialiased">
        <div className="min-h-dvh bg-mesh">
          <Navbar />
          {children}
          <Footer />
        </div>
      </body>
    </html>
  )
}
