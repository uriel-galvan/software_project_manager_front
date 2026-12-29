/** Grupos de módulos del código que se usan mucho entre sí (`apis/knowledge/services/code_graph_communities.py`). */
import type { CodeGraphLevel } from './codegraph';

/** `domain` = sin infraestructura ni herramientas; `all` = grafo v1, sin papeles, entran todos. */
export type CommunityScope = 'domain' | 'all';

export interface CodeCommunity {
  id: number;
  modules: string[];
  lines: number;
  models: number;
  /** Peso (AC-D6) de las dependencias dentro del grupo. */
  internalWeight: number;
}

/** Una dependencia que quedaría entre dos grupos si se partiera por ellos. */
export interface CommunityBetweenEdge {
  source: string;
  target: string;
  weight: number;
}

/** Lo que el grupo `fromGroup` usa del grupo `toGroup`. */
export interface CommunityBetween {
  fromGroup: number;
  toGroup: number;
  weight: number;
  dependencies: number;
  /** Las más pesadas (hasta 5). */
  edges: CommunityBetweenEdge[];
}

export interface CodeCommunities {
  isAvailable: boolean;
  level: CodeGraphLevel;
  commit: string | null;
  scope: CommunityScope;
  /** De -0.5 a 1: más alto, grupos más separados. */
  modularity: number;
  groups: CodeCommunity[];
  isolated: string[];
  excluded: string[];
  between: CommunityBetween[];
  betweenOmitted: number;
}

/** Forma en el cable (snake_case), tal como la sirve el hub. */
export interface CodeCommunitiesWire {
  available: boolean;
  level: CodeGraphLevel;
  commit?: string;
  scope?: CommunityScope;
  modularity?: number;
  groups?: { id: number; modules: string[]; lines: number; models: number; internal_weight: number }[];
  isolated?: string[];
  excluded?: string[];
  between?: { from_group: number; to_group: number; weight: number; dependencies: number;
    edges: CommunityBetweenEdge[] }[];
  between_omitted?: number;
}
