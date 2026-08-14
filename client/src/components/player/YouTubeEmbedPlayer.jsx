import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, EyeOff } from 'lucide-react';

export const YouTubeEmbedPlayer = ({ videoId, title }) => {
  const { focusSettings } = useAuth();

  const disableAutoplay = focusSettings?.disable_autoplay ?? true;
  const hideEndscreen = focusSettings?.hide_endscreen ?? true;

  // Build YouTube iframe params
  const embedParams = new URLSearchParams({
    autoplay: disableAutoplay ? '0' : '1',
    rel: '0', // Show related videos only from the same channel
    modestbranding: '1',
    iv_load_policy: hideEndscreen ? '3' : '1', // Hide video annotations
    cc_load_policy: '1'
  });

  const iframeSrc = `https://www.youtube-nocookie.com/embed/${videoId}?${embedParams.toString()}`;

  return (
    <div className="space-y-3">
      {/* Video Container */}
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl">
        <iframe
          src={iframeSrc}
          title={title || 'ControlVerse Distraction-Free Player'}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />

        {/* Focus Shield Indicator */}
        <div className="absolute top-3 right-3 pointer-events-none bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-800 flex items-center gap-1.5 text-[11px] font-bold text-indigo-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Distraction Shield Active</span>
        </div>
      </div>
    </div>
  );
};
