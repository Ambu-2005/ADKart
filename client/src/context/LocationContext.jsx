import { createContext, useContext, useState } from 'react';

const LocationContext = createContext(null);
const STORAGE_KEY = 'adkart_delivery_location';

const DEFAULT_LOCATION = {
  city: 'Bengaluru',
  pincode: '560001'
};

export function LocationProvider({ children }) {
  const [location, setLocationState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_LOCATION;
    } catch {
      return DEFAULT_LOCATION;
    }
  });

  const updateLocation = (next) => {
    const cleaned = {
      city: (next.city || 'India').trim(),
      pincode: (next.pincode || '560001').trim()
    };
    setLocationState(cleaned);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
  };

  return (
    <LocationContext.Provider value={{ location, updateLocation }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  return useContext(LocationContext);
}
