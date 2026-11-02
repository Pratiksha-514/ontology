import React, { useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
} from '@xyflow/react';
import { CustomNode } from './CustomNode';
import { Network, RefreshCw } from 'lucide-react';

const nodeTypes = {
  custom: CustomNode,
};

export const KnowledgeGraph = ({ graphData, onRefresh, isLoading }) => {
  const nodes = useMemo(() => graphData?.nodes || [], [graphData?.nodes]);
  const edges = useMemo(() => graphData?.edges || [], [graphData?.edges]);

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm relative">
      {/* Clean Top Title */}
      <div className="p-3.5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center space-x-2.5">
          <div className="h-7 w-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <Network className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900">
              Context Reasoning Pathway (Ontology Graph)
            </h3>
            <span className="text-[11px] text-slate-500 font-medium">
              User Profile ➔ Context Constraints ➔ Recommended Place ➔ Location
            </span>
          </div>
        </div>

        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="p-1.5 px-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 transition-all text-xs flex items-center space-x-1 shadow-xs"
          title="Reset View"
        >
          <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
          <span className="text-[11px] font-semibold">Reset</span>
        </button>
      </div>

      {/* React Flow Canvas in Bright Theme */}
      <div className="flex-1 w-full h-full relative">
        <ReactFlow
          key={`${nodes.length}-${edges.length}`}
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.25 }}
          className="bg-slate-50/50"
        >
          <Controls className="!bg-white !border-slate-200 !fill-slate-700 !rounded-xl !shadow-sm" />
          <Background color="#cbd5e1" gap={20} size={1} />
        </ReactFlow>
      </div>
    </div>
  );
};
