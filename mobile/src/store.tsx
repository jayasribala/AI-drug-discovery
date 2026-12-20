// In-memory only: everything here resets when the app restarts.
import { createContext, useContext, useState, type ReactNode } from 'react';

export type Decision = { kind: 'Approved' | 'Adjusted' | 'Escalated'; atRecord: number; logsSeen: number };
export type Log = { patientId: string; doseTaken: boolean | null;sugar: number | null; symptoms: string[] };

type Store = {
  decisions: Record<string, Decision>;
  logs: Log[];
  decide: (patientId: string, decision: Decision) => void;
  addLog: (log: Log) => void;
};

const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [decisions, setDecisions] = useState<Store['decisions']>({});
  const [logs, setLogs] = useState<Log[]>([]);
  return (
    <Context.Provider
      value={{
        decisions,
        logs,
        decide: (id, d) => setDecisions((all) => ({ ...all, [id]: d })),
        addLog: (log) => setLogs((all) => [...all, log]),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error('StoreProvider is missing');
  return store;
}
