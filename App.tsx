import { useState, useEffect, useCallback } from 'react';
import { ArrowRightLeft, Sparkles, AlertCircle, Bookmark, Plus, Trash2, Clock, X, Calendar as CalendarIcon, Download, WifiOff } from 'lucide-react';
import TimeCard from './components/TimeCard';
import ZoneSelector from './components/ZoneSelector';
import PresetManager from './components/PresetManager';
import AddEventModal from './components/AddEventModal';
import { TimezoneOption, AiInsight, Preset, SavedEvent } from './types';
import { getAllTimezones, convertTime } from './services/timeService';
import { getTimeInsight } from './services/geminiService';
import { generateGoogleCalendarUrl, downloadIcsFile } from './services/calendarService';

function App() {
  // --- State ---
  const [allZones, setAllZones] = useState<TimezoneOption[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Source State (The "From" side)
  const [sourceZone, setSourceZone] = useState<string>('UTC');
  const [sourceDate, setSourceDate] = useState<string>('');
  const [sourceTime, setSourceTime] = useState<string>('');

  // Target State (The "To" side)
  const [targetZone, setTargetZone] = useState<string>('UTC');
  const [targetDate, setTargetDate] = useState<string>('');
  const [targetTime, setTargetTime] = useState<string>('');

  // UI State
  const [selectorSide, setSelectorSide] = useState<'source' | 'target' | 'event' | null>(null);
  const [insight, setInsight] = useState<AiInsight | null>(null);
  const [isPresetOpen, setIsPresetOpen] = useState(false);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  
  // Data State
  const [presets, setPresets] = useState<Preset[]>([]);
  const [savedEvents, setSavedEvents] = useState<SavedEvent[]>([]);
  const [tempEventZone, setTempEventZone] = useState<string>('UTC');

  // --- Initialization ---
  useEffect(() => {
    const zones = getAllTimezones();
    setAllZones(zones);

    // Online Status Listeners
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load presets & events
    const savedP = localStorage.getItem('timelink_presets');
    if (savedP) setPresets(JSON.parse(savedP));
    
    const savedE = localStorage.getItem('timelink_events');
    if (savedE) setSavedEvents(JSON.parse(savedE));

    // Initial Defaults
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    
    setSourceDate(`${yyyy}-${mm}-${dd}`);
    setSourceTime(`${hh}:${min}`);

    try {
      const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setSourceZone(local);
      setTargetZone(local === 'Asia/Tokyo' ? 'America/New_York' : 'Asia/Tokyo');
      setTempEventZone(local);
    } catch (e) {
      setSourceZone('UTC');
      setTargetZone('America/New_York');
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // --- Logic ---

  const updateTargetFromSource = useCallback((sDate: string, sTime: string, sZone: string, tZone: string) => {
    const result = convertTime(sDate, sTime, sZone, tZone);
    setTargetDate(result.date);
    setTargetTime(result.time);
    setInsight(null); 
  }, []);

  useEffect(() => {
    if (sourceDate && sourceTime && sourceZone && targetZone) {
      updateTargetFromSource(sourceDate, sourceTime, sourceZone, targetZone);
    }
  }, [sourceDate, sourceTime, sourceZone, targetZone, updateTargetFromSource]);

  const handleSwap = () => {
    const tempZone = sourceZone;
    setSourceZone(targetZone);
    setTargetZone(tempZone);
    setSourceDate(targetDate);
    setSourceTime(targetTime);
  };

  const handleGetInsight = async () => {
    if (!isOnline) {
      setInsight({ text: "", isLoading: false, error: "Offline mode. AI features unavailable." });
      return;
    }
    if (!process.env.API_KEY) {
      setInsight({ text: "", isLoading: false, error: "API Key not configured." });
      return;
    }
    
    setInsight({ text: '', isLoading: true });
    const text = await getTimeInsight(
      `${sourceDate} ${sourceTime}`,
      sourceZone,
      `${targetDate} ${targetTime}`,
      targetZone
    );
    setInsight({ text, isLoading: false });
  };

  // --- Preset Logic ---
  const savePreset = (name: string) => {
    const newPreset: Preset = { id: Date.now().toString(), name, sourceZone, targetZone };
    const updated = [newPreset, ...presets];
    setPresets(updated);
    localStorage.setItem('timelink_presets', JSON.stringify(updated));
  };

  const loadPreset = (preset: Preset) => {
    setSourceZone(preset.sourceZone);
    setTargetZone(preset.targetZone);
  };

  const deletePreset = (id: string) => {
    const updated = presets.filter(p => p.id !== id);
    setPresets(updated);
    localStorage.setItem('timelink_presets', JSON.stringify(updated));
  };

  // --- Event List Logic ---
  const addEvent = (event: Omit<SavedEvent, 'id'>) => {
    const newEvent: SavedEvent = { ...event, id: Date.now().toString() };
    const updated = [newEvent, ...savedEvents];
    setSavedEvents(updated);
    localStorage.setItem('timelink_events', JSON.stringify(updated));
  };

  const deleteEvent = (id: string) => {
    const updated = savedEvents.filter(e => e.id !== id);
    setSavedEvents(updated);
    localStorage.setItem('timelink_events', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#111827] text-white font-sans selection:bg-blue-500/30">
      
      {/* Navbar */}
      <header className="px-4 md:px-6 py-4 md:py-5 flex items-center justify-between border-b border-gray-800 bg-[#111827]/80 backdrop-blur sticky top-0 z-40">
        <div className="flex items-center gap-2 md:gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Clock size={16} className="text-white" />
          </div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Time Keeper
          </h1>
          {!isOnline && (
            <span className="flex items-center gap-1 text-[10px] bg-red-900/50 text-red-300 px-2 py-1 rounded-full border border-red-800 ml-2">
              <WifiOff size={10} /> Offline
            </span>
          )}
        </div>
        <button 
          onClick={() => setIsPresetOpen(true)}
          className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors relative"
          title="Saved Presets"
        >
          <Bookmark size={20} />
          {presets.length > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full"></span>
          )}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-2 md:p-8 flex flex-col gap-8">
        
        {/* Converter Area */}
        <div className="flex flex-row gap-2 md:gap-8 items-stretch h-[220px] md:h-[500px]">
          
          {/* Source Card */}
          <div className="flex-1 w-1/2">
            <TimeCard
              label="From"
              zone={sourceZone}
              date={sourceDate}
              time={sourceTime}
              onZoneClick={() => setSelectorSide('source')}
              onDateChange={setSourceDate}
              onTimeChange={setSourceTime}
            />
          </div>

          {/* Swap Button */}
          <div className="flex flex-col justify-center">
            <button
              onClick={handleSwap}
              className="p-2 md:p-4 bg-gray-900 border border-gray-700 rounded-full shadow-2xl hover:bg-gray-800 hover:border-blue-500/50 transition-all group"
              aria-label="Swap Timezones"
            >
              <ArrowRightLeft size={16} className="md:w-6 md:h-6 text-gray-400 group-hover:text-blue-400 transition-colors" />
            </button>
          </div>

          {/* Target Card */}
          <div className="flex-1 w-1/2">
            <TimeCard
              label="To"
              zone={targetZone}
              date={targetDate}
              time={targetTime}
              onZoneClick={() => setSelectorSide('target')}
              onDateChange={(d) => {
                 const res = convertTime(d, targetTime, targetZone, sourceZone);
                 setSourceDate(res.date);
                 setSourceTime(res.time);
              }}
              onTimeChange={(t) => {
                 const res = convertTime(targetDate, t, targetZone, sourceZone);
                 setSourceDate(res.date);
                 setSourceTime(res.time);
              }}
            />
          </div>

        </div>

        {/* AI Insight Section */}
        <div className="flex justify-center">
          {!insight ? (
            <button
              onClick={handleGetInsight}
              disabled={!isOnline}
              className={`group flex items-center gap-2 md:gap-3 px-4 md:px-6 py-2 md:py-3 rounded-full font-medium text-white shadow-lg text-sm md:text-base transition-all
                ${isOnline 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-blue-600/30' 
                  : 'bg-gray-700 cursor-not-allowed opacity-50'}`}
            >
              <Sparkles size={16} className={isOnline ? "group-hover:animate-pulse" : ""} />
              {isOnline ? "Analyze Time Slot" : "AI unavailable offline"}
            </button>
          ) : (
            <div className="max-w-2xl w-full bg-gray-800/50 border border-blue-500/30 rounded-2xl p-4 relative overflow-hidden">
               <div className="flex gap-4">
                  <div className="mt-1 min-w-[24px]">
                    {insight.isLoading ? (
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-500 border-t-transparent"></div>
                    ) : insight.error ? (
                      <AlertCircle className="text-red-400" size={24} />
                    ) : (
                      <Sparkles className="text-blue-400" size={24} />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm md:text-lg ${insight.error ? 'text-red-300' : 'text-white'}`}>
                       {insight.error || insight.text}
                     </p>
                  </div>
                  {!insight.isLoading && (
                    <button 
                      onClick={() => setInsight(null)}
                      className="text-gray-500 hover:text-white transition-colors"
                    >
                      <X size={20} />
                    </button>
                  )}
               </div>
            </div>
          )}
        </div>

        {/* Saved Events List */}
        <section className="bg-gray-800/30 rounded-3xl p-4 md:p-8 border border-gray-800 mb-8 pb-20">
           <div className="flex items-center justify-between mb-6">
             <h2 className="text-xl font-bold text-gray-200">Scheduled Times</h2>
             <button
               onClick={() => {
                 setTempEventZone(sourceZone); 
                 setIsAddEventOpen(true);
               }}
               className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-medium transition-colors"
             >
               <Plus size={18} /> Add Time
             </button>
           </div>
           
           <div className="space-y-3">
             {savedEvents.length === 0 ? (
               <div className="text-center py-8 text-gray-600">
                 No saved times. Add a future event to track it in your timezone.
               </div>
             ) : (
               savedEvents.map(event => {
                 // Convert event time to owner's target zone (which is usually their local time)
                 const converted = convertTime(event.date, event.time, event.zone, targetZone);
                 
                 return (
                   <div key={event.id} className="bg-gray-800 rounded-xl p-4 flex flex-col items-stretch gap-4 border border-gray-700/50 shadow-lg">
                     <div className="flex flex-row justify-between items-start gap-4">
                       <div className="flex-1 min-w-0">
                         <h3 className="font-bold text-lg text-white mb-1 truncate">{event.label}</h3>
                         <div className="flex flex-col text-sm text-gray-400 gap-0.5">
                           <span className="text-xs text-gray-500">ORIGINAL:</span>
                           <span>{event.time} - {event.date}</span>
                           <span className="text-blue-300/80 text-xs">{event.zone.split('/').pop()?.replace(/_/g, ' ')}</span>
                         </div>
                       </div>
                       
                       <div className="text-right">
                         <div className="text-xs text-gray-500 mb-0.5">CONVERTED:</div>
                         <div className="text-blue-400 font-mono text-xl font-bold">{converted.time}</div>
                         <div className="text-gray-300 text-xs">{converted.date}</div>
                         <div className="text-gray-500 text-[10px] mt-0.5">{targetZone.split('/').pop()?.replace(/_/g, ' ')}</div>
                       </div>
                     </div>

                     <div className="flex items-center gap-2 border-t border-gray-700 pt-3">
                       <div className="flex-1 flex gap-2">
                         <a 
                           href={generateGoogleCalendarUrl(event.label, converted.date, converted.time, targetZone)}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="flex-1 flex items-center justify-center gap-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 py-2 rounded-lg text-sm font-medium transition-colors border border-blue-600/30"
                         >
                           <CalendarIcon size={14} /> Schedule (Google)
                         </a>
                         <button
                           onClick={() => downloadIcsFile(event.label, converted.date, converted.time, targetZone)}
                           className="flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-2 rounded-lg text-sm transition-colors"
                           title="Download ICS for Outlook/Apple"
                         >
                           <Download size={14} />
                         </button>
                       </div>
                       <button 
                         onClick={() => deleteEvent(event.id)}
                         className="p-2 text-gray-500 hover:text-red-400 transition-colors bg-gray-900 rounded-lg border border-gray-700"
                       >
                         <Trash2 size={18} />
                       </button>
                     </div>
                   </div>
                 );
               })
             )}
           </div>
        </section>

      </main>

      {/* Modals */}
      <ZoneSelector
        isOpen={selectorSide !== null}
        onClose={() => setSelectorSide(null)}
        onSelect={(zone) => {
          if (selectorSide === 'source') setSourceZone(zone);
          if (selectorSide === 'target') setTargetZone(zone);
          if (selectorSide === 'event') setTempEventZone(zone);
        }}
        options={allZones}
        currentZone={
          selectorSide === 'source' ? sourceZone : 
          selectorSide === 'target' ? targetZone : 
          tempEventZone
        }
      />

      <PresetManager 
        isOpen={isPresetOpen}
        onClose={() => setIsPresetOpen(false)}
        presets={presets}
        onSave={savePreset}
        onLoad={loadPreset}
        onDelete={deletePreset}
        currentSource={sourceZone}
        currentTarget={targetZone}
      />

      <AddEventModal 
        isOpen={isAddEventOpen}
        onClose={() => setIsAddEventOpen(false)}
        onSave={addEvent}
        sourceZone={tempEventZone}
        onChangeZone={() => setSelectorSide('event')}
      />
    </div>
  );
}

export default App;