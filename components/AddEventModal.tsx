import React, { useState } from 'react';
import { X, Calendar, Clock, Globe } from 'lucide-react';
import { SavedEvent } from '../types';

interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: Omit<SavedEvent, 'id'>) => void;
  sourceZone: string;
  onChangeZone: () => void;
}

const AddEventModal: React.FC<AddEventModalProps> = ({
  isOpen,
  onClose,
  onSave,
  sourceZone,
  onChangeZone
}) => {
  const [label, setLabel] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  // Default to today/now if empty
  React.useEffect(() => {
    if (isOpen && !date) {
      const now = new Date();
      setDate(now.toISOString().split('T')[0]);
      setTime(now.toTimeString().slice(0, 5));
    }
  }, [isOpen, date]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (label && date && time) {
      onSave({ label, date, time, zone: sourceZone });
      onClose();
      setLabel('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 w-full max-w-md rounded-2xl flex flex-col shadow-2xl">
        <div className="p-4 border-b border-gray-800 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-white">Add Specific Time</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Event Label</label>
            <input
              type="text"
              required
              placeholder="e.g. Meeting with Tokyo Team"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1 flex items-center gap-1"><Calendar size={14}/> Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1 flex items-center gap-1"><Clock size={14}/> Time</label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
             <label className="block text-sm text-gray-400 mb-1 flex items-center gap-1"><Globe size={14}/> Timezone</label>
             <button
               type="button"
               onClick={onChangeZone}
               className="w-full bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg px-3 py-3 text-left text-blue-400 flex justify-between items-center transition-colors"
             >
               <span className="truncate">{sourceZone.replace(/_/g, ' ')}</span>
               <span className="text-xs text-gray-500">Change</span>
             </button>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-xl transition-colors mt-4"
          >
            Add to List
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddEventModal;