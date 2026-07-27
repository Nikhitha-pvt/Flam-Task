import express from 'express';
import { generateStudyMaterial } from '../controllers/generate.controller.js';

const router = express.Router();

// POST /api/generate
router.post('/generate', generateStudyMaterial);

export default router;
