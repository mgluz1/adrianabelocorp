import { contatos } from '../content';
import { WhatsAppIcon } from './icons';

export function FloatingWhatsApp() {
  return (
    <a href={contatos.simulacao} className="float-whatsapp" target="_blank" rel="noreferrer" aria-label="Falar com a Adriana no WhatsApp">
      <WhatsAppIcon />
    </a>
  );
}

