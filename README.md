# 💰 Personal Expense Tracker — Innovaxel Assessment

A high-performance, responsive Single-Page Application (SPA) built with React and Recharts to effortlessly track personal finances. 

## ✨ Features & Assessment Checklist

### Core Requirements
- [x] **Add Expenses:** Comprehensive form capturing Title, Amount, Category, Date, and Optional Notes.
- [x] **View Expenses:** Chronological, responsive card-based layout prioritizing recent transactions.
- [x] **Modify Data:** Full edit and delete capabilities tied to a unique ID system.
- [x] **Visual Summary:** Recharts-powered dashboard featuring category breakdowns (Donut/Bar charts) and a 6-month area trend.

### Bonus Features Implemented
- [x] **Advanced Filtering & Sorting:** Filter by date range, specific categories, or text search. Sort by date or amount.
- [x] **Strict Validation:** Form constraints prevent negative numbers, zero values, and empty required fields.
- [x] **Responsive Design:** Adaptive layout featuring a desktop sidebar and a mobile-optimized bottom navigation bar.
- [x] **Data Persistence:** Seamless local storage integration (no backend required).
- [x] **Smooth UI/UX:** Custom CSS animations, dynamic hover states, and animated number counters.
- [x] **Dark Mode:** Fully supported and persisted in local storage.
- [x] **Data Export:** Instantly export all financial data to a CSV file.

## 🚀 Quick Start

1. Clone the repository
2. Initialize a new React project: <br>
   `npm create vite@latest expense-tracker -- --template react`
3. Navigate into the directory: <br>
   `cd expense-tracker`
4. Install required dependencies: (Recharts for the visualizations) <br>
   `npm install recharts`
5. Start the development server: <br>
   `npm run dev`