"use client";

import { useState } from "react";
import { Opportunity } from "@/data/data";
import { formatCurrency } from "@/lib/engine";
import { Calculator, DollarSign, Clock } from "lucide-react";

interface FinancialCalculatorProps {
  opportunity: Opportunity;
}

export function FinancialCalculator({ opportunity }: FinancialCalculatorProps) {
  const [hours, setHours] = useState<number>(opportunity.hoursPerWeek);

  const scale = hours / Math.max(opportunity.hoursPerWeek, 1);
  const estimatedMin = Math.round(opportunity.incomeMin * scale);
  const estimatedMax = Math.round(opportunity.incomeMax * scale);
  const estimatedHourly = Math.round((estimatedMin + estimatedMax) / 2 / (hours * 4.33));

  return (
    <div className="bg-card border rounded-xl p-6 shadow-sm space-y-6">
      <div className="flex items-center gap-2">
        <Calculator className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-lg">Financial Projection Calculator</h3>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium text-muted-foreground">Weekly Time Commitment</span>
            <span className="font-semibold">{hours} hrs / week</span>
          </div>
          <input
            type="range"
            min={5}
            max={40}
            step={1}
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="w-full accent-primary cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>5 hrs (Side hustle)</span>
            <span>20 hrs (Serious)</span>
            <span>40 hrs (Full-time)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t">
          <div className="bg-secondary/50 p-4 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground text-xs font-medium mb-1">
              <DollarSign className="w-3.5 h-3.5" /> Monthly Potential
            </div>
            <div className="text-xl font-bold text-foreground">
              {formatCurrency(estimatedMin)} – {formatCurrency(estimatedMax)}
            </div>
          </div>

          <div className="bg-secondary/50 p-4 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground text-xs font-medium mb-1">
              <Clock className="w-3.5 h-3.5" /> Effective Hourly Rate
            </div>
            <div className="text-xl font-bold text-foreground">
              ${estimatedHourly} / hr
            </div>
          </div>

          <div className="bg-secondary/50 p-4 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground text-xs font-medium mb-1">
              <DollarSign className="w-3.5 h-3.5" /> Startup Investment
            </div>
            <div className="text-xl font-bold text-foreground">
              {formatCurrency(opportunity.startupCost)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
