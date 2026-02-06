import React, { useState } from 'react';
import { Bookmark, Trash2, X, Plus, Play } from 'lucide-react';
import { Preset } from '../types';

interface PresetManagerProps {
  isOpen: boolean;
  onClose: () => void;
  presets: Preset[];
  onSave: (name: string) => void;
  onLoad: (preset: Preset) => void;
  onDelete: (id: string) => void;
  currentSource: string;
  currentTarget: string;
}

const PresetManager: React.FC<PresetManagerProps> = ({
  isOpen,
  onClose,
  presets,
  onSave,
  onLoad,
  onDelete,
  currentSource,
  currentTarget
}) => {
  const [newName, setNewName] = useState('');

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      onSave(newName);
      setNewName('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 w-full max-w-md rounded-2xl flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-800/50">
          <div className="flex items-center gap-2">
            <Bookmark className="text-blue-400" size={20} />
            <h3 className="text-lg font-semibold text-white">Saved Conversions</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-700 rounded-full text-gray-400">
            <X size={20} />
          </button>
        </div>

        {/* Create New */}
        <div className="p-4 border-b border-gray-800 bg-gray-900">
           <form onSubmit={handleSave} className="flex gap-2">
             <input 
               type="text" 
               placeholder="Name current pair (e.g. Work to Home)..."
               value={newName}
               onChange={(e) => setNewName(e.target.value)}
               className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none"
             />
             <button 
               type="submit"
               disabled={!newName.trim()}
               className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-1"
             >
               <Plus size={16} /> Save
             </button>
           </form>
           <div className="mt-2 text-xs text-gray-500 px-1">
             Saving: <span className="text-gray-400">{currentSource}</span> ➝ <span className="text-gray-400">{currentTarget}</span>
           </div>
        </div>

        {/* List */}
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {presets.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No saved presets yet.
            </div>
          ) : (
            <div className="space-y-2">
              {presets.map((preset) => (
                <div key={preset.id} className="group bg-gray-800/50 hover:bg-gray-800 rounded-xl p-3 flex items-center justify-between border border-transparent hover:border-gray-700 transition-all">
                   <div className="flex-1 min-w-0" onClick={() => { onLoad(preset); onClose(); }} role="button">
                      <h4 className="font-medium text-white truncate">{preset.name}</h4>
                      <div className="text-xs text-gray-400 flex items-center gap-1 truncate">
                        {preset.sourceZone.split('/').pop()} <span className="text-gray-600">→</span> {preset.targetZone.split('/').pop()}
                      </div>
                   </div>
                   <div className="flex items-center gap-1">
                     <button 
                       onClick={() => { onLoad(preset); onClose(); }}
                       className="p-2 hover:bg-blue-600/20 text-blue-400 rounded-lg transition-colors"
                       title="Load"
                     >
                       <Play size={16} />
                     </button>
                     <button 
                       onClick={() => onDelete(preset.id)}
                       className="p-2 hover:bg-red-600/20 text-gray-500 hover:text-red-400 rounded-lg transition-colors"
                       title="Delete"
                     >
                       <Trash2 size={16} />
                     </button>
                   </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default PresetManager;
