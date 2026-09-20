import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { StatusBadge } from '../common/StatusBadge';
import { 
  CreditCard, 
  Check, 
  Zap, 
  Sparkles, 
  ShieldCheck, 
  AlertCircle, 
  TrendingUp, 
  Clock, 
  X,
  CheckCircle2
} from 'lucide-react';
import { SubscriptionPlan, Payment } from '../../types/models';

export const AgentSubscriptionView: React.FC = () => {
  const { state, store } = usePlatformStore();
  const currentAgent = state.currentAgent;
  const currentPlan = state.subscriptionPlans.find((p) => p.name === currentAgent?.subscription_plan) || state.subscriptionPlans[1];

  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [selectedPlanToUpgrade, setSelectedPlanToUpgrade] = useState<SubscriptionPlan | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Meter usage calculations
  const listingsUsed = currentAgent?.listings_count || 18;
  const listingsMax = currentPlan.max_listings;
  const listingsPercent = Math.min(100, Math.round((listingsUsed / listingsMax) * 100));

  const featuredUsed = 3;
  const featuredMax = currentPlan.featured_listings;
  const featuredPercent = Math.min(100, Math.round((featuredUsed / featuredMax) * 100));

  const handleSimulateUpgrade = (plan: SubscriptionPlan) => {
    setSelectedPlanToUpgrade(plan);
    setIsUpgradeModalOpen(true);
    setPaymentSuccess(false);
  };

  const handleExecutePayment = () => {
    if (!selectedPlanToUpgrade) return;
    setIsProcessingPayment(true);

    setTimeout(() => {
      // 1. Add Payment record to store
      store.addPayment({
        user_id: 1,
        agent_id: currentAgent?.id || 2,
        amount: selectedPlanToUpgrade.price,
        currency: 'INR',
        payment_method: 'UPI / NetBanking',
        status: 'SUCCESS',
        description: `Upgraded subscription to ${selectedPlanToUpgrade.name} plan`,
      });

      // 2. Update agent subscription
      store.updateAgentSubscription(selectedPlanToUpgrade.name);

      setIsProcessingPayment(false);
      setPaymentSuccess(true);
      setTimeout(() => {
        setIsUpgradeModalOpen(false);
        setPaymentSuccess(false);
      }, 1500);
    }, 800);
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-blue-600" />
          <span>Subscription, Billing & Listing Quota</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your high-performance marketing tiers, featured placements, and buyer lead entitlements.
        </p>
      </div>

      {/* Current Active Plan Card with Usage Meters */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Current Active Membership</span>
            <h3 className="text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
              <span>{currentPlan.name} Plan</span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Active</span>
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              ₹{currentPlan.price.toLocaleString()} / month · Renews on 28th of next month
            </p>
          </div>

          <button
            onClick={() => handleSimulateUpgrade(state.subscriptionPlans[2])}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-sm flex items-center gap-2 transition"
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>Upgrade Tier</span>
          </button>
        </div>

        {/* Meter Bars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
          {/* Active Listings Quota */}
          <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Active Inventory Slots</span>
              <span>{listingsUsed} / {listingsMax}</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full transition-all"
                style={{ width: `${listingsPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {listingsMax - listingsUsed} listing allocations available
            </p>
          </div>

          {/* Featured Placements */}
          <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Featured Hero Slots</span>
              <span>{featuredUsed} / {featuredMax}</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all"
                style={{ width: `${featuredPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {featuredMax - featuredUsed} homepage hero slots remaining
            </p>
          </div>

          {/* Verified Lead Gateway */}
          <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Gatekeeper Leads Quota</span>
              <span>Unlimited</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full w-full" />
            </div>
            <p className="text-[11px] text-slate-400">
              Admin-verified direct buyer phone numbers
            </p>
          </div>
        </div>
      </div>

      {/* Available Plans Comparison */}
      <div>
        <h3 className="text-base font-bold text-slate-900 mb-4">Membership Tiers & Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {state.subscriptionPlans.map((plan) => {
            const isCurrent = plan.name === currentAgent?.subscription_plan;
            return (
              <div
                key={plan.id}
                className={`bg-white rounded-2xl border p-6 flex flex-col justify-between transition ${
                  isCurrent
                    ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-md'
                    : 'border-slate-200/90 hover:border-slate-300 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-lg font-bold text-slate-900">{plan.name}</h4>
                    {isCurrent && (
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                        Current Plan
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1 my-3">
                    <span className="text-2xl font-black text-slate-900">₹{plan.price.toLocaleString()}</span>
                    <span className="text-xs text-slate-500">/ month</span>
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span><strong>{plan.max_listings}</strong> Live Marketplace Listings</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span><strong>{plan.featured_listings}</strong> Featured Promoted Slots</span>
                    </div>
                    {plan.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100">
                  <button
                    disabled={isCurrent}
                    onClick={() => handleSimulateUpgrade(plan)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                      isCurrent
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                    }`}
                  >
                    <span>{isCurrent ? 'Active Tier' : `Switch to ${plan.name}`}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* UPGRADE & MOCK PAYMENT MODAL */}
      {isUpgradeModalOpen && selectedPlanToUpgrade && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-600" />
                <span>Confirm Subscription Checkout</span>
              </h3>
              <button onClick={() => setIsUpgradeModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {paymentSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-900">Payment Successful!</h4>
                <p className="text-xs text-slate-600">
                  Your plan has been instantly upgraded to <strong>{selectedPlanToUpgrade.name}</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between font-medium text-slate-600">
                    <span>Target Plan</span>
                    <span className="font-bold text-slate-900">{selectedPlanToUpgrade.name}</span>
                  </div>
                  <div className="flex justify-between font-medium text-slate-600">
                    <span>Billing Frequency</span>
                    <span className="text-slate-900">Monthly Recurring</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-slate-900 pt-2 border-t border-slate-200">
                    <span>Total Due Today</span>
                    <span className="text-blue-600">₹{selectedPlanToUpgrade.price.toLocaleString()}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 text-blue-900 text-[11px] leading-relaxed">
                  💳 Simulated Payment Gateway (Sandbox). Upgrades live instantly and logs an official invoice transaction to your financial statement.
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsUpgradeModalOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isProcessingPayment}
                    onClick={handleExecutePayment}
                    className="px-5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                  >
                    {isProcessingPayment ? 'Processing Payment...' : 'Authorize & Pay ₹' + selectedPlanToUpgrade.price.toLocaleString()}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
