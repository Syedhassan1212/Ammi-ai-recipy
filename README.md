no# AI-Powered Kitchen Assistant

A smart kitchen assistant that helps manage your pantry, track meals, reduce food waste, and suggest AI-powered recipes.

---

## Features / Requirements

- **Ingredient Inventory**
  - Add, view, and search ingredients in pantry or fridge.
  - Track ingredient quantities.
  - Basic expiry date tracking and alerts.

- **Daily Meal Suggestions & Recipe Guidance**
  - Recommend daily meals based on available ingredients.
  - Optional step-by-step recipe instructions.
  - Avoid repeating recently cooked meals.

- **Leftover & Waste Alerts**
  - Track expiry dates of ingredients.
  - Notify users when items are near expiry.
  - Suggest meals to reduce food waste.

- **Dashboard & Analytics**
  - Summarize weekly meal trends.
  - Show most-cooked dishes.
  - Track ingredient usage and potential food waste.

- **AI Integration**
  - Generate recipe suggestions using AI.
  - Ensure meal recommendations are relevant and diverse.

  also responsive for all devices

---

## Extra Features Added

- **Ingredient Inventory Enhancements**
  - Expiry filter toggle to view only near-expiry items.
  - Interactive calendar picker for expiry date input.
  - Optional nutrition macros (Protein, Carbs, Fat) per ingredient.
  - Display nutrition info below each ingredient for quick reference.

- **AI & Meal Suggestions Enhancements**
  - “Special Requests” input (e.g., spicy, fancy meals).
  - Cuisine Lock: prioritize South Asian recipes.
  - Expiry-first ingredient logic to reduce waste.
  - Anti-repetition logic based on meal history.
  - Display reason why each recipe was suggested.

- **Gamification & Dashboard Enhancements**
  - Health and Waste Scores for each meal.
  - Color-coded nutrition tags (Calories, Protein, Carbs, Fat).
  - Dashboard metrics: Meals This Week, Pantry Count, Waste Risk %.
  - Hidden meal history leveraged for smarter AI suggestions.

---

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript  
- **Backend:** Node.js, Express , Mongoose
- **Database:** MongoDB  
- **AI Integration:** Google Gemini 2.5 Flash  

---

## How to Run
1. Clone the repository  
2. Install dependencies: `npm install`  
3. Run the server: `npm start`  
4. Open the frontend in your browser and start managing your kitchen!
