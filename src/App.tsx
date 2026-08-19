import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Services from './components/Services'
import Contact from './components/Contact'
import Footer from './components/Footer'

function App() {
  return (
    <>
      {/* First focusable element on the page, so keyboard users can jump the nav. */}
      <a href="#main" className="skipLink">
        Skip to content
      </a>

      <Navbar />

      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Projects />
        {/* Proof before offer: Services asks the visitor to consider terms, which
            only lands once Projects has given them a reason to. */}
        <Services />
        <Contact />
      </main>

      <Footer />
    </>
  )
}

export default App
