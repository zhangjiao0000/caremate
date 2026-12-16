import { MapPin, Phone, Mail, Clock } from "lucide-react"
import type { Metadata } from "next"

const contactInfo = [
  {
    icon: Phone,
    title: "Phone",
    lines: ["+86 5734-1588", "+1 (919) 641-2671"],
  },
  {
    icon: Mail,
    title: "Email",
    lines: ["sales2@carematemed.com", "mark@carematemed.com"],
  },
  {
    icon: MapPin,
    title: "Address",
    lines: ["No4, 281 HongAn Road", "Zhujing, Jinshan District", "Shanghai, China"],
  },
  {
    icon: Clock,
    title: "Business Hours",
    lines: ["Monday - Friday: 8am - 6pm EST", "Saturday: 9am - 1pm EST"],
  },
]

export const metadata: Metadata = {
  title: "Contact Us | Caremate Medical Device",
  description: "Contact the Caremate Medical Device team for product information and sales inquiries.",
}

export default function ContactPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <section className="bg-primary py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light text-primary-foreground mb-4">
            Contact Us
          </h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto">
            Have questions? We&apos;re here to help. Reach out to our team and we&apos;ll get back to you promptly.
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section className="bg-muted/30 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactInfo.map((info) => (
              <div
                key={info.title}
                className="bg-background p-6 border border-border text-center"
              >
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center mx-auto mb-4">
                  <info.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-medium text-foreground mb-2">{info.title}</h3>
                {info.lines.map((line) => (
                  <p key={line} className="text-sm text-muted-foreground">
                    {line}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* FAQ Section */}
      <section className="py-12 md:py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-widest text-primary mb-2">FAQ</p>
            <h2 className="text-2xl md:text-3xl font-medium text-foreground">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                q: "How do I register my product for warranty?",
                a: "Contact our team using the email addresses above and include your product model and serial number.",
              },
              {
                q: "Where can I download product manuals?",
                a: "Product manuals are available on our Products page. Visit the specific product section and look for the downloadable PDF manual link.",
              },
              {
                q: "Do you offer bulk pricing for healthcare facilities?",
                a: "Yes, we offer competitive bulk pricing for hospitals, clinics, and healthcare organizations. Contact our sales team for a custom quote.",
              },
              {
                q: "What is your return policy?",
                a: "We offer a 30-day return policy for unused products in original packaging. For defective items, please contact our support team for warranty service options.",
              },
            ].map((faq) => (
              <div key={faq.q} className="bg-background border border-border p-6">
                <h3 className="font-medium text-foreground mb-2">{faq.q}</h3>
                <p className="text-sm text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    

      {/* Map Section Placeholder */}
      <section className="bg-muted h-64 md:h-96 flex items-center justify-center">
        <div className="text-center">
          <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            No4, 281 HongAn Road, Zhujing, Jinshan District, Shanghai, China
          </p>
        </div>
      </section>
    </div>
  )
}
