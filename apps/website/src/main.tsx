import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './simulador/simulador.css';

// Sinaliza que o JavaScript está ativo; sem isso, o conteúdo revelado por scroll fica visível.
document.documentElement.classList.add('js');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
