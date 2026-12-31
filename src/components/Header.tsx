import { navItems, contatos } from '../content';
import { WhatsAppIcon } from './icons';

export type Aba = 'site' | 'simulacao';

const abas: Array<{ id: Aba; href: string; label: string }> = [
  { id: 'site', href: '#topo', label: 'Site' },
  { id: 'simulacao', href: '#simulacao', label: 'Simulação' },
];

export function Header({ aba }: { aba: Aba }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#topo" className="brand" aria-label="Adriana Belocorp, voltar ao início">
          <img src="/logo-336.webp" alt="Adriana Belocorp - Planos Programados" width={336} height={224} fetchPriority="high" className="brand-logo" />
        </a>

        <nav className="header-abas" aria-label="Site ou simulação">
          {abas.map((item) => (
            <a key={item.id} href={item.href} aria-current={aba === item.id ? 'page' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>

        <a href={contatos.simulacao} className="btn btn-primary btn-sm" target="_blank" rel="noreferrer">
          <WhatsAppIcon className="btn-icon" />
          WhatsApp
        </a>

        {aba === 'site' && (
          <nav className="site-nav" aria-label="Seções da página">
            {navItems.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
