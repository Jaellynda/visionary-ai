import React from 'react';
import { motion } from 'framer-motion';
import { ImageIcon } from 'lucide-react';
import MediaCard from './MediaCard';

export default function MediaGallery({ items, onDelete }) {
  if (!items || items.length === 0) {
    return (
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-2xl bg-secondary/50 flex items-center justify-center mx-auto mb-6">
            <ImageIcon className="w-10 h-10 text-muted-foreground/40" />
          </div>
          <h3 className="font-display text-xl font-semibold text-foreground/60 mb-2">
            No creations yet
          </h3>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Describe your vision above and let AI bring it to life with stunning, high-quality imagery.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 pb-20">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-8"
      >
        <h2 className="font-display text-2xl font-bold">Your Creations</h2>
        <p className="text-muted-foreground text-sm mt-1">
          {items.length} generation{items.length !== 1 ? 's' : ''}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item, index) => (
          <MediaCard key={item.id || index} item={item} index={index} onDelete={onDelete} />
        ))}
      </div>
    </section>
  );
}