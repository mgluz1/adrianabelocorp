import { useEffect, useState } from 'react';
import { Header, type Aba } from './components/Header';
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
import { Simulador } from './simulador/Simulador';

// A aba vem do endereço: #simulacao abre o simulador; qualquer outro, o site.
const abaDoEndereco = (): Aba => (window.location.hash === '#simulacao' ? 'simulacao' : 'site');

export default function App() {
  const [aba, setAba] = useState<Aba>(abaDoEndereco);

  useEffect(() => {
    const aoMudar = () => setAba(abaDoEndereco());
    window.addEventListener('hashchange', aoMudar);
    return () => window.removeEventListener('hashchange', aoMudar);
  }, []);

  // Ao trocar de aba, a seção pedida só existe depois de renderizar.
  useEffect(() => {
    if (aba === 'simulacao') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  }, [aba]);

  return (
    <>
      {aba === 'site' && (
        <a href="#como-funciona" className="skip-link">
          Ir para o conteúdo
        </a>
      )}
      <Header aba={aba} />
      {aba === 'site' && (
        <>
          <main>
            <Hero />
            <Trust />
            <Process />
            <Testimonials />
            <About />
            <Procedures />
            <Clarify />
            <Faq />
            <Closing />
          </main>
          <FloatingWhatsApp />
        </>
      )}
      {/* Fica montado para não perder o que foi digitado ao trocar de aba. */}
      <div hidden={aba !== 'simulacao'}>
        <Simulador />
      </div>
    </>
  );
}

