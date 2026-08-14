import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useInterests } from '../context/InterestsContext';
import { TopicSection } from '../components/feed/TopicSection';
import { EmptyFeedState } from '../components/feed/EmptyFeedState';
import { Search, ShieldAlert, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const HomePage = () => {
  const { focusSettings } = useAuth();
  const { activeTopicId } = useInterests();
  const [feedData, setFeedData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [landingQuery, setLandingQuery] = useState('');

  useEffect(() => {
    const fetchFeed = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = activeTopicId ? `/feed?topicId=${activeTopicId}` : '/feed';
        const res = await API.get(url);
        if (res.data.success) {
          setFeedData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch feed:', err);
        setError('Could not load your learning space.');
      } finally {
        setLoading(false);
      }
    };

    fetchFeed();
  }, [activeTopicId]);

  // Handle Focus Setting: Hide Home Feed
  if (focusSettings?.hide_home_feed) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Home Feed Hidden</h1>
          <p className="text-xs text-slate-400 mt-1">
            "Hide Home Feed" focus control is active to minimize browsing distraction.
          </p>
        </div>

        <form onSubmit={(e) => {
          e.preventDefault();
          if (landingQuery.trim()) navigate(`/search?q=${encodeURIComponent(landingQuery.trim())}`);
        }} className="relative">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={landingQuery}
            onChange={(e) => setLandingQuery(e.target.value)}
            placeholder="Search educational topics to study..."
            className="w-full pl-10 pr-24 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button type="submit" className="absolute right-1.5 top-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold">
            Search
          </button>
        </form>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4 lg:px-8 space-y-6 animate-pulse">
        <div className="h-6 w-48 bg-slate-900 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="aspect-video bg-slate-900 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <p className="text-xs text-rose-400 font-semibold">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-xl"
        >
          Retry
        </button>
      </div>
    );
  }

  // If user has zero learning interests
  if (!feedData || !feedData.hasInterests || feedData.sections.length === 0) {
    return <EmptyFeedState />;
  }

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 lg:px-8 space-y-6">
      
      {/* My Learning Space Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div>
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            <span>My Learning Space</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold">
              Top 3 YouTube Results Per Topic
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Distraction-free educational content restricted strictly to your searched topics.
          </p>
        </div>
      </div>

      {/* Render Topic Sections */}
      <div className="space-y-6">
        {feedData.sections.map((section) => (
          <TopicSection key={section.topic_id} section={section} />
        ))}
      </div>

    </div>
  );
};
