export type NodeStatus = 'ready' | 'not-ready' | 'draining';

export type ResourceOffering = 'on-demand' | 'spot';

export type WorkloadType = 'DaemonSet' | 'Deployment' | 'StatefulSet';

export type NodeManagedBy = 'cast-ai' | 'self-managed';

export type ResourceBreakdown = {
  /** Provisioned amount shown as the headline metric. */
  provisioned: number;
  requestedCores: number;
  allocatableCores: number;
  overheadCores: number;
  requestedPercent: number;
  allocatablePercent: number;
  overheadPercent: number;
};

export type MemoryBreakdown = {
  provisionedGib: number;
  requestedGib: number;
  allocatableGib: number;
  overheadGib: number;
  requestedPercent: number;
  allocatablePercent: number;
  overheadPercent: number;
};

export type NodeResources = {
  cpu: ResourceBreakdown;
  memory: MemoryBreakdown;
  storage?: {
    provisionedGib: number;
    usedPercent: number;
  };
  gpuCount: number;
};

export type NodePricing = {
  listPricePerHour: number;
  effectivePricePerHour: number;
  effectivePricePerCpu: number;
  effectivePricePerGibMemory: number;
  hasDiscounts: boolean;
};

export type NodeWorkload = {
  id: string;
  name: string;
  type: WorkloadType;
  namespace: string;
  podsOnNode: string;
  cpuCores: number;
  memoryGib: number;
  binPackingReady: boolean;
};

export type NodeMetadata = {
  instanceType: string;
  provider: string;
  region: string;
  zone: string;
  architecture: string;
  os: string;
  kubeletVersion: string;
  containerRuntime: string;
  capacity: string;
  allocatable: string;
  labels: Record<string, string>;
  taints: string[];
};

export type CastNode = {
  id: string;
  name: string;
  instanceType: string;
  workload: string;
  managedBy: NodeManagedBy;
  resourceOffering: ResourceOffering;
  pricing: NodePricing;
  resources: NodeResources;
  status: NodeStatus;
  /** Node-level delete protection. Off by default. */
  deleteProtection: boolean;
  /** Manually provisioned edge node (shown as "Extended" in the console). */
  isExtended: boolean;
  createdAt: string;
  workloads: NodeWorkload[];
  metadata: NodeMetadata;
};

export type AuditEventType =
  | 'node.deleted'
  | 'node.delete_protection.enabled'
  | 'node.delete_protection.disabled';

export type AuditEvent = {
  id: string;
  type: AuditEventType;
  nodeId: string;
  nodeName: string;
  actor: string;
  message: string;
  timestamp: string;
};

export type Cluster = {
  id: string;
  name: string;
  provider: string;
  region: string;
  organization: string;
};

export type NodesFilter = {
  search: string;
  workload: string;
  managedBy: string;
  status: string;
};
