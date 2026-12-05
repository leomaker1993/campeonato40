import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { Championship, EMPTY_CHAMPIONSHIP } from '../types';
import { subscribeToChampionship, updateChampionship as fbUpdate } from '../lib/firebase';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface ChampionshipContextType {
  data: Championship;
  saveStatus: SaveStatus;
  error: string | null;
  update: (fn: (current: Championship) => Championship) => Promise<void>;
}

const ChampionshipContext = createContext<ChampionshipContextType>({
  data: EMPTY_CHAMPIONSHIP,
  saveStatus: 'idle',
  error: null,
  update: async () => {},
});

export function ChampionshipProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Championship>(EMPTY_CHAMPIONSHIP);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToChampionship(
      (championship) => {
        setData(championship);
        setError(null);
      },
      (err) => {
        console.error('Firestore error:', err);
        setError('Error de conexion con la base de datos');
      },
    );
    return unsubscribe;
  }, []);

  const update = useCallback(async (fn: (current: Championship) => Championship) => {
    setSaveStatus('saving');
    try {
      await fbUpdate(fn);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (err) {
      console.error('Update error:', err);
      setSaveStatus('error');
      setError('Error al guardar');
    }
  }, []);

  return (
    <ChampionshipContext.Provider value={{ data, saveStatus, error, update }}>
      {children}
    </ChampionshipContext.Provider>
  );
}

export function useChampionship() {
  return useContext(ChampionshipContext);
}
