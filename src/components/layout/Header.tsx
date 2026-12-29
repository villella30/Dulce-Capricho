"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCarrito } from "@/hooks/useCarrito";
import { buildWhatsAppUrl, construirMensajeConsultaGeneral } from "@/lib/whatsapp";

interface HeaderProps {
  whatsapp: string;
  instagram: string;
}

const NAV_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/personalizadas", label: "Personalizadas" },
  { href: "/contacto", label: "Contacto" },
] as const;

function estaActivo(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function Header({ whatsapp, instagram }: HeaderProps) {
  const pathname = usePathname();
  const { hidratado, totalUnidades } = useCarrito();
  const badgeVisible = hidratado && totalUnidades > 0;
  const badgeTexto = totalUnidades > 99 ? "99+" : String(totalUnidades);
  const carritoLabel = hidratado
    ? totalUnidades > 0
      ? `Carrito, ${totalUnidades} ${totalUnidades === 1 ? "producto" : "productos"}`
      : "Carrito, vacío"
    : "Carrito";
  const whatsappUrl = buildWhatsAppUrl(
    whatsapp,
    construirMensajeConsultaGeneral(),
  );
  const instagramUrl = `https://instagram.com/${instagram.replace(/^@/, "")}`;

  return (
    <header className="sticky top-0 z-40 h-20 border-b border-borde-sutil bg-crema/95 backdrop-blur-md">
      <div className="contenedor relative flex h-full items-center justify-between">
        <Link
          href="/"
          aria-label="Dulce Capricho — inicio"
          className="focus-marca flex shrink-0 items-center gap-3 rounded-sm"
        >
          <Image
            src="/brand/LogoDC.jpeg"
            alt="Dulce Capricho — tortas caseras"
            width={64}
            height={64}
            priority
            className="h-14 w-14 object-contain"
          />
          <span className="hidden leading-none sm:block">
            <span className="block font-heading text-[21px] font-semibold tracking-tight text-chocolate">Dulce Capricho</span>
            <span className="mt-1 block font-heading text-xs italic text-chocolate/70">Tortas caseras</span>
          </span>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 lg:flex xl:gap-9"
        >
          {NAV_ITEMS.map((item) => {
            const activo = estaActivo(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={activo ? "page" : undefined}
                className={[
                  "focus-marca relative flex h-[72px] items-center text-label whitespace-nowrap text-chocolate",
                  "after:absolute after:right-0 after:bottom-[17px] after:left-0 after:h-px",
                  activo
                    ? "after:bg-rosa-frutilla"
                    : "after:bg-transparent hover:after:bg-chocolate",
                  "after:content-['']",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          <Link
            href="/carrito"
            aria-label={carritoLabel}
            aria-current={pathname === "/carrito" ? "page" : undefined}
            className="focus-marca inline-flex h-11 items-center gap-2 rounded-full border border-borde-control bg-blanco px-3.5 text-label text-chocolate"
          >
            <ShoppingBag aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">Carrito</span>
            {badgeVisible && (
              <span
                key={totalUnidades}
                aria-hidden="true"
                className="carrito-badge-pulso inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-chocolate px-1 text-[11px] font-semibold leading-none text-crema tabular-nums"
              >
                {badgeTexto}
              </span>
            )}
          </Link>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="hidden border-borde-control px-4 lg:inline-flex"
          >
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-sm lg:hidden"
                aria-label="Abrir menú"
                aria-controls="menu-movil"
              >
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              id="menu-movil"
              side="right"
              showCloseButton={false}
              className="w-full border-l border-borde-sutil p-0 shadow-none sm:max-w-sm"
            >
              <SheetHeader className="h-16 justify-center border-b border-borde-sutil px-5 pr-16">
                <SheetTitle className="text-h4">Menú</SheetTitle>
                <SheetDescription className="sr-only">
                  Menú principal de Dulce Capricho
                </SheetDescription>
                <SheetClose asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-3 rounded-sm"
                    aria-label="Cerrar menú"
                  >
                    <X aria-hidden="true" />
                  </Button>
                </SheetClose>
              </SheetHeader>

              <nav aria-label="Navegación móvil" className="flex flex-col">
                {NAV_ITEMS.map((item) => {
                  const activo = estaActivo(pathname, item.href);
                  return (
                    <SheetClose asChild key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={activo ? "page" : undefined}
                        className={[
                          "focus-marca flex h-12 items-center border-b border-borde-sutil px-6 text-body",
                          activo
                            ? "bg-rosa-pastel/50 font-semibold text-tinta"
                            : "text-chocolate hover:bg-rosa-pastel/60",
                        ].join(" ")}
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>

              <div className="flex flex-col gap-3 px-5 py-6">
                <Button asChild>
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    Consultar por WhatsApp
                  </a>
                </Button>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-marca flex h-11 items-center rounded-sm text-label text-chocolate underline-offset-4 hover:underline"
                >
                  {instagram}
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
