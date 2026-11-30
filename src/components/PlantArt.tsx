import type { PlantId } from '@/lib/garden';

export function PlantArt({ plant, stage = 'Mature', className = '', potColor = '#bd8065' }: { plant: PlantId; stage?: string; className?: string; potColor?: string }) {
  const leaves = stage === 'Seed' ? 0 : stage === 'Sprout' ? 2 : stage === 'Sapling' ? 4 : 7;
  const colors: Record<PlantId, string[]> = {
    monstera: ['#477653','#75a06b'], succulent: ['#71998a','#a3bca1'],
    fern: ['#527b43','#92ad63'], lavender: ['#82966b','#a58abf'],
    sakura: ['#795b50','#e8a8b5'], orchid: ['#64865c','#c986b5'],
  };
  const [green, accent] = colors[plant];
  return <svg viewBox="0 0 120 130" className={className} aria-hidden="true">
    <ellipse cx="60" cy="119" rx="35" ry="5" fill="currentColor" opacity=".08"/>
    {leaves === 0 ? <ellipse cx="60" cy="86" rx="7" ry="4" fill="#a18055" transform="rotate(-25 60 86)"/> :
      <g>
        <path d="M60 92 Q56 61 60 24" stroke={green} strokeWidth="3" fill="none" strokeLinecap="round"/>
        {Array.from({length: leaves}, (_, i) => {
          const side = i % 2 ? -1 : 1;
          const y = 83 - i * 8;
          return <g key={i} transform={`translate(60 ${y}) scale(${side} 1)`}>
            {plant === 'succulent' ? <path d="M0 0 Q4 -32 18 -27 Q30 -10 0 0" fill={i%2?green:accent}/> :
             plant === 'fern' ? <g stroke={green} strokeWidth="1.5" fill={accent}><path d="M0 0 Q20 -10 34 -25" fill="none"/>{[0,1,2,3].map(j=><ellipse key={j} cx={9+j*6} cy={-6-j*5} rx="7" ry="3" transform={`rotate(-35 ${9+j*6} ${-6-j*5})`}/>)}</g> :
             plant === 'lavender' || plant === 'sakura' || plant === 'orchid' ? <g><path d="M0 0 Q13 -9 23 -21" stroke={green} strokeWidth="2" fill="none"/>{[0,1,2].map(j=><ellipse key={j} cx={19+j*4} cy={-18-j*4} rx={plant==='lavender'?4:8} ry={plant==='lavender'?6:5} fill={accent}/>)}</g> :
             <path d="M0 0 Q5 -30 27 -27 Q40 -12 25 -5 L19 -13 L16 -3 Q7 2 0 0" fill={i%2?green:accent}/>}
          </g>;
        })}
      </g>}
    <ellipse cx="60" cy="91" rx="27" ry="6" fill="#80634e"/>
    <path d="M34 92 L41 116 Q60 123 79 116 L86 92Z" fill={potColor}/>
    <rect x="31" y="89" width="58" height="9" rx="3" fill={potColor} stroke="white" strokeOpacity=".2"/>
  </svg>;
}
