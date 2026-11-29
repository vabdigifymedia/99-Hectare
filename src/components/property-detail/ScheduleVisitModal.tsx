import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  Phone, 
  CheckCircle2, 
  X, 
  Video, 
  MapPin, 
  ShieldCheck 
} from 'lucide-react';
import { DetailedProperty } from '../../types/marketplace';
import { visitsService, inquiriesService, tokenStorage, ApiError } from '../../api';

interface ScheduleVisitModalProps {
  property: DetailedProperty;
  isOpen: boolean;
  onClose: () => void;
}

const timeSlots = [
  '10:00 AM',
  '11:30 AM',
  '01:00 PM',
  '03:00 PM',
  '05:00 PM',
  '06:30 PM'
];

export const ScheduleVisitModal: React.FC<ScheduleVisitModalProps> = ({
  property,
  isOpen,
  onClose,
}) => {
  // Generate next 5 dates
  const dates = React.useMemo(() => {
    const list = [];
    const today = new Date();
    for (let i = 1; i <= 6; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      list.push({
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dateStr: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        iso: d.toISOString().split('T')[0],
      });
    }
    return list;
  }, []);

  const [selectedDate, setSelectedDate] = useState(dates[0]?.iso || '');
  const [selectedTime, setSelectedTime] = useState(timeSlots[0]);
  const [visitType, setVisitType] = useState<'in-person' | 'video'>('in-person');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !phone.trim()) {
      setError('Please fill in your name and phone number to confirm the visit.');
      return;
    }
    if (!tokenStorage.getAccess()) {
      setError('Please sign in first to schedule a property visit.');
      return;
    }

    const propIdNum = Number(property.id);
    if (isNaN(propIdNum)) {
      setError('Invalid property identifier.');
      return;
    }

    setIsSubmitting(true);
    try {
      await visitsService.create({
        property_id: propIdNum,
        requested_date: `${selectedDate}T10:00:00`,
        user_notes: `Requested by ${name.trim()} (${phone.trim()}), slot: ${selectedTime}, type: ${visitType}`,
      });

      await inquiriesService.create({
        property_id: propIdNum,
        name: name.trim(),
        phone: phone.trim(),
        message: `Site visit scheduled for ${selectedDate} at ${selectedTime} (${visitType})`,
        source: 'web',
      }).catch(() => {});

      setIsConfirmed(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to schedule property visit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsConfirmed(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h3 className="text-base sm:text-lg font-serif font-bold text-slate-900">
              Schedule Property Visit
            </h3>
            <p className="text-xs text-slate-500 truncate max-w-xs">{property.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto">
          {isConfirmed ? (
            <div className="text-center py-6 space-y-4 animate-fadeIn">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h4 className="text-lg font-bold text-slate-900">Site Visit Confirmed!</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Your appointment has been registered with the certified property manager.
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-left text-xs space-y-2 max-w-sm mx-auto">
                <div className="flex justify-between">
                  <span className="text-slate-500">Property:</span>
                  <span className="font-semibold text-slate-800">{property.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date & Time:</span>
                  <span className="font-semibold text-slate-800">{selectedDate} at {selectedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Visit Mode:</span>
                  <span className="font-semibold text-slate-800 capitalize">{visitType === 'in-person' ? 'In-person Site Visit' : 'Live Video Tour'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Visitor Contact:</span>
                  <span className="font-semibold text-slate-800">{name} ({phone})</span>
                </div>
              </div>

              <p className="text-xs text-emerald-700 font-medium">
                A confirmation SMS & calendar invite will be sent to your phone.
              </p>

              <button
                onClick={handleReset}
                className="mt-4 px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
              >
                Close Window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Visit Type Toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Visit Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setVisitType('in-person')}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                      visitType === 'in-person'
                        ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-xs'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                    <span>In-Person Site Visit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVisitType('video')}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                      visitType === 'video'
                        ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-xs'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    <span>Live Video Walkthrough</span>
                  </button>
                </div>
              </div>

              {/* Date Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Date
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {dates.map((d) => (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setSelectedDate(d.iso)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        selectedDate === d.iso
                          ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-[10px] uppercase font-semibold opacity-80">{d.dayName}</div>
                      <div className="text-xs font-bold mt-0.5">{d.dateStr}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Slots */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Time Slot
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`p-2 rounded-xl border text-xs font-medium transition-all ${
                        selectedTime === slot
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Visitor Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit number"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {error && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {error}
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition-all"
              >
                {isSubmitting ? 'Confirming Appointment...' : 'Confirm Property Visit'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
