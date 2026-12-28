import React, { useState } from 'react';
import { submitContactMessage } from '../../services/contactService';
import { SocialLinksBar } from '../SocialLinksBar';
import {
  ScrollReveal,
  ScrollZoomSection,
  ParallaxLayer,
  ParallaxSectionBackdrop,
} from '../motion/ScrollMotion';
import { tellRobot } from '../../lib/robot';
import { PixelEdge } from '../motion/PixelEdge';
import { PixelIcon } from '../motion/PixelIcon';
import { siteProfile } from '../../config/siteProfile';

const FIELD =
  'w-full px-4 py-3 border-2 border-pixel-ink bg-white text-pixel-ink placeholder:text-neutral-500 focus:outline-3 focus:outline-pixel-blue focus:border-pixel-blue text-base disabled:opacity-60';

export default function ContactSection() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    try {
      setStatus('loading');
      tellRobot('busy');
      await submitContactMessage(formData);
      setStatus('success');
      tellRobot('sent');
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setStatus('idle'), 5000);
    } catch (err: any) {
      setStatus('error');
      tellRobot('failed');
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <section id="contact" className="pt-32 pb-24 bg-pixel-ink relative overflow-hidden">
      <PixelEdge from="#E3EAFF" />
      <ParallaxSectionBackdrop label="CONNECT" direction="right" dark />

      <div className="relative z-10 max-w-3xl mx-auto px-6">
        <ParallaxLayer offsetY={-30} desktopOnly>
          <ScrollReveal variant="scale" className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl font-extrabold text-white mb-4 tracking-tight">
              Let&apos;s Connect
            </h2>
            <p className="text-neutral-300 max-w-lg mx-auto text-sm md:text-base">
              Have a project in mind or just want to say hi? Drop a message below.
            </p>
          </ScrollReveal>
        </ParallaxLayer>

        {/* Direct Contact / Social Quick Links with opposing parallax plane */}
        <ParallaxLayer offsetY={34} desktopOnly>
          <ScrollReveal variant="up">
            <SocialLinksBar variant="cards" />
            <div className="h-20" />
          </ScrollReveal>
        </ParallaxLayer>

        {/* Scroll-linked Scale (Kecil -> Besar) */}
        <ScrollZoomSection>
          <div data-robot-ledge className="pixel-corners bg-white">
            <div className="p-6 md:p-10">
              {/* Alamat dan perangko, seperti sebuah surat */}
              <div className="mb-8 flex items-start justify-between gap-6">
                <p className="text-xl md:text-2xl font-black leading-tight text-pixel-ink">
                  To: {siteProfile.name}
                </p>
                <span className="shrink-0 bg-pixel-yellow p-3">
                  <PixelIcon name="bit" size={4} />
                </span>
              </div>
              {status === 'success' && (
                <div role="status" className="mb-6 p-4 bg-tint-blue text-pixel-ink text-center font-bold">
                  Message sent successfully! I&apos;ll get back to you soon.
                </div>
              )}
              {status === 'error' && (
                <div role="alert" className="mb-6 p-4 bg-pixel-yellow text-pixel-ink text-center font-bold">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="name" className="font-bold text-pixel-ink">
                      Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      disabled={status === 'loading'}
                      className={FIELD}
                      placeholder="Chirlhuda"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className="font-bold text-pixel-ink">
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={status === 'loading'}
                      className={FIELD}
                      placeholder="chirlhuda@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="message" className="font-bold text-pixel-ink">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    disabled={status === 'loading'}
                    rows={5}
                    className={`${FIELD} resize-none`}
                    placeholder="Your message here..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full py-4 bg-pixel-blue hover:bg-[#1A3BC2] text-white text-lg font-bold transition-colors disabled:opacity-70 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pixel-yellow"
                >
                  {status === 'loading' ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </ScrollZoomSection>
      </div>
    </section>
  );
}
