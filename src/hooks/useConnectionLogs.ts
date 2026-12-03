
import { useCallback, useState } from "react";

export type LogLevel =
  | "INFO"
  | "SUCCESS"
  | "WARN"
  | "ERROR";

export type ConnectionLog = {
  id: string;
  timestamp: Date;
  level: LogLevel;
  message: string;
};

const MAX_LOGS = 100;

export function useConnectionLogs() {
  const [logs, setLogs] = useState<ConnectionLog[]>([]);

  const addLog = useCallback(
    (level: LogLevel, message: string) => {
      const newLog: ConnectionLog = {
        id: crypto.randomUUID(),
        timestamp: new Date(),
        level,
        message,
      };

      setLogs((previous) =>
        [...previous, newLog].slice(-MAX_LOGS),
      );
    },
    [],
  );

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  return {
    logs,
    addLog,
    clearLogs,
  };
}
