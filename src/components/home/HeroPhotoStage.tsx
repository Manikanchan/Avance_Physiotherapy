type Props = {
  photoUrl: string;
};

/**
 * Fixed photo blur — does not change as the scan line moves.
 * Purple line uses --hero-scan independently.
 */
export function HeroPhotoStage({ photoUrl }: Props) {
  return (
    <div className="hero-photo-stage absolute inset-0" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoUrl}
        alt=""
        className="hero-photo-sharp absolute inset-0 h-full w-full object-cover object-[center_18%] sm:object-[center_22%]"
      />
      <div className="hero-veil" />
      <div className="hero-purple-flow">
        <div className="hero-beam-track">
          <span className="hero-beam hero-beam--trail" />
          <span className="hero-beam hero-beam--bloom" />
          <span className="hero-beam hero-beam--core" />
        </div>
      </div>
      <div className="hero-edge" />
    </div>
  );
}
