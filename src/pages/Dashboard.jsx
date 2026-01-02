import { stringify } from "postcss";
import React from "react";
import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
    const [editId, setEditId]=useState(null)

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("expenses")) || [];
    setExpenses(saved);
  }, []);

function saveExpenses(data){
    setExpenses(data)
    localStorage.setItem("expenses", JSON.stringify(data))
}

  function addExpense() {
    if (!title || !amount) return
    
    if(editId){
        const updated=expenses.map(e=>
            e.id===editId ? {...e, title, amount:Number(amount), category} :e
        )
        saveExpenses(updated)
        setEditId(null)
    } else {
        const newExpense={
        id: Date.now(),
      title,
      amount: Number(amount),
      category,
      date: new Date().toISOString()
    }
    saveExpenses([newExpense, ...expenses])
}
setTitle("")
setAmount("")
}

function deleteExpense(id){
    saveExpenses(expenses.filter(e=>e.id !==id))
}

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const month = new Date().getMonth();
  const monthly = expenses.filter(e => new Date(e.date).getMonth() === month);
  const monthlyTotal = monthly.reduce((sum, e) => sum + e.amount, 0);

  const categories = {};
  expenses.forEach(e => {
    categories[e.category] = (categories[e.category] || 0) + e.amount;
  });

  const topCategory =
    Object.keys(categories).sort((a, b) => categories[b] - categories[a])[0] || "-";

  const monthlyData = monthly.map(e => ({
    name: new Date(e.date).getDate(),
    amount: e.amount
  }))

  const categoryData=Object.keys(categories).map(cat=>({
    name:cat,
    value: categories[cat]
  }))

  const colors = ["#3b82f6", "#22c55e", "#f97316", "#ef4444"];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Expense Tracker Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow">Total: Rs.{total}</div>
        <div className="bg-white p-4 rounded-xl shadow">
          This Month : Rs.{monthlyTotal}
        </div>
        <div className="bg-white p-4 rounded-xl shadow">
          Top Category: {topCategory}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-4 rounded-xl shadow h-80">
          <h2 className="mb-2 font-semibold">Monthly Expenses</h2>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-4 rounded-xl shadow h-80">
          <h2 className="mb-2 font-semibold">Category Breakdown</h2>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
              >
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow mb-6">
        <h2 className="font-semibold mb-2">Add Expense</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            className="border p-2 rounded"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <input
            className="border p-2 rounded"
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <select
            className="border p-2 rounded"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Food</option>
            <option>Transport</option>
            <option>Shopping</option>
            <option>Bills</option>
          </select>

          <button
            onClick={addExpense}
            className="bg-blue-500 text-white rounded p-2">
            {editId ? "Updated" : "Add"}
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <table className="w-full">
          <thead className="border-b">
            <tr className="border-b">
              <th>Title</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((exp) => (
              <tr key={exp.id} className="text-center border-b">
                <td>{exp.title}</td>
                <td>Rs.{exp.amount}</td>
                <td>{exp.category}</td>
                <td>{new Date(exp.date).toLocaleDateString()}</td>
                <td>
                    <button
                        onClick={()=>{
                            setEditId(exp.id)
                            setTitle(exp.title)
                            setAmount(exp.amount)
                            setCategory(exp.category)
                        }}
                        className="text-blue-500 mr-3">
                            Edit
                        </button>
                        <button onClick={()=> deleteExpense(exp.id)}
                        className="text-red-500">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
