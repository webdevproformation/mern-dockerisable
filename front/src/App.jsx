import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || '/api';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [titre, setTitre] = useState('');

  const charger = () => fetch(`${API}/todos`).then(r => r.json()).then(setTodos);
  useEffect(() => { charger(); }, []);

  const ajouter = async e => {
    e.preventDefault();
    await fetch(`${API}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titre })
    });
    setTitre('');
    charger();
  };

  const basculer = async t => {
    await fetch(`${API}/todos/${t._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fait: !t.fait })
    });
    charger();
  };

  const supprimer = async id => {
    await fetch(`${API}/todos/${id}`, { method: 'DELETE' });
    charger();
  };

  return (
    <main style={{ fontFamily: 'sans-serif', maxWidth: 600, margin: '2rem auto' }}>
      <h1>Todo dockerisée 🐳</h1>
      <form onSubmit={ajouter}>
        <input value={titre} onChange={e => setTitre(e.target.value)} placeholder="Nouvelle tâche" />
        <button>Ajouter</button>
      </form>
      <ul>
        {todos.map(t => (
          <li key={t._id}>
            <input type="checkbox" checked={t.fait} onChange={() => basculer(t)} />
            <span style={{ textDecoration: t.fait ? 'line-through' : 'none' }}>{t.titre}</span>
            <button onClick={() => supprimer(t._id)}>✕</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
