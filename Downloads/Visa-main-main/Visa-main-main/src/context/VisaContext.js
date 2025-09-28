import React, { createContext, useState, useContext } from 'react';

// Create the context
const VisaContext = createContext(null);

// Create the provider component
export const VisaProvider = ({ children }) => {
  const [visaMID, setVisaMID] = useState(null);

  return (
    <VisaContext.Provider value={{ visaMID, setVisaMID }}>
      {children}
    </VisaContext.Provider>
  );
};

// Create a custom hook for easy access to the context
export const useVisa = () => {
  return useContext(VisaContext);
};
