import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Film, Image } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden py-16 md:py-24">
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="relative max-w-4xl mx-auto text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 mb-8">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">AI-Powered Generation</span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-tight mb-6">
            Turn Your <span className="text-primary">Words</span> Into{' '}
            <span className="text-primary">Visuals</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-10">
            Create stunning, high-quality images from text descriptions. 
            Celebrate diversity and beauty in every generation — rich, vibrant, and authentic.
          </p>

          <div className="flex items-center justify-center gap-8 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Image className="w-5 h-5 text-primary/70" />
              <span className="text-sm">HD Images</span>
            </div>
            <div className="w-px h-5 bg-border" />
            <div className="flex items-center gap-2">
              <Film className="w-5 h-5 text-primary/70" />
              <span className="text-sm">AI Generation</span>
            </div>
            <div className="w-px h-5 bg-border" />
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary/70" />
              <span className="text-sm">Instant Download</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}