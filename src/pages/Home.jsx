import React, { useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import Navbar from '../components/generator/Navbar';
import HeroSection from '../components/generator/HeroSection';
import PromptInput from '../components/generator/PromptInput';
import MediaGallery from '../components/generator/MediaGallery';

const STYLE_ENHANCEMENTS = {
  cinematic: 'cinematic lighting, dramatic shadows, film grain, 8K resolution, ultra detailed, professional photography',
  portrait: 'professional portrait photography, shallow depth of field, studio lighting, sharp focus, high resolution',
  editorial: 'high fashion editorial, Vogue magazine style, professional studio, dramatic pose, luxury aesthetic',
  vibrant: 'vibrant saturated colors, dynamic composition, high contrast, lively atmosphere, professional photography',
  natural: 'natural golden hour light, soft shadows, warm tones, authentic candid feel, high quality photography',
  artistic: 'artistic painterly style, rich textures, dramatic composition, gallery quality, fine art photography',
};

export default function Home() {
  const [showHistory, setShowHistory] = useState(false);
  const [localItems, setLocalItems] = useState([]);
  const queryClient = useQueryClient();

  const { data: savedItems = [] } = useQuery({
    queryKey: ['generated-media'],
    queryFn: () => base44.entities.GeneratedMedia.list('-created_date', 50),
  });

  const displayItems = [...localItems, ...savedItems.filter(s => !localItems.find(l => l.id === s.id))];

  const generateMutation = useMutation({
    mutationFn: async ({ prompt, style }) => {
      // Create a placeholder record
      const record = await base44.entities.GeneratedMedia.create({
        prompt,
        style,
        media_type: 'image',
        status: 'generating',
      });

      // Add to local state for immediate UI feedback
      setLocalItems(prev => [{ ...record, status: 'generating' }, ...prev]);

      // Enhance the prompt for higher quality and diversity
      const styleBoost = STYLE_ENHANCEMENTS[style] || STYLE_ENHANCEMENTS.cinematic;
      const enhancedPrompt = `${prompt}. ${styleBoost}. Photorealistic, high quality, detailed, beautiful composition. Representing real diverse people authentically and positively.`;

      // Generate the image
      const result = await base44.integrations.Core.GenerateImage({
        prompt: enhancedPrompt,
      });

      // Update the record with the result
      await base44.entities.GeneratedMedia.update(record.id, {
        media_url: result.url,
        status: 'completed',
      });

      return { ...record, media_url: result.url, status: 'completed' };
    },
    onSuccess: (data) => {
      setLocalItems(prev => prev.map(item => item.id === data.id ? data : item));
      queryClient.invalidateQueries({ queryKey: ['generated-media'] });
      toast.success('Image generated successfully!');
    },
    onError: (error, variables) => {
      setLocalItems(prev => prev.map(item =>
        item.status === 'generating' ? { ...item, status: 'failed' } : item
      ));
      toast.error('Generation failed. Please try again.');
    },
  });

  const handleGenerate = useCallback((prompt, style) => {
    generateMutation.mutate({ prompt, style });
  }, []);

  const itemsToShow = showHistory ? displayItems : displayItems.filter(i => i.status !== 'completed' || localItems.find(l => l.id === i.id) || savedItems.indexOf(i) < 12);

  return (
    <div className="min-h-screen bg-background">
      <Navbar showHistory={showHistory} onToggleHistory={() => setShowHistory(!showHistory)} />
      <HeroSection />
      <PromptInput onGenerate={handleGenerate} isGenerating={generateMutation.isPending} />
      <MediaGallery items={showHistory ? displayItems : displayItems.slice(0, 12)} />
    </div>
  );
}