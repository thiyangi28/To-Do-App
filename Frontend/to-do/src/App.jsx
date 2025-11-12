import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import axios from "axios";
// Ensure you have the Bootstrap Icons CDN in your public/index.html
// <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
import DatePicker from "react-datepicker"; // Import DatePicker component
import "react-datepicker/dist/react-datepicker.css"; // Import DatePicker styles
import { format, isBefore, isToday, addDays } from 'date-fns'; // For date handling

// Function to generate a random Bootstrap color class (primary, success, etc.)
const getRandomBootstrapColor = () => {
  const colors = ["primary", "success", "warning", "danger", "info", "secondary"];
  return colors[Math.floor(Math.random() * colors.length)];
};

function App() {
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState(addDays(new Date(), 7)); // Default due date 7 days from now
  const [todos, setTodos] = useState([]);
  const [inputColorClass, setInputColorClass] = useState(getRandomBootstrapColor()); // For input section background

  const API_BASE_URL = "http://localhost:8080/todos";

  useEffect(() => {
    loadTodos();
  }, []);

  // Effect to change input section color on an interval (optional, remove if distracting)
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     setInputColorClass(getRandomBootstrapColor());
  //   }, 10000); // Change color every 10 seconds
  //   return () => clearInterval(interval);
  // }, []);


  const loadTodos = async () => {
    try {
      const res = await axios.get(API_BASE_URL);
      // Map backend data to our frontend state structure, ensuring 'color' is set
      setTodos(res.data.map(todo => ({
        ...todo,
        dueDate: todo.dueDate ? new Date(todo.dueDate) : null, // Convert String to Date object
        color: getRandomBootstrapColor() // Assign a random color for each card
      })));
    } catch (err) {
      console.error("Error fetching todos:", err);
    }
  };

  const handleAddTodo = async () => {
    if (newTaskText.trim() === "") return;

    try {
      const newTodo = {
        task: newTaskText,
        completed: false,
        dueDate: newTaskDueDate ? format(newTaskDueDate, 'yyyy-MM-dd') : null // Format Date back to String for backend
      };
      const res = await axios.post(API_BASE_URL, newTodo);

      // Add the new task to state, assign a random color for the card
      setTodos([...todos, { ...res.data, dueDate: res.data.dueDate ? new Date(res.data.dueDate) : null, color: getRandomBootstrapColor() }]);
      setNewTaskText(""); // Clear input field
      setNewTaskDueDate(addDays(new Date(), 7)); // Reset due date
    } catch (err) {
      console.error("Error adding todo:", err);
    }
  };

  const handleDeleteTodo = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (err) {
      console.error("Error deleting todo:", err);
    }
  };

  const handleToggleComplete = async (id) => {
    try {
      const res = await axios.put(`${API_BASE_URL}/${id}/complete`);
      setTodos(todos.map(todo =>
        todo.id === id ? { ...todo, completed: res.data.completed } : todo
      ));
    } catch (err) {
      console.error("Error toggling completion:", err);
    }
  };

  const getCardClasses = (todo) => {
    let classes = `card text-white shadow-lg border-0 rounded-4 h-100 mb-3`; // Add mb-3 for spacing
    
    if (todo.completed) {
      classes += ` bg-success opacity-75`; // Faded green for completed
    } else if (todo.dueDate && (isToday(todo.dueDate) || isBefore(todo.dueDate, new Date()))) {
      // Check if due date is today or in the past (i.e., overdue or due today)
      classes += ` bg-danger`; // Red for overdue/due today
    } else if (todo.dueDate && isBefore(todo.dueDate, addDays(new Date(), 2))) {
      // Check if due date is within the next 2 days (i.e., almost done)
      classes += ` bg-warning`; // Yellow for almost due
    } else {
      classes += ` bg-${todo.color}`; // Use assigned random color
    }
    return classes;
  };

  return (
    <div className="bg-light min-vh-100 pb-5"> {/* Add pb-5 for bottom padding */}
      {/* Fixed Header Bar */}
      <div
        className={`bg-${inputColorClass} shadow-lg py-4 position-fixed top-0 start-0 w-100`} // Use inputColorClass here
        style={{ zIndex: 1000 }}
      >
        <div className="container">
          <h1 className="text-center text-white mb-4 fw-bold">My Awesome To-Do List</h1> {/* White title for colored background */}
          <div className="row justify-content-center">
            <div className="col-11 col-md-8 col-lg-6">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control form-control-lg rounded-start-pill border-0" // Removed default border
                  placeholder="What needs to be done?"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  onKeyPress={(e) => { if (e.key === 'Enter') handleAddTodo(); }}
                />
                <DatePicker
                  selected={newTaskDueDate}
                  onChange={(date) => setNewTaskDueDate(date)}
                  className="form-control form-control-lg text-center border-0" // Custom class for DatePicker
                  dateFormat="yyyy-MM-dd"
                  minDate={new Date()} // Can't select past dates
                  popperPlacement="bottom-end"
                  customInput={
                    <button className="btn btn-light btn-lg border-0 px-3 d-flex align-items-center justify-content-center">
                      <i className="bi bi-calendar-event me-2"></i> {newTaskDueDate ? format(newTaskDueDate, 'MMM dd') : 'Set Due Date'}
                    </button>
                  }
                />
                <button
                  className="btn btn-dark btn-lg rounded-end-pill px-4 fw-bold" // Darker button for contrast
                  onClick={handleAddTodo}
                >
                  <i className="bi bi-plus-lg me-1"></i> Add
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cards Section - Adjust top padding to avoid header overlap */}
      <div className="container pt-5 pb-5" style={{ marginTop: '220px' }}> {/* Increased margin for two input fields */}
        <div className="row justify-content-center"> {/* Removed g-3 to keep full width, using mb-3 on card */}
          {todos.length === 0 ? (
            <div className="col-12 text-center mt-5">
              <p className="text-muted fs-4">🎉 You're all caught up! Add a new task above.</p>
            </div>
          ) : (
            // Use col-12 for line-by-line display
            todos.map((todo) => (
              <div key={todo.id} className="col-12 col-md-8 col-lg-6"> {/* Full width column on small screens, wider on medium/large */}
                <div className={getCardClasses(todo)}>
                  <div className="card-body d-flex justify-content-between align-items-center py-3 px-4">
                    <div className="d-flex align-items-center flex-grow-1 me-3">
                      <input
                        className="form-check-input me-3 large-checkbox" // Added a custom class for styling
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => handleToggleComplete(todo.id)}
                        id={`todo-check-${todo.id}`}
                      />
                      <label
                        className={`form-check-label fs-5 flex-grow-1 ${todo.completed ? 'text-decoration-line-through opacity-75' : ''}`}
                        htmlFor={`todo-check-${todo.id}`}
                        style={{cursor: 'pointer'}}
                      >
                        {todo.task}
                        {todo.dueDate && (
                          <small className="d-block mt-1 opacity-75">
                            <i className="bi bi-calendar-event me-1"></i> Due: {format(todo.dueDate, 'MMM dd, yyyy')}
                          </small>
                        )}
                      </label>
                    </div>
                    <button
                      className={`btn btn-outline-light btn-sm rounded-pill flex-shrink-0`}
                      onClick={() => handleDeleteTodo(todo.id)}
                      title="Delete Task"
                    >
                      <i className="bi bi-trash-fill"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Custom CSS for large checkbox */}
      <style jsx>{`
        .large-checkbox {
          width: 1.5em;
          height: 1.5em;
          flex-shrink: 0;
        }
        .large-checkbox:checked {
            background-color: var(--bs-light); /* Or any color that contrasts with the card */
            border-color: var(--bs-light);
        }
      `}</style>
    </div>
  );
}

export default App;