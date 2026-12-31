import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

export { WHATSAPP_URL } from './marca.ts';

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

const TRACOS = {
  inicio: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-5.5h4V20',
  funil: 'M4 4h4.5v16H4zM9.75 4h4.5v11h-4.5zM15.5 4H20v7h-4.5z',
  clientes: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20c.4-3.6 3-5.5 6.5-5.5s6.100 1.900 6.500 5.500M16 4.300a3.500 3.500 0 0 1 0 6.400M18 14.800c2 .700 3.200 2.500 3.500 5.200',
  proposta: 'M6 3h8.500L19 7.500V21H6zM14 3v5h5M9 13h7M9 17h5',
  contrato: 'M4 20h16M5 16l1-4L15.500 2.500l3 3L9 15z',
  sino: 'M6 16V10.500a6 6 0 0 1 12 0V16l1.500 2h-15zM10 21h4',
  recuperar: 'M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500M12 8v4.500l3 1.800',
  simulador: 'M5 3h14v18H5zM8 6.500h8v3H8zM8.500 13.500h.010M12 13.500h.010M15.500 13.500h.010M8.500 17h.010M12 17h.010M15.500 17h.010',
  ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5',
  mais: 'M5 12h.010M12 12h.010M19 12h.010',
  somar: 'M12 5v14M5 12h14',
  fechar: 'M6 6l12 12M18 6 6 18',
  voltar: 'M15 5l-7 7 7 7',
  certo: 'M5 12.500l4.500 4.500L19 7.500',
  sair: 'M14 4H5v16h9M10 12h11M17.500 8.500 21 12l-3.500 3.500',
} as const;
export type NomeIcone = keyof typeof TRACOS;

export function Icone({ nome }: { nome: NomeIcone }) {
  return (
    <svg className="ui-icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={nome === 'mais' ? 3 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={TRACOS[nome]} />
    </svg>
  );
}

type BotaoProps = ButtonHTMLAttributes<HTMLButtonElement> & { tom?: 'cheio' | 'linha' | 'texto' | 'whatsapp' | 'perigo'; pequeno?: boolean };
export function Botao({ tom = 'cheio', pequeno, className = '', type = 'button', ...resto }: BotaoProps) {
  return <button type={type} className={`ui-botao ui-${tom} ${pequeno ? 'ui-pequeno' : ''} ${className}`} {...resto} />;
}

export function Campo({ rotulo, dica, largo, children }: { rotulo: string; dica?: ReactNode; largo?: boolean; children: ReactNode }) {
  return (
    <label className={`ui-campo ${largo ? 'ui-largo' : ''}`}>
      <span className="ui-rotulo">{rotulo}</span>
      {children}
      {dica && <span className="ui-dica">{dica}</span>}
    </label>
  );
}

/** Janela sobre a tela; no celular sobe de baixo. O <dialog> nativo cuida do foco e do Esc. */
export function Janela({ titulo, aoFechar, children }: { titulo: string; aoFechar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className="ui-janela" aria-label={titulo} onCancel={(e) => { e.preventDefault(); aoFechar(); }}>
      <header>
        <h2>{titulo}</h2>
        <button type="button" className="ui-so-icone" aria-label="Fechar" onClick={aoFechar}><Icone nome="fechar" /></button>
      </header>
      {children}
    </dialog>
  );
}

export function Vazio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="ui-vazio">
      <p className="ui-vazio-titulo">{titulo}</p>
      {children}
    </div>
  );
}
