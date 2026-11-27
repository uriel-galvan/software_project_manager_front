/**
 * Sesión, escritores del MCP y cargas de documentación. Una función por ruta;
 * sin lógica de pantalla.
 */
import { apiGet, apiSend } from './client';
import type {
  DocStatus,
  DocUpload,
  McpWriter,
  McpWriterInput,
  McpWriterSecret,
  Me,
  UploadMode,
} from '@/types/api';

export function fetchMe(signal?: AbortSignal): Promise<Me> {
  return apiGet<Me>('/auth/me/', undefined, signal);
}

export function logout(): Promise<void> {
  return apiSend<void>('POST', '/auth/logout/');
}

export function fetchWriters(
  includeRevoked: boolean,
  signal?: AbortSignal,
): Promise<McpWriter[]> {
  return apiGet<McpWriter[]>(
    '/mcp-writers/',
    { include_revoked: includeRevoked ? 'true' : undefined },
    signal,
  );
}

export function createWriter(input: McpWriterInput): Promise<McpWriterSecret> {
  return apiSend<McpWriterSecret>('POST', '/mcp-writers/', { ...input });
}

export function updateWriter(id: number, input: Partial<McpWriterInput>): Promise<McpWriter> {
  return apiSend<McpWriter>('PATCH', `/mcp-writers/${id}/`, { ...input });
}

export function rotateWriter(id: number): Promise<McpWriterSecret> {
  return apiSend<McpWriterSecret>('POST', `/mcp-writers/${id}/rotate/`);
}

export function revokeWriter(id: number): Promise<McpWriter> {
  return apiSend<McpWriter>('POST', `/mcp-writers/${id}/revoke/`);
}

export function fetchUploads(signal?: AbortSignal): Promise<DocUpload[]> {
  return apiGet<DocUpload[]>('/doc-uploads/', undefined, signal);
}

export function fetchUpload(id: number, signal?: AbortSignal): Promise<DocUpload> {
  return apiGet<DocUpload>(`/doc-uploads/${id}/`, undefined, signal);
}

export function createUpload(
  file: File,
  repoUrl: string,
  mode: UploadMode,
  environment: string,
): Promise<DocUpload> {
  const form = new FormData();
  form.set('file', file);
  form.set('repo_url', repoUrl);
  form.set('mode', mode);
  form.set('environment', environment);
  return apiSend<DocUpload>('POST', '/doc-uploads/', form);
}

export function fetchDocStatus(
  environment: string,
  service?: string,
  signal?: AbortSignal,
): Promise<DocStatus> {
  return apiGet<DocStatus>('/doc-status/', { environment, service }, signal);
}
