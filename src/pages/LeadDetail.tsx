import { useParams, Link } from 'react-router-dom';
import { useCRM } from '@/context/CRMContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityBadge from '@/components/shared/PriorityBadge';
import PageHeader from '@/components/layout/PageHeader';
import { maskPhone, relativeDate, formatCurrency, todayStr } from '@/lib/helpers';
import { Edit, CheckCircle, Pill, Phone, Globe, FileText, Calendar } from 'lucide-react';

export default function LeadDetail() {
  const { id } = useParams<{ id: string }>();
  const { leads, followUps, enrollments, bills, rejoins, lookups } = useCRM();
  const lead = leads.find(l => l.id === id);

  if (!lead) return <div className="p-8 text-center text-muted-foreground">Lead not found</div>;

  const leadFollowUps = followUps.filter(f => f.leadId === id && !f.deletedAt).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const leadEnrollments = enrollments.filter(e => e.leadId === id && !e.deletedAt);
  const leadBills = bills.filter(b => b.leadId === id && !b.deletedAt);
  const leadRejoins = rejoins.filter(r => r.leadId === id && !r.deletedAt);

  const hasEnrollment = leadEnrollments.some(e => e.startDate <= todayStr() && e.endDate >= todayStr());
  const hasMedicine = leadBills.some(b => b.medicineItems.length > 0) || leadEnrollments.some(e => e.medicineItems.length > 0);

  const getSourceName = (code: string) => lookups.find(l => l.code === code && l.category === 'LeadSource')?.displayName || code;
  const getReasonName = (code: string) => lookups.find(l => l.code === code && l.category === 'LeadReason')?.displayName || code;

  return (
    <div>
      <PageHeader
        title={lead.name}
        back
        right={<Link to={`/leads/${id}/edit`}><Button variant="ghost" size="icon" className="h-8 w-8 rounded-full"><Edit className="h-4 w-4" /></Button></Link>}
      />
      <div className="p-5">
        <div className="mb-5 flex items-center gap-3 flex-wrap">
          <StatusBadge status={lead.status} />
          {hasEnrollment && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-status-converted">
              <CheckCircle className="h-3 w-3" /> Enrolled
            </span>
          )}
          {hasMedicine && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-status-contacted">
              <Pill className="h-3 w-3" /> Medicine
            </span>
          )}
        </div>

        <Tabs defaultValue="overview">
          <TabsList className="w-full bg-muted h-9">
            <TabsTrigger value="overview" className="flex-1 text-xs">Overview</TabsTrigger>
            <TabsTrigger value="followups" className="flex-1 text-xs">Follow-ups</TabsTrigger>
            <TabsTrigger value="enrollments" className="flex-1 text-xs">Enrollments</TabsTrigger>
            <TabsTrigger value="bills" className="flex-1 text-xs">Bills</TabsTrigger>
            <TabsTrigger value="rejoins" className="flex-1 text-xs">Rejoins</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-5">
            <Card className="border shadow-none">
              <CardContent className="p-0 divide-y">
                {[
                  { icon: Phone, label: 'Phone', value: maskPhone(lead.phone) },
                  { icon: Globe, label: 'Source', value: getSourceName(lead.source) },
                  { icon: FileText, label: 'Reason', value: getReasonName(lead.reason) },
                  { icon: Calendar, label: 'Created', value: relativeDate(lead.createdAt) },
                  { icon: Calendar, label: 'Updated', value: relativeDate(lead.updatedAt) },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </div>
                    <span className="text-sm font-medium">{item.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="followups" className="mt-5 space-y-2">
            <Link to={`/follow-ups/new/${id}`}>
              <Button variant="outline" size="sm" className="w-full rounded-full text-xs">+ Schedule Follow-up</Button>
            </Link>
            {leadFollowUps.map(f => (
              <Card key={f.id} className="border shadow-none">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{new Date(f.followUpDate).toLocaleDateString()}</p>
                    <PriorityBadge priority={f.priority} />
                  </div>
                  {f.notes && <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{f.notes}</p>}
                  {f.completedAt && <p className="mt-1.5 text-xs text-status-converted">✓ Completed · {f.outcome}</p>}
                </CardContent>
              </Card>
            ))}
            {leadFollowUps.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No follow-ups</p>}
          </TabsContent>

          <TabsContent value="enrollments" className="mt-5 space-y-2">
            {leadEnrollments.map(e => (
              <Link key={e.id} to={`/enrollments/${e.id}`}>
                <Card className="border shadow-none">
                  <CardContent className="p-4">
                    <p className="text-sm font-medium">{e.packageName}</p>
                    <p className="text-xs text-muted-foreground mt-1">{e.startDate} → {e.endDate}</p>
                    <p className="mt-1.5 text-sm font-semibold text-primary">{formatCurrency(e.packageCost)}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
            {leadEnrollments.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No enrollments</p>}
          </TabsContent>

          <TabsContent value="bills" className="mt-5 space-y-2">
            {leadBills.map(b => {
              const medTotal = b.medicineItems.reduce((s, m) => s + m.quantity * m.unitPriceAtSale, 0);
              const pending = b.packageAmount + medTotal - b.amountPaid;
              return (
                <Card key={b.id} className="border shadow-none">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">{new Date(b.createdAt).toLocaleDateString()}</p>
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${pending <= 0 ? 'text-status-converted' : 'text-destructive'}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${pending <= 0 ? 'bg-status-converted' : 'bg-destructive'}`} />
                        {pending <= 0 ? 'Paid' : `${formatCurrency(pending)} due`}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium">{formatCurrency(b.packageAmount + medTotal)}</p>
                  </CardContent>
                </Card>
              );
            })}
            {leadBills.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No bills</p>}
          </TabsContent>

          <TabsContent value="rejoins" className="mt-5 space-y-2">
            {leadRejoins.map(r => (
              <Card key={r.id} className="border shadow-none">
                <CardContent className="p-4">
                  <p className="text-sm font-medium">{r.packageName}</p>
                  <p className="text-xs text-muted-foreground mt-1">{r.startDate} → {r.endDate}</p>
                </CardContent>
              </Card>
            ))}
            {leadRejoins.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No rejoins</p>}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
