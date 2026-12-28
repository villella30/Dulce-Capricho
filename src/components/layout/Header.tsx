"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Menu, MessageCircle, ShoppingBag, X } from "lucide-react";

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
import { buildWhatsAppUrl, construirMensajeConsultaGeneral } from "@/lib/whatsapp";

interface HeaderProps {
  whatsapp: string;
  instagram: string;
}

const NAV_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/personalizadas", label: "Personalizadas" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
] as const;

function estaActivo(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function Header({ whatsapp, instagram }: HeaderProps) {
  const pathname = usePathname();
  const whatsappUrl = buildWhatsAppUrl(
    whatsapp,
    construirMensajeConsultaGeneral(),
  );
  const instagramUrl = `https://instagram.com/${instagram.replace(/^@/, "")}`;

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-borde-sutil bg-fondo-base md:h-[72px]">
      <div className="contenedor flex h-full items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="Dulce Capricho — inicio"
          className="focus-marca flex shrink-0 items-center rounded-sm"
        >
          <Image
            src="/brand/LogoDC.jpeg"
            alt="Dulce Capricho — tortas caseras"
            width={48}
            height={48}
            priority
            className="h-11 w-11 object-contain md:h-12 md:w-12"
          />
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-6 lg:flex">
          {NAV_ITEMS.map((item) => {
            const activo = estaActivo(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={activo ? "page" : undefined}
                className={[
                  "focus-marca relative flex h-[72px] items-center text-label text-chocolate",
                  "after:absolute after:right-0 after:bottom-[17px] after:left-0 after:h-0.5",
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

        <div className="flex items-center gap-1 md:gap-2">
          <Link
            href="/carrito"
            aria-label="Carrito"
            className="focus-marca relative flex h-11 items-center gap-2 rounded-sm px-2 text-label text-chocolate hover:bg-rosa-pastel md:px-3"
          >
            <ShoppingBag aria-hidden="true" className="size-5" />
            <span className="hidden md:inline">Carrito</span>
          </Link>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="hidden md:inline-flex"
          >
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden="true" />
              Escribinos
            </a>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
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
              className="w-full border-l-0 p-0 sm:max-w-sm"
            >
              <SheetHeader className="border-b border-borde-sutil pr-16">
                <SheetTitle>Dulce Capricho</SheetTitle>
                <SheetDescription>Menú principal</SheetDescription>
                <SheetClose asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-3 right-3"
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
                        className="focus-marca flex h-12 items-center border-b border-borde-sutil px-6 text-body text-chocolate hover:bg-rosa-pastel"
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>

              <div className="flex flex-col gap-3 p-6">
                <Button asChild>
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle aria-hidden="true" />
                    Escribinos por WhatsApp
                  </a>
                </Button>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-marca flex h-11 items-center gap-2 rounded-sm px-3 text-label text-chocolate hover:bg-rosa-pastel"
                >
                  <Camera aria-hidden="true" className="size-5" />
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
