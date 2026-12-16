"use client"

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section role="alert" className="mx-auto max-w-7xl px-6 py-24">
      <h1 className="mb-6 text-3xl">We couldn’t load this page.</h1>
      <button className="bg-primary px-6 py-3 text-primary-foreground" onClick={reset}>Try again</button>
    </section>
  )
}
