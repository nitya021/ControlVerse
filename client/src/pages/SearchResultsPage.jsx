import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import API from '../services/api';
import { useInterests } from '../context/InterestsContext';
import { useAuth } from '../context/AuthContext';
import { VideoCard } from '../components/feed/VideoCard';
import { isShortVideo } from '../utils/videoUtils';
import { Search, Sparkles, CheckCircle2, ArrowLeft, AlertCircle } from 'lucide-react';

export const SearchResultsPage = () => {
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const { updateInterestsList } = useInterests();
  const { focusSettings } = useAuth();

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const executeSearch = async () => {
      if (!queryParam.trim()) return;
      setLoading(true);
      setError(null);
      try {
        const res = await API.get(`/search?q=${encodeURIComponent(queryParam)}`);
        if (res.data.success) {
          setResults(res.data.data);
          if (res.data.data.userInterests) {
            updateInterestsList(res.data.data.userInterests);
          }
        }
      } catch (err) {
        console.error('Search failed:', err);
        setError('Failed to fetch search results. Please check your connection or YouTube API configuration.');
      } finally {
        setLoading(false);
      }
    };

    executeSearch();
  }, [queryParam, updateInterestsList]);

  const hideShorts = Boolean(focusSettings?.hide_shorts);
  const displayVideos = (results?.videos || [])
    .filter(v => (hideShorts ? !isShortVideo(v) : true))
    .slice(0, 3); // Restrict to top 3 real YouTube videos

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 lg:px-8 space-y-6">
      
      {/* Back button & Query header */}
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to My Learning Space</span>
        </Link>

        {results && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs">
                #
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-white">Topic: "{results.topic?.display_name}"</h1>
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Added to Learning Space</span>
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Content for "{results.topic?.display_name}" is now part of your personalized feed.
                </p>
              </div>
            </div>

            <Link
              to="/"
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition-colors shrink-0 text-center"
            >
              View Learning Space
            </Link>
          </div>
        )}
      </div>

      {/* YouTube API Warning Banner */}
      {results?.apiWarning && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-3 text-xs text-amber-300">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{results.apiWarning}</span>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="space-y-4 animate-pulse">
          <div className="h-5 w-40 bg-slate-900 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-video bg-slate-900 rounded-xl"></div>
            ))}
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-xl text-center space-y-2 max-w-md mx-auto">
          <p className="text-xs font-semibold text-rose-400">{error}</p>
          <Link to="/" className="inline-block text-xs font-bold text-indigo-400 hover:underline">
            Return to Learning Space
          </Link>
        </div>
      )}

      {/* Top 3 Search Results Grid */}
      {!loading && results && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Search className="w-4 h-4 text-indigo-400" />
            <span>Top 3 YouTube Results</span>
          </h2>

          {displayVideos.length === 0 ? (
            <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-xl">
              <p className="text-xs text-slate-400">No YouTube learning videos found for this search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {displayVideos.map((video) => (
                <VideoCard key={`${video.source}_${video.source_id}_${video.topic_id}`} video={video} />
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
