"use client"

import Link from "next/link"
import { useState } from "react"
import { ChevronDown, MapPin, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { ProductSearch } from "@/components/products/product-search"

const aboutCategories = [
  { name: "Our Company", href: "/about" },
  { name: "Our Mission", href: "/about#mission" },
  { name: "Quality Assurance", href: "/about#quality" },
  { name: "Leadership Team", href: "/about#team" },
]

export function Header({ categories }: {
  categories: { name: string; href: string }[]
}) {
  const navItems = [
    { name: "Products", href: "/products", dropdown: [{ name: "All Products", href: "/products" }, ...categories] },
    { name: "About", href: "/about", dropdown: aboutCategories },
    { name: "Contact", href: "/contact", dropdown: null },
  ]
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/generated/logo.webp"
              alt="Caremate Medical Device"
              width={1406}
              height={313}
              className="h-auto w-40 sm:w-[220px]"
              loading="eager"
            />
          </Link>
          

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <div
                key={item.name}
                className="relative"
                onFocus={() => item.dropdown && setActiveDropdown(item.name)}
                onBlur={event => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setActiveDropdown(null)
                }}
                onKeyDown={event => {
                  if (event.key === "Escape") setActiveDropdown(null)
                }}
                onMouseEnter={() => item.dropdown && setActiveDropdown(item.name)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1 px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors",
                    activeDropdown === item.name && "text-primary"
                  )}
                >
                  {item.name}
                  {item.dropdown && <ChevronDown className="w-4 h-4" />}
                </Link>

                {/* Dropdown Menu */}
                {item.dropdown && activeDropdown === item.name && (
                  <div className="absolute top-full left-0 w-64 bg-primary shadow-lg py-2 z-50">
                    {item.dropdown.map((subItem) => (
                      <Link
                        key={subItem.name}
                        href={subItem.href}
                        className="block px-4 py-2.5 text-sm text-primary-foreground hover:bg-primary/80 transition-colors"
                      >
                        {subItem.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            <ProductSearch
              onOpen={() => {
                setActiveDropdown(null)
                setMobileMenuOpen(false)
              }}
            />
            <Link
              href="/contact"
              className="hidden lg:flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Contact Us
              <MapPin className="w-4 h-4" />
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-border py-4">
            {navItems.map((item) => (
              <div key={item.name} className="py-2">
                <Link
                  href={item.href}
                  className="block px-4 py-2 text-base font-medium text-foreground hover:text-primary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
                {item.dropdown && (
                  <div className="pl-8 mt-1 space-y-1">
                    {item.dropdown.map((subItem) => (
                      <Link
                        key={subItem.name}
                        href={subItem.href}
                        className="block py-1.5 text-sm text-muted-foreground hover:text-primary"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {subItem.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
