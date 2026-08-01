import React, { useState } from 'react';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem("users")) || {});
  const [form, setForm] = useState({ username: "", password: "" });
  const [tasks, setTasks] = useState([]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const register = () => {
    if (users[form.username]) {
      alert("User already exists");
      return;
    }
    const updatedUsers = { ...users, [form.username]: { password: form.password, tasks: [] } };
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    alert("Registration successful! Please login.");
  };

  const login = () => {
    if (users[form.username] && users[form.username].password === form.password) {
      setUser(form.username);
      setTasks(users[form.username].tasks);
    } else {
      alert("Invalid credentials");
    }
  };

  const logout = () => {
    setUser(null);
    setTasks([]);
  };

  const addTask = (taskName, dateTime) => {
    const newTask = { id: Date.now(), name: taskName, dateTime, completed: false };
    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);

    const updatedUsers = {
      ...users,
      [user]: { ...users[user], tasks: updatedTasks }
    };
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
  };

  return (
    <div className="App">
      {!user ? (
        <div className="auth-box">
          <h2>Login / Register</h2>
          <input type="text" name="username" placeholder="Username" value={form.username} onChange={handleChange} />
          <input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} />
          <div className="auth-actions">
            <button onClick={login}>Login</button>
            <button onClick={register}>Register</button>
          </div>
        </div>
      ) : (
        <div>
          <h1>📅 {user}'s Task List</h1>
          <button className="logout-btn" onClick={logout}>Logout</button>
          <TaskForm addTask={addTask} />
          <TaskList tasks={tasks} setTasks={setTasks} user={user} users={users} setUsers={setUsers} />
        </div>
      )}
    </div>
  );
}

function TaskForm({ addTask }) {
  const [taskName, setTaskName] = useState("");
  const [dateTime, setDateTime] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!taskName || !dateTime) return;
    addTask(taskName, dateTime);
    setTaskName("");
    setDateTime("");
  };

  return (
    <form onSubmit={handleSubmit} className="task-form">
      <input type="text" placeholder="Task name" value={taskName} onChange={(e) => setTaskName(e.target.value)} />
      <input type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} />
      <button type="submit">Add Task</button>
    </form>
  );
}

function TaskList({ tasks, setTasks, user, users, setUsers }) {
  const toggleComplete = (id) => {
    const updatedTasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updatedTasks);
    const updatedUsers = { ...users, [user]: { ...users[user], tasks: updatedTasks } };
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
  };

  const deleteTask = (id) => {
    const updatedTasks = tasks.filter(t => t.id !== id);
    setTasks(updatedTasks);
    const updatedUsers = { ...users, [user]: { ...users[user], tasks: updatedTasks } };
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
  };

  return (
    <ul className="task-list">
      {tasks.map(task => (
        <li key={task.id} className={task.completed ? "completed" : ""}>
          <div className="task-info">
            <strong>{task.name}</strong>
            <small>{new Date(task.dateTime).toLocaleString()}</small>
          </div>
          <div className="task-actions">
            <button onClick={() => toggleComplete(task.id)}>
              {task.completed ? "Undo" : "Done"}
            </button>
            <button className="delete-btn" onClick={() => deleteTask(task.id)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default App;
