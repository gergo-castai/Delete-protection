import { describe, expect, it } from 'vitest';

import { MockApiError, mockDb } from './mockDb';

const firstProtectedNode = () => {
  const node = mockDb.listNodes().find((item) => item.deleteProtection);
  if (!node) {
    throw new Error('Fixture is missing a protected node');
  }
  return node;
};

describe('mockDb delete protection', () => {
  it('rejects deleting a protected node without an acknowledgment', () => {
    const node = firstProtectedNode();

    expect(() => mockDb.deleteNode(node.id, { acknowledged: false })).toThrow(
      MockApiError
    );
    expect(() => mockDb.deleteNode(node.id, { acknowledged: false })).toThrow(
      /delete protected/i
    );
    expect(mockDb.listNodes()).toHaveLength(4);
  });

  it('deletes a protected node when the deletion is acknowledged', () => {
    const node = firstProtectedNode();

    const result = mockDb.deleteNode(node.id, { acknowledged: true });

    expect(result.node.id).toBe(node.id);
    expect(mockDb.listNodes().some((item) => item.id === node.id)).toBe(false);
    const events = mockDb.listAuditEvents();
    expect(events[0]).toMatchObject({
      type: 'node.deleted',
      nodeId: node.id,
    });
  });

  it('deletes unprotected nodes with the standard confirmation', () => {
    const node = mockDb.listNodes().find((item) => !item.deleteProtection);
    expect(node).toBeDefined();

    mockDb.deleteNode(node!.id, { acknowledged: true });

    expect(mockDb.listNodes().some((item) => item.id === node!.id)).toBe(false);
  });

  it('toggles delete protection and records audit events', () => {
    const node = mockDb.listNodes().find((item) => !item.deleteProtection)!;

    const enabled = mockDb.setDeleteProtection(node.id, true);
    expect(enabled.deleteProtection).toBe(true);
    expect(mockDb.getNode(node.id).deleteProtection).toBe(true);

    const disabled = mockDb.setDeleteProtection(node.id, false);
    expect(disabled.deleteProtection).toBe(false);

    const events = mockDb.listAuditEvents();
    expect(events[0].type).toBe('node.delete_protection.disabled');
    expect(events[1].type).toBe('node.delete_protection.enabled');
    expect(events[0].nodeId).toBe(node.id);
  });

  it('throws a 404 for unknown nodes', () => {
    expect(() => mockDb.getNode('missing-node')).toThrow(MockApiError);
    expect(() => mockDb.getNode('missing-node')).toThrow(/not found/i);
  });

  it('restores the fixtures on reset', () => {
    const protectedNode = firstProtectedNode();
    mockDb.deleteNode(protectedNode.id, { acknowledged: true });
    expect(mockDb.listNodes()).toHaveLength(3);

    mockDb.reset();

    expect(mockDb.listNodes()).toHaveLength(4);
    expect(mockDb.listNodes().some((item) => item.deleteProtection)).toBe(true);
  });
});
