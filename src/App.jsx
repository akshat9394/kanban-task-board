import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

export default function App() {

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState("low");
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  }, [darkMode]);

  function addTask() {
    if (!title) return;

    const newTask = {
      id: Date.now().toString(),
      title,
      desc,
      status: "todo",
      priority
    };

    setTasks([...tasks, newTask]);
    setTitle("");
    setDesc("");
    setPriority("low");
  }

  function deleteTask(id) {
    setTasks(tasks.filter(task => task.id !== id));
  }

  function editTask(id) {
    const newTitle = prompt("Edit title");
    const newDesc = prompt("Edit description");

    setTasks(
      tasks.map(task =>
        task.id === id
          ? { ...task, title: newTitle, desc: newDesc }
          : task
      )
    );
  }

  function onDragEnd(result) {
    if (!result.destination) return;

    const id = result.draggableId;
    const newStatus = result.destination.droppableId;

    setTasks(
      tasks.map(task =>
        task.id === id
          ? { ...task, status: newStatus }
          : task
      )
    );
  }

const columns = [
  { key: "todo", title: "To Do" },
  { key: "progress", title: "In Progress" },
  { key: "done", title: "Done" }
];

  return (
    <div className="app">

      <h1>Kanban Task Board</h1>

      <div className="themeToggle">
        <span>☀️</span>

        <label className="switch">
          <input
            type="checkbox"
            checked={darkMode}
            onChange={() => setDarkMode(!darkMode)}
          />
          <span className="slider"></span>
        </label>

        <span>🌙</span>
      </div>

      <div className="taskInput">

        <input
          placeholder="Task Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          placeholder="Description"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <button onClick={addTask}>Add Task</button>

      </div>

      <DragDropContext onDragEnd={onDragEnd}>

        <div className="board">

          {columns.map(col => (

            <Droppable droppableId={col.key} key={col.key}>

              {(provided) => (

                <div
                  className="column"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >

                  <h2>{col.title}</h2>

                  {tasks
                    .filter(task => task.status === col.key)
                    .map((task, index) => (

                      <Draggable
                        draggableId={task.id}
                        index={index}
                        key={task.id}
                      >

                        {(provided) => (

                          <div
                            className="card"
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >

                            <span className={`priority ${task.priority}`}>
                              {task.priority.toUpperCase()}
                            </span>

                            <h4>{task.title}</h4>
                            <p>{task.desc}</p>

                            <button onClick={() => editTask(task.id)}>
                              Edit
                            </button>

                            <button onClick={() => deleteTask(task.id)}>
                              Delete
                            </button>

                          </div>

                        )}

                      </Draggable>

                    ))}

                  {provided.placeholder}

                </div>

              )}

            </Droppable>

          ))}

        </div>

      </DragDropContext>

    </div>
  );
}