import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import {
  SHOP_ADDRESS,
  SHOP_HOURS_DISPLAY,
  SHOP_PHONE,
  SHOP_TAGLINE,
} from "@/lib/constants";

const BARBERS = [
  { name: "Barber 1", specialty: "Haircuts, fades, and beard work" },
  { name: "Barber 2", specialty: "Clean tapers and kids cuts" },
  { name: "Barber 3", specialty: "House calls and classic cuts" },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-brass/10">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#8b3a2a33,_transparent_50%),radial-gradient(ellipse_at_bottom_left,_#c9a22722,_transparent_50%)]"
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="text-center lg:text-left">
            <p className="text-sm uppercase tracking-[0.2em] text-brass">Merced, California</p>
            <h1 className="mt-4 font-display text-4xl leading-tight text-cream sm:text-6xl">
              Welcome to
              <span className="mt-2 block">
                <LogoMark className="text-5xl sm:text-7xl" />
              </span>
              <span className="mt-2 block text-3xl text-cream/80 sm:text-4xl">
                Barbershop
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-cream/70 lg:mx-0">
              {SHOP_TAGLINE} Book with your barber and keep your next cut on the calendar.
            </p>
          </div>

          <div>
            <div className="overflow-hidden rounded-2xl border border-brass/20 shadow-2xl">
              <Image
                src="/edge-hero.png"
                alt="Edge Barbershop logo"
                width={640}
                height={360}
                className="h-64 w-full object-cover sm:h-80"
                priority
              />
            </div>
            <div className="mt-6 text-center">
              <Link
                href="/book"
                className="inline-flex items-center justify-center rounded-full border-2 border-edge px-8 py-8 font-display text-3xl text-edge transition hover:bg-edge/10 hover:text-[#ff4d4d]"
                aria-label="Book an appointment"
              >
                Book an Appointment
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div>
          <h2 className="text-center font-display text-3xl text-brass">
            Choose Your Barber
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-center text-sm text-cream/50">
            Barber profiles are coming soon. Pick your barber here once they are added.
          </p>

          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {BARBERS.map((barber) => (
              <article
                key={barber.name}
                className="text-center"
              >
                <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-xl border border-brass/20 bg-charcoal/60">
                  <span className="text-6xl text-cream/30" aria-hidden>
                    👤
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl text-cream">{barber.name}</h3>
                <p className="mt-2 text-sm text-cream/50">{barber.specialty}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-brass/10 bg-walnut/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl text-brass">Details</h2>
            <dl className="mt-6 space-y-3 text-sm text-cream/60">
              <div>
                <dt className="inline font-medium text-cream/80">Instagram: </dt>
                <dd className="inline">@edgebarbershop</dd>
              </div>
              <div>
                <dt className="inline font-medium text-cream/80">Phone: </dt>
                <dd className="inline">
                  <a
                    href={`tel:${SHOP_PHONE.replace(/\D/g, "")}`}
                    className="text-brass hover:underline"
                  >
                    {SHOP_PHONE}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="inline font-medium text-cream/80">Address: </dt>
                <dd className="inline">{SHOP_ADDRESS}</dd>
              </div>
            </dl>
          </div>

          <div>
            <h3 className="font-display text-2xl text-cream">Hours</h3>
            <ul className="mt-5 space-y-1 text-sm">
              {SHOP_HOURS_DISPLAY.map(({ day, hours }) => (
                <li
                  key={day}
                  className="flex justify-between gap-4 border-b border-cream/10 py-1 last:border-0"
                >
                  <span className="text-cream/70">{day}</span>
                  <span className="text-right text-cream/50">{hours}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
