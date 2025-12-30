import express from 'express';
import MealHistory from '../models/MealHistory.js';

const router = express.Router();

// GET meal history
router.get('/', async (req, res) => {
    try {
        const history = await MealHistory.find().sort({ date: -1 });
        res.json(history);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST to add meal history (e.g. "Cooked this today")
router.post('/', async (req, res) => {
    const { meals, date } = req.body;
    const history = new MealHistory({
        meals: meals, // expect array of strings
        date: date || Date.now()
    });

    try {
        const newHistory = await history.save();
        res.status(201).json(newHistory);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

export default router;
