import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Trust } from './components/Trust';
import { Process } from './components/Process';
import { Clarify } from './components/Clarify';
import { Procedures } from './components/Procedures';
import { Testimonials } from './components/Testimonials';
import { About } from './components/About';
import { Faq } from './components/Faq';
import { Closing } from './components/Closing';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

export default function App() {
  return (
    <>
      <a href="#como-funciona" className="skip-link">
        Ir para o conteúdo
      </a>
      <Header />
      <main>
        <Hero />
        <Trust />
        <Process />
        <Clarify />
        <Procedures />
        <Testimonials />
        <About />
        <Faq />
        <Closing />
      </main>
      <FloatingWhatsApp />
    </>
  );
}
