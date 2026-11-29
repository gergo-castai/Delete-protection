import { seedAuditEvents, seedNodes } from './fixtures';
import type { AuditEvent, CastNode, NodeStatus } from './types';

const STORAGE_KEY = 'cast-delete-protection-prototype/db/v1';

type Database = {
  nodes: CastNode[];
  auditEvents: AuditEvent[];
};

const createDatabase = (): Database => ({
  nodes: seedNodes(),
  auditEvents: seedAuditEvents(),
});

const canUseStorage = () =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

const load = (): Database => {
  if (!canUseStorage()) {
    return createDatabase();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDatabase();
    }
    const parsed = JSON.parse(raw) as Partial<Database>;
    if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.auditEvents)) {
      return createDatabase();
    }
    return { nodes: parsed.nodes, auditEvents: parsed.auditEvents };
  } catch {
    return createDatabase();
  }
};

let database: Database = load();

const persist = () => {
  if (!canUseStorage()) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
  } catch {
    // Storage can be unavailable (private mode, quota); the in-memory
    // database still keeps the prototype usable for the session.
  }
};

export type DeleteNodeOptions = {
  /** Protected nodes require an explicit acknowledgement in the UI. */
  acknowledged: boolean;
};

export type MutationFailure = 'not-found' | 'protected' | 'injected';

export class MockApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'internal_error') {
    super(message);
    this.name = 'MockApiError';
    this.status = status;
    this.code = code;
  }
}

const findNode = (id: string) => database.nodes.find((node) => node.id === id);

const addAuditEvent = (
  event: Omit<AuditEvent, 'id' | 'timestamp'>
): AuditEvent => {
  const auditEvent: AuditEvent = {
    ...event,
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  database.auditEvents = [auditEvent, ...database.auditEvents];
  return auditEvent;
};

export const mockDb = {
  reset() {
    database = createDatabase();
    persist();
  },

  listNodes(): CastNode[] {
    return database.nodes.map((node) => ({ ...node }));
  },

  getNode(id: string): CastNode {
    const node = findNode(id);
    if (!node) {
      throw new MockApiError('Node not found', 404, 'not_found');
    }
    return { ...node };
  },

  deleteNode(id: string, options: DeleteNodeOptions): { node: CastNode } {
    const node = findNode(id);
    if (!node) {
      throw new MockApiError('Node not found', 404, 'not_found');
    }
    if (node.deleteProtection && !options.acknowledged) {
      throw new MockApiError(
        'Node is delete protected. Acknowledge the deletion to continue.',
        409,
        'delete_protected'
      );
    }
    database.nodes = database.nodes.filter((item) => item.id !== id);
    addAuditEvent({
      type: 'node.deleted',
      nodeId: node.id,
      nodeName: node.name,
      actor: 'you@cast.ai',
      message: `Node ${node.name} deleted`,
    });
    persist();
    return { node };
  },

  setDeleteProtection(id: string, enabled: boolean): CastNode {
    const node = findNode(id);
    if (!node) {
      throw new MockApiError('Node not found', 404, 'not_found');
    }
    node.deleteProtection = enabled;
    addAuditEvent({
      type: enabled
        ? 'node.delete_protection.enabled'
        : 'node.delete_protection.disabled',
      nodeId: node.id,
      nodeName: node.name,
      actor: 'you@cast.ai',
      message: `Delete protection ${enabled ? 'enabled' : 'disabled'} for ${
        node.name
      }`,
    });
    persist();
    return { ...node };
  },

  updateNodeStatus(id: string, status: NodeStatus): CastNode {
    const node = findNode(id);
    if (!node) {
      throw new MockApiError('Node not found', 404, 'not_found');
    }
    node.status = status;
    persist();
    return { ...node };
  },

  listAuditEvents(): AuditEvent[] {
    return database.auditEvents.map((event) => ({ ...event }));
  },
};
