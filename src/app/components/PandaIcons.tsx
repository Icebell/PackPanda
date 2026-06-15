// Brand panda artwork. The PNGs live in public/ and are generated (background
// removed) by scripts/gen-icons.mjs from the source images panda-logo.png /
// maennlich.png / weiblich.png / paar.png. Same `size` API as the former inline SVGs.

export const MainPandaLogo = ({ size = 80 }: { size?: number }) => (
  <img
    src="/logo.png"
    alt=""
    width={size}
    height={size}
    draggable={false}
    style={{ objectFit: 'contain' }}
  />
);

export const MalePanda = ({ size = 64 }: { size?: number }) => (
  <img
    src="/panda-male.png"
    alt=""
    width={size}
    height={size}
    draggable={false}
    style={{ objectFit: 'contain' }}
  />
);

export const FemalePanda = ({ size = 64 }: { size?: number }) => (
  <img
    src="/panda-female.png"
    alt=""
    width={size}
    height={size}
    draggable={false}
    style={{ objectFit: 'contain' }}
  />
);

export const CouplePanda = ({ size = 64 }: { size?: number }) => (
  <img
    src="/panda-couple.png"
    alt=""
    width={size}
    height={size}
    draggable={false}
    style={{ objectFit: 'contain' }}
  />
);
