import React, { useState, useMemo } from 'react';
import { X, Calculator, IndianRupee, Percent, Calendar, Check, ArrowRight } from 'lucide-react';

interface EmiCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultAmount?: number;
}

export const EmiCalculatorModal: React.FC<EmiCalculatorModalProps> = ({
  isOpen,
  onClose,
  defaultAmount = 7500000, // ₹75 Lakh default
}) => {
  if (!isOpen) return null;

  const [loanAmount, setLoanAmount] = useState<number>(defaultAmount);
  const [interestRate, setInterestRate] = useState<number>(8.5);
  const [tenureYears, setTenureYears] = useState<number>(20);
  const [loanApplied, setLoanApplied] = useState<boolean>(false);

  const { monthlyEmi, totalInterest, totalPayment } = useMemo(() => {
    const P = loanAmount;
    const r = interestRate / 12 / 100;
    const n = tenureYears * 12;

    if (r === 0) {
      return {
        monthlyEmi: Math.round(P / n),
        totalInterest: 0,
        totalPayment: P,
      };
    }

    const emi = Math.round((P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    const total = emi * n;
    const interest = total - P;

    return {
      monthlyEmi: emi,
      totalInterest: interest,
      totalPayment: total,
    };
  }, [loanAmount, interestRate, tenureYears]);

  const principalPercent = Math.round((loanAmount / totalPayment) * 100);
  const interestPercent = 100 - principalPercent;

  const formatINR = (val: number) => {
    if (val >= 10000000) {
      return `₹ ${(val / 10000000).toFixed(2)} Cr`;
    }
    if (val >= 100000) {
      return `₹ ${(val / 100000).toFixed(2)} Lakh`;
    }
    return `₹ ${val.toLocaleString('en-IN')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden my-auto border border-slate-100 flex flex-col">
        
        {/* Header */}
        <div className="p-4 sm:px-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Home Loan EMI Calculator
              </h3>
              <p className="text-[11px] text-slate-500">
                Plan your investment with real-time Indian bank rate calculations
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-6">
          
          {/* Sliders Area */}
          <div className="space-y-5">
            
            {/* Loan Amount */}
            <div>
              <div className="flex justify-between items-center mb-1.5 text-xs font-semibold text-slate-700">
                <span>Loan Amount</span>
                <span className="text-blue-600 font-bold text-sm bg-blue-50 px-2.5 py-0.5 rounded-full">
                  {formatINR(loanAmount)}
                </span>
              </div>
              <input
                type="range"
                min={1000000}
                max={50000000}
                step={500000}
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>₹10 Lakh</span>
                <span>₹2.5 Cr</span>
                <span>₹5 Cr</span>
              </div>
            </div>

            {/* Interest Rate */}
            <div>
              <div className="flex justify-between items-center mb-1.5 text-xs font-semibold text-slate-700">
                <span>Interest Rate (p.a.)</span>
                <span className="text-blue-600 font-bold text-sm bg-blue-50 px-2.5 py-0.5 rounded-full">
                  {interestRate}%
                </span>
              </div>
              <input
                type="range"
                min={6.5}
                max={14}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>6.5% (Prime)</span>
                <span>9.0%</span>
                <span>14%</span>
              </div>
            </div>

            {/* Tenure Years */}
            <div>
              <div className="flex justify-between items-center mb-1.5 text-xs font-semibold text-slate-700">
                <span>Tenure (Years)</span>
                <span className="text-blue-600 font-bold text-sm bg-blue-50 px-2.5 py-0.5 rounded-full">
                  {tenureYears} Years ({tenureYears * 12} Months)
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>1 Year</span>
                <span>15 Years</span>
                <span>30 Years</span>
              </div>
            </div>

          </div>

          {/* Results Display */}
          <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold">Monthly Loan EMI</span>
              <div className="text-3xl font-bold text-amber-400 mt-0.5">
                ₹ {monthlyEmi.toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-slate-400">per month for {tenureYears} years</span>
            </div>

            <div className="w-full sm:w-auto border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-6 space-y-1 text-xs">
              <div className="flex justify-between gap-4 text-slate-300">
                <span>Principal Amount:</span>
                <span className="font-semibold text-white">{formatINR(loanAmount)}</span>
              </div>
              <div className="flex justify-between gap-4 text-slate-300">
                <span>Total Interest:</span>
                <span className="font-semibold text-amber-300">{formatINR(totalInterest)}</span>
              </div>
              <div className="flex justify-between gap-4 text-slate-300 pt-1 border-t border-slate-800 font-bold">
                <span>Total Payable:</span>
                <span className="text-white">{formatINR(totalPayment)}</span>
              </div>
            </div>
          </div>

          {/* Graphical Proportion Bar */}
          <div>
            <div className="flex justify-between text-xs text-slate-600 mb-1.5">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>
                Principal ({principalPercent}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span>
                Interest ({interestPercent}%)
              </span>
            </div>
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
              <div style={{ width: `${principalPercent}%` }} className="bg-blue-600 h-full"></div>
              <div style={{ width: `${interestPercent}%` }} className="bg-amber-400 h-full"></div>
            </div>
          </div>

          {/* Pre-Approved Assistance CTA */}
          <div className="pt-2">
            {loanApplied ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-xs text-emerald-800 font-medium">
                ✓ Pre-Approval assistance request registered! Our banking partner will assist with lowest rates (HDFC, SBI, ICICI).
              </div>
            ) : (
              <button
                onClick={() => setLoanApplied(true)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs sm:text-sm transition cursor-pointer shadow-md flex items-center justify-center gap-2"
              >
                <span>Check Pre-Approved Bank Loan Offers (HDFC / SBI / ICICI)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
