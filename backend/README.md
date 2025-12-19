# BudgetMate Backend

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Make sure MongoDB Compass is running on localhost:27017

3. Start the server:
```bash
npm run dev
```

## API Endpoints

### Expenses
- GET `/api/expenses` - Get all expenses
- POST `/api/expenses` - Create new expense
- DELETE `/api/expenses/:id` - Delete expense

### Budget
- GET `/api/budget` - Get current budget
- POST `/api/budget` - Set budget (income & currency)

Server runs on http://localhost:5000