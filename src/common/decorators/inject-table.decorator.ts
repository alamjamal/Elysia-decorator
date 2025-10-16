import "reflect-metadata";
import { container, inject } from "tsyringe";

const TABLE_TOKEN_PREFIX = "TABLE_";
const TABLE_REGISTRY = new Map<any, string>();

// Create or get a unique token for a table
function getOrCreateTableToken(table: any): string {
  if (TABLE_REGISTRY.has(table)) {
    return TABLE_REGISTRY.get(table)!;
  }

  // Generate a unique token using Symbol or a counter
  const token = TABLE_TOKEN_PREFIX + TABLE_REGISTRY.size;
  TABLE_REGISTRY.set(table, token);

  // Register the table immediately
  if (!container.isRegistered(token)) {
    container.register(token, { useValue: table });
  }

  return token;
}

export function InjectTable(table: any): ParameterDecorator {
  const token = getOrCreateTableToken(table);

  // Return tsyringe's inject decorator
  return inject(token) as ParameterDecorator;
}

export function registerTables(tables: Record<string, any>) {
  for (const [name, table] of Object.entries(tables)) {
    const token = getOrCreateTableToken(table);
    if (!container.isRegistered(token)) {
      container.register(token, { useValue: table });
    }
  }
}
