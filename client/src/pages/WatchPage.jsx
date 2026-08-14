import React, { useState } from 'react';
import { useParams, useSearchParams, useLocation, Link } from 'react-router-dom';
import { YouTubeEmbedPlayer } from '../components/player/YouTubeEmbedPlayer';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, ShieldCheck, Bookmark, FileText, Tv, EyeOff, MessageSquareOff } from 'lucide-react';

export const WatchPage = () => {
  const { source, sourceId } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const video = location.state?.video;
  const topicId = searchParams.get('topicId');
  const { focusSettings } = useAuth();

  const [notes, setNotes] = useState('');
  const [savedNotes, setSavedNotes] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const handleAddNote = (e) => {
    e.preventDefault();
    if (notes.trim()) {
      setSavedNotes([
        ...savedNotes,
        { id: Date.now(), timestamp: '01:15', content: notes.trim() }
      ]);
      setNotes('');
    }
  };

  const hideRecommended = focusSettings?.hide_recommended_videos ?? true;
  const hideComments = focusSettings?.hide_comments ?? true;

  const videoTitle = video?.title || `YouTube Educational Lesson (${sourceId})`;
  const channelTitle = video?.channel_title || 'YouTube Creator';

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 lg:px-8 space-y-6">
      
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to My Learning Space</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Distraction Shield Active</span>
          </span>
        </div>
      </div>

      {/* Video Viewport & Notes Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Embedded Player (2 Columns) */}
        <div className="lg:col-span-2 space-y-4">
          <YouTubeEmbedPlayer videoId={sourceId} title={videoTitle} />

          {/* Video Metadata Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] uppercase font-bold flex items-center gap-1">
                    <Tv className="w-3 h-3" />
                    <span>Real YouTube Content</span>
                  </span>
                  {video?.topic_display_name && (
                    <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] uppercase font-bold">
                      {video.topic_display_name}
                    </span>
                  )}
                </div>
                <h1 className="text-base font-bold text-white leading-snug">
                  {videoTitle}
                </h1>
                <p className="text-xs text-slate-400 mt-1 font-medium">
                  {channelTitle}
                </p>
              </div>

              <button
                onClick={() => setIsBookmarked(!isBookmarked)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  isBookmarked
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
              <span className="font-semibold text-slate-300">Source: Official YouTube Embedded Player</span>
              <span className="text-[11px] font-mono text-slate-500">ID: {sourceId}</span>
            </div>
          </div>

          {/* Distraction Suppression Banner */}
          {hideComments && (
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-2.5 text-xs text-slate-400">
              <MessageSquareOff className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>YouTube comments section suppressed by active Focus Controls.</span>
            </div>
          )}
        </div>

        {/* Sidebar: Study Notes & Tools */}
        <div className="space-y-4">
          
          {/* Timestamped Notes Module */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h2 className="text-xs font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span>Timestamped Notes</span>
              </h2>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Study Tool
              </span>
            </div>

            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Write a study note for this lesson..."
                rows="3"
                className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow transition-colors"
              >
                + Save Note
              </button>
            </form>

            {/* Saved Notes */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {savedNotes.length === 0 ? (
                <p className="text-[11px] text-slate-500 text-center py-2">No notes saved for this lesson yet.</p>
              ) : (
                savedNotes.map((note) => (
                  <div key={note.id} className="p-2 bg-slate-950 rounded-lg border border-slate-800 text-xs space-y-0.5">
                    <span className="text-[10px] font-bold text-indigo-400 font-mono">[{note.timestamp}]</span>
                    <p className="text-slate-300 text-[11px]">{note.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recommended Sidebar Suppression Shield */}
          {hideRecommended && (
            <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/20 space-y-1.5 text-center">
              <EyeOff className="w-5 h-5 text-indigo-400 mx-auto" />
              <h3 className="text-xs font-bold text-indigo-300">Recommended Sidebar Blocked</h3>
              <p className="text-[11px] text-slate-400 leading-snug">
                YouTube algorithmic recommendations blocked to keep your learning distraction-free.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
