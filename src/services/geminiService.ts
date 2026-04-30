import { GoogleGenAI } from "@google/genai";
import { AppState } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateInsights(state: AppState) {
  const prompt = `
    You are a personal life assistant for the "Global Dashboard" app.
    Based on the following user data (which is strictly private and for the user's own eyes), generate 4-6 bullet points of high-value insights.
    Focus on:
    - Financial trends (spending habits, income growth, savings projection).
    - Habit consistency (streaks, missed habits).
    - Debts (money to receive or pay).
    - Goal progress (probability of reaching goals, suggestions for improvement).
    - Task productivity.

    Keep it encouraging but professional. Use a mix of English and Urdu (transliterated or script is fine, but transliterated is often better for quick reading) as requested by the user.

    User Data:
    ${JSON.stringify({
      currentDay: new Date().toISOString().split('T')[0],
      incomeCount: state.income.length,
      expenseCount: state.expenses.length,
      totalIncome: state.income.reduce((acc, curr) => acc + curr.amount, 0),
      totalExpense: state.expenses.reduce((acc, curr) => acc + curr.amount, 0),
      debts: state.debts.map(d => ({ name: d.personName, type: d.type, remaining: d.amount - d.amountReturned })),
      habits: state.habits.map(h => ({ name: h.name, completionCount: Object.keys(h.checkIns).length })),
      pendingTasks: state.tasks.filter(t => !t.completed).length,
      goals: state.goals.map(g => ({ title: g.title, progress: g.currentAmount ? (g.currentAmount / (g.targetAmount || 1)) * 100 : 0 })),
    }, null, 2)}

    Output should be a concise markdown list.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "No insights available yet. Keep tracking your day!";
  } catch (error) {
    console.error("AI Insight Error:", error);
    return "Something went wrong while generating insights. Please try again later.";
  }
}
