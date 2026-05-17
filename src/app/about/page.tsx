import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { SHOP_ADDRESS, SHOP_PHONE } from "@/lib/constants";

const VALUES = [
  "Clean cuts with sharp detail",
  "Respect for your time and appointment",
  "A comfortable shop for every client",
  "Consistent work you can count on",
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-brass/10">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#8b3a2a33,_transparent_50%),radial-gradient(ellipse_at_bottom_left,_#c9a22722,_transparent_50%)]"
          aria-hidden
        />
        <div className="relative mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:py-24">
          <p className="text-sm uppercase tracking-[0.2em] text-brass">About Us</p>
          <h1 className="mt-4 font-display text-4xl text-cream sm:text-6xl">
            About <LogoMark className="text-5xl sm:text-7xl" />
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-cream/70">
            Edge Barbershop is built around quality, detail, and making every client
            feel confident when they leave the chair. Whether you are coming in for a
            fresh haircut, a clean lineup, a kids cut, or a house call, the goal is
            simple: give you a sharp cut and a smooth experience every time.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-brass/20 bg-walnut/70 p-8">
            <h2 className="font-display text-3xl text-brass">Why Clients Choose Us</h2>
            <p className="mt-5 leading-7 text-cream/65">
              We care about the small details: the blend, the lineup, the shape, and
              the finish. A good haircut should match your style and feel clean from
              every angle. At Edge Barbershop, appointments are handled with care so
              clients know they are getting reliable service and a barber who takes
              pride in the work.
            </p>
          </div>

          <div className="rounded-2xl border border-brass/20 bg-walnut/70 p-8">
            <h2 className="font-display text-3xl text-brass">What We Stand For</h2>
            <ul className="mt-6 space-y-3">
              {VALUES.map((value) => (
                <li
                  key={value}
                  className="rounded-xl border border-cream/10 bg-charcoal/50 px-4 py-3 text-cream/75"
                >
                  {value}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-brass/10 bg-charcoal/50 p-8 text-center">
          <h2 className="font-display text-3xl text-brass">Come Get Fresh</h2>
          <p className="mx-auto mt-4 max-w-2xl text-cream/65">
            Visit us at {SHOP_ADDRESS}, or call {SHOP_PHONE}. Book online when you
            are ready and we will help keep your next cut simple and on schedule.
          </p>
          <Link
            href="/book"
            className="mt-24 block w-fit rounded-xl border border-brass/40 px-8 py-3 font-semibold text-brass transition hover:bg-brass/10"
          >
            Book an Appointment
          </Link>
        </div>
      </section>
    </>
  );
}
