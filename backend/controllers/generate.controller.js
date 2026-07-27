import { generateStudyMaterialFromGemini, AppError } from '../services/ai.service.js';

export const generateStudyMaterial = async (req, res, next) => {
  try {
    const { notes } = req.body || {};

    // 400 Bad Request Validation
    if (!notes || typeof notes !== 'string' || !notes.trim()) {
      throw new AppError('Field "notes" is required and must be a non-empty string.', 400);
    }

    const result = await generateStudyMaterialFromGemini(notes.trim());
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
