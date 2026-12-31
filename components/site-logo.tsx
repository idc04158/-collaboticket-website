import Link from "next/link"

import { cn } from "@/lib/utils"

type SiteLogoProps = {
  variant?: "header" | "footer"
  href?: string
  title?: string
  className?: string
}

export function SiteLogo({ variant = "header", href = "/", title = "홈으로 이동", className }: SiteLogoProps) {
  const isFooter = variant === "footer"

  return (
    <Link
      href={href}
      title={title}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
        className,
      )}
    >
      {/* SVG mark is local and does not need the image optimizer. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/collaboticket-icon.svg" alt="CollaboTicket" width={32} height={32} className="size-8" />
      <span
        aria-hidden="true"
        className={cn(
          "text-lg font-black tracking-tight",
          isFooter ? "text-white" : "text-foreground",
          variant === "header" ? "hidden min-[420px]:inline" : undefined,
        )}
      >
        <span className="text-brand">//</span> CollaboTicket.
      </span>
    </Link>
  )
}
