import { useState, useEffect } from 'react'
import './App.css'
import Auth from './components/Auth'

function App() {
  const [user, setUser] = useState(null)
  const [income, setIncome] = useState('')

  const saveIncome = async (newIncome) => {
    try {
      const response = await fetch('http://localhost:5000/api/budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          income: parseFloat(newIncome),
          currency,
          userId: user.userId
        })
      })
      if (response.ok) {
        setIncome(newIncome)
      }
    } catch (error) {
      console.error('Error saving budget:', error)
    }
  }
  const [expenses, setExpenses] = useState([])
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expenseCategory, setExpenseCategory] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [activeTab, setActiveTab] = useState('overview')

  const currencies = {
    USD: { symbol: '$', name: 'US Dollar' },
    EUR: { symbol: '€', name: 'Euro' },
    GBP: { symbol: '£', name: 'British Pound' },
    JPY: { symbol: '¥', name: 'Japanese Yen' },
    INR: { symbol: '₹', name: 'Indian Rupee' },
    CAD: { symbol: 'C$', name: 'Canadian Dollar' }
  }

  const addExpense = async (e) => {
    e.preventDefault()
    if (expenseAmount && expenseCategory) {
      try {
        const response = await fetch('http://localhost:5000/api/expenses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: parseFloat(expenseAmount),
            category: expenseCategory,
            userId: user.userId
          })
        })
        if (response.ok) {
          loadExpenses()
          setExpenseAmount('')
          setExpenseCategory('')
        }
      } catch (error) {
        console.error('Error adding expense:', error)
      }
    }
  }

  const deleteExpense = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/expenses/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        loadExpenses()
      }
    } catch (error) {
      console.error('Error deleting expense:', error)
    }
  }

  const loadExpenses = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/expenses?userId=${user.userId}&role=${user.role}`)
      const data = await response.json()
      setExpenses(data)
    } catch (error) {
      console.error('Error loading expenses:', error)
    }
  }

  const loadBudget = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/budget?userId=${user.userId}`)
      const data = await response.json()
      if (data.income) {
        setIncome(data.income.toString())
        setCurrency(data.currency || 'USD')
      }
    } catch (error) {
      console.error('Error loading budget:', error)
    }
  }

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const remaining = parseFloat(income || 0) - totalExpenses
  const budgetPercentage = income ? (totalExpenses / parseFloat(income)) * 100 : 0

  const getCategoryTotals = () => {
    const categoryTotals = {}
    expenses.forEach(expense => {
      categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount
    })
    return Object.entries(categoryTotals).map(([category, total]) => ({ category, total }))
  }

  useEffect(() => {
    if (user) {
      loadExpenses()
      loadBudget()
    }
  }, [user])

  if (!user) {
    return <Auth onLogin={setUser} />
  }

  return (
    <div className="budget-mate">
      <div className="header">
        <h1>BudgetMate - {user.role === 'admin' ? 'Admin Dashboard' : 'Expense Tracker'}</h1>
        <div>
          <span>Welcome, {user.name} ({user.role})</span>
          <button onClick={() => setUser(null)} className="logout-btn">Logout</button>
        </div>
      </div>
      
      <div className="currency-section">
        <label>Currency: </label>
        <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
          {Object.entries(currencies).map(([code, info]) => (
            <option key={code} value={code}>{info.symbol} {info.name}</option>
          ))}
        </select>
      </div>

      <div className="tabs">
        <button 
          className={activeTab === 'overview' ? 'active' : ''}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={activeTab === 'planning' ? 'active' : ''}
          onClick={() => setActiveTab('planning')}
        >
          Monthly Planning
        </button>
      </div>

      {activeTab === 'overview' && (
        <div>
          <div className="income-section">
            <h2>Monthly Income</h2>
            <input
              type="number"
              placeholder="Enter monthly income"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              onBlur={(e) => e.target.value && saveIncome(e.target.value)}
            />
          </div>

          <div className="expense-section">
            <h2>Add Expense</h2>
            <form onSubmit={addExpense}>
              <input
                type="number"
                placeholder="Amount"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                step="0.01"
              />
              <input
                type="text"
                placeholder="Category"
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
              />
              <button type="submit">Add Expense</button>
            </form>
          </div>

          <div className="summary">
            <h2>Budget Summary</h2>
            <p>Income: {currencies[currency].symbol}{parseFloat(income || 0).toFixed(2)}</p>
            <p>Total Expenses: {currencies[currency].symbol}{totalExpenses.toFixed(2)}</p>
            <p className={remaining >= 0 ? 'positive' : 'negative'}>
              Remaining: {currencies[currency].symbol}{remaining.toFixed(2)}
            </p>
            {income && (
              <p>Budget Used: {budgetPercentage.toFixed(1)}%</p>
            )}
          </div>

          <div className="expenses-list">
            <h2>Recent Expenses ({expenses.length})</h2>
            {expenses.length === 0 ? (
              <p>No expenses added yet</p>
            ) : (
              expenses.slice(-5).map((expense) => (
                <div key={expense._id} className="expense-item">
                  <span>
                    {user.role === 'admin' && expense.userId && (
                      <strong>{expense.userId.name}: </strong>
                    )}
                    {expense.category}: {currencies[currency].symbol}{expense.amount.toFixed(2)}
                  </span>
                  <button onClick={() => deleteExpense(expense._id)} className="delete-btn">Delete</button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'planning' && (
        <div className="planning-section">
          <h2>Monthly Expense Planning</h2>
          
          <div className="planning-summary">
            <p>Total Income: {currencies[currency].symbol}{parseFloat(income || 0).toFixed(2)}</p>
            <p>Total Expenses: {currencies[currency].symbol}{totalExpenses.toFixed(2)}</p>
            <p className={remaining >= 0 ? 'positive' : 'negative'}>
              Budget Status: {remaining >= 0 ? 'Under Budget' : 'Over Budget'}
            </p>
          </div>

          <div className="expenses-table">
            <h3>All Expenses</h3>
            {expenses.length === 0 ? (
              <p>No expenses recorded yet</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((expense) => (
                    <tr key={expense._id}>
                      <td>{new Date(expense.date).toLocaleDateString()}</td>
                      <td>
                        {user.role === 'admin' && expense.userId && (
                          <span><strong>{expense.userId.name}</strong><br/></span>
                        )}
                        {expense.category}
                      </td>
                      <td>{currencies[currency].symbol}{expense.amount.toFixed(2)}</td>
                      <td>
                        <button onClick={() => deleteExpense(expense._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="category-breakdown">
            <h3>Category Breakdown</h3>
            {getCategoryTotals().map(({ category, total }) => (
              <div key={category} className="category-item">
                <span>{category}: {currencies[currency].symbol}{total.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
