// As três curvas do logo da Adriana, como traço que se desenha ao aparecer.
export function Curvas({ className }: { className: string }) {
  return (
    <svg className={`curvas ${className}`} viewBox="180 100 1050 300" fill="none" aria-hidden="true" focusable="false">
      <path pathLength={1} d="M195 328C300 305 296 122 382 118S590 138 668 160" />
      <path pathLength={1} d="M452 168C540 222 610 280 690 278S880 158 980 156 1150 180 1215 203" />
      <path pathLength={1} d="M242 373C330 330 430 345 520 360S680 392 800 378" />
    </svg>
  );
}
