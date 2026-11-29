import { demoStore, scenarioLatency } from './demoStore';
import { MockApiError, mockDb } from './mockDb';
import type { DeleteNodeOptions } from './mockDb';
import type { AuditEvent, CastNode } from './types';

export { MockApiError } from './mockDb';
export type { DeleteNodeOptions } from './mockDb';

const wait = (ms: number) =>
  new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });

type RequestKind = 'read' | 'delete' | 'delete-protection';

const request = async <T>(kind: RequestKind, handler: () => T): Promise<T> => {
  const settings = demoStore.getSnapshot();
  await wait(scenarioLatency[settings.scenario]);

  if (settings.scenario === 'failure') {
    throw new MockApiError(
      'The request failed. The demo is configured to simulate an API error.',
      503,
      'demo_failure'
    );
  }

  if (
    (kind === 'delete' && settings.failDelete) ||
    (kind === 'delete-protection' && settings.failDeleteProtection)
  ) {
    throw new MockApiError(
      'The request was rejected by the API. Please try again.',
      500,
      'demo_failure'
    );
  }

  return handler();
};

/**
 * Mock API client. Mirrors the shape of the console's generated clients:
 * async functions returning typed payloads and throwing typed errors.
 * No network access is required to run the prototype.
 */
export const api = {
  getNodes: (): Promise<CastNode[]> =>
    request('read', () =>
      demoStore.getSnapshot().scenario === 'empty' ? [] : mockDb.listNodes()
    ),

  getNode: (id: string): Promise<CastNode> =>
    request('read', () => {
      if (demoStore.getSnapshot().scenario === 'empty') {
        throw new MockApiError('Node not found', 404, 'not_found');
      }
      return mockDb.getNode(id);
    }),

  deleteNode: (id: string, options: DeleteNodeOptions): Promise<CastNode> =>
    request('delete', () => mockDb.deleteNode(id, options).node),

  setDeleteProtection: (id: string, enabled: boolean): Promise<CastNode> =>
    request('delete-protection', () => mockDb.setDeleteProtection(id, enabled)),

  getAuditEvents: (): Promise<AuditEvent[]> =>
    request('read', () => mockDb.listAuditEvents()),

  resetDemoData: () => mockDb.reset(),
};

export const parseApiError = (error: unknown, fallback: string): string => {
  if (error instanceof MockApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};
