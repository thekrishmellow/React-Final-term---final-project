import { useState, useEffect, useCallback } from 'react';
import { generateFlashcards } from '../api/models';

const MOCK_FLASHCARDS = [
  { id: 1, question: "What is this model's primary goal?", answer: "To push the boundaries of multimodal intelligence.", difficulty: "Beginner" },
  { id: 2, question: "How does it handle complex text?", answer: "Through advanced transformer blocks and native multimodality.", difficulty: "Intermediate" }
];

export const useFlashcards = (modelId, modelName) => {
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const loadFlashcards = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    setIsDemoMode(false);

    const cacheKey = `flashcards_${modelId}`;
    
    // Check Cache unless forceRefresh
    if (!forceRefresh) {
      const cachedData = localStorage.getItem(cacheKey);
      if (cachedData) {
        setFlashcards(JSON.parse(cachedData));
        setLoading(false);
        return;
      }
    }

    try {
      const data = await generateFlashcards(modelName || modelId);
      const cardsWithIds = data.map((c, i) => ({ ...c, id: `ai-${i}` }));
      setFlashcards(cardsWithIds);
      localStorage.setItem(cacheKey, JSON.stringify(cardsWithIds));
      setLoading(false);
    } catch (err) {
      if (err.message === "GEMINI_API_KEY_MISSING") {
        setIsDemoMode(true);
        setFlashcards(MOCK_FLASHCARDS);
      } else {
        setError("Failed to generate AI flashcards. Using demo mode.");
        setIsDemoMode(true);
        setFlashcards(MOCK_FLASHCARDS);
      }
      setLoading(false);
    }
  }, [modelId, modelName]);

  useEffect(() => {
    loadFlashcards();
  }, [loadFlashcards]);

  const refresh = () => loadFlashcards(true);

  return { flashcards, loading, error, isDemoMode, refresh };
};
