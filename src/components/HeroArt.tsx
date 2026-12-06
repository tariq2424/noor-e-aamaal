// header ke daayen kone ka logo
import model from "../assets/images/haramain-3d.webp";

export default function HeroArt() {
  return (
    <img
      src={model}
      alt=""
      aria-hidden="true"
      className="pointer-events-none h-[84px] w-auto max-w-[40%] shrink-0 object-contain sm:h-[104px]"
      style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,.5))" }}
    />
  );
}
