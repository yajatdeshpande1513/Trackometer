import "./styles.css";
import { useState, useEffect } from "react";
import { v4 as uuid } from "uuid";

// ----------------- START: Helper Functions & Data -----------------
const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// Helper function to get the date for a specific day name
const getFormattedDate = (dayName) => {
  const today = new Date();
  const todayIndex = today.getDay();
  
  // Find the index of the requested day name
  const dayIndex = DAYS_OF_WEEK.indexOf(dayName);
  
  // Calculate the difference in days
  let diff = dayIndex - todayIndex;
  
  // If the requested day is earlier in the week, assume it's next week (or keep it in current week)
  // For simplicity, we just calculate the difference and let JS handle the date
  
  // Create a new date object adjusted by the difference
  const targetDate = new Date(today.getTime());
  targetDate.setDate(today.getDate() + diff);

  // Format the date (e.g., October 29)
  const options = { month: "long", day: "numeric" };
  return targetDate.toLocaleDateString(undefined, options);
};

// Function to get just the weekday name for comparison (e.g., "Tuesday")
const getTodayWeekday = () => {
    // Note: new Date().getDay() returns a number (0 for Sunday, 6 for Saturday)
    return DAYS_OF_WEEK[new Date().getDay()]; 
};
// ----------------- END: Helper Functions & Data -----------------


// ----------------- DayContainer Component -----------------
const DayContainer = ({ dayName, isToday, todos, setTodos }) => {
  const [todo, setTodo] = useState("");

  const handleChange = (event) => {
    setTodo(event.target.value);
  };

  const handleAddSubmit = (event) => {
    event.preventDefault();
    if (!todo.trim()) return;

    // Task is assigned to the day of THIS specific container
    const updatedTodoList = [
      { todoText: todo, id: uuid(), isChecked: false, day: dayName },
      ...todos
    ];
    setTodos(updatedTodoList);
    setTodo("");
  };

  const handleTodoCheckBox = (todoId) => {
    const updatedTodoList = todos.map((item) =>
      item.id === todoId ? { ...item, isChecked: !item.isChecked } : item
    );
    setTodos(updatedTodoList);
  };

  // *** NEW FUNCTIONALITY ***
  const handleClearCompleted = () => {
    // Filter out all completed tasks for THIS specific day.
    const remainingTasks = todos.filter(item => 
        (item.day === dayName && !item.isChecked) || item.day !== dayName
    );
    setTodos(remainingTasks);
  };
  // *************************
  
  // Filter the global todos list to only show tasks relevant to this container's day
  const dailyTodos = todos.filter(item => item.day === dayName);
  
  const remainingTasks = dailyTodos.filter((item) => !item.isChecked).length;
  const completedTasks = dailyTodos.length - remainingTasks;
  
  // Get the formatted date (e.g., "October 29") for the header
  const formattedDate = getFormattedDate(dayName);

  return (
    <div className={`todo-app-container ${isToday ? "today-highlight" : ""}`}>
      {/* 1. APP HEADER */}
      <header className="app-header">
        <h1>{dayName}</h1> 
        <p>{formattedDate}</p> 
      </header>

      {/* 2. INPUT FORM */}
      <form className="add-todo-form" onSubmit={handleAddSubmit}>
        <input
          type="text"
          className="todo-input"
          value={todo}
          placeholder={`Add task for ${dayName}...`}
          onChange={handleChange}
        />
        <button type="submit" className="todo-add-btn">
          Add
        </button>
      </form>

      {/* 3. TASK LIST */}
      <div className="todo-list-container">
        <div className="list-header">
          <h2>Tasks</h2>
          <span className="task-counter">{remainingTasks} remaining</span>
        </div>

        <ul className="todo-list">
          {dailyTodos.length === 0 && (
            <li className="empty-state">
              <p>No tasks for {dayName}.</p>
            </li>
          )}

          {dailyTodos.map(({ todoText, id, isChecked }) => {
            const itemClass = `todo-item ${isChecked ? "completed" : "pending"}`;

            return (
              <li key={id} className={itemClass}>
                <label className="todo-label">
                  <input
                    type="checkbox"
                    className="todo-checkbox"
                    checked={isChecked}
                    onChange={() => handleTodoCheckBox(id)}
                  />
                  <span className="custom-checkbox"></span>
                  <span className="todo-text">{todoText}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 4. LIST FOOTER (NEW SECTION) */}
      {completedTasks > 0 && (
          <div className="list-footer">
              <button 
                  className="clear-completed-btn"
                  onClick={handleClearCompleted}
              >
                  Clear {completedTasks} Completed Tasks
              </button>
          </div>
      )}
    </div>
  );
};


// ----------------- Main App Component -----------------
export default function App() {
  
  const today = getTodayWeekday();

  const [todoList, setTodoList] = useState(() => {
    const savedTodos = localStorage.getItem("todos");
    return savedTodos ? JSON.parse(savedTodos) : [];
  });

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todoList));
  }, [todoList]);

  return (
    <div className="App-week-view">
      {DAYS_OF_WEEK.map((day) => (
        <DayContainer 
          key={day} 
          dayName={day}
          isToday={day === today}
          todos={todoList}
          setTodos={setTodoList}
        />
      ))}
    </div>
  );
}