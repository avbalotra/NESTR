import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Eye, MessageCircle, Flag, Heart } from 'lucide-react';

const trustItems = [
  {
    Icon: ShieldCheck,
    title: 'Verification process',
    desc: 'Government ID & college/work email verification ensure real people behind every profile.',
  },
  {
    Icon: Eye,
    title: 'Privacy controls',
    desc: 'You choose what information is public. Phone numbers are hidden until you decide to connect.',
  },
  {
    Icon: MessageCircle,
    title: 'Secure conversations',
    desc: 'End-to-end platform chat so you never have to give out social media or personal numbers early.',
  },
  {
    Icon: Flag,
    title: 'Zero tolerance',
    desc: 'One-click reporting and blocking. Community reports are reviewed within 12 hours.',
  },
  {
    Icon: Heart,
    title: 'Meet in public first',
    desc: 'We encourage verified public coffee meetups before making shared housing commitments.',
  },
];

const TrustSection: React.FC = () => (
  <section id="safety" className="py-24 lg:py-32 bg-[#F4F5F1] text-[#252B28] border-b border-[#E9EBE6] relative overflow-hidden">
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-2xl mx-auto mb-16"
      >
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-[#DCE7DC] border border-[#345348]/15 text-[#345348] text-xs font-bold uppercase tracking-wider shadow-minimal-xs">
          <span className="w-2 h-2 rounded-full bg-[#345348]" />
          <span>Trust & Community Care</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-[#243B35] tracking-tight leading-tight">
          Your safety is built in.
        </h2>
        <p className="text-base sm:text-lg text-[#858C87] mt-3 leading-relaxed font-normal">
          We designed every layer of TrueNest around keeping you safe, respected and in control.
        </p>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {trustItems.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="bg-white rounded-3xl p-6 shadow-[0_1px_2px_rgba(36,59,53,0.03),0_8px_24px_-4px_rgba(36,59,53,0.05)] border border-[#E9EBE6]/80 hover:shadow-minimal-hover transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#DCE7DC] border border-[#345348]/15 flex items-center justify-center mb-5 text-[#345348]">
                <item.Icon className="w-6 h-6 text-[#345348]" />
              </div>
              <h3 className="text-base font-bold text-[#243B35] mb-2 font-serif">
                {item.title}
              </h3>
              <p className="text-xs text-[#858C87] leading-relaxed font-normal">{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default TrustSection;
