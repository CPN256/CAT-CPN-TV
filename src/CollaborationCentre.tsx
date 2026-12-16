import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, ClipboardList, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import StaffAnnouncements from './StaffAnnouncements';

type Role = 'admin' | 'editor' | 'producer' | 'presenter';
type Task = { _id: string; title: string; details: string; category: string; priority: 'low' | 'normal' | 'high'; status: 'todo' | 'in_progress' | 'done'; assignedToEmail: string; dueAt?: string | null; createdByEmail: string; createdAt: string };
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(API + path, { ...options, credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Could not complete the request.');
  return data;
}
const field = { width: '100%', padding: 11, border: '1px solid #d1d5db', borderRadius: 8, boxSizing: 'border-box' as const, background: '#fff', color: '#111827', font: 'inherit' };
const label = { display: 'grid', gap: 5, fontSize: 12, fontWeight: 700 as const, color: '#4b5563' };
export default function CollaborationCentre() {
  const [role, setRole] = useState<Role | null>(null);
  const [email, setEmail] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [category, setCategory] = useState('Production');
  const [priority, setPriority] = useState<Task['priority']>('normal');
  const [assignedToEmail, setAssignedToEmail] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadTasks() { const data = await request('/api/admin/tasks'); setTasks(data.items || []); }
  useEffect(() => {
    request('/api/auth/me').then(data => {
      const currentRole = data.user?.role;
      if (!['admin', 'editor', 'producer', 'presenter'].includes(currentRole)) throw new Error('Your staff role does not have access to this workspace.');
      setRole(currentRole); setEmail(String(data.user?.email || '').toLowerCase());
      return loadTasks();
    }).catch(e => setError(e instanceof Error ? e.message : 'Sign in required.'));
  }, []);

  const canCreate = role !== null && ['admin', 'editor', 'producer'].includes(role);
  const counts = useMemo(() => ({ todo: tasks.filter(t => t.status === 'todo').length, progress: tasks.filter(t => t.status === 'in_progress').length, done: tasks.filter(t => t.status === 'done').length }), [tasks]);
  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/admin/tasks', { method: 'POST', body: JSON.stringify({ title, details, category, priority, assignedToEmail: assignedToEmail.trim().toLowerCase(), dueAt: dueAt ? new Date(dueAt).toISOString() : null }) });
      setTitle(''); setDetails(''); setAssignedToEmail(''); setDueAt(''); setPriority('normal'); await loadTasks(); setNotice('Task added to the shared team board.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not create task.'); } finally { setBusy(false); }
  }
  async function changeStatus(task: Task, status: Task['status']) {
    setError(''); try { await request('/api/admin/tasks/' + task._id, { method: 'PATCH', body: JSON.stringify({ status }) }); await loadTasks(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not update task.'); }
  }
  async function removeTask(task: Task) {
    if (!window.confirm('Delete this team task?')) return;
    try { await request('/api/admin/tasks/' + task._id, { method: 'DELETE' }); await loadTasks(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not delete task.'); }
  }

  if (!role) return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f3f4f6', color: '#111827' }}><section style={{ padding: 26, borderRadius: 14, background: '#fff', maxWidth: 430 }}><ShieldCheck size={30}/><h1>Staff collaboration</h1><p>{error || 'Checking staff access…'}</p><a href="/admin">Open station sign-in</a></section></main>;
  return <main style={{ minHeight: '100vh', padding: '24px clamp(14px,3vw,42px)', background: '#f3f4f6', color: '#111827', fontFamily: 'Arial,sans-serif' }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 22 }}><div><a href="/admin" style={{ color: '#555', textDecoration: 'none', fontSize: 13 }}><ArrowLeft size={14} style={{ verticalAlign: 'middle' }}/> Station control</a><h1 style={{ margin: '10px 0 4px', fontSize: 30 }}>Staff Collaboration Centre</h1><p style={{ margin: 0, color: '#6b7280' }}>Internal updates and shared production tasks.</p></div><button onClick={() => loadTasks().catch(e => setError(e.message))} style={{ padding: 11, borderRadius: 8, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}><RefreshCw size={15} style={{ verticalAlign: 'middle' }}/> Refresh tasks</button></header>
    {error && <p role="alert" style={{ padding: 12, background: '#fee2e2', borderRadius: 8 }}>{error}</p>}{notice && <p role="status" style={{ padding: 12, background: '#dcfce7', borderRadius: 8 }}>{notice}</p>}
    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12, marginBottom: 20 }}>
      <div style={{ background: '#fff', padding: 16, borderRadius: 12 }}><ClipboardList size={18}/><div style={{ color: '#6b7280', fontSize: 12, marginTop: 7 }}>TO DO</div><b style={{ fontSize: 27 }}>{counts.todo}</b></div>
      <div style={{ background: '#fff', padding: 16, borderRadius: 12 }}><Users size={18}/><div style={{ color: '#6b7280', fontSize: 12, marginTop: 7 }}>IN PROGRESS</div><b style={{ fontSize: 27 }}>{counts.progress}</b></div>
      <div style={{ background: '#fff', padding: 16, borderRadius: 12 }}><CheckCircle2 size={18}/><div style={{ color: '#6b7280', fontSize: 12, marginTop: 7 }}>COMPLETED</div><b style={{ fontSize: 27 }}>{counts.done}</b></div>
    </section>
    {canCreate && <form onSubmit={createTask} style={{ background: '#fff', padding: 18, borderRadius: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12, marginBottom: 20 }}>
      <h2 style={{ gridColumn: '1/-1', margin: 0, fontSize: 18 }}>Create a team task</h2>
      <label style={label}>Task title<input style={field} value={title} onChange={e => setTitle(e.target.value)} required minLength={3} maxLength={140} placeholder="e.g. Prepare evening bulletin"/></label>
      <label style={label}>Department<select style={field} value={category} onChange={e => setCategory(e.target.value)}>{['Newsroom','Broadcast','Graphics','Production','Administration','Other'].map(v => <option key={v}>{v}</option>)}</select></label>
      <label style={label}>Priority<select style={field} value={priority} onChange={e => setPriority(e.target.value as Task['priority'])}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label>
      <label style={label}>Assign to staff email<input style={field} type="email" value={assignedToEmail} onChange={e => setAssignedToEmail(e.target.value)} placeholder="staff@station.example"/></label>
      <label style={label}>Due date<input style={field} type="datetime-local" value={dueAt} onChange={e => setDueAt(e.target.value)}/></label>
      <label style={{ ...label, gridColumn: '1/-1' }}>Instructions<textarea style={field} rows={2} value={details} onChange={e => setDetails(e.target.value)} maxLength={1200}/></label>
      <button disabled={busy} style={{ gridColumn: '1/-1', justifySelf: 'start', padding: '11px 16px', border: 0, borderRadius: 8, background: '#111827', color: '#fff', cursor: 'pointer' }}>{busy ? 'Saving…' : 'Create shared task'}</button>
    </form>}
    <section style={{ background: '#fff', padding: 18, borderRadius: 14, marginBottom: 20 }}><h2 style={{ marginTop: 0, fontSize: 19 }}>Team task board</h2><div style={{ display: 'grid', gap: 10 }}>
      {tasks.map(task => <article key={task._id} style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 14, display: 'grid', gap: 9 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}><div><b>{task.title}</b><div style={{ color: '#6b7280', fontSize: 12, marginTop: 4 }}>{task.category} · {task.priority.toUpperCase()} priority</div></div>{canCreate && <button onClick={() => removeTask(task)} style={{ border: '1px solid #fecaca', background: '#fff', color: '#991b1b', borderRadius: 7, padding: '6px 9px' }}>Delete</button>}</div>
        {task.details && <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{task.details}</p>}
        <div style={{ color: '#6b7280', fontSize: 12 }}>Assigned to: {task.assignedToEmail || 'Not assigned'} · Due: {task.dueAt ? new Date(task.dueAt).toLocaleString() : 'Not set'}</div>
        <label style={{ ...label, maxWidth: 220 }}>Task status<select style={field} value={task.status} onChange={e => changeStatus(task,e.target.value as Task['status'])} disabled={!canCreate && task.assignedToEmail !== email}><option value="todo">To do</option><option value="in_progress">In progress</option><option value="done">Completed</option></select></label>
      </article>)}
      {!tasks.length && <p style={{ color: '#6b7280' }}>No team tasks have been created yet.</p>}
    </div></section>
    <StaffAnnouncements staffRole={role}/ >
    <p style={{ fontSize: 12, color: '#6b7280', marginTop: 16 }}>Private staff workspace. Task access is controlled by staff sign-in; assigned staff can update the status of their own tasks.</p>
  </main>;
}
