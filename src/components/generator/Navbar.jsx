import React from 'react';
import { Sparkles, History, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Navbar({ showHistory, onToggleHistory }) {
  return (
    <nav className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">
            Vision<span className="text-primary">Craft</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={showHistory ? "secondary" : "ghost"}
            size="sm"
            onClick={onToggleHistory}
            className="text-sm"
          >
            <History className="w-4 h-4 mr-1.5" />
            History
          </Button>
        </div>
      </div>
    </nav>
  );
}