interface BrandMarkProps {
  className?: string;
  showWordmark?: boolean;
}

export function BrandMark({ className = "", showWordmark = true }: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="6"
          fill="#16191F"
          stroke="#343B47"
          strokeWidth="1.5"
        />
        {/* Volume isométrico arquitetônico */}
        <path
          d="M18 7L28 12.6V23.4L18 29L8 23.4V12.6L18 7Z"
          stroke="#DDE1E6"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M18 7V18M18 18L28 12.6M18 18L8 12.6"
          stroke="#DDE1E6"
          strokeOpacity="0.55"
          strokeWidth="1.3"
        />
        {/* Destaque Laranja Incandescente: corte de planta / eixo Z */}
        <path
          d="M18 18V29"
          stroke="#FF7518"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="18" cy="18" r="2.4" fill="#FF7518" />
      </svg>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-[family-name:var(--font-space-grotesk)] text-[15px] font-semibold tracking-[-0.02em] text-[#DDE1E6]">
            HOME DESIGNER{" "}
            <span className="text-[#FF7518]">3D</span>
          </span>
          <span className="mt-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[9.5px] tracking-[0.14em] uppercase text-[#9EA6B3]">
            Arquitetura · Interiores · IA
          </span>
        </span>
      )}
    </span>
  );
}
