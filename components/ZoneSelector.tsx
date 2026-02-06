import React, { useState, useMemo } from 'react';
import { Search, X, Sparkles, Globe, Navigation } from 'lucide-react';
import { TimezoneOption } from '../types';
import { findTimezoneWithAI, getTimezoneFromCoords } from '../services/geminiService';

interface ZoneSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (zone: string) => void;
  options: TimezoneOption[];
  currentZone: string;
}

const ZoneSelector: React.FC<ZoneSelectorProps> = ({
  isOpen,
  onClose,
  onSelect,
  options,
  currentZone
}) => {
  const [search, setSearch] = useState('');
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const filteredOptions = useMemo(() => {
    if (!search) return options;
    const lower = search.toLowerCase();
    return options.filter(o => 
      o.value.toLowerCase().includes(lower) || 
      o.label.toLowerCase().includes(lower)
    );
  }, [options, search]);

  const handleAiSearch = async () => {
    if (!search) return;
    setIsAiSearching(true);
    setAiError(null);
    try {
      const zone = await findTimezoneWithAI(search);
      if (zone) {
        const match = options.find(o => o.value === zone);
        if (match) {
          onSelect(match.value);
          onClose();
        } else {
          if (zone.includes('/')) {
             onSelect(zone);
             onClose();
          } else {
             setAiError(`AI suggested "${zone}", which isn't a recognized standard format.`);
          }
        }
      } else {
        setAiError("AI couldn't find a matching timezone for that query.");
      }
    } catch (e) {
      setAiError("Failed to connect to AI service.");
    } finally {
      setIsAiSearching(false);
    }
  };

  const handleLocateMe = () => {
    setIsLocating(true);
    setAiError(null);
    
    if (!navigator.geolocation) {
      setAiError("Geolocation is not supported by your browser.");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const zone = await getTimezoneFromCoords(latitude, longitude);
          
          if (zone) {
             onSelect(zone);
             onClose();
          } else {
             setAiError("Could not determine timezone from your location.");
          }
        } catch (e) {
          setAiError("Failed to resolve timezone from location.");
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        switch(error.code) {
          case error.PERMISSION_DENIED:
            setAiError("Location permission denied.");
            break;
          case error.POSITION_UNAVAILABLE:
            setAiError("Location information is unavailable.");
            break;
          case error.TIMEOUT:
            setAiError("The request to get user location timed out.");
            break;
          default:
            setAiError("An unknown error occurred.");
        }
      }
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 w-full max-w-md h-[80vh] rounded-2xl flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-white">Select Timezone</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400">
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Search city, country, or zone..."
              className="w-full bg-gray-800 text-white rounded-xl py-3 pl-10 pr-12 outline-none focus:ring-2 focus:ring-blue-500 border border-transparent placeholder-gray-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAiSearch();
              }}
            />
            {search && (
              <button 
                onClick={handleAiSearch}
                className="absolute right-2 top-2 p-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded-lg transition-colors"
                title="Ask AI"
              >
                <Sparkles size={18} />
              </button>
            )}
          </div>
          
          {/* Geolocation Button */}
          {!search && (
            <button
              onClick={handleLocateMe}
              disabled={isLocating}
              className="w-full flex items-center justify-center gap-2 p-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-xl transition-colors border border-blue-600/30"
            >
              {isLocating ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></div>
              ) : (
                <Navigation size={18} />
              )}
              {isLocating ? "Detecting location..." : "Use Current Location"}
            </button>
          )}

          {/* AI / Error Status */}
          {aiError && (
            <div className="bg-red-900/20 text-red-400 p-3 rounded-lg text-sm text-center">
              {aiError}
            </div>
          )}
          
          {isAiSearching && (
             <div className="text-center py-4 text-blue-400 flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></div>
                Searching with Gemini...
             </div>
          )}
          
          {search && filteredOptions.length === 0 && !isAiSearching && !aiError && (
             <div className="text-center py-4">
                <p className="text-gray-400 mb-2">No direct matches.</p>
                <button 
                  onClick={handleAiSearch}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full text-sm font-medium transition-colors"
                >
                  <Sparkles size={16} />
                  Ask AI to find "{search}"
                </button>
             </div>
          )}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-2">
          {filteredOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onSelect(opt.value);
                onClose();
              }}
              className={`w-full flex items-center justify-between p-4 mb-1 rounded-xl transition-colors text-left group ${
                currentZone === opt.value 
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-600/50' 
                  : 'hover:bg-gray-800 text-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <Globe size={18} className={currentZone === opt.value ? 'text-blue-400' : 'text-gray-600 group-hover:text-gray-400'} />
                <span className="font-medium truncate">{opt.label}</span>
              </div>
              <span className="text-xs font-mono opacity-50 bg-black/20 px-2 py-1 rounded">
                {opt.offset || 'UTC'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ZoneSelector;