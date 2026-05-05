// ══════════════════════════════════════════
// PULSE AI — HEATMAP COMPONENT
// ══════════════════════════════════════════

import { useMemo } from 'react';
import type { CheckinEntry } from '../types';

interface HeatmapProps {
  checkinHistory: Record<string, CheckinEntry>;
}

export default function Heatmap({ checkinHistory }: HeatmapProps) {
  const year = new Date().getFullYear();
  
  const boxes = useMemo(() => {
    const result: { date: string; visited: boolean }[] = [];
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    
    // Align to Sunday
    start.setDate(start.getDate() - start.getDay());
    
    const current = new Date(start);
    
    while (current <= end || current.getDay() !== 0) {
      const dateStr = current.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        visited: !!checkinHistory[dateStr]
      });
      current.setDate(current.getDate() + 1);
    }
    
    return result;
  }, [year, checkinHistory]);

  return (
    <div className="bg-[#18181f] border border-white/5 rounded-2xl p-4 overflow-x-auto">
      <p className="text-xs tracking-widest uppercase text-white/45 font-['Syne'] mb-3">
        📅 Activity Heatmap {year}
      </p>
      <div 
        className="grid gap-[3px] justify-center"
        style={{
          gridAutoFlow: 'column',
          gridAutoColumns: '12px',
          gridTemplateRows: 'repeat(7, 12px)'
        }}
      >
        {boxes.map((box, index) => (
          <div
            key={index}
            className={`w-3 h-3 rounded-sm transition-colors ${
              box.visited 
                ? 'bg-[#22c55e] hover:bg-[#16a34a]' 
                : 'bg-[#5a3e2b] hover:bg-[#6b4f3c]'
            }`}
            title={box.date}
          />
        ))}
      </div>
      <div className="flex items-center justify-end gap-2 mt-3 text-xs text-white/30">
        <span>Less</span>
        <div className="w-3 h-3 rounded-sm bg-[#5a3e2b]" />
        <div className="w-3 h-3 rounded-sm bg-[#22c55e]" />
        <span>More</span>
      </div>
    </div>
  );
}
