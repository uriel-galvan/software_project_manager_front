import { describe, expect, it } from 'vitest';
import {
  appendPage,
  applyStatusChange,
  canChangeFinding,
  nextStatuses,
  refRoute,
  viewFromPage,
} from './findings';
import type { Me } from '@/types/api';
import type { Finding, FindingsPage, FindingsView } from '@/types/findings';

function finding(id: number, over: Partial<Finding> = {}): Finding {
  return {
    id, service: 'billing', service_name: 'Billing', text: `h${id}`, location: '', status: 'open',
    origin: 'mcp', reporter: 'ana', kind: 'bug', ref: '', run_id: null,
    created_at: '2026-12-01T10:00:00Z', updated_at: '2026-12-01T10:00:00Z', ...over,
  };
}

function view(): FindingsView {
  return {
    findings: [finding(1), finding(2, { status: 'dismissed' })],
    counts: { open: 1, addressed: 0, dismissed: 1 },
    nextOffset: 50,
    kinds: ['bug'],
  };
}

describe('applyStatusChange', () => {
  it('reemplaza la fila y mueve el conteo del estado viejo al nuevo', () => {
    const next = applyStatusChange(view(), finding(1, { status: 'addressed' }), undefined);
    expect(next.findings[0]?.status).toBe('addressed');
    expect(next.counts).toEqual({ open: 0, addressed: 1, dismissed: 1 });
  });

  it('quita la fila si el filtro de estado ya no la incluye', () => {
    const next = applyStatusChange(view(), finding(1, { status: 'dismissed' }), 'open');
    expect(next.findings.map((row) => row.id)).toEqual([2]);
    expect(next.counts).toEqual({ open: 0, addressed: 0, dismissed: 2 });
  });

  it('no deja un conteo negativo ni toca una fila desconocida', () => {
    const base = view();
    expect(applyStatusChange(base, finding(99, { status: 'addressed' }), undefined)).toBe(base);
    const zero = { ...base, counts: { open: 0, addressed: 0, dismissed: 1 } };
    expect(applyStatusChange(zero, finding(1, { status: 'addressed' }), undefined).counts.open).toBe(0);
  });
});

describe('appendPage', () => {
  it('acumula sin repetir y toma conteos y cursor de la última respuesta', () => {
    const page: FindingsPage = {
      findings: [finding(2), finding(3)],
      counts: { open: 5, addressed: 1, dismissed: 1 },
      next_offset: null,
      kinds: ['bug', 'riesgo'],
    };
    const next = appendPage(view(), page);
    expect(next.findings.map((row) => row.id)).toEqual([1, 2, 3]);
    expect(next.nextOffset).toBeNull();
    expect(next.counts.open).toBe(5);
    expect(viewFromPage(page).kinds).toEqual(['bug', 'riesgo']);
  });
});

describe('canChangeFinding', () => {
  const admin: Me = { authenticated: true, permissions: ['HUB.ADMIN'] };
  const writer: Me = { authenticated: true, services: { billing: ['SERVICE.READ', 'SERVICE.DOCUMENT'] } };
  const reader: Me = { authenticated: true, services: { billing: ['SERVICE.READ'] } };

  it('exige escritura sobre el servicio', () => {
    expect(canChangeFinding(writer, { service: 'billing' })).toBe(true);
    expect(canChangeFinding(reader, { service: 'billing' })).toBe(false);
    expect(canChangeFinding(writer, { service: 'crm' })).toBe(false);
    expect(canChangeFinding(null, { service: 'billing' })).toBe(false);
  });

  it('los hallazgos sin servicio son solo de administradoras', () => {
    expect(canChangeFinding(admin, { service: null })).toBe(true);
    expect(canChangeFinding(writer, { service: null })).toBe(false);
  });
});

describe('nextStatuses y refRoute', () => {
  it('ofrece atender o descartar un abierto, y reabrir los demás', () => {
    expect(nextStatuses('open')).toEqual(['addressed', 'dismissed']);
    expect(nextStatuses('addressed')).toEqual(['open']);
    expect(nextStatuses('dismissed')).toEqual(['open']);
  });

  it('enlaza notas y endpoints por id; el resto es solo texto', () => {
    expect(refRoute('nota:billing/ventas', 'billing', 'prod')).toEqual({
      screen: 'note', env: 'prod', noteSlug: 'billing/ventas',
    });
    expect(refRoute('endpoint:42', 'billing', 'prod')).toEqual({
      screen: 'endpoint', env: 'prod', slug: 'billing', endpointId: 42,
    });
    expect(refRoute('endpoint:42', null, 'prod')).toBeNull();
    expect(refRoute('endpoint:GET /x@billing', 'billing', 'prod')).toBeNull();
    expect(refRoute('guia:x', 'billing', 'prod')).toBeNull();
    expect(refRoute('', null, 'prod')).toBeNull();
  });
});
