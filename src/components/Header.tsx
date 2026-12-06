import { navItems, WHATSAPP_URL } from '../content';
import { WhatsAppIcon } from './icons';

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#topo" className="brand" aria-label="Adriana Belocorp, voltar ao início">
          <img src="/logo-640.webp" alt="Adriana Belocorp - Planos Programados" width={640} height={427} className="brand-logo" />
        </a>

        <nav className="site-nav" aria-label="Seções da página">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <a href={WHATSAPP_URL} className="btn btn-primary btn-sm" target="_blank" rel="noreferrer">
          <WhatsAppIcon className="btn-icon" />
          WhatsApp
        </a>
      </div>
    </header>
  );
}
