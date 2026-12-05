import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import LoadingScreen from './components/LoadingScreen.jsx'
import ScrollReveal from './components/ScrollReveal.jsx'
import WhatsAppFab from './components/WhatsAppFab.jsx'
import Hero from './sections/Hero.jsx'
import Services from './sections/Services.jsx'
import Products from './sections/Products.jsx'
import About from './sections/About.jsx'
import Process from './sections/Process.jsx'
import Training from './sections/Training.jsx'
import News from './sections/News.jsx'
import Faq from './sections/Faq.jsx'
import Contact from './sections/Contact.jsx'

export default function App() {
  return (
    <>
      <LoadingScreen />
      <Header />
      <main>
        <Hero />
        <Services />
        <Products />
        <About />
        <Process />
        <Training />
        <News />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
      <ScrollReveal />
    </>
  )
}
