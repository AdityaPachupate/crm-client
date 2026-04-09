import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCRM } from '@/context/CRMContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/shared/StatusBadge';
import { maskPhone, relativeDate } from '@/lib/helpers';
import { LeadStatus } from '@/types';
import { Plus, Search } from 'lucide-react';

const ALL_STATUSES: LeadStatus[] = ['New', 'Contacted', 'Consulted', 'Qualified', 'Hot', 'Warm', 'Cold', 'Lost', 'Converted'];

export default function LeadsList() {
  const { leads, lookups } = useCRM();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'All'>('All');

  const activeLeads = useMemo(() => {
    return leads
      .filter(l => !l.deletedAt)
      .filter(l => statusFilter === 'All' || l.status === statusFilter)
      .filter(l => !search || l.name.toLowerCase().includes(search.toLowerCase()) || l.phone.includes(search))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [leads, search, statusFilter]);

  const getSourceName = (code: string) => lookups.find(l => l.code === code && l.category === 'LeadSource')?.displayName || code;

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-40 space-y-3 border-b bg-card/95 backdrop-blur-sm px-5 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold tracking-tight">All Leads</h1>
          <span className="text-xs text-muted-foreground">{activeLeads.length}</span>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by name, email, or tag" value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9 text-sm bg-muted border-0 rounded-lg" />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          <Button
            size="sm"
            variant={statusFilter === 'All' ? 'default' : 'ghost'}
            className={`shrink-0 rounded-full text-xs h-7 px-3 ${statusFilter === 'All' ? '' : 'text-muted-foreground'}`}
            onClick={() => setStatusFilter('All')}
          >
            All
          </Button>
          {ALL_STATUSES.map(s => (
            <Button
              key={s}
              size="sm"
              variant={statusFilter === s ? 'default' : 'ghost'}
              className={`shrink-0 rounded-full text-xs h-7 px-3 ${statusFilter === s ? '' : 'text-muted-foreground'}`}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </Button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="divide-y">
        {activeLeads.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">No leads found</p>
        ) : (
          activeLeads.map(lead => (
            <Link key={lead.id} to={`/leads/${lead.id}`} className="block">
              <div className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/50 transition-colors">
                {/* Avatar */}
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                  {lead.name.charAt(0).toUpperCase()}
                </div>
                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium">{lead.name}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{maskPhone(lead.phone)}</p>
                </div>
                {/* Tags */}
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={lead.status} />
                  <span className="text-[11px] text-muted-foreground hidden sm:inline">{relativeDate(lead.createdAt)}</span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      <Link to="/leads/new" className="fixed bottom-20 right-4 z-50">
        <Button size="icon" className="h-12 w-12 rounded-full shadow-lg">
          <Plus className="h-5 w-5" />
        </Button>
      </Link>
    </div>
  );
}
