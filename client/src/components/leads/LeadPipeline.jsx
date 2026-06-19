import useLeadStore from '../../stores/leadStore';
import Badge from '../ui/Badge';
import { formatCurrency } from '../../utils/format';

const STAGES = [
  { id: 'new', title: 'New Lead', color: 'border-primary/40' },
  { id: 'contacted', title: 'Contacted', color: 'border-accent/40' },
  { id: 'negotiation', title: 'Negotiation', color: 'border-accent-orange/40' },
  { id: 'proposal', title: 'Proposal', color: 'border-accent-pink/40' },
  { id: 'closed', title: 'Closed', color: 'border-accent-green/40' },
  { id: 'lost', title: 'Lost', color: 'border-accent-red/40' },
];

export default function LeadPipeline({ pipeline = {} }) {
  const { updateStage } = useLeadStore();

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
      {STAGES.map((stage) => (
        <div key={stage.id} className={`flex-shrink-0 w-64 glass-card p-3 border-t-2 ${stage.color}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const leadId = e.dataTransfer.getData('leadId');
            if (leadId) updateStage(leadId, stage.id);
          }}
        >
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="text-sm font-semibold">{stage.title}</h3>
            <span className="text-xs text-text-muted bg-surface-100 px-2 py-0.5 rounded-full">
              {(pipeline[stage.id] || []).length}
            </span>
          </div>
          <div className="space-y-2 min-h-[150px]">
            {(pipeline[stage.id] || []).map((lead) => (
              <div
                key={lead._id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData('leadId', lead._id)}
                className="glass-card p-3 cursor-grab active:cursor-grabbing hover:border-white/20"
              >
                <p className="text-sm font-medium">{lead.name}</p>
                {lead.company && <p className="text-xs text-text-muted">{lead.company}</p>}
                <div className="flex items-center justify-between mt-2">
                  <Badge status="default">{lead.source}</Badge>
                  {lead.value > 0 && <span className="text-xs text-accent-green">{formatCurrency(lead.value)}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
