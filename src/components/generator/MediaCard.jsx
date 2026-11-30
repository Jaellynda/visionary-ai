import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Loader2, Maximize2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MediaCard({ item, index, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const isLoading = item.status === 'generating';
  const isFailed = item.status === 'failed';

  const handleDownload = async () => {
    if (!item.media_url) return;
    setDownloading(true);
    try {
      const response = await fetch(item.media_url);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const ext = (blob.type.split('/')[1] || 'png').replace('svg+xml', 'svg');
      a.download = `visionary-${item.id || Date.now()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: Math.min(index, 6) * 0.08, duration: 0.5 }}
        className="group relative rounded-xl overflow-hidden border border-border bg-card"
      >
        {/* Image area */}
        <div className="relative aspect-square bg-secondary/50">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full border-2 border-primary/10 border-b-primary/50 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
                </div>
              </div>
              <p className="text-sm text-muted-foreground animate-pulse">Creating your vision...</p>
            </div>
          )}

          {isFailed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4">
              <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                <X className="w-6 h-6 text-destructive" />
              </div>
              <p className="text-sm text-muted-foreground text-center">{item.error || 'Generation failed. Try again with a different prompt.'}</p>
            </div>
          )}

          {item.media_url && !isLoading && (
            <img
              src={item.media_url}
              alt={item.prompt}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}

          {/* Hover overlay */}
          {item.media_url && !isLoading && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end p-4">
              <div className="flex gap-2 w-full">
                <Button
                  size="sm"
                  onClick={handleDownload}
                  disabled={downloading}
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg"
                >
                  {downloading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-1.5" />
                      Download
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setExpanded(true)}
                  aria-label="Expand"
                  className="rounded-lg bg-white/10 hover:bg-white/20 text-white border-0"
                >
                  <Maximize2 className="w-4 h-4" />
                </Button>
                {onDelete && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => onDelete(item.id)}
                    aria-label="Delete"
                    className="rounded-lg bg-white/10 hover:bg-white/20 text-white border-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-sm text-foreground/80 line-clamp-2 leading-relaxed">{item.prompt}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {item.style && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">{item.style}</span>
            )}
            {item.model && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-secondary text-muted-foreground">{item.model.split('/').pop()}</span>
            )}
          </div>
          {item.finalPrompt && (
            <details className="mt-2 text-xs text-muted-foreground">
              <summary className="cursor-pointer hover:text-foreground">Exact prompt sent to the model</summary>
              <p className="mt-1 leading-relaxed">{item.finalPrompt}</p>
            </details>
          )}
        </div>
      </motion.div>

      {/* Lightbox */}
      {expanded && item.media_url && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setExpanded(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative max-w-4xl max-h-[90vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={item.media_url}
              alt={item.prompt}
              className="w-full h-full object-contain rounded-xl"
            />
            <div className="absolute top-4 right-4 flex gap-2">
              <Button
                size="sm"
                onClick={handleDownload}
                disabled={downloading}
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg"
              >
                {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4 mr-1.5" />}
                Download HD
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setExpanded(false)}
                className="bg-white/10 hover:bg-white/20 text-white border-0 rounded-lg"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent rounded-b-xl">
              <p className="text-white/90 text-sm">{item.prompt}</p>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}