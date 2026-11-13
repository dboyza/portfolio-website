import type { Shot as ShotData } from '../data/portfolio';

type ShotProps = {
  shot: ShotData;
  className?: string;
  eager?: boolean;
};

const Shot = ({ shot, className, eager = false }: ShotProps) => (
  <picture>
    <source type="image/avif" srcSet={`/projects/${shot.name}.avif`} />
    <source type="image/webp" srcSet={`/projects/${shot.name}.webp`} />
    <img
      src={`/projects/${shot.name}.jpg`}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  </picture>
);

export default Shot;
