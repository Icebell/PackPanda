export const MainPandaLogo = ({ size = 80 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 110" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="mpFace" cx="38%" cy="30%" r="68%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#f7f4ef" />
        <stop offset="100%" stopColor="#e2d9c8" />
      </radialGradient>
      <radialGradient id="mpEarL" cx="42%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#585858" />
        <stop offset="100%" stopColor="#1a1a1a" />
      </radialGradient>
      <radialGradient id="mpEarR" cx="58%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#585858" />
        <stop offset="100%" stopColor="#1a1a1a" />
      </radialGradient>
      <radialGradient id="mpPatch" cx="38%" cy="28%" r="66%">
        <stop offset="0%" stopColor="#464646" />
        <stop offset="100%" stopColor="#0c0c0c" />
      </radialGradient>
      <radialGradient id="mpPupil" cx="35%" cy="28%" r="65%">
        <stop offset="0%" stopColor="#2e2e2e" />
        <stop offset="100%" stopColor="#060606" />
      </radialGradient>
      <radialGradient id="mpCheek" cx="42%" cy="36%" r="62%">
        <stop offset="0%" stopColor="#ffe8e8" />
        <stop offset="100%" stopColor="#ffaaaa" />
      </radialGradient>
      <radialGradient id="mpNose" cx="40%" cy="32%" r="65%">
        <stop offset="0%" stopColor="#cc8898" />
        <stop offset="100%" stopColor="#885060" />
      </radialGradient>
      <radialGradient id="mpHatCrown" cx="38%" cy="20%" r="74%">
        <stop offset="0%" stopColor="#f8da5a" />
        <stop offset="50%" stopColor="#e8b83a" />
        <stop offset="100%" stopColor="#b07810" />
      </radialGradient>
      <radialGradient id="mpHatBrim" cx="40%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#f5cf50" />
        <stop offset="100%" stopColor="#a87018" />
      </radialGradient>
      <radialGradient id="mpFlower" cx="38%" cy="32%" r="66%">
        <stop offset="0%" stopColor="#ffbbdd" />
        <stop offset="100%" stopColor="#ff5599" />
      </radialGradient>
      <filter id="mpShadow" x="-25%" y="-25%" width="150%" height="160%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#00000022" />
      </filter>
      <filter id="mpEarShadow" x="-25%" y="-25%" width="150%" height="160%">
        <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#00000025" />
      </filter>
    </defs>

    {/* Ears */}
    <circle cx="22" cy="52" r="14" fill="url(#mpEarL)" filter="url(#mpEarShadow)" />
    <circle cx="78" cy="52" r="14" fill="url(#mpEarR)" filter="url(#mpEarShadow)" />
    {/* Pink inner ear */}
    <ellipse cx="22" cy="53" rx="7" ry="7.5" fill="#e8708a" opacity="0.75" />
    <ellipse cx="78" cy="53" rx="7" ry="7.5" fill="#e8708a" opacity="0.75" />

    {/* Face */}
    <circle cx="50" cy="72" r="31" fill="url(#mpFace)" filter="url(#mpShadow)" />
    {/* 3D dome highlight */}
    <ellipse cx="41" cy="59" rx="14" ry="10" fill="white" opacity="0.24" />

    {/* Eye patches */}
    <ellipse cx="37" cy="68" rx="13" ry="14" fill="url(#mpPatch)" />
    <ellipse cx="63" cy="68" rx="13" ry="14" fill="url(#mpPatch)" />

    {/* Eyes (sclera) */}
    <circle cx="37" cy="67" r="9" fill="white" />
    <circle cx="63" cy="67" r="9" fill="white" />

    {/* Pupils */}
    <circle cx="38.8" cy="66.5" r="6" fill="url(#mpPupil)" />
    <circle cx="64.8" cy="66.5" r="6" fill="url(#mpPupil)" />

    {/* Eye shine – main */}
    <circle cx="41.5" cy="63.5" r="2.4" fill="white" />
    <circle cx="67.5" cy="63.5" r="2.4" fill="white" />
    {/* Eye shine – small secondary */}
    <circle cx="37.5" cy="71" r="1.2" fill="white" opacity="0.6" />
    <circle cx="63.5" cy="71" r="1.2" fill="white" opacity="0.6" />

    {/* Nose */}
    <ellipse cx="50" cy="77" rx="4.5" ry="3.5" fill="url(#mpNose)" />
    <ellipse cx="49" cy="75.8" rx="2" ry="1.2" fill="white" opacity="0.38" />

    {/* Mouth – wide happy smile */}
    <path d="M43 82 Q46.5 88.5 50 89.5 Q53.5 88.5 57 82" stroke="#885060" strokeWidth="1.6" strokeLinecap="round" fill="none" />

    {/* Cheeks */}
    <circle cx="26" cy="77" r="10.5" fill="url(#mpCheek)" opacity="0.72" />
    <circle cx="74" cy="77" r="10.5" fill="url(#mpCheek)" opacity="0.72" />

    {/* === Ferienhut === */}
    {/* Brim shadow */}
    <ellipse cx="50" cy="44.5" rx="40" ry="10" fill="#7a5208" opacity="0.3" />
    {/* Brim */}
    <ellipse cx="50" cy="43" rx="39" ry="8.5" fill="url(#mpHatBrim)" />
    {/* Brim top highlight */}
    <ellipse cx="43" cy="41" rx="18" ry="3.5" fill="white" opacity="0.18" />

    {/* Crown */}
    <path d="M20 43 Q22 12 50 8 Q78 12 80 43 Z" fill="url(#mpHatCrown)" />
    {/* Crown dome highlight */}
    <ellipse cx="41" cy="23" rx="13" ry="9" fill="white" opacity="0.2" />

    {/* Straw weave lines */}
    <line x1="33" y1="43" x2="37" y2="11" stroke="#886010" strokeWidth="1" opacity="0.28" />
    <line x1="41" y1="43" x2="43" y2="9" stroke="#886010" strokeWidth="1" opacity="0.28" />
    <line x1="50" y1="43" x2="50" y2="9" stroke="#886010" strokeWidth="1" opacity="0.28" />
    <line x1="59" y1="43" x2="57" y2="9" stroke="#886010" strokeWidth="1" opacity="0.28" />
    <line x1="67" y1="43" x2="63" y2="11" stroke="#886010" strokeWidth="1" opacity="0.28" />

    {/* Hat band */}
    <path d="M20 38.5 Q50 30.5 80 38.5 L80 44.5 Q50 36.5 20 44.5 Z" fill="#e04020" />
    {/* Band highlight */}
    <path d="M22 39.5 Q50 32 78 39.5" stroke="white" strokeWidth="0.9" opacity="0.22" fill="none" strokeLinecap="round" />

    {/* Flower petals */}
    <circle cx="67" cy="27" r="4.5" fill="url(#mpFlower)" />
    <circle cx="72.5" cy="23" r="4.5" fill="url(#mpFlower)" />
    <circle cx="75.5" cy="28.5" r="4.5" fill="url(#mpFlower)" />
    <circle cx="72.5" cy="34" r="4.5" fill="url(#mpFlower)" />
    <circle cx="67" cy="37.5" r="4.5" fill="url(#mpFlower)" />
    <circle cx="61.5" cy="34" r="4.5" fill="url(#mpFlower)" />
    <circle cx="58.5" cy="28.5" r="4.5" fill="url(#mpFlower)" />
    <circle cx="61.5" cy="23" r="4.5" fill="url(#mpFlower)" />
    {/* Flower centre */}
    <circle cx="67" cy="28.5" r="6" fill="#ffee44" />
    <circle cx="65.8" cy="27.4" r="2.3" fill="white" opacity="0.45" />
  </svg>
);

export const MalePanda = ({ size = 64 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 106" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="malFace" cx="38%" cy="30%" r="68%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#f7f4ef" />
        <stop offset="100%" stopColor="#e2d9c8" />
      </radialGradient>
      <radialGradient id="malEarL" cx="42%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#585858" />
        <stop offset="100%" stopColor="#1a1a1a" />
      </radialGradient>
      <radialGradient id="malEarR" cx="58%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#585858" />
        <stop offset="100%" stopColor="#1a1a1a" />
      </radialGradient>
      <radialGradient id="malPatch" cx="38%" cy="28%" r="66%">
        <stop offset="0%" stopColor="#464646" />
        <stop offset="100%" stopColor="#0c0c0c" />
      </radialGradient>
      <radialGradient id="malPupil" cx="35%" cy="28%" r="65%">
        <stop offset="0%" stopColor="#2e2e2e" />
        <stop offset="100%" stopColor="#060606" />
      </radialGradient>
      <radialGradient id="malCheek" cx="42%" cy="36%" r="62%">
        <stop offset="0%" stopColor="#ddf0ff" />
        <stop offset="100%" stopColor="#88bbff" />
      </radialGradient>
      <radialGradient id="malNose" cx="40%" cy="32%" r="65%">
        <stop offset="0%" stopColor="#cc8898" />
        <stop offset="100%" stopColor="#885060" />
      </radialGradient>
      <radialGradient id="malCap" cx="36%" cy="20%" r="74%">
        <stop offset="0%" stopColor="#77aaff" />
        <stop offset="55%" stopColor="#4477ee" />
        <stop offset="100%" stopColor="#1a3aaa" />
      </radialGradient>
      <radialGradient id="malCapBrim" cx="40%" cy="30%" r="68%">
        <stop offset="0%" stopColor="#5588ee" />
        <stop offset="100%" stopColor="#1a3aaa" />
      </radialGradient>
      <radialGradient id="malTie" cx="38%" cy="28%" r="66%">
        <stop offset="0%" stopColor="#77aaff" />
        <stop offset="100%" stopColor="#2255cc" />
      </radialGradient>
      <filter id="malShadow" x="-25%" y="-25%" width="150%" height="160%">
        <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#00000022" />
      </filter>
    </defs>

    {/* Ears */}
    <circle cx="20" cy="47" r="13" fill="url(#malEarL)" />
    <circle cx="80" cy="47" r="13" fill="url(#malEarR)" />
    {/* Pink inner ear */}
    <ellipse cx="20" cy="48" rx="6.5" ry="7" fill="#e8708a" opacity="0.72" />
    <ellipse cx="80" cy="48" rx="6.5" ry="7" fill="#e8708a" opacity="0.72" />

    {/* Face */}
    <circle cx="50" cy="64" r="27" fill="url(#malFace)" filter="url(#malShadow)" />
    {/* Dome highlight */}
    <ellipse cx="42" cy="53" rx="12" ry="8.5" fill="white" opacity="0.22" />

    {/* Eye patches */}
    <ellipse cx="38" cy="60" rx="11.5" ry="12.5" fill="url(#malPatch)" />
    <ellipse cx="62" cy="60" rx="11.5" ry="12.5" fill="url(#malPatch)" />

    {/* Eyes */}
    <circle cx="38" cy="59" r="8" fill="white" />
    <circle cx="62" cy="59" r="8" fill="white" />

    {/* Pupils */}
    <circle cx="39.5" cy="58.5" r="5.5" fill="url(#malPupil)" />
    <circle cx="63.5" cy="58.5" r="5.5" fill="url(#malPupil)" />

    {/* Eye shines */}
    <circle cx="42" cy="56" r="2.1" fill="white" />
    <circle cx="66" cy="56" r="2.1" fill="white" />
    <circle cx="38.5" cy="62.5" r="1.1" fill="white" opacity="0.58" />
    <circle cx="62.5" cy="62.5" r="1.1" fill="white" opacity="0.58" />

    {/* Eyebrows – bold/masculine */}
    <path d="M28.5 50 Q38 46 47 50" stroke="#282828" strokeWidth="2.8" strokeLinecap="round" fill="none" />
    <path d="M53 50 Q62 46 71.5 50" stroke="#282828" strokeWidth="2.8" strokeLinecap="round" fill="none" />

    {/* Nose */}
    <ellipse cx="50" cy="68" rx="4.2" ry="3.3" fill="url(#malNose)" />
    <ellipse cx="49" cy="67" rx="1.8" ry="1.1" fill="white" opacity="0.36" />

    {/* Mouth */}
    <path d="M43.5 73 Q47 79 50 80 Q53 79 56.5 73" stroke="#885060" strokeWidth="1.5" strokeLinecap="round" fill="none" />

    {/* Blue cheeks */}
    <circle cx="28" cy="69" r="9.5" fill="url(#malCheek)" opacity="0.78" />
    <circle cx="72" cy="69" r="9.5" fill="url(#malCheek)" opacity="0.78" />

    {/* Baseball cap */}
    {/* Crown */}
    <path d="M17 41 Q17 10 50 7 Q83 10 83 41 Z" fill="url(#malCap)" />
    {/* Crown dome highlight */}
    <ellipse cx="40" cy="22" rx="12" ry="8.5" fill="white" opacity="0.18" />
    {/* Cap button */}
    <circle cx="50" cy="8.5" r="2.8" fill="#1a3aaa" />
    {/* Brim */}
    <ellipse cx="50" cy="41" rx="36" ry="7.5" fill="url(#malCapBrim)" />
    {/* Brim underside */}
    <ellipse cx="50" cy="43" rx="34" ry="5.5" fill="#122880" opacity="0.4" />
    {/* Brim highlight */}
    <ellipse cx="43" cy="39.5" rx="16" ry="3" fill="white" opacity="0.15" />

    {/* Bow tie */}
    <path d="M36 92 L46.5 87.5 L46.5 96.5 Z" fill="url(#malTie)" />
    <path d="M64 92 L53.5 87.5 L53.5 96.5 Z" fill="url(#malTie)" />
    <circle cx="50" cy="92" r="4.5" fill="#2255cc" />
    <circle cx="49" cy="90.8" r="1.8" fill="white" opacity="0.38" />
  </svg>
);

export const FemalePanda = ({ size = 64 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="femFace" cx="38%" cy="30%" r="68%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#f7f4ef" />
        <stop offset="100%" stopColor="#e2d9c8" />
      </radialGradient>
      <radialGradient id="femEarL" cx="42%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#585858" />
        <stop offset="100%" stopColor="#1a1a1a" />
      </radialGradient>
      <radialGradient id="femEarR" cx="58%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#585858" />
        <stop offset="100%" stopColor="#1a1a1a" />
      </radialGradient>
      <radialGradient id="femPatch" cx="38%" cy="28%" r="66%">
        <stop offset="0%" stopColor="#464646" />
        <stop offset="100%" stopColor="#0c0c0c" />
      </radialGradient>
      <radialGradient id="femPupil" cx="35%" cy="28%" r="65%">
        <stop offset="0%" stopColor="#2e2e2e" />
        <stop offset="100%" stopColor="#060606" />
      </radialGradient>
      <radialGradient id="femCheek" cx="42%" cy="36%" r="62%">
        <stop offset="0%" stopColor="#ffe8f0" />
        <stop offset="100%" stopColor="#ffaacf" />
      </radialGradient>
      <radialGradient id="femNose" cx="40%" cy="32%" r="65%">
        <stop offset="0%" stopColor="#cc8898" />
        <stop offset="100%" stopColor="#885060" />
      </radialGradient>
      <radialGradient id="femBow" cx="38%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#ffbbdd" />
        <stop offset="55%" stopColor="#ff77bb" />
        <stop offset="100%" stopColor="#cc2288" />
      </radialGradient>
      <filter id="femShadow" x="-25%" y="-25%" width="150%" height="160%">
        <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#00000022" />
      </filter>
    </defs>

    {/* Ears */}
    <circle cx="20" cy="47" r="13" fill="url(#femEarL)" />
    <circle cx="80" cy="47" r="13" fill="url(#femEarR)" />
    {/* Pink inner ear */}
    <ellipse cx="20" cy="48" rx="6.5" ry="7" fill="#e8708a" opacity="0.72" />
    <ellipse cx="80" cy="48" rx="6.5" ry="7" fill="#e8708a" opacity="0.72" />

    {/* Face */}
    <circle cx="50" cy="64" r="27" fill="url(#femFace)" filter="url(#femShadow)" />
    {/* Dome highlight */}
    <ellipse cx="42" cy="53" rx="12" ry="8.5" fill="white" opacity="0.22" />

    {/* Eye patches */}
    <ellipse cx="38" cy="60" rx="11.5" ry="12.5" fill="url(#femPatch)" />
    <ellipse cx="62" cy="60" rx="11.5" ry="12.5" fill="url(#femPatch)" />

    {/* Eyes */}
    <circle cx="38" cy="59" r="8" fill="white" />
    <circle cx="62" cy="59" r="8" fill="white" />

    {/* Pupils */}
    <circle cx="39.5" cy="58.5" r="5.5" fill="url(#femPupil)" />
    <circle cx="63.5" cy="58.5" r="5.5" fill="url(#femPupil)" />

    {/* Eye shines */}
    <circle cx="42" cy="56" r="2.1" fill="white" />
    <circle cx="66" cy="56" r="2.1" fill="white" />
    <circle cx="38.5" cy="62.5" r="1.1" fill="white" opacity="0.58" />
    <circle cx="62.5" cy="62.5" r="1.1" fill="white" opacity="0.58" />

    {/* Eyelashes */}
    <line x1="29" y1="50" x2="32" y2="46.5" stroke="#1a1a1a" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="36.5" y1="48.5" x2="37.5" y2="45" stroke="#1a1a1a" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="44" y1="49.5" x2="46" y2="46" stroke="#1a1a1a" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="56" y1="49.5" x2="54" y2="46" stroke="#1a1a1a" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="63.5" y1="48.5" x2="62.5" y2="45" stroke="#1a1a1a" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="71" y1="50" x2="68" y2="46.5" stroke="#1a1a1a" strokeWidth="1.8" strokeLinecap="round" />

    {/* Nose */}
    <ellipse cx="50" cy="68" rx="4.2" ry="3.3" fill="url(#femNose)" />
    <ellipse cx="49" cy="67" rx="1.8" ry="1.1" fill="white" opacity="0.36" />

    {/* Mouth */}
    <path d="M43.5 73 Q47 79 50 80 Q53 79 56.5 73" stroke="#885060" strokeWidth="1.5" strokeLinecap="round" fill="none" />

    {/* Pink cheeks */}
    <circle cx="28" cy="69" r="9.5" fill="url(#femCheek)" opacity="0.78" />
    <circle cx="72" cy="69" r="9.5" fill="url(#femCheek)" opacity="0.78" />

    {/* Heart on cheek */}
    <path d="M24.5 68.5 C24.5 67.2 25.5 66.5 26.5 67.5 C27.5 66.5 28.5 67.2 28.5 68.5 C28.5 70 26.5 71.5 26.5 71.5 C26.5 71.5 24.5 70 24.5 68.5 Z" fill="#ff6699" opacity="0.55" />

    {/* Bow on top of head between ears */}
    {/* Left wing */}
    <path d="M48 28 C44 17 27 16 24 26 C21 36 36 38 48 32 Z" fill="url(#femBow)" />
    {/* Left wing highlight */}
    <ellipse cx="34" cy="22" rx="6" ry="3.5" fill="white" opacity="0.22" transform="rotate(-20 34 22)" />
    {/* Right wing */}
    <path d="M52 28 C56 17 73 16 76 26 C79 36 64 38 52 32 Z" fill="url(#femBow)" />
    {/* Right wing highlight */}
    <ellipse cx="66" cy="22" rx="6" ry="3.5" fill="white" opacity="0.22" transform="rotate(20 66 22)" />
    {/* Ribbon connecting wings */}
    <path d="M48 30 Q50 25 52 30" stroke="#ee3399" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    {/* Centre knot */}
    <circle cx="50" cy="29" r="5.5" fill="#ee3399" />
    <circle cx="49" cy="27.8" r="2.1" fill="white" opacity="0.4" />
  </svg>
);
