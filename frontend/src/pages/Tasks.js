import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('General');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  async function loadTasks() {
    setLoading(true);
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (err) {
      alert("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function addTask() {
    if (!title) return;

    try {
      await api.post('/tasks', {
        title,
        priority,
        category,
        createdAt: new Date().toISOString(),
      });

      setTitle('');
      setPriority('Medium');
      setCategory('General');
      loadTasks();
    } catch (err) {
      alert("Error creating task");
    }
  }

  async function toggle(id, completed) {
    try {
      await api.put(`/tasks/${id}`, { completed: !completed });
      loadTasks();
    } catch (err) {
      alert("Error updating task");
    }
  }

  async function remove(id) {
    try {
      setRemovingId(id); // animation effect
      setTimeout(async () => {
        await api.delete(`/tasks/${id}`);
        loadTasks();
      }, 300);
    } catch (err) {
      alert("Error deleting task");
    }
  }

  const completedCount = tasks.filter(t => t.completed).length;

  const filtered = tasks.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
    if (sort === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
    if (sort === "completed") return b.completed - a.completed;
    if (sort === "pending") return a.completed - b.completed;
    return 0;
  });

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">
        Tasks ({completedCount} completed)
      </h3>

      <div className="search-sort-container">
        <input
          className="search-input"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="sort-dropdown"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="completed">Completed First</option>
          <option value="pending">Pending First</option>
        </select>
      </div>

      <div className="add-task-container">
        <input
          className="task-input"
          placeholder="Enter task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <select
          className="priority-dropdown"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        <select
          className="category-dropdown"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>General</option>
          <option>Work</option>
          <option>Personal</option>
          <option>Shopping</option>
        </select>

        <button className="add-btn" onClick={addTask}>
          Add
        </button>
      </div>

      {loading && <div className="loading">Loading tasks...</div>}

      <ul>
        {sorted.map((t) => (
          <li
            key={t.id}
            className={`task-card ${removingId === t.id ? "task-remove" : ""}`}
          >
            <div>
              <div className="task-title">{t.title}</div>
              <div className="status">
                {t.completed ? "Completed" : "Pending"} | Priority: {t.priority} | Category: {t.category} |
                {" "}
                {new Date(t.createdAt).toLocaleString()}
              </div>
            </div>

            <div>
              <button
                className="btn btn-green"
                onClick={() => toggle(t.id, t.completed)}
              >
                {t.completed ? "Undo" : "Done"}
              </button>

              <button
                className="btn btn-red"
                onClick={() => remove(t.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
