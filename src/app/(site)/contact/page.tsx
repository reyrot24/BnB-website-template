import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/site/ContactForm";
import { SectionHeading } from "@/components/site/SectionHeading";
import { readDb } from "@/lib/db";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const { settings } = await readDb();
  const items = [
    { icon: MapPin, label: "Address", value: settings.address },
    { icon: Phone, label: "Phone", value: settings.phone },
    { icon: Mail, label: "Email", value: settings.email },
    { icon: Clock, label: "Check-in / out", value: `${settings.checkInTime} / ${settings.checkOutTime}` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <SectionHeading eyebrow="Contact" title="We'd love to hear from you" text="Questions about a stay, group bookings or special occasions — drop us a line." />
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <ul className="space-y-4">
          {items.map(({ icon: Icon, label, value }) => (
            <li key={label} className="card flex items-start gap-4 p-5">
              <span className="rounded-full bg-primary/10 p-2.5 text-primary">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-xs tracking-wider text-muted uppercase">{label}</p>
                <p className="mt-0.5 font-medium">{value}</p>
              </div>
            </li>
          ))}
        </ul>
        <ContactForm />
      </div>
    </div>
  );
}
