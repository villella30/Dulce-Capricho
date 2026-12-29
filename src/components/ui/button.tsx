import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button focus-marca inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border border-transparent bg-clip-padding text-button whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 ease-marca outline-none select-none active:not-aria-[haspopup]:translate-y-px disabled:cursor-not-allowed disabled:border-chocolate/25 disabled:bg-accion-deshabilitado disabled:text-texto-cuerpo disabled:opacity-100 disabled:pointer-events-none aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-accion-primario text-texto-sobre-inverso hover:bg-accion-primario-hover",
        outline:
          "border-borde-control bg-superficie-base text-chocolate hover:border-tinta hover:bg-rosa-pastel hover:text-tinta",
        secondary:
          "bg-superficie-suave text-texto-cuerpo hover:bg-rosa-pastel/80",
        ghost: "bg-transparent text-chocolate hover:bg-rosa-pastel hover:text-tinta",
        destructive:
          "border-texto-error bg-texto-error text-blanco hover:bg-texto-error/90",
        link: "bg-transparent text-chocolate underline underline-offset-4 hover:text-tinta",
      },
      size: {
        default: "h-11 gap-2 px-5",
        xs: "h-11 gap-1.5 px-3 text-label",
        sm: "h-11 gap-1.5 px-4 text-label",
        lg: "h-12 gap-2 px-6",
        icon: "size-11 rounded-full",
        "icon-xs": "size-11 rounded-full",
        "icon-sm": "size-11 rounded-full",
        "icon-lg": "size-12 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
