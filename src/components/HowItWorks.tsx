import React from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Sparkles, MessageSquareHeart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const steps = [
  {
    num: '01',
    title: 'Tell us how you live.',
    desc: 'Share your daily rhythms, cleanliness expectations, housing budget and food habits in under three minutes.',
    Icon: SlidersHorizontal,
    badge: '3-min Lifestyle Profile',
  },
  {
    num: '02',
    title: 'Discover compatible flatmates.',
    desc: 'Our lifestyle algorithm matches you with people whose everyday habits naturally align with yours.',
    Icon: Sparkles,
    badge: 'Compatibility Score',
  },
  {
    num: '03',
    title: 'Connect before moving in.',
    desc: "Chat, video-call and decide whether you're a real fit. No pressure, no commitments until you're ready.",
    Icon: MessageSquareHeart,
    badge: 'Verified Connections',
  },
];

const HowItWorks: React.FC = () => (
  <section id="how-it-works" className="py-24 lg:py-32 bg-white text-[#252B28] border-b border-[#E9EBE6] relative overflow-hidden">
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-2xl mx-auto mb-16"
      >
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-[#DCE7DC] border border-[#345348]/15 text-[#345348] text-xs font-bold uppercase tracking-wider shadow-minimal-xs">
          <span className="w-2 h-2 rounded-full bg-[#345348]" />
          <span>The TrueNest Journey</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-[#243B35] tracking-tight leading-tight">
          How TrueNest works
        </h2>
        <p className="text-base sm:text-lg text-[#858C87] mt-3 leading-relaxed font-normal">
          Three simple, intentional steps to finding flatmates you will genuinely enjoy sharing a home with.
        </p>
      </motion.div>

      {/* 3 Refined Steps Grid */}
      <div className="relative">
        {/* Subtle Horizontal Connecting Line */}
        <div className="hidden md:block absolute top-[70px] left-[15%] right-[15%] h-[1px] bg-gradient-to-r from-transparent via-[#E9EBE6] to-transparent z-0 pointer-events-none" />

        <div className="grid md:grid-cols-3 gap-8 lg:gap-12 relative z-10">
          {steps.map((s, i) => (
            <motion.div
              key={s.num}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              whileHover={{ y: -4 }}
              className="relative flex flex-col items-center text-center p-8 rounded-3xl bg-[#F8F7F3] border border-[#E9EBE6] shadow-minimal-xs hover:shadow-minimal-hover transition-all text-[#252B28]"
            >
              {/* Step number badge */}
              <div className="absolute top-6 right-6 text-xs font-black tracking-widest text-[#345348] bg-white px-3 py-1 rounded-full border border-[#E9EBE6] shadow-minimal-xs">
                {s.num}
              </div>

              {/* Icon Container */}
              <div className="w-16 h-16 rounded-2xl bg-[#DCE7DC] border border-[#345348]/15 flex items-center justify-center mb-6 text-[#345348] shadow-minimal-xs transition-colors">
                <s.Icon className="w-7 h-7 text-[#345348]" />
              </div>

              <span className="text-[11px] font-bold text-[#345348] bg-white px-3 py-1 rounded-full mb-3 border border-[#E9EBE6]">
                {s.badge}
              </span>

              <h3 className="text-xl font-bold text-[#243B35] mb-3 leading-snug font-serif">
                {s.title}
              </h3>
              <p className="text-sm text-[#858C87] leading-relaxed max-w-xs">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Action CTA */}
      <div className="mt-14 text-center">
        <Link
          to="/onboarding"
          className="inline-flex items-center gap-2 text-sm font-bold text-white bg-[#345348] hover:bg-[#243B35] px-8 py-4 rounded-2xl transition-all shadow-minimal-sm hover:shadow-minimal-hover"
        >
          <span>Get started in 3 minutes</span>
          <ArrowRight className="w-4 h-4 text-[#DCE7DC]" />
        </Link>
      </div>
    </div>
  </section>
);

export default HowItWorks;
