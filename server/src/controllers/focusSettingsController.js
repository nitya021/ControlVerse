import { getFocusSettingsByUserId, updateFocusSettings } from '../models/focusSettingsModel.js';

export const getSettings = async (req, res) => {
  try {
    const userId = req.user.id;
    const settings = await getFocusSettingsByUserId(userId);
    return res.json({
      success: true,
      data: { settings }
    });
  } catch (error) {
    console.error('Get Focus Settings Error:', error);
    return res.status(500).json({
      success: false,
      error: { message: 'Server error fetching focus settings.' }
    });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const userId = req.user.id;
    const newSettings = req.body;

    const currentSettings = await getFocusSettingsByUserId(userId);
    const mergedSettings = {
      hide_shorts: newSettings.hide_shorts !== undefined ? Boolean(newSettings.hide_shorts) : Boolean(currentSettings.hide_shorts),
      hide_recommended_videos: newSettings.hide_recommended_videos !== undefined ? Boolean(newSettings.hide_recommended_videos) : Boolean(currentSettings.hide_recommended_videos),
      hide_home_feed: newSettings.hide_home_feed !== undefined ? Boolean(newSettings.hide_home_feed) : Boolean(currentSettings.hide_home_feed),
      hide_comments: newSettings.hide_comments !== undefined ? Boolean(newSettings.hide_comments) : Boolean(currentSettings.hide_comments),
      disable_autoplay: newSettings.disable_autoplay !== undefined ? Boolean(newSettings.disable_autoplay) : Boolean(currentSettings.disable_autoplay),
      hide_endscreen: newSettings.hide_endscreen !== undefined ? Boolean(newSettings.hide_endscreen) : Boolean(currentSettings.hide_endscreen),
      hide_trending: newSettings.hide_trending !== undefined ? Boolean(newSettings.hide_trending) : Boolean(currentSettings.hide_trending),
      hide_related: newSettings.hide_related !== undefined ? Boolean(newSettings.hide_related) : Boolean(currentSettings.hide_related)
    };

    const updated = await updateFocusSettings(userId, mergedSettings);

    return res.json({
      success: true,
      data: { settings: updated }
    });
  } catch (error) {
    console.error('Update Focus Settings Error:', error);
    return res.status(500).json({
      success: false,
      error: { message: 'Server error updating focus settings.' }
    });
  }
};
