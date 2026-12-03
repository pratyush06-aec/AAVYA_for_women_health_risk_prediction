import Image from "next/image";
import Link from "next/link";
import "./CinematicHero.css";

export default function CinematicHero() {
  return (
    <section className="cinematic-hero">
      <div className="cinematic-hero__ambient" />

      <div className="cinematic-hero__content">
        <div className="cinematic-hero__copy">
          <span className="cinematic-hero__eyebrow">
            AAVYA · HEREDITYAI
          </span>

          <h1>
            Technology that brings
            <span> healthcare closer.</span>
          </h1>

          <p>
            Discover an intelligent approach to women&apos;s
            healthcare through AI-assisted assessment
            and meaningful clinical connectivity.
          </p>

          <Link href="/assessment" className="cinematic-hero__button">
            Explore AAVYA
            <span aria-hidden="true"> →</span>
          </Link>
        </div>

        <div className="cinematic-hero__visual">
          <Image
            src="/images/aavya-hero-reference.jpg"
            alt="Metallic laptop with layered floating translucent website interfaces in a cinematic blue environment"
            width={736}
            height={736}
            priority
            sizes="(max-width: 768px) 100vw, 55vw"
            className="cinematic-hero__image"
          />
        </div>
      </div>
    </section>
  );
}
