import { useState, useEffect } from "react";
import "./App.css";

type Member = {
  id: number;
  name: string;
  category: string;
};

type Task = {
  id: number;
  title: string;
  description: string;
  category: string;
  status: "new" | "doing" | "done";
  timestamp: string;
  assignedto?: string | null;
};
function App() {
  const [members, setMembers] = useState<Member[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  // Hämta alla medlemmar från backend
  useEffect(() => {
    fetch("http://localhost:3001/members")
      .then(res => res.json())
      .then(data => setMembers(data))
      .catch(err => console.error(err));
  }, []);

  // Hämta alla uppgifter från backend
  useEffect(() => {
    fetch("http://localhost:3001/assignments")
      .then(res => res.json())
      .then(data => setTasks(data))
      .catch(err => console.error(err));
  }, []);

  // Lägg till ny uppgift
  const addTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const title = (form.elements.namedItem("title") as HTMLInputElement).value;
    const description = (form.elements.namedItem("description") as HTMLInputElement).value;
    const category = (form.elements.namedItem("category") as HTMLSelectElement).value;

    fetch("http://localhost:3001/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, category })
    })
      .then(res => res.json())
      .then(newTask => setTasks([...tasks, newTask]));

    form.reset();
  };

  // Lägg till ny medlem
  const addMember = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = (form.elements.namedItem("memberName") as HTMLInputElement).value;
    const category = (form.elements.namedItem("memberCategory") as HTMLSelectElement).value;

    fetch("http://localhost:3001/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, category })
    })
      .then(res => res.json())
      .then(newMember => setMembers([...members, newMember]));

    form.reset();
  };

  // Uppdatera status 
  const updateTask = (taskId: number, status: Task["status"], assignedto?: string) => {
    fetch(`http://localhost:3001/assignments/${taskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, assignedto })
    })
      .then(res => res.json())
      .then(updated => {
        setTasks(tasks.map(t => (t.id === taskId ? updated : t)));
      });
  };

  // Radera en uppgift
  const deleteTask = (taskId: number) => {
    fetch(`http://localhost:3001/assignments/${taskId}`, { method: "DELETE" })
      .then(() => setTasks(tasks.filter(t => t.id !== taskId)));
  };

  // Rendera en kolumn med uppgifter baserat på status
  const renderColumn = (status: Task["status"]) => (
    <div className="column">
      <h2>{status.toUpperCase()}</h2>
      {tasks.filter(t => t.status === status).map(task => (
        <div key={task.id} className={`task-card ${task.category}`}>
          <h3>{task.title}</h3>
          <p>{task.description}</p>
          <p>Category: {task.category}</p>
          <p>Timestamp: {task.timestamp}</p>
          {task.assignedto && <p>Assigned to: {task.assignedto}</p>}

          {/* Tilldela medlem / starta uppgift */}
          {status === "new" && (
            <>
              <select id={`assign-${task.id}`}>
                <option value="">Select member</option>
                {members
                  .filter(m => m.category === task.category)
                  .map(m => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
              </select>
              <button onClick={() => {
                const sel = (document.getElementById(`assign-${task.id}`) as HTMLSelectElement).value;
                if (sel) updateTask(task.id, "doing", sel);
              }}>Assign / Start</button>
            </>
          )}

          {/* Markera uppgift som klar */}
          {status === "doing" && (
            <button onClick={() => updateTask(task.id, "done")}>Mark Done</button>
          )}

          {/* Radera uppgift */}
          <button onClick={() => deleteTask(task.id)}>Delete</button>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <h1>Scrum Board</h1>

      {/* Formulär för ny medlem */}
      <form onSubmit={addMember} className="add-member-form">
        <input name="memberName" placeholder="Member name" required />
        <select name="memberCategory" required>
          <option value="">Select category</option>
          <option value="UX">UX</option>
          <option value="frontend-dev">Frontend Dev</option>
          <option value="backend-dev">Backend Dev</option>
        </select>
        <button type="submit">Add Member</button>
      </form>

      {/* Formulär för ny uppgift */}
      <form onSubmit={addTask} className="add-task-form">
        <input name="title" placeholder="Title" required />
        <input name="description" placeholder="Description" required />
        <select name="category" required>
          <option value="">Select category</option>
          <option value="UX">UX</option>
          <option value="frontend-dev">Frontend Dev</option>
          <option value="backend-dev">Backend Dev</option>
        </select>
        <button type="submit">Add Task</button>
      </form>

      {/* Scrum board */}
      <div className="board">
        {renderColumn("new")}
        {renderColumn("doing")}
        {renderColumn("done")}
      </div>
    </div>
  );
}

export default App;

