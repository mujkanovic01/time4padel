import { createContext, useContext, useState } from 'react';

// Account data and actions, provided by AppProvider in session.jsx.
export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

// Runs an async action, tracking whether it is busy and any error to show.
export const useAction = () => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
};
