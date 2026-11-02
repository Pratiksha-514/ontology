import React from 'react';
import { MapPin, Utensils, VolumeX, DollarSign, Activity, CheckCircle2 } from 'lucide-react';

export const ContextPill = ({ category, label, text }) => {
  const getIcon = () => {
    switch (category) {
      case 'location':
        return <MapPin className="h-3 w-3 text-blue-600" />;
      case 'preference':
        return <Utensils className="h-3 w-3 text-emerald-600" />;
      case 'ambience':
        return <VolumeX className="h-3 w-3 text-purple-600" />;
      case 'budget':
        return <DollarSign className="h-3 w-3 text-amber-600" />;
      case 'activity':
        return <Activity className="h-3 w-3 text-rose-600" />;
      default:
        return <CheckCircle2 className="h-3 w-3 text-indigo-600" />;
    }
  };

  const getStyle = () => {
    switch (category) {
      case 'location':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'preference':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'ambience':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'budget':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'activity':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    }
  };

  return (
    <span
      className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStyle()} shadow-sm`}
    >
      {getIcon()}
      <span className="opacity-75">{label}:</span>
      <span className="font-bold">{text}</span>
    </span>
  );
};
