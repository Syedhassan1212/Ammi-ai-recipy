import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Ingredient from '../models/Ingredient.js';
import MealHistory from '../models/MealHistory.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.get('/', async (req, res) => {
    try {
        // 1. Fetch Ingredients
        const allIngredients = await Ingredient.find();
        if (allIngredients.length === 0) {
            return res.json([]);
        }

        const today = new Date();
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(today.getDate() + 3);

        const expiring = allIngredients.filter(i => i.expiryDate <= threeDaysFromNow && i.expiryDate >= today);
        const others = allIngredients.filter(i => i.expiryDate > threeDaysFromNow);

        const expiringList = expiring.map(i => `${i.name} (${i.quantity}, expires in ${Math.ceil((new Date(i.expiryDate) - today) / (1000 * 60 * 60 * 24))} days)`).join(', ');
        const otherList = others.map(i => i.name).join(', ');

        // 2. Fetch Recent History (last 2 days)
        const twoDaysAgo = new Date();
        twoDaysAgo.setDate(today.getDate() - 2);

        const recentHistory = await MealHistory.find({ date: { $gte: twoDaysAgo } });
        const recentMeals = recentHistory.flatMap(h => h.meals).join(', ');
        const customRequest = req.query.customRequest || "";

        // 3. Construct Prompt
        const prompt = `
      You are a smart dinner assistant. I have these ingredients expiring soon: ${expiringList}.
      Other available ingredients: ${otherList}.
      
      Please suggest 2-3 recipes I can cook based on south asian cuisine and based on pakistan and india.
      
      USER SPECIAL REQUEST: ${customRequest || "None"}

      RULES:
      1. PRIORITIZE using the expiring ingredients.
      2. AVOID these meals cooked recently: ${recentMeals || 'None'}.
      3. Return ONLY valid JSON format. Do not use code blocks.
      
      Output Format (JSON Array):
      [
        {
          "title": "Recipe Name",
          "description": "Short description",
          "ingredients": ["1 cup rice", "200g chicken"],
          "instructions": ["Step 1", "Step 2"],
          "nutrition": { "calories": 500, "protein": 30, "carbs": 50, "fat": 15 },
          "scores": { "health": 8, "waste_saver": 10 },
          "match_reason": "Uses expiring Chicken"
        }
      ]
    `;

        // 4. Call Gemini
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up markdown code blocks if present
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        try {
            const json = JSON.parse(cleanText);
            res.json(json);
        } catch (parseError) {
            console.error("Failed to parse Gemini response:", text);
            res.status(500).json({ message: "Failed to generate suggestions", raw: text });
        }

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
});

export default router;
