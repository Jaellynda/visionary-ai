import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles, Loader2, Wand2 } from 'lucide-react';

const STYLE_PRESETS = [
  { value: 'cinematic', label: 'Cinematic' },
  { value: 'portrait', label: 'Portrait' },
  { value: 'editorial', label: 'Editorial / Fashion' },
  { value: 'vibrant', label: 'Vibrant & Colorful' },
  { value: 'natural', label: 'Natural Light' },
  { value: 'artistic', label: 'Artistic / Painterly' },
];

const PROMPT_SUGGESTIONS = [
  "A confident African woman in elegant gold jewelry at sunset, editorial photography",
  "A group of diverse friends laughing at a rooftop dinner party, warm cinematic lighting",
  "A successful Black businessman in a modern glass office, portrait style",
  "A beautiful African family enjoying a luxurious beach vacation, vibrant colors",
  "A stylish young woman with natural hair walking through a modern art gallery",
  "An elegant couple at a high-fashion event, dramatic lighting",
];

export default function PromptInput({ onGenerate, isGenerating, provider }) {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('cinematic');
  const [representation, setRepresentation] = useState(true);

  const handleSubmit = () => {
    if (!prompt.trim()) return;
    onGenerate(prompt.trim(), style, representation);
  };

  const handleSuggestion = (suggestion) => {
    setPrompt(suggestion);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.6 }}
      className="max-w-3xl mx-auto px-4 mb-16"
    >
      <div className="relative rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-6 md:p-8">
        {/* Subtle glow border effect */}
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-primary/20 via-transparent to-transparent pointer-events-none" />

        <div className="relative space-y-5">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Describe your vision
            </label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., A confident young African woman in a modern city, wearing elegant attire, golden hour lighting, cinematic quality..."
              className="min-h-[120px] bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground/50 resize-none text-base leading-relaxed focus:ring-primary/30"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
            <div className="flex-1 w-full sm:w-auto">
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                Style
              </label>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger className="bg-secondary/50 border-border/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STYLE_PRESETS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={!prompt.trim()}
              className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 text-base font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-primary/20"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5 mr-2" />
                  Generate
                </>
              )}
            </Button>
          </div>

          <label className="flex items-start gap-3 text-sm text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={representation}
              onChange={(e) => setRepresentation(e.target.checked)}
              className="mt-1 accent-[hsl(var(--primary))]"
            />
            <span>
              <span className="text-foreground font-medium">Representation guidance</span>: asks the model for accurate
              skin tones, hair textures and features, and good lighting on darker skin. You can see the exact prompt on
              each image.
            </span>
          </label>

          {provider?.provider === 'mock' && (
            <p className="text-xs text-primary/80">
              Demo mode: no HF_TOKEN set on the server, so placeholder images are returned.
            </p>
          )}

          {/* Prompt Suggestions */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> Try a suggestion
            </p>
            <div className="flex flex-wrap gap-2">
              {PROMPT_SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggestion(s)}
                  className="text-xs px-3 py-1.5 rounded-full border border-border/50 bg-secondary/30 text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5 transition-all duration-200 text-left"
                >
                  {s.length > 60 ? s.slice(0, 60) + '...' : s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}