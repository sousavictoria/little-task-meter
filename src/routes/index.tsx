import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Pencil, Trash2, X, Plus, Cloud } from "lucide-react";
import { STORAGE_KEY, filterTasks, getStats, parseTasks, type Filter, type Task } from "../lib/tasks";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cloud Computing — Gerenciador de tarefas" },
      { name: "description", content: "Adicione, conclua, edite e exclua suas tarefas. Tudo salvo no seu navegador." },
      { property: "og:title", content: "Cloud Computing — Gerenciador de tarefas" },
      { property: "og:description", content: "Organize suas tarefas de forma simples, salvas no seu navegador." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "pending", label: "Pendentes" },
  { value: "done", label: "Concluídas" },
];

function Index() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setTasks(parseTasks(localStorage.getItem(STORAGE_KEY)));
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, loaded]);

  const stats = getStats(tasks);
  const visible = filterTasks(tasks, filter);

  function add(e: FormEvent) {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setTasks((p) => [{ id: crypto.randomUUID(), title: t, done: false, createdAt: Date.now() }, ...p]);
    setTitle("");
  }
  const toggle = (id: string) => setTasks((p) => p.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id: string) => setTasks((p) => p.filter((t) => t.id !== id));
  function saveEdit(id: string) {
    const t = draft.trim();
    if (t) setTasks((p) => p.map((x) => (x.id === id ? { ...x, title: t } : x)));
    setEditingId(null);
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 flex items-center gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm sm:size-14" aria-hidden>
            <Cloud className="size-6 sm:size-7" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">Cloud Computing</h1>
            <p className="mt-1 truncate font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground">
              {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
            </p>
          </div>
        </header>

        <section className="grid grid-cols-3 gap-3" aria-label="Indicadores">
          <Stat label="Pendentes" value={stats.pending} tone="primary" />
          <Stat label="Concluídas" value={stats.done} tone="success" />
          <Stat label="Progresso" value={`${stats.percent}%`} tone="muted" />
        </section>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div className="h-full bg-success transition-all duration-500" style={{ width: `${stats.percent}%` }} />
        </div>

        <div className="mt-8 rounded-xl border border-border bg-card p-3 shadow-xs">
        <form onSubmit={add} className="flex gap-2">
          <label htmlFor="new-task" className="sr-only">Nova tarefa</label>
          <input
            id="new-task"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="O que precisa ser feito?"
            maxLength={200}
            className="min-w-0 flex-1 rounded-lg border border-input bg-card px-4 py-3 text-foreground shadow-xs outline-hidden placeholder:text-muted-foreground focus:ring-3 focus:ring-ring/40"
          />
          <button
            type="submit"
            aria-label="Adicionar"
            disabled={!title.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
          >
            <Plus className="size-4" /> <span className="hidden sm:inline">Adicionar</span>
          </button>
        </form>

        <div className="mt-6 flex gap-1 rounded-lg bg-muted p-1" role="tablist">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              role="tab"
              aria-selected={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${filter === f.value ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        </div>

        <ul className="mt-4 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {!loaded ? null : visible.length === 0 ? (
            <li className="px-6 py-14 text-center text-muted-foreground">
              {tasks.length === 0 ? "Nenhuma tarefa ainda. Adicione a primeira acima." : filter === "done" ? "Nenhuma tarefa concluída." : "Tudo em dia! Nenhuma tarefa pendente."}
            </li>
          ) : (
            visible.map((t) => (
              <li key={t.id} className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
                <button
                  onClick={() => toggle(t.id)}
                  aria-label={t.done ? `Marcar "${t.title}" como pendente` : `Concluir "${t.title}"`}
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition ${t.done ? "border-success bg-success text-success-foreground" : "border-input hover:border-success"}`}
                >
                  {t.done && <Check className="size-3.5" strokeWidth={3} />}
                </button>
                {editingId === t.id ? (
                  <EditField value={draft} onChange={setDraft} onSave={() => saveEdit(t.id)} onCancel={() => setEditingId(null)} />
                ) : (
                  <span className={`min-w-0 break-words ${t.done ? "text-muted-foreground line-through" : "text-foreground"}`}>{t.title}</span>
                )}
                <div className="flex shrink-0 gap-1">
                  {editingId === t.id ? (
                    <>
                      <IconBtn label="Salvar" onClick={() => saveEdit(t.id)}><Check className="size-4" /></IconBtn>
                      <IconBtn label="Cancelar" onClick={() => setEditingId(null)}><X className="size-4" /></IconBtn>
                    </>
                  ) : (
                    <>
                      <IconBtn label={`Editar "${t.title}"`} onClick={() => { setEditingId(t.id); setDraft(t.title); }}><Pencil className="size-4" /></IconBtn>
                      <IconBtn label={`Excluir "${t.title}"`} danger onClick={() => remove(t.id)}><Trash2 className="size-4" /></IconBtn>
                    </>
                  )}
                </div>
              </li>
            ))
          )}
        </ul>
        {stats.done > 0 && (
          <div className="mt-3 text-right">
            <button onClick={() => setTasks((p) => p.filter((t) => !t.done))} className="text-sm text-muted-foreground underline-offset-4 hover:text-destructive hover:underline">
              Limpar concluídas
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

function Stat({ label, value, tone }: { label: string; value: number | string; tone: "primary" | "success" | "muted" }) {
  const color = tone === "primary" ? "text-primary" : tone === "success" ? "text-success" : "text-foreground";
  return (
    <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
      <p className={`font-display text-3xl font-semibold sm:text-4xl ${color}`}>{value}</p>
      <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{label}</p>
    </div>
  );
}

function IconBtn({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label}
      className={`rounded-md p-2 text-muted-foreground transition hover:bg-muted ${danger ? "hover:text-destructive" : "hover:text-foreground"}`}>
      {children}
    </button>
  );
}

function EditField({ value, onChange, onSave, onCancel }: { value: string; onChange: (v: string) => void; onSave: () => void; onCancel: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); ref.current?.select(); }, []);
  return (
    <input ref={ref} aria-label="Editar tarefa" value={value} maxLength={200} onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => { if (e.key === "Enter") onSave(); if (e.key === "Escape") onCancel(); }}
      className="min-w-0 rounded-md border border-input bg-background px-2 py-1 text-foreground outline-hidden focus:ring-3 focus:ring-ring/40" />
  );
}
