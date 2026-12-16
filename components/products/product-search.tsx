"use client"

import dynamic from "next/dynamic"
import { useRef, useState } from "react"
import { Search } from "lucide-react"
import { prepareSearch } from "@/lib/product-search"

const SearchDialog = dynamic(() => import("./search-dialog"))

export function ProductSearch({ onOpen }: { onOpen: () => void }) {
  const trigger = useRef<HTMLButtonElement>(null)
  const [products, setProducts] = useState<ReturnType<typeof prepareSearch>>()
  const [status, setStatus] = useState<"idle" | "loading" | "open" | "error">("idle")

  async function open() {
    onOpen()
    setStatus("loading")
    try {
      if (!products) {
        const [response] = await Promise.all([
          fetch("/search-index", { signal: AbortSignal.timeout(15000) }),
          import("./search-dialog"),
        ])
        if (!response.ok) throw new Error("Catalogue unavailable")
        setProducts(prepareSearch(await response.json()))
      }
      setStatus("open")
    } catch {
      setStatus("error")
    }
  }

  return (
    <div className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label="Search products"
        aria-haspopup="dialog"
        aria-busy={status === "loading"}
        disabled={status === "loading"}
        onClick={open}
        className="flex h-10 w-10 shrink-0 items-center justify-center bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:animate-pulse"
      >
        <Search className="h-5 w-5" aria-hidden="true" />
      </button>
      {status === "error" && (
        <p className="absolute right-0 top-full w-48 bg-background p-3 text-sm shadow" role="alert">
          Search unavailable. Try again or browse the Products menu.
        </p>
      )}
      {status === "open" && products && (
        <SearchDialog products={products} onClose={() => {
          setStatus("idle")
          trigger.current?.focus()
        }} />
      )}
    </div>
  )
}
