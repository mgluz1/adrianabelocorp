import { useEffect } from 'react';

// Marca com data-visto, uma única vez, cada bloco [data-rv] que entra na tela.
// O movimento de cada um fica no CSS. Usa atributo para o React não sobrescrever.
export function useReveals(chave: string) {
  useEffect(() => {
    const blocos = document.querySelectorAll('[data-rv]:not([data-visto])');
    const mostrar = (el: Element) => el.setAttribute('data-visto', '');

    if (typeof IntersectionObserver === 'undefined') {
      blocos.forEach(mostrar);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          mostrar(e.target);
          observer.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    blocos.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chave]);
}
