import { Outlet, ScrollRestoration } from 'react-router'
import Navbar from './Navbar'
import Footer from './Footer'
import ToastContainer from './ToastContainer'

export default function Layout(): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col bg-base-200">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
      <ScrollRestoration />
    </div>
  )
}
