import Link from "next/link"

export const metadata = { title: "Page not found | Caremate Medical Device" }

export default function NotFound() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <h1 className="text-3xl font-medium">Page not found</h1>
      <p className="my-5">The page may have moved. Browse our catalogue or contact our team.</p>
      <Link className="mr-6 text-primary underline" href="/products">Browse products</Link>
      <Link className="text-primary underline" href="/contact">Contact us</Link>
    </section>
  )
}
