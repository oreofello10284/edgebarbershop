"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const ROLE_KEY = "edge_user_role";
const NAME_KEY = "edge_user_name";
const PIN_KEY = "barber_pin";

type Role = "customer" | "barber" | "";

export function AuthNav() {
  const [role, setRole] = useState<Role>("");
  const [name, setName] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setRole((sessionStorage.getItem(ROLE_KEY) as Role) || "");
    setName(sessionStorage.getItem(NAME_KEY) || "");
    setHydrated(true);
  }, []);

  function logout() {
    sessionStorage.removeItem(ROLE_KEY);
    sessionStorage.removeItem(NAME_KEY);
    sessionStorage.removeItem(PIN_KEY);
    setRole("");
    setName("");
    window.location.href = "/";
  }

  if (!hydrated) {
    return <div className="h-9 w-20" />;
  }

  return (
    <>
      <nav className="text-base font-medium">
        <ul className="flex items-center justify-center gap-4 sm:gap-6">
          <li>
            <Link
              href="/"
              className="inline-flex rounded-md border border-transparent px-4 py-1.5 text-cream/80 transition hover:border-brass/30 hover:text-brass-light sm:px-5"
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              href="/book"
              className="inline-flex rounded-md border border-transparent px-4 py-1.5 text-cream/80 transition hover:border-brass/30 hover:text-brass-light sm:px-5"
            >
              Book Now
            </Link>
          </li>
          <li>
            <Link
              href="/about"
              className="inline-flex rounded-md border border-transparent px-4 py-1.5 text-cream/80 transition hover:border-brass/30 hover:text-brass-light sm:px-5"
            >
              About Us
            </Link>
          </li>
          <li>
            <Link
              href="/contact"
              className="inline-flex rounded-md border border-transparent px-4 py-1.5 text-cream/80 transition hover:border-brass/30 hover:text-brass-light sm:px-5"
            >
              Contact
            </Link>
          </li>
          {role === "barber" && (
            <li>
              <Link
                href="/barber"
                className="rounded border border-brass/40 px-3 py-1.5 font-medium text-brass transition hover:bg-brass/10"
              >
                Dashboard
              </Link>
            </li>
          )}
        </ul>
      </nav>

      <div className="flex items-center justify-end gap-3 text-base">
        {role ? (
          <>
            <span className="hidden max-w-28 truncate text-cream/50 sm:inline">
              {name || (role === "barber" ? "Barber" : "Customer")}
            </span>
            <button
              type="button"
              onClick={logout}
              className="rounded border border-cream/15 px-3 py-1.5 text-cream/70 transition hover:border-brass/40 hover:text-brass"
            >
              Log out
            </button>
          </>
        ) : (
          <Link
            href="/login"
            className="rounded bg-brass px-3 py-1.5 font-semibold text-charcoal transition hover:bg-brass-light"
          >
            Login
          </Link>
        )}
      </div>
    </>
  );
}
