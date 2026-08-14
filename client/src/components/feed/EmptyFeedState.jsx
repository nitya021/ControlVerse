import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Compass, ShieldCheck, ArrowRight } from 'lucide-react';

export const EmptyFeedState = () => {
  const [topicInput, setTopicInput] = useState('');
  const navigate = useNavigate();

  const starterTopics = ['Python playlist', 'Dance tutorial', 'Linear Algebra', 'Web Development', 'Physics Fundamentals'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (topicInput.trim()) {
      navigate(`/search?q=${encodeURIComponent(topicInput.trim())}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 text-center space-y-6">
      
      {/* Icon Badge */}
      <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow">
        <Compass className="w-7 h-7" />
      </div>

      {/* Title */}
      <div className="space-y-2">
        <h1 className="text-xl font-bold text-white tracking-tight">
          My Learning Space is Empty
        </h1>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          ControlVerse restricts content strictly to your explicitly searched topics. Zero viral distractions.
        </p>
        <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-extrabold text-[11px] uppercase tracking-wider">
          "Search. Learn. Leave."
        </div>
      </div>

      {/* Initial Search Box */}
      <form onSubmit={handleSubmit} className="max-w-md mx-auto">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="Type your first learning topic (e.g. Python playlist)..."
            className="w-full pl-10 pr-24 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
          />
          <button
            type="submit"
            className="absolute right-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow flex items-center gap-1"
          >
            <span>Start</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </form>

      {/* Starter Topics */}
      <div className="pt-2">
        <p className="text-[11px] text-slate-500 mb-2 font-semibold">Or click a starter topic to search:</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {starterTopics.map((topic) => (
            <button
              key={topic}
              onClick={() => navigate(`/search?q=${encodeURIComponent(topic)}`)}
              className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-indigo-600/90 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold transition-all"
            >
              + {topic}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
