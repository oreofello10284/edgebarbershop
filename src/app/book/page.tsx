import { BookingForm } from "@/components/BookingForm";
import { SERVICES } from "@/lib/constants";

export default function BookPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-brass/10">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#8b3a2a33,_transparent_50%),radial-gradient(ellipse_at_bottom_left,_#c9a22722,_transparent_50%)]"
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-brass">
              Book Your Cut
            </p>
            <h1 className="mt-3 font-display text-4xl leading-tight text-cream sm:text-5xl">
              Choose your service and appointment time
            </h1>
            <p className="mt-5 max-w-md text-cream/60">
              Pick a service, select a date, choose an available time, and your
              appointment will go straight to the barber calendar.
            </p>

            <div className="mt-10 grid gap-4">
              {SERVICES.map((service) => (
                <article
                  key={service.id}
                  className="rounded-xl border border-cream/10 bg-walnut/60 p-4"
                >
                  <h2 className="font-display text-xl text-cream">{service.name}</h2>
                  <p className="mt-1 text-sm text-cream/60">{service.description}</p>
                  <p className="mt-3 text-brass">
                    ${service.price}
                    <span className="ml-2 text-sm text-cream/50">
                      · {service.durationMinutes} min
                    </span>
                  </p>
                </article>
              ))}
            </div>
          </div>

          <BookingForm />
        </div>
      </section>
    </>
  );
}
