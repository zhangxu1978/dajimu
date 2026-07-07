interface LogEntry {
  timestamp: number;
  type: 'send' | 'receive' | 'tool_call' | 'error';
  content: string;
  data?: unknown;
}

const LOG_KEY = 'puzzle_ai_logs';
const MAX_LOGS = 1000;

export function logMessage(type: LogEntry['type'], content: string, data?: unknown): void {
  const entry: LogEntry = {
    timestamp: Date.now(),
    type,
    content,
    data
  };

  const logs = getLogs();
  logs.push(entry);
  
  if (logs.length > MAX_LOGS) {
    logs.shift();
  }

  localStorage.setItem(LOG_KEY, JSON.stringify(logs));

  console.debug(`[AI ${type.toUpperCase()}]`, content, data);
}

export function getLogs(): LogEntry[] {
  try {
    const data = localStorage.getItem(LOG_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function clearLogs(): void {
  localStorage.removeItem(LOG_KEY);
}

export function exportLogs(): string {
  const logs = getLogs();
  return JSON.stringify(logs, null, 2);
}

export function downloadLogs(): void {
  const logs = exportLogs();
  const blob = new Blob([logs], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ai-logs-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatLogEntry(entry: LogEntry): string {
  const date = new Date(entry.timestamp);
  const time = date.toLocaleTimeString('zh-CN');
  const typeColors: Record<LogEntry['type'], string> = {
    send: '[发送]',
    receive: '[接收]',
    tool_call: '[工具]',
    error: '[错误]'
  };
  return `${time} ${typeColors[entry.type]} ${entry.content}`;
}
