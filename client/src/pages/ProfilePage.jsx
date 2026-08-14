import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useInterests } from '../context/InterestsContext';
import { User, Sparkles, ShieldCheck, Layers, X, Trash2, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ProfilePage = () => {
  const { user, focusSettings, updateFocusSettings, logout } = useAuth();
  const { userInterests, removeInterest } = useInterests();

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <p className="text-sm text-slate-400">Please log in to view your user profile.</p>
        <Link to="/login" className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs inline-block">
          Log In
        </Link>
      </div>
    );
  }

  const focusOptions = [
    { key: 'hide_shorts', title: 'Hide YouTube Shorts' },
    { key: 'hide_recommended_videos', title: 'Hide Recommended Sidebar' },
    { key: 'hide_comments', title: 'Hide Comments Section' },
    { key: 'disable_autoplay', title: 'Disable Next Video Autoplay' },
    { key: 'hide_endscreen', title: 'Hide End-Screen Suggestions' },
    { key: 'hide_trending', title: 'Hide Trending & Viral Content' },
    { key: 'hide_related', title: 'Hide Related Videos Grid' },
    { key: 'hide_home_feed', title: 'Hide Home Feed Grid' }
  ];

  const toggleSetting = async (key) => {
    await updateFocusSettings({
      ...focusSettings,
      [key]: !focusSettings[key]
    });
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 lg:px-8 space-y-8 animate-fade-in">
      
      {/* User Info Header */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg">
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">{user.name}</h1>
            <p className="text-xs text-slate-400">{user.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {userInterests.length} Learning Topics
              </span>
              <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Focus Engine Active
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-bold transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>

      {/* Learning Universe Topics Section */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>My Learning Universe ({userInterests.length})</span>
          </h2>
          <p className="text-xs text-slate-400">Explicitly searched topics defining allowed content</p>
        </div>

        {userInterests.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No learning topics added yet. Use search to add your first topic!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {userInterests.map((interest) => (
              <div
                key={interest.interest_id}
                className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between gap-2"
              >
                <div>
                  <h3 className="text-xs font-bold text-slate-200">{interest.display_name}</h3>
                  <span className="text-[10px] text-slate-500">
                    Added {new Date(interest.added_at).toLocaleDateString()}
                  </span>
                </div>
                <button
                  onClick={() => removeInterest(interest.interest_id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  title="Remove from universe"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Focus Controls Settings Section */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>Personal Focus Preferences</span>
          </h2>
          <p className="text-xs text-slate-400">Manage distractor suppression rules</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {focusOptions.map(({ key, title }) => {
            const isEnabled = Boolean(focusSettings[key]);
            return (
              <div
                key={key}
                onClick={() => toggleSetting(key)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  isEnabled ? 'bg-indigo-950/20 border-indigo-500/30 text-indigo-300' : 'bg-slate-950/40 border-slate-800 text-slate-400'
                }`}
              >
                <span className="text-xs font-semibold">{title}</span>
                <div className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${isEnabled ? 'bg-indigo-600' : 'bg-slate-800'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
