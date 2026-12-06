import { useState } from 'react';
import { MapPin, X } from 'lucide-react';
import { useLocationContext } from '../../context/LocationContext.jsx';

const POPULAR_CITIES = [
  { city: 'Bengaluru', pincode: '560001' },
  { city: 'Mumbai', pincode: '400001' },
  { city: 'New Delhi', pincode: '110001' },
  { city: 'Hyderabad', pincode: '500001' },
  { city: 'Chennai', pincode: '600001' },
  { city: 'Pune', pincode: '411001' }
];

export function LocationModal({ open, onClose }) {
  const { location, updateLocation } = useLocationContext();
  const [city, setCity] = useState(location.city);
  const [pincode, setPincode] = useState(location.pincode);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setError('Please enter a valid 6-digit Indian pincode.');
      return;
    }
    if (!city.trim()) {
      setError('Please enter your city name.');
      return;
    }
    setError('');
    updateLocation({ city, pincode });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-adkart-navy text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-adkart-orange" />
            <h3 className="font-bold text-base">Choose your delivery location</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-300 hover:text-white"
            aria-label="Close location modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-adkart-muted">
            Delivery speed and availability update based on your pincode.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-adkart-ink mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-adkart-orange"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-adkart-ink mb-1">Pincode</label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="560001"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-adkart-orange"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <div>
            <p className="text-xs font-semibold text-adkart-muted mb-2">Quick Select Metro</p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_CITIES.map((item) => (
                <button
                  key={item.pincode}
                  type="button"
                  onClick={() => {
                    updateLocation(item);
                    onClose();
                  }}
                  className="text-xs px-2.5 py-1.5 rounded-md border border-slate-200 hover:border-adkart-orange hover:text-adkart-orange transition font-medium"
                >
                  {item.city} ({item.pincode})
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-adkart-orange hover:bg-adkart-orange-hover text-white font-semibold py-2.5 rounded-lg text-sm transition"
          >
            Apply Delivery Location
          </button>
        </form>
      </div>
    </div>
  );
}
