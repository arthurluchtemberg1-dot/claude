/** O reflexo da porta na água: o arco da casa, de cabeça para baixo, em linhas que vão se abrindo. */
export function Reflexo({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1200 210" preserveAspectRatio="xMidYMin slice" fill="none" className={className}>
      {Array.from({ length: 9 }, (_, i) => {
        const rx = 90 + i * 62;
        return <path key={i} d={`M${600 - rx} 2 A${rx} ${26 + i * 22} 0 0 0 ${600 + rx} 2`} stroke="#b98a4e" strokeOpacity={0.75 - i * 0.075} strokeWidth={1.5} />;
      })}
    </svg>
  );
}

/** Três momentos do batismo: a porta com a água embaixo, cheia, e baixando. */
export function NivelDaAgua({ momento, className }: { momento: "descer" | "agua" | "subir"; className?: string }) {
  const nivel = { descer: 92, agua: 34, subir: 118 }[momento];
  const corpo = { descer: 58, agua: 96, subir: 44 }[momento];
  const id = `porta-${momento}`;
  return (
    <svg aria-hidden viewBox="0 0 100 140" fill="none" className={className}>
      <defs>
        <clipPath id={id}>
          <path d="M2 138V50a48 48 0 0 1 96 0v88z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width="100" height="140" fill="#e7dac4" />
        {momento !== "agua" && <circle cx="50" cy={corpo} r="11" fill="#4a3222" />}
        <path d={`M0 ${nivel}q12.5 -7 25 0t25 0 25 0 25 0V140H0z`} fill={momento === "agua" ? "#4a3222" : "#b98a4e"} fillOpacity={momento === "agua" ? 1 : 0.85} />
        {momento === "agua" && <circle cx="50" cy={corpo} r="11" fill="#e7dac4" />}
        {[14, 28].map((d) => (
          <path key={d} d={`M0 ${nivel + d}q12.5 -7 25 0t25 0 25 0 25 0`} stroke="#faf6ef" strokeOpacity="0.5" strokeWidth="1.5" />
        ))}
      </g>
      <path d="M2 138V50a48 48 0 0 1 96 0v88z" stroke="#4a3222" strokeWidth="2" />
    </svg>
  );
}
