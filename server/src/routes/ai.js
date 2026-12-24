import express from 'express';
import { analyzeComplaintText, generateChatbotReply } from '../services/aiService.js';

const router = express.Router();

router.post('/analyze', (req, res) => {
  try {
    const { title = '', description = '', existingComplaints = [] } = req.body || {};
    const result = analyzeComplaintText({ title, description, existingComplaints });
    return res.json(result);
  } catch (err) {
    console.error('AI analyze error:', err);
    return res.status(500).json({ error: 'Failed to analyze complaint text.' });
  }
});

router.post('/chat', (req, res) => {
  try {
    const { message = '', userComplaints = [] } = req.body || {};
    const result = generateChatbotReply({ message, userComplaints });
    return res.json(result);
  } catch (err) {
    console.error('AI chat error:', err);
    return res.status(500).json({ error: 'Chatbot failed to process message.' });
  }
});

export default router;
