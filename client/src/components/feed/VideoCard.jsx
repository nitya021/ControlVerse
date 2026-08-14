import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Tv, Clock } from 'lucide-react';

export const VideoCard = ({ video }) => {
  const watchUrl = `/watch/${video.source || 'youtube'}/${video.source_id}?topicId=${video.topic_id}`;

  return (
    <div className="group bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-700 transition-all">
      
      {/* Thumbnail Container */}
      <Link to={watchUrl} state={{ video }} className="relative aspect-video w-full overflow-hidden bg-slate-950 block">
        <img
          src={video.thumbnail_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80'}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Source Badge */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950/80 backdrop-blur-md text-[10px] font-bold text-white border border-slate-800">
          <Tv className="w-3 h-3 text-red-500" />
          <span>YouTube</span>
        </div>

        {/* Duration Badge */}
        {video.duration && (
          <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950/90 text-[10px] font-mono font-semibold text-slate-200">
            <Clock className="w-2.5 h-2.5 text-slate-400" />
            <span>{video.duration}</span>
          </div>
        )}
      </Link>

      {/* Details Container */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {video.topic_display_name && (
            <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-2 uppercase tracking-wider">
              {video.topic_display_name}
            </span>
          )}

          <Link to={watchUrl} state={{ video }} className="block">
            <h3 className="text-xs font-bold text-slate-100 group-hover:text-indigo-300 line-clamp-2 transition-colors leading-snug">
              {video.title}
            </h3>
          </Link>
        </div>

        <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span className="font-medium truncate max-w-[140px]">{video.channel_title || 'YouTube Creator'}</span>
          <Link
            to={watchUrl}
            state={{ video }}
            className="px-2.5 py-1 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white rounded-lg text-[11px] font-bold transition-all flex items-center gap-1"
          >
            <span>Watch</span>
            <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
          </Link>
        </div>
      </div>

    </div>
  );
};
