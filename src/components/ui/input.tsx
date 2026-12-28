import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "focus-marca h-11 w-full min-w-0 rounded-sm border border-borde-control bg-superficie-base px-3.5 py-2 text-body text-texto-cuerpo transition-colors duration-150 ease-marca outline-none file:inline-flex file:h-8 file:border-0 file:bg-transparent file:text-label file:font-medium file:text-chocolate placeholder:text-placeholder-texto focus-visible:border-2 focus-visible:border-borde-fuerte disabled:cursor-not-allowed disabled:border-chocolate/25 disabled:bg-rosa-pastel disabled:text-texto-cuerpo disabled:opacity-100 aria-invalid:border-2 aria-invalid:border-texto-error aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Input }
