"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, X, MessageCircle } from "lucide-react";
import Reveal from "@/components/Reveal";
import MagneticButton from "@/components/MagneticButton";
import InstagramIcon from "@/components/InstagramIcon";

export default function Booking() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    location: "",
    type: "",
    details: "",
  });
  const [showModal, setShowModal] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const message = `*New Inquiry from Website*%0A%0A*Name:* ${formData.name}%0A*Email:* ${formData.email}%0A*Phone:* ${formData.phone}%0A*Date:* ${formData.date || "Not specified"}%0A*Location:* ${formData.location || "Not specified"}%0A*Event Type:* ${formData.type || "Not specified"}%0A*Details:* ${formData.details || "None"}`;

    window.open(`https://wa.me/917448845078?text=${message}`, "_blank", "noopener,noreferrer");
    setShowModal(true);

    setFormData({
      name: "",
      email: "",
      phone: "",
      date: "",
      location: "",
      type: "",
      details: "",
    });
  };

  const inputClass =
    "w-full bg-transparent border-b border-[#e9e4df] focus:border-[#d0021b] text-[#1a1a1a] py-3 outline-none transition-colors text-sm placeholder:text-[#6b6b6b]/60 rounded-none min-h-[44px]";
  const labelClass =
    "block text-[10px] uppercase tracking-[0.26em] text-[#6b6b6b] font-medium mb-1";

  return (
    <section
      id="contact"
      className="py-20 sm:py-24 lg:py-32 bg-white text-[#1a1a1a] border-t border-[#e9e4df]"
    >
      <div className="mx-auto max-w-[920px] px-5 sm:px-8 lg:px-10">
        <Reveal className="bg-soft-diag border border-[#e9e4df] p-7 sm:p-12 lg:p-16 shadow-[0_24px_60px_rgba(26,26,26,0.06)]">
          <div className="text-center mb-12">
            <span className="eyebrow text-[#d0021b] block mb-3">
              Book Your Date
            </span>
            <h2
              className="font-serif font-light text-[#1a1a1a] leading-[1.1] mb-4"
              style={{ fontSize: "var(--text-h2)" }}
            >
              Let&apos;s Create Your{" "}
              <span className="italic text-[#d0021b]">Story</span>
            </h2>
            <p className="text-sm sm:text-base text-[#6b6b6b] font-light max-w-lg mx-auto">
              We take a limited number of weddings each year to ensure the highest quality experience.
            </p>
          </div>

          <form className="space-y-8" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label htmlFor="booking-name" className={labelClass}>
                  Full Name *
                </label>
                <input
                  id="booking-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Your name"
                  required
                />
              </div>
              <div>
                <label htmlFor="booking-email" className={labelClass}>
                  Email Address *
                </label>
                <input
                  id="booking-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label htmlFor="booking-phone" className={labelClass}>
                  Phone Number *
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="+91"
                  required
                />
              </div>
              <div>
                <label htmlFor="booking-date" className={labelClass}>
                  Event Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className={`${inputClass} [color-scheme:light]`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label htmlFor="booking-location" className={labelClass}>
                  Event Location
                </label>
                <input
                  id="booking-location"
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g., Chennai, Goa, Udaipur"
                />
              </div>
              <div>
                <label htmlFor="booking-type" className={labelClass}>
                  Event Type
                </label>
                <select
                  id="booking-type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className={`${inputClass} bg-[var(--bg-soft)] cursor-pointer`}
                >
                  <option value="">Select an option...</option>
                  <option value="wedding">Wedding</option>
                  <option value="pre-wedding">Pre-Wedding Shoot</option>
                  <option value="maternity">Maternity</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="booking-details" className={labelClass}>
                Tell us about your day
              </label>
              <textarea
                id="booking-details"
                rows={4}
                name="details"
                value={formData.details}
                onChange={handleChange}
                className={`${inputClass} resize-none`}
                placeholder="Share a bit about yourselves, your venue, your vision..."
              />
            </div>

            <div className="pt-4 text-center">
              <MagneticButton>
                <button type="submit" className="btn-primary w-full sm:w-auto px-12 cursor-pointer">
                  <span>Send Inquiry</span>
                </button>
              </MagneticButton>
            </div>
          </form>

          <div className="mt-14 pt-10 border-t border-[#e9e4df] text-center">
            <p className="eyebrow text-[#6b6b6b] mb-6">
              Or Reach Out Directly
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10">
              <a
                href="https://wa.me/917448845078"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-[#1a1a1a] hover:text-[#d0021b] transition-colors min-h-[44px]"
              >
                <span className="w-10 h-10 rounded-full border border-[#e9e4df] bg-white flex items-center justify-center text-[#d0021b]">
                  <MessageCircle size={17} strokeWidth={1.4} />
                </span>
                <span className="text-[11px] uppercase tracking-[0.22em]">WhatsApp Us</span>
              </a>
              <a
                href="https://www.instagram.com/weddring_photographz?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-[#1a1a1a] hover:text-[#d0021b] transition-colors min-h-[44px]"
              >
                <span className="w-10 h-10 rounded-full border border-[#e9e4df] bg-white flex items-center justify-center text-[#d0021b]">
                  <InstagramIcon size={17} strokeWidth={1.4} />
                </span>
                <span className="text-[11px] uppercase tracking-[0.22em]">Follow on Instagram</span>
              </a>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Success & Complimentary Offer Modal */}
      <AnimatePresence>
        {showModal && (
          <div
            className="fixed inset-0 z-[140] flex items-center justify-center px-4"
            role="dialog"
            aria-modal="true"
            aria-label="Inquiry confirmation"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/55 backdrop-blur-sm"
              onClick={() => setShowModal(false)}
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 18 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative bg-white border border-[#e9e4df] border-t-2 border-t-[#d0021b] p-8 sm:p-12 max-w-lg w-full text-center shadow-2xl z-10"
            >
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close thank you dialog"
                className="absolute top-3 right-3 w-11 h-11 flex items-center justify-center text-[#6b6b6b] hover:text-[#1a1a1a] cursor-pointer"
              >
                <X size={20} strokeWidth={1.5} />
              </button>

              <div className="w-16 h-16 mx-auto bg-[#fbeaec] rounded-full flex items-center justify-center mb-6 text-[#d0021b]">
                <Gift size={28} strokeWidth={1.35} />
              </div>

              <span className="eyebrow text-[#d0021b] block mb-2">
                Exclusive Offer Unlocked
              </span>
              <h3 className="font-serif text-3xl text-[#1a1a1a] mb-4">
                Thank You!
              </h3>

              <p className="text-[#6b6b6b] leading-[1.8] mb-8 text-sm font-light">
                Your inquiry has been sent to our WhatsApp successfully.
                <br />
                <br />
                As a special token of our appreciation, we are thrilled to offer you a{" "}
                <span className="text-[#d0021b] font-medium">
                  Complimentary Premium 12x18 Framed Portrait
                </span>{" "}
                when you finalize your wedding booking with us.
              </p>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn-primary w-full cursor-pointer"
              >
                <span>Close &amp; Continue</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
