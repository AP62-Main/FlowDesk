import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import useProjectStore from '../../stores/projectStore';
import Badge from '../ui/Badge';
import { formatCurrency, formatDate } from '../../utils/format';
import { useState } from 'react';

const COLUMNS = [
  { id: 'lead', title: 'Lead', color: 'border-primary/30' },
  { id: 'active', title: 'Active', color: 'border-accent/30' },
  { id: 'paused', title: 'Paused', color: 'border-accent-orange/30' },
  { id: 'completed', title: 'Completed', color: 'border-accent-green/30' },
];

function ProjectCard({ project, onClick }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: project._id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className="glass-card p-4 cursor-grab active:cursor-grabbing hover:border-white/20 transition-all"
    >
      <h4 className="font-medium text-sm text-text-primary mb-2">{project.title}</h4>
      <p className="text-xs text-text-muted mb-3">{project.client?.name}</p>
      <div className="flex items-center justify-between">
        <span className="text-xs text-accent-green">{formatCurrency(project.budget)}</span>
        {project.deadline && <span className="text-xs text-text-muted">{formatDate(project.deadline)}</span>}
      </div>
      <div className="mt-3 h-1.5 bg-surface-100 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-primary rounded-full" style={{ width: `${project.progress || 0}%` }} />
      </div>
    </div>
  );
}

function KanbanColumn({ column, projects, onCardClick }) {
  return (
    <div className={`flex-shrink-0 w-72 glass-card p-3 border-t-2 ${column.color}`}>
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-sm font-semibold text-text-primary">{column.title}</h3>
        <span className="text-xs text-text-muted bg-surface-100 px-2 py-0.5 rounded-full">{projects.length}</span>
      </div>
      <SortableContext items={projects.map((p) => p._id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3 min-h-[200px]">
          {projects.map((p) => (
            <ProjectCard key={p._id} project={p} onClick={() => onCardClick(p._id)} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

export default function KanbanBoard({ projects, onReorder }) {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const getColumnProjects = (status) => projects.filter((p) => p.status === status).sort((a, b) => a.kanbanOrder - b.kanbanOrder);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;

    const projectId = active.id;
    const project = projects.find((p) => p._id === projectId);
    if (!project) return;

    let newStatus = project.status;
    if (COLUMNS.some((c) => c.id === over.id)) {
      newStatus = over.id;
    } else {
      const overProject = projects.find((p) => p._id === over.id);
      if (overProject) newStatus = overProject.status;
    }

    if (newStatus !== project.status) {
      onReorder([{ id: projectId, status: newStatus, kanbanOrder: 0 }]);
    }
  };

  const activeProject = projects.find((p) => p._id === activeId);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={(e) => setActiveId(e.active.id)}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            projects={getColumnProjects(col.id)}
            onCardClick={(id) => navigate(`/projects/${id}`)}
          />
        ))}
      </div>
      <DragOverlay>
        {activeProject && (
          <div className="glass-card p-4 w-72 opacity-90 rotate-2">
            <h4 className="font-medium text-sm">{activeProject.title}</h4>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

export function ProjectsPageContent() {
  const { projects, loading, fetchProjects, reorderKanban } = useProjectStore();

  useEffect(() => { fetchProjects({ limit: 100 }); }, [fetchProjects]);

  if (loading) return <div className="glass-card skeleton h-96" />;

  return <KanbanBoard projects={projects} onReorder={reorderKanban} />;
}
