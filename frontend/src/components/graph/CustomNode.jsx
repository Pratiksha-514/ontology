import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { User, MapPin, Building, Utensils, Volume2, Sparkles } from 'lucide-react';

const getNodeIcon = (type) => {
  switch (type) {
    case 'User':
      return <User className="h-4 w-4 text-indigo-600" />;
    case 'Preference':
      return <Utensils className="h-4 w-4 text-emerald-600" />;
    case 'Location':
      return <MapPin className="h-4 w-4 text-blue-600" />;
    case 'Facility':
      return <Building className="h-4 w-4 text-purple-600" />;
    default:
      return <Sparkles className="h-4 w-4 text-amber-600" />;
  }
};

const getNodeStyle = (type) => {
  switch (type) {
    case 'Facility':
      return 'border-purple-300 bg-purple-50/90 text-purple-950 shadow-md ring-2 ring-purple-400/40';
    case 'User':
      return 'border-indigo-300 bg-indigo-50/90 text-indigo-950 shadow-sm';
    case 'Preference':
      return 'border-emerald-300 bg-emerald-50/90 text-emerald-950 shadow-sm';
    case 'Location':
      return 'border-blue-300 bg-blue-50/90 text-blue-950 shadow-sm';
    default:
      return 'border-slate-300 bg-white text-slate-800 shadow-sm';
  }
};

export const CustomNode = memo(({ data }) => {
  const { label, sublabel, type } = data;

  return (
    <div
      className={`px-4 py-3 rounded-2xl border backdrop-blur-sm transition-all min-w-[160px] ${getNodeStyle(
        type
      )}`}
    >
      {/* Target handle on Left */}
      <Handle type="target" position={Position.Left} className="!bg-indigo-600 !w-2.5 !h-2.5" />

      <div className="flex items-center space-x-2.5">
        <div className="p-2 rounded-xl bg-white shadow-xs shrink-0 border border-slate-200/80">
          {getNodeIcon(type)}
        </div>
        <div className="text-left min-w-0 flex-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block truncate">
            {sublabel || type}
          </span>
          <div className="text-xs font-extrabold text-slate-900 truncate">
            {label}
          </div>
        </div>
      </div>

      {/* Source handle on Right */}
      <Handle type="source" position={Position.Right} className="!bg-indigo-600 !w-2.5 !h-2.5" />
    </div>
  );
});
