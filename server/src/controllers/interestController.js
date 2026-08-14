import { getUserInterests, removeInterest } from '../models/interestModel.js';

export const getInterests = async (req, res) => {
  try {
    const userId = req.user.id;
    const interests = await getUserInterests(userId);
    return res.json({
      success: true,
      data: { interests }
    });
  } catch (error) {
    console.error('Get Interests Error:', error);
    return res.status(500).json({
      success: false,
      error: { message: 'Server error fetching user learning interests.' }
    });
  }
};

export const deleteInterest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await removeInterest(userId, id);

    const updatedInterests = await getUserInterests(userId);
    return res.json({
      success: true,
      data: {
        message: 'Interest removed successfully.',
        interests: updatedInterests
      }
    });
  } catch (error) {
    console.error('Delete Interest Error:', error);
    return res.status(500).json({
      success: false,
      error: { message: 'Server error deleting learning interest.' }
    });
  }
};
