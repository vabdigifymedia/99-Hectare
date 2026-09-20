import React from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { StatCard } from '../common/StatCard';
import { 
  CreditCard, 
  TrendingUp, 
  Receipt, 
  CheckCircle2, 
  DollarSign, 
  Clock, 
  ShieldCheck, 
  Download
} from 'lucide-react';

export const AdminSubscriptionsView: React.FC = () => {
  const { state } = usePlatformStore();

  const totalRevenue = state.payments.reduce((acc, curr) => acc + curr.amount, 0);
  const activeSubsCount = state.agents.filter(a => a.verification_status === 'VERIFIED').length;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-blue-600" />
          <span>Subscription Plans & Platform Payment Ledger</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Real-time transaction auditing for broker subscription tiers, featured listing upgrades, and invoice records.
        </p>
      </div>

      {/* Financial Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Gross Recurring Revenue"
          value={`₹${totalRevenue.toLocaleString()}`}
          subtitle="Processed this quarter"
          icon={TrendingUp}
          highlightColor="emerald"
        />
        <StatCard
          title="Active Broker Subscriptions"
          value={activeSubsCount}
          subtitle="Verified paid accounts"
          icon={CreditCard}
          highlightColor="blue"
        />
        <StatCard
          title="Avg Transaction Value"
          value={`₹${state.payments.length ? Math.round(totalRevenue / state.payments.length).toLocaleString() : '0'}`}
          subtitle="Tier mix average"
          icon={Receipt}
          highlightColor="indigo"
        />
      </div>

      {/* Subscription Plans Config */}
      <div>
        <h3 className="text-base font-bold text-slate-900 mb-3">Live Platform Membership Tiers</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {state.subscriptionPlans.map((plan) => (
            <div key={plan.id} className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900">{plan.name}</h4>
                <span className="text-xs font-black text-blue-600">₹{plan.price.toLocaleString()}/mo</span>
              </div>
              <div className="text-xs text-slate-600 space-y-1.5 border-t border-slate-100 pt-3">
                <p>• Max Listings: <strong>{plan.max_listings}</strong></p>
                <p>• Featured Slots: <strong>{plan.featured_listings}</strong></p>
                <p>• Lead Gatekeeper: <strong>Instant Unmasking</strong></p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-blue-600" />
            <span>Financial Transaction Ledger ({state.payments.length})</span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-5 py-3.5">Broker / Subscriber</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {state.payments.map((pmt) => (
                <tr key={pmt.id} className="hover:bg-slate-50/60 transition">
                  <td className="px-5 py-3.5 font-bold text-slate-900">{pmt.transaction_id}</td>
                  <td className="px-5 py-3.5">Horizon Luxury Realty (UID #2)</td>
                  <td className="px-5 py-3.5 font-black text-slate-900">₹{pmt.amount.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-slate-600">{pmt.payment_method}</td>
                  <td className="px-5 py-3.5 text-slate-600 max-w-xs truncate">{pmt.description}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {pmt.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                    {new Date(pmt.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
