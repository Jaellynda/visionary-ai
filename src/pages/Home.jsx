import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import Navbar from '../components/generator/Navbar';
import HeroSection from '../components/generator/HeroSection';
import PromptInput from '../components/generator/PromptInput';
import MediaGallery from '../components/generator/MediaGallery';
import { clearGenerations, deleteGeneration, listGenerations, saveGeneration } from '@/lib/history';

const PREVIEW_COUNT = 12;

async function requestImage({ prompt, style, representation }) {
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, style, representation }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error || `Request failed (${res.status})`), { finalPrompt: body.finalPrompt });
  return body;
}

export default function Home() {
  const [items, setItems] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [pending, setPending] = useState(0);
  const [config, setConfig] = useState(null);

  useEffect(() => {
    listGenerations().then(setItems);
    fetch('/api/config').then((r) => r.json()).then(setConfig).catch(() => setConfig(null));
  }, []);

  const update = (id, patch) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const handleGenerate = useCallback(async (prompt, style, representation) => {
    const id = crypto.randomUUID();
    const item = { id, prompt, style, representation, status: 'generating', createdAt: Date.now() };
    setItems((prev) => [item, ...prev]);
    setPending((n) => n + 1);
    try {
      const { image, finalPrompt, model } = await requestImage({ prompt, style, representation });
      const done = { ...item, status: 'completed', media_url: image, finalPrompt, model };
      update(id, done);
      await saveGeneration(done);
      toast.success('Image generated');
    } catch (err) {
      update(id, { status: 'failed', error: err.message, finalPrompt: err.finalPrompt });
      toast.error(err.message);
    } finally {
      setPending((n) => n - 1);
    }
  }, []);

  const handleDelete = useCallback(async (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await deleteGeneration(id);
  }, []);

  const handleClear = useCallback(async () => {
    setItems([]);
    await clearGenerations();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar showHistory={showHistory} onToggleHistory={() => setShowHistory((s) => !s)} onClear={handleClear} hasItems={items.length > 0} />
      <HeroSection />
      <PromptInput onGenerate={handleGenerate} isGenerating={pending > 0} provider={config} />
      <MediaGallery items={showHistory ? items : items.slice(0, PREVIEW_COUNT)} onDelete={handleDelete} />
    </div>
  );
}
