'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ProfileContextType {
  name: string;
  setName: (name: string) => void;
  photo: string;
  setPhoto: (photo: string) => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

const useSafeLocalStorage = (key: string, initialValue: any) => {
    const [storedValue, setStoredValue] = useState(() => {
        if (typeof window === 'undefined') {
          return initialValue;
        }
        try {
          const item = window.localStorage.getItem(key);
          return item ? JSON.parse(item) : initialValue;
        } catch (error) {
          console.error(error);
          return initialValue;
        }
    });

    const setValue = (value: any) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            if (typeof window !== 'undefined') {
                window.localStorage.setItem(key, JSON.stringify(valueToStore));
            }
        } catch (error) {
            console.error(error);
        }
    };

    return [storedValue, setValue];
}


export const ProfileProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [name, setName] = useSafeLocalStorage('profile_name', 'Officer 734');
  const [photo, setPhoto] = useSafeLocalStorage('profile_photo', '');
  
  return (
    <ProfileContext.Provider value={{ name, setName, photo, setPhoto }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = (): ProfileContextType => {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};
