import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "focus-marca flex min-h-[120px] w-full rounded-sm border border-borde-control bg-superficie-base px-3.5 py-3 text-body text-texto-cuerpo transition-colors duration-150 ease-marca outline-none placeholder:text-placeholder-texto focus-visible:border-2 focus-visible:border-borde-fuerte disabled:cursor-not-allowed disabled:border-chocolate/25 disabled:bg-rosa-pastel disabled:text-texto-cuerpo disabled:opacity-100 aria-invalid:border-2 aria-invalid:border-texto-error aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
