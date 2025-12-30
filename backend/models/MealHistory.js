import mongoose from 'mongoose';

const mealHistorySchema = new mongoose.Schema({
    date: { type: Date, default: Date.now },
    meals: [{ type: String }] // Array of meal names
});

export default mongoose.model('MealHistory', mealHistorySchema);
