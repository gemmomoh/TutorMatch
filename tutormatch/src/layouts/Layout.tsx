import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Nav from '../components/Nav'
import Footer from '../components/Footer'

const NO_FOOTER_PATHS = ['/messages']

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const showFooter = !NO_FOOTER_PATHS.some(p => pathname.startsWith(p))

  return (
    <>
      <Nav />
      <main>
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </>
  )
}
