import React, { useMemo, useState } from 'react';
import { Check, Clock, MessageSquare, Plus, Send, Trash2 } from 'lucide-react';
import { useGestio } from '../context/GestioContext';
import { TaskPriority } from '../types/gestio';
import { TeamAvatar } from '../components/ui/Avatar';
import { PriorityBadge } from '../components/ui/Badges';
import { ActionButton, EmptyState } from '../components/ui/States';

export const TachesPage: React.FC = () => {
  const {
    tasks,
    teamMembers,
    toggleTask,
    addTask,
    addTaskComment,
    deleteTask,
    setNewTaskModalOpen,
    openClientDetail,
    setSelectedDossierId,
    getMemberById,
  } = useGestio();

  const [tab, setTab] = useState<'all' | 'today' | 'overdue' | 'done'>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('ALL');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<TaskPriority>('Moyenne');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (tab === 'today' && !t.isToday) return false;
      if (tab === 'overdue' && (!t.overdue || t.completed)) return false;
      if (tab === 'done' && !t.completed) return false;
      if (assigneeFilter !== 'ALL' && t.assigneeId !== assigneeFilter) return false;
      return true;
    });
  }, [tasks, tab, assigneeFilter]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickTitle.trim().length < 2) return;
    addTask({
      title: quickTitle.trim(),
      priority: quickPriority,
      timeLabel: '16:00',
      dueDateLabel: "Aujourd'hui",
      refLabel: 'Bureau',
      assigneeId: 'camille',
      isToday: true,
    });
    setQuickTitle('');
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">Tâches</h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            Tout ce que l&apos;équipe doit traiter aujourd&apos;hui et cette semaine.
          </p>
        </div>

        <button
          onClick={() => setNewTaskModalOpen(true)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#0D7377] hover:bg-[#0A5D61] text-white text-sm font-semibold shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Ajouter une tâche
        </button>
      </div>

      <section className="gestio-card overflow-hidden">
        {/* Quick Add */}
        <form
          onSubmit={handleQuickAdd}
          className="p-4 sm:p-5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Ajouter vite une tâche… (ex. Rappeler Marc Lambert)"
            className="flex-1 h-11 px-4 rounded-xl bg-white border border-[#CBD5E1] text-base focus:outline-none focus:border-[#0D7377]"
          />
          <div className="flex items-center gap-2.5">
            <select
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as TaskPriority)}
              className="flex-1 sm:flex-none h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-sm font-medium"
            >
              <option value="Haute">Urgent</option>
              <option value="Moyenne">Normal</option>
              <option value="Basse">Faible</option>
            </select>
            <ActionButton
              type="submit"
              variant="secondary"
              disabled={quickTitle.trim().length < 2}
            >
              Ajouter
            </ActionButton>
          </div>
        </form>

        {/* Filters */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#F1F5F9] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="max-w-full overflow-x-auto no-scrollbar">
            <div className="inline-flex items-center p-1 rounded-2xl bg-[#EEF3F6] border border-[#E2E8F0]">
              {(
                [
                  ['all', 'Toutes'],
                  ['today', "Aujourd'hui"],
                  ['overdue', 'En retard'],
                  ['done', 'Terminées'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer ${
                    tab === key
                      ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="h-10 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-sm w-full md:w-auto"
          >
            <option value="ALL">Toute l&apos;équipe</option>
            {teamMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        {/* List — Floating Task Cards */}
        {filteredTasks.length > 0 ? (
          <div className="gestio-list-well p-3 sm:p-4 space-y-2.5">
            {filteredTasks.map((task) => {
              const member = getMemberById(task.assigneeId);
              const isExpanded = expandedTaskId === task.id;
              const accent = task.completed
                ? 'bg-[#059669]'
                : task.priority === 'Haute'
                  ? 'bg-[#DC2626]'
                  : task.priority === 'Moyenne'
                    ? 'bg-[#0D7377]'
                    : 'bg-[#94A3B8]';

              return (
                <div
                  key={task.id}
                  className="gestio-row-card relative overflow-hidden p-4 sm:px-5 group"
                >
                  <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${accent}`} />
                  <div className="pl-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-start gap-3 sm:gap-3.5 min-w-0">
                      <button
                        onClick={() => toggleTask(task.id)}
                        className={`mt-0.5 w-6 h-6 sm:w-5.5 sm:h-5.5 rounded-md border-2 flex items-center justify-center shrink-0 cursor-pointer ${
                          task.completed
                            ? 'bg-[#0D7377] border-[#0D7377] text-white'
                            : 'border-[#CBD5E1] hover:border-[#0D7377] bg-white'
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>
                      <div className="min-w-0">
                        <p
                          onClick={() => toggleTask(task.id)}
                          className={`text-base font-medium cursor-pointer ${
                            task.completed ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-xs sm:text-sm text-[#64748B]">
                          <span
                            className={`inline-flex items-center gap-1 ${
                              task.overdue && !task.completed
                                ? 'text-[#DC2626] font-semibold'
                                : ''
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            {task.overdue && !task.completed
                              ? `En retard · ${task.dueDateLabel}`
                              : `${task.dueDateLabel} à ${task.timeLabel}`}
                          </span>
                          <span>·</span>
                          <button
                            onClick={() => {
                              if (task.dossierId) setSelectedDossierId(task.dossierId);
                              else if (task.clientId) openClientDetail(task.clientId);
                            }}
                            className="font-medium text-[#0D7377] hover:underline cursor-pointer"
                          >
                            {task.refLabel}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3 pl-9 sm:pl-0 shrink-0">
                      <div className="flex items-center gap-2">
                        <PriorityBadge priority={task.priority} />
                        <TeamAvatar member={member} size="sm" />
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setExpandedTaskId(isExpanded ? null : task.id);
                            setCommentInput('');
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>{task.comments.length}</span>
                        </button>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="p-2 rounded-lg text-[#94A3B8] hover:text-[#DC2626] opacity-100 lg:opacity-0 lg:group-hover:opacity-100 cursor-pointer"
                          aria-label="Supprimer la tâche"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 ml-0 sm:ml-9 p-3.5 sm:p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                      {task.comments.map((c) => {
                        const author = getMemberById(c.authorId);
                        return (
                          <div key={c.id} className="text-sm flex items-start gap-2.5">
                            <TeamAvatar member={author} size="xs" />
                            <div>
                              <span className="font-semibold text-[#0F172A]">{author.name}</span>{' '}
                              <span className="text-xs text-[#64748B]">{c.dateLabel}</span>
                              <p className="text-[#334155] mt-0.5">{c.content}</p>
                            </div>
                          </div>
                        );
                      })}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!commentInput.trim()) return;
                          addTaskComment(task.id, commentInput);
                          setCommentInput('');
                        }}
                        className="flex gap-2"
                      >
                        <input
                          value={commentInput}
                          onChange={(e) => setCommentInput(e.target.value)}
                          placeholder="Écrire un commentaire…"
                          className="flex-1 h-10 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-sm"
                        />
                        <ActionButton
                          type="submit"
                          variant="secondary"
                          disabled={!commentInput.trim()}
                        >
                          <Send className="w-4 h-4" />
                        </ActionButton>
                      </form>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            illustration="check"
            title="Aucune tâche ici"
            description="Tout est terminé pour cette vue. Vous pouvez ajouter une nouvelle tâche si besoin."
            actionLabel="Ajouter une tâche"
            onAction={() => setNewTaskModalOpen(true)}
          />
        )}
      </section>
    </div>
  );
};
