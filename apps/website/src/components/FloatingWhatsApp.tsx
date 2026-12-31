import { useEffect, useState } from 'react';
import { contatos } from '../content';
import { WhatsAppIcon } from './icons';

// Some enquanto o botão do topo, o convite final ou o rodapé estão na tela: ali já há um WhatsApp.
export function FloatingWhatsApp() {
  const [oculto, setOculto] = useState(true);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setOculto(false);
      return;
    }
    const naTela = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) naTela.add(e.target);
        else naTela.delete(e.target);
      }
      setOculto(naTela.size > 0);
    });
    document.querySelectorAll('.hero-actions, .closing, .site-footer').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <a href={contatos.simulacao} className="float-whatsapp" data-oculto={oculto || undefined} inert={oculto} target="_blank" rel="noreferrer" aria-label="Falar com a Adriana no WhatsApp">
      <WhatsAppIcon />
    </a>
  );
}
