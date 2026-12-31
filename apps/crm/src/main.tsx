import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@adriana/ui/tokens.css';
import '@adriana/ui/ui.css';
import './crm.css';
import { App } from './App';
import { PropostaDaCliente } from './telas/PropostaDaCliente';

// /proposta/<código> é a página que a cliente recebe; o resto é a área da Adriana.
const token = /^\/proposta\/([\w-]+)\/?$/.exec(window.location.pathname)?.[1];

createRoot(document.getElementById('root')!).render(<StrictMode>{token ? <PropostaDaCliente token={token} /> : <App />}</StrictMode>);
