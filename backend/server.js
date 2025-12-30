import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import ingredientRoutes from './routes/ingredients.js';
import mealHistoryRoutes from './routes/meal_history.js';
import suggestionRoutes from './routes/suggestions.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
app.use('/ingredients', ingredientRoutes);
app.use('/meal_history', mealHistoryRoutes);
app.use('/suggestions', suggestionRoutes);

app.get('/', (req, res) => {
    res.send('Ammi AI Dinner Assistant API');
});

// Start
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
