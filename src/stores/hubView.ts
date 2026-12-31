/** Vista derivada del store del hub: filas del catálogo, salud y tráfico por servicio. */
import { healthIndex, healthViewOf, unreliableServices } from '@/utils/health';
import { trafficIndex, trafficOf } from '@/utils/graph';
import { cleanPlaceholder } from '@/utils/placeholder';
import type { ApiError } from '@/api/client';
import type { Environment, GraphPayload, Me, ServiceHealth, ServiceSummary, UnresolvedPayload } from '@/types/api';
import type { HealthView, ServiceRow } from '@/types/ui';
import type { HubBundle } from './hubStore';

export interface HubView {
  environment: Environment;
  me: Me | null;
  windowDays: number;
  services: ServiceSummary[];
  graph: GraphPayload | null;
  unresolved: UnresolvedPayload | null;
  healthOf: (slug: string) => HealthView;
  unreliable: ServiceHealth[];
  rows: ServiceRow[];
  /** Ningún servicio reporta y nadie llama a nada en este entorno. */
  isEnvironmentEmpty: boolean;
  isLoading: boolean;
  error: ApiError | null;
}

interface HubViewInput {
  environment: Environment;
  me: Me | null;
  windowDays: number;
  bundle: HubBundle | null;
  isLoading: boolean;
  error: ApiError | null;
}

export function buildHubView(input: HubViewInput): HubView {
  const { bundle } = input;
  const health = bundle?.health ?? null;
  const graph = bundle?.graph ?? null;
  const services = bundle?.services ?? [];
  const byHealth = healthIndex(health);
  const byTraffic = trafficIndex(graph);

  const healthOf = (slug: string): HealthView => healthViewOf(byHealth.get(slug));

  // Un servicio «está» en el entorno si el hub tiene fila de salud suya
  // (la crea el manifest) o si alguien lo tocó en el grafo.
  const present = new Set<string>([
    ...byHealth.keys(),
    ...(graph?.nodes ?? []).map((node) => node.service),
  ]);

  const rows: ServiceRow[] = services
    .filter((service) => present.has(service.reg_slug))
    .map((service) => {
      const traffic = trafficOf(byTraffic, service.reg_slug);
      return {
        slug: service.reg_slug,
        name: service.reg_name || service.reg_slug,
        description: service.reg_description,
        team: cleanPlaceholder(service.reg_owner_team),
        repoUrl: service.reg_repo_url,
        endpointCount: service.endpoint_count,
        consumerCount: traffic.consumerCount,
        dependencyCount: traffic.dependencyCount,
        callsInbound: traffic.callsInbound,
        health: healthOf(service.reg_slug),
      };
    });

  return {
    environment: input.environment,
    me: input.me,
    windowDays: input.windowDays,
    services,
    graph,
    unresolved: bundle?.unresolved ?? null,
    healthOf,
    unreliable: unreliableServices(health),
    rows,
    isEnvironmentEmpty:
      !input.isLoading && !input.error && rows.length === 0 && (bundle?.unresolved.hosts.length ?? 0) === 0,
    isLoading: input.isLoading,
    error: input.error,
  };
}
