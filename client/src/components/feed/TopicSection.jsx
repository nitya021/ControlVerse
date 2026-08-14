import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { VideoCard } from './VideoCard';
import { useInterests } from '../../context/InterestsContext';
import { useAuth } from '../../context/AuthContext';
import { isShortVideo } from '../../utils/videoUtils';

export const TopicSection = ({ section }) => {
  const { setActiveTopicId } = useInterests();
  const { focusSettings } = useAuth();

  if (!section || !section.videos || section.videos.length === 0) {
    return null;
  }

  const hideShorts = Boolean(focusSettings?.hide_shorts);
  let displayVideos = hideShorts
    ? section.videos.filter(v => !isShortVideo(v))
    : section.videos;

  // Limit strictly to TOP 3 RESULTS
  displayVideos = displayVideos.slice(0, 3);

  if (displayVideos.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5">
      {/* Topic Section Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs">
            #
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">
              {section.display_name}
            </h2>
            <p className="text-[11px] text-slate-400 font-medium">
              Top 3 YouTube Results from your learning interests
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveTopicId(section.topic_id)}
          className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20"
        >
          <span>View All ({displayVideos.length})</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Top 3 Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        {displayVideos.map((video) => (
          <VideoCard key={`${video.source}_${video.source_id}_${video.topic_id}`} video={video} />
        ))}
      </div>
    </section>
  );
};
