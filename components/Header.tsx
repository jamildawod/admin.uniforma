"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import MegaMenu from "@/components/navigation/MegaMenu";

const SUGGESTIONS = [
  "byxor",
  "damtunika",
  "t-shirt",
  "bussarong",
  "fleecejacka",
  "klänning",
  "jacka",
  "förkläde",
];

const NAV_LINKS = [
  { href: "/",               label: "Startsida" },
  { href: "/om-oss",         label: "Om oss" },
  { href: "/superdeal",      label: "Superdeal" },
  { href: "/storleksguide",  label: "Storleksguide" },
];

export function Header() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = query
    ? SUGGESTIONS.filter((s) => s.toLowerCase().includes(query.toLowerCase()))
    : SUGGESTIONS;

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    }
    setDropdownOpen(false);
    setMobileOpen(false);
  }

  function handleSuggestionClick(item: string) {
    router.push(`/shop?q=${encodeURIComponent(item)}`);
    setDropdownOpen(false);
    setQuery("");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white shadow-sm">
      {/* TOP BAR — Logo + Search + Contact/Hamburger */}
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6 sm:py-5 md:px-8">
        <Link href="/" className="flex-shrink-0">
          <img
            src="/UNIFORMA_LIGGANDE_SVART.png"
            alt="Uniforma"
            className="h-10 w-auto object-contain sm:h-16 md:h-20 lg:h-24"
          />
        </Link>

        <div className="relative flex-1 w-full">
          <form
            onSubmit={handleSearch}
            className="flex w-full items-center rounded-full border border-stone-300 bg-stone-50 px-4 py-2 shadow-sm transition focus-within:border-stone-500 focus-within:shadow-md sm:px-6 sm:py-3"
          >
            <label htmlFor="uniforma-search" className="sr-only">
              Sök produkter
            </label>
            <input
              ref={inputRef}
              id="uniforma-search"
              name="q"
              type="search"
              placeholder="Sök produkter..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setDropdownOpen(true)}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 150)}
              className="w-full border-none bg-transparent text-sm font-medium text-stone-800 placeholder:text-stone-400 focus:outline-none sm:text-base sm:placeholder:content-['Sök_produkter,_kategorier_eller_varumärken...']"
            />
          </form>

          {dropdownOpen && filtered.length > 0 && (
            <div className="absolute left-0 top-full mt-2 w-full rounded-xl border border-stone-100 bg-white shadow-lg z-50 overflow-hidden">
              <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-stone-400">
                Andra sökte efter
              </div>
              <ul>
                {filtered.map((item) => (
                  <li
                    key={item}
                    onMouseDown={() => handleSuggestionClick(item)}
                    className="flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50 transition-colors"
                  >
                    <svg className="h-3.5 w-3.5 flex-shrink-0 text-stone-300" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="6.5" cy="6.5" r="4.5" />
                      <path d="M10 10l3.5 3.5" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Desktop contact button */}
        <a
          href="/kontakt"
          className="hidden flex-shrink-0 rounded-full border border-stone-900 bg-stone-900 px-5 py-2.5 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-stone-700 sm:inline-flex sm:px-7 sm:py-3"
        >
          Kontakt
        </a>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex-shrink-0 rounded-lg p-2 text-stone-700 transition hover:bg-stone-100 md:hidden"
          aria-label="Öppna meny"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 4l14 14M18 4L4 18" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 6h16M3 11h16M3 16h16" />
            </svg>
          )}
        </button>
      </div>

      {/* NAV STRIP — desktop only */}
      <div className="hidden w-full border-t border-b border-gray-200 bg-[#f7f7f7] md:block">
        <div className="mx-auto flex max-w-7xl items-center px-6 md:px-8">
          {/* Alla produkter button */}
          <div className="mr-4 flex h-[50px] flex-shrink-0 items-center border-r border-gray-200 pr-4">
            <MegaMenu />
          </div>

          {/* Nav links with separators */}
          <nav className="flex items-center">
            {NAV_LINKS.map((link, index) => (
              <div key={link.href} className="flex items-center">
                <a
                  href={link.href}
                  className="flex h-[50px] items-center px-5 text-[15px] font-normal tracking-wide text-gray-700 transition hover:text-black"
                >
                  {link.label}
                </a>
                {index !== NAV_LINKS.length - 1 && (
                  <span className="h-5 w-px bg-gray-300" />
                )}
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* MOBILE MENU — slides down when hamburger is open */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-4 py-3 text-base font-medium text-stone-700 transition hover:bg-stone-50 hover:text-stone-950"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 border-t border-stone-100 pt-3">
              <MegaMenu />
            </div>
            <a
              href="/kontakt"
              className="mt-3 rounded-full border border-stone-900 bg-stone-900 px-5 py-3 text-center text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-stone-700"
            >
              Kontakt
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
