import React from 'react';
import { ChevronDown, Calendar, Clock, Sun } from 'lucide-react';
import { getDstName } from '../services/timeService';

interface TimeCardProps {
  label: string;
  zone: string;
  date: string;
  time: string;
  onZoneClick: () => void;
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
  readOnly?: boolean;
}

const TimeCard: React.FC<TimeCardProps> = ({
  label,
  zone,
  date,
  time,
  onZoneClick,
  onDateChange,
  onTimeChange,
  readOnly = false
}) => {
  // Format zone for cleaner display
  const displayZone = zone.split('/').pop()?.replace(/_/g, ' ') || zone;
  const region = zone.includes('/') ? zone.split('/')[0] : 'Universal';
  
  // Get DST Name/Status
  const dstStatus = getDstName(zone, date, time);
  const isDst = dstStatus.toLowerCase().includes('daylight') || dstStatus.toLowerCase().includes('summer');

  return (
    <div className="bg-gray-800 rounded-xl md:rounded-3xl p-3 md:p-6 shadow-xl border border-gray-700 flex flex-col h-full relative overflow-hidden group">
      {/* Decorative gradient blob - Hidden on small screens to save space */}
      <div className={`hidden md:block absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br rounded-full blur-3xl opacity-20 pointer-events-none
        ${readOnly ? 'from-purple-500 to-blue-500' : 'from-blue-500 to-cyan-500'}
      `} />

      {/* Header / Zone Selector */}
      <div className="flex flex-col md:flex-row justify-between items-start mb-2 md:mb-6 relative z-10 gap-1">
        <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-gray-500">{label}</span>
        <button 
          onClick={onZoneClick}
          className="flex flex-col items-start md:items-end text-left md:text-right group-hover:scale-105 transition-transform w-full md:w-auto"
        >
          <div className="flex items-center gap-1 md:gap-2 text-blue-400 hover:text-blue-300 transition-colors w-full md:w-auto">
            <span className="text-sm md:text-xl font-bold truncate max-w-[100px] md:max-w-none">{displayZone}</span>
            <ChevronDown size={14} className="md:w-5 md:h-5" />
          </div>
          <div className="flex flex-col items-start md:items-end">
             <span className="text-[10px] md:text-xs text-gray-400 truncate max-w-[100px] md:max-w-none">{region}</span>
             {dstStatus && (
               <span className={`text-[9px] md:text-[10px] font-medium flex items-center gap-1 mt-0.5 md:mt-1 ${isDst ? 'text-amber-400' : 'text-gray-500'}`}>
                 {isDst && <Sun size={8} className="md:w-2.5 md:h-2.5" />}
                 <span className="truncate max-w-[90px] md:max-w-none">{dstStatus}</span>
               </span>
             )}
          </div>
        </button>
      </div>

      {/* Inputs */}
      <div className="flex-1 flex flex-col justify-center gap-2 md:gap-6 relative z-10">
        
        {/* Time Input */}
        <div className="relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-500 hidden md:block">
             <Clock size={24} />
          </div>
          <input
            type="time"
            value={time}
            onChange={(e) => onTimeChange(e.target.value)}
            disabled={readOnly}
            className={`w-full bg-transparent text-3xl md:text-6xl font-extrabold text-white outline-none md:pl-10 p-0
              ${readOnly ? 'opacity-90' : 'focus:text-blue-400'} 
              transition-colors font-mono tracking-tight`}
          />
        </div>

        {/* Date Input */}
        <div className="relative">
           <div className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-500 hidden md:block">
             <Calendar size={20} />
          </div>
          <input
            type="date"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            className="w-full bg-transparent text-xs md:text-lg text-gray-300 outline-none md:pl-10 p-0 focus:text-blue-400 transition-colors"
          />
        </div>

      </div>
    </div>
  );
};

export default TimeCard;