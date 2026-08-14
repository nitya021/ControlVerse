import React from 'react';
import { X, ShieldCheck, EyeOff, Eye, VolumeX, Radio, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const FocusControlModal = ({ isOpen, onClose }) => {
  const { focusSettings, updateFocusSettings } = useAuth();

  if (!isOpen) return null;

  const toggleSetting = async (key) => {
    const updated = {
      ...focusSettings,
      [key]: !focusSettings[key]
    };
    await updateFocusSettings(updated);
  };

  const focusOptions = [
    {
      key: 'hide_shorts',
      title: 'Hide YouTube Shorts',
      description: 'Filter out fast-paced short-form vertical video clips to prevent doomscrolling.',
      icon: EyeOff
    },
    {
      key: 'hide_recommended_videos',
      title: 'Hide Recommended Sidebar',
      description: 'Suppress algorithmic recommendations on video watch screens.',
      icon: ShieldCheck
    },
    {
      key: 'hide_comments',
      title: 'Hide Comments Section',
      description: 'Remove distraction from user comment sections under educational videos.',
      icon: EyeOff
    },
    {
      key: 'disable_autoplay',
      title: 'Disable Next Video Autoplay',
      description: 'Prevent YouTube from automatically launching the next video when playback finishes.',
      icon: VolumeX
    },
    {
      key: 'hide_endscreen',
      title: 'Hide End-Screen Suggestions',
      description: 'Block video overlay suggestions at the conclusion of playback.',
      icon: Radio
    },
    {
      key: 'hide_trending',
      title: 'Hide Trending & Viral Content',
      description: 'Strictly enforce search-only topics and suppress generic trending tabs.',
      icon: ShieldCheck
    },
    {
      key: 'hide_related',
      title: 'Hide Related Videos Grid',
      description: 'Keep watch screen layout strictly focused on the current video content.',
      icon: EyeOff
    },
    {
      key: 'hide_home_feed',
      title: 'Hide Home Feed Grid',
      description: 'Display search landing view by default instead of a video grid on app open.',
      icon: Eye
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Personal Focus Controls</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-normal">Active</span>
              </h2>
              <p className="text-xs text-slate-400">Customize distractor filters to tailor your learning environment.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toggles Grid */}
        <div className="overflow-y-auto py-4 space-y-3 pr-1 flex-1">
          {focusOptions.map(({ key, title, description, icon: Icon }) => {
            const isEnabled = Boolean(focusSettings[key]);
            return (
              <div
                key={key}
                onClick={() => toggleSetting(key)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                  isEnabled
                    ? 'bg-indigo-950/30 border-indigo-500/40 hover:border-indigo-500/60'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg mt-0.5 ${isEnabled ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-200">{title}</h3>
                    <p className="text-[11px] text-slate-400 leading-snug mt-0.5">{description}</p>
                  </div>
                </div>

                {/* Switch Toggle */}
                <div className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors shrink-0 ${
                  isEnabled ? 'bg-indigo-600' : 'bg-slate-800'
                }`}>
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    isEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800 pt-4 flex justify-between items-center text-xs">
          <span className="text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Settings saved automatically to your profile</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
