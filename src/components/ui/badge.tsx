import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "focus-marca group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-xs border border-transparent px-2 py-0.5 text-caption font-medium whitespace-nowrap transition-colors duration-150 ease-marca [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "border-transparent bg-superficie-inversa text-texto-sobre-inverso [a]:hover:bg-accion-primario-hover",
        secondary:
          "border-transparent bg-rosa-pastel text-texto-cuerpo [a]:hover:bg-rosa-pastel/80",
        destructive:
          "border-texto-error bg-superficie-base text-texto-error [a]:hover:bg-fondo-base",
        outline:
          "border-borde-control bg-superficie-base text-texto-cuerpo [a]:hover:bg-rosa-pastel [a]:hover:text-tinta",
        ghost:
          "border-transparent bg-transparent text-texto-cuerpo hover:bg-rosa-pastel hover:text-tinta",
        link: "border-transparent bg-transparent text-chocolate underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
