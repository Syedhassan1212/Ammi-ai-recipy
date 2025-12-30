import express from 'express';
import Ingredient from '../models/Ingredient.js';

const router = express.Router();

// GET all ingredients, sorted by expiry
router.get('/', async (req, res) => {
    try {
        const ingredients = await Ingredient.find().sort({ expiryDate: 1 });
        res.json(ingredients);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET ingredients expiring in next 3 days
router.get('/expiring', async (req, res) => {
    try {
        const today = new Date();
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(today.getDate() + 3);

        const ingredients = await Ingredient.find({
            expiryDate: {
                $gte: today,
                $lte: threeDaysFromNow
            }
        }).sort({ expiryDate: 1 });

        res.json(ingredients);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST new ingredient
router.post('/', async (req, res) => {
    const ingredient = new Ingredient({
        name: req.body.name,
        quantity: req.body.quantity,
        expiryDate: req.body.expiryDate,
        calories: req.body.calories,
        protein: req.body.protein,
        carbs: req.body.carbs,
        fat: req.body.fat
    });

    try {
        const newIngredient = await ingredient.save();
        res.status(201).json(newIngredient);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE ingredient
router.delete('/:id', async (req, res) => {
    try {
        await Ingredient.findByIdAndDelete(req.params.id);
        res.json({ message: 'Deleted Ingredient' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
