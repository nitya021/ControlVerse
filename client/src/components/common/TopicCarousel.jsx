import React from 'react';
import { Layers, X, Sparkles } from 'lucide-react';
import { useInterests } from '../../context/InterestsContext';

export const TopicCarousel = () => {
  const { userInterests, activeTopicId, setActiveTopicId, removeInterest } = useInterests();

  if (!userInterests || userInterests.length === 0) {
    return null;
  }

  return (
    <div className="bg-slate-900/50 border-b border-slate-800/80 py-2.5 px-4 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center gap-3 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 shrink-0 pr-3 border-r border-slate-800">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>My Learning Space:</span>
        </div>

        {/* All Topics Filter Pill */}
        <button
          onClick={() => setActiveTopicId(null)}
          className={`shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            activeTopicId === null
              ? 'bg-indigo-600 text-white shadow border border-indigo-500'
              : 'bg-slate-950 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <Layers className="w-3 h-3" />
          <span>All Topics</span>
        </button>

        {/* User Topic Pills */}
        {userInterests.map((interest) => {
          const isSelected = activeTopicId === interest.topic_id;
          return (
            <div
              key={interest.interest_id}
              className={`group shrink-0 flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-semibold transition-all border ${
                isSelected
                  ? 'bg-indigo-600/90 text-white border-indigo-400 shadow'
                  : 'bg-slate-950 text-slate-300 hover:bg-slate-800 hover:text-white border-slate-800'
              }`}
            >
              <button
                onClick={() => setActiveTopicId(interest.topic_id)}
                className="flex items-center gap-1.5"
              >
                <span>{interest.display_name}</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeInterest(interest.interest_id);
                }}
                className="p-0.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors opacity-70 group-hover:opacity-100"
                title={`Remove "${interest.display_name}" from learning space`}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
