import React from 'react';
import { CheckCircle2, Clock, XCircle, Package, Truck, Home } from 'lucide-react';
import { motion } from 'motion/react';

interface StatusPagamentoProps {
  status: string;
}

const StatusPagamento: React.FC<StatusPagamentoProps> = ({ status }) => {
  const steps = [
    { id: 'PAGAMENTO_APROVADO', label: 'Pagamento', icon: CheckCircle2 },
    { id: 'PREPARANDO', label: 'Preparando', icon: Package },
    { id: 'ENVIADO', label: 'Enviado', icon: Truck },
    { id: 'ENTREGUE', label: 'Entregue', icon: Home },
  ];

  const currentStep = steps.findIndex(s => s.id === status);

  return (
    <div className="py-12">
      <div className="flex justify-between relative max-w-md mx-auto">
        {/* Line */}
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-zinc-800 -translate-y-1/2 z-0" />
        <div 
          className="absolute top-1/2 left-0 h-0.5 bg-emerald-500 -translate-y-1/2 z-0 transition-all duration-1000" 
          style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = idx <= currentStep;
          const isCurrent = idx === currentStep;

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition duration-500 ${isActive ? 'bg-emerald-500 text-black' : 'bg-zinc-900 text-zinc-600 border border-white/10'}`}>
                <Icon size={20} className={isCurrent ? 'animate-pulse' : ''} />
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-widest ${isActive ? 'text-white' : 'text-zinc-600'}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatusPagamento;
