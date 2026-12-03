/** Contratos ficticios para probar el frontend sin escrituras al backend real. */
const date = '2026-12-01T12:00:00Z';
export const serviceFixtures = ['helpdesk', 'software-manager'].map((slug, index) => ({ reg_index: index + 1, reg_slug: slug, reg_name: index ? 'Registry Hub' : 'Help Desk', reg_description: 'Servicio de prueba', reg_owner_team: index ? 'Plataforma' : 'Soporte', reg_repo_url: `https://example.invalid/${slug}`, reg_locked_fields: [], endpoint_count: 1, reg_created_at: date, reg_updated_at: date, hosts: [] }));
const endpoint = { regd3_index: 1, service: 'helpdesk', regd3_environment: 'dev', regd3_method: 'GET', regd3_path_template: '/api/tickets/', regd3_summary: '', regd3_owner_team: 'Soporte', regd3_tags: ['tickets'], regd3_isdeprecated: false, regd3_retired_at: null, regd3_description: 'Consulta documentada de tickets', regd3_use_case: 'Bandeja de atención', regd3_requires: {}, regd3_declared_deps: [], regd3_operation_id: 'tickets_list', regd3_schema: { responses: { '200': { description: 'OK' } } }, regd3_shape: '/api/tickets/', regd3_inbound_label: 'GET /api/tickets/', regd3_first_seen: date, regd3_last_seen: date };
// Variante con varias etiquetas, un endpoint sin etiqueta, uno sin resumen y uno deprecado (B4).
const extraEndpoints = [
  { regd3_index: 2, regd3_method: 'POST', regd3_path_template: '/api/tickets/', regd3_summary: '', regd3_tags: ['tickets'] },
  { regd3_index: 3, regd3_method: 'GET', regd3_path_template: '/api/tickets/{id}/', regd3_summary: 'Detalle del ticket', regd3_tags: ['tickets'] },
  { regd3_index: 4, regd3_method: 'GET', regd3_path_template: '/api/accesos/', regd3_summary: 'Lista de accesos', regd3_tags: ['accesos', 'tickets'] },
  { regd3_index: 5, regd3_method: 'DELETE', regd3_path_template: '/api/accesos/{id}/', regd3_summary: 'Elimina un acceso', regd3_tags: ['accesos'], regd3_isdeprecated: true },
  { regd3_index: 6, regd3_method: 'GET', regd3_path_template: '/api/salud/', regd3_summary: 'Estado del servicio', regd3_tags: [] },
  { regd3_index: 7, regd3_method: 'GET', regd3_path_template: '/api/reportes/', regd3_summary: '', regd3_tags: ['reportes'] },
].map(extra => ({ ...Object.fromEntries(Object.entries(endpoint).filter(([key]) => !['regd3_description', 'regd3_use_case'].includes(key))), ...extra }));
const health = serviceFixtures.map(service => ({ service: service.reg_slug, last_batch_at: date, last_manifest_at: date, batches_24h: 1, instances_24h: 1, calls_24h: 12, dropped_24h: 0, sample_rate: 1, signals: { reporting_incomplete: false, deploys_without_reporting: false, partial_sampling: false }, reliable: true }));
const endpointSummary = Object.fromEntries(Object.entries(endpoint).filter(([key]) => !['regd3_description', 'regd3_use_case'].includes(key)));
const notes = ['modulo', 'endpoint', 'especial'].map((type, index) => ({ slug: `helpdesk/nota-${index}`, title: ['Módulo de Atención', 'Nota del Endpoint', 'Contenido Especial'][index], type, service: 'helpdesk', module: 'tickets', status: 'current', obsolete: false, reviewed: true, updated_at: date }));
const guide = { id: 7, service: 'helpdesk', slug: 'atencion', title: 'Manual de Atención', status: 'published', metadata: {}, published_revision: 1, draft_revision: null, draft_valid: null, template: 'operativo', updated_at: date, vigencia: { state: 'current', causes: [], validated: null }, vigencia_detalle: { state: 'current', causes: [], validated: null }, revisions: [{ number: 1, title: 'Manual de Atención', template: null, origin: 'web', author: 'Prueba', valid: true, errors: 0, endpoints: [1], front_commit: '', created_at: date }], events: [], assets: 0, checklist: [], draft_review: null };
const template = { slug: 'operativo', name: 'Plantilla Operativa', description: 'Plantilla de prueba', scope: 'service', service: 'helpdesk', active: true, version: 1, versions: [1], sections: ['objetivo'], required_sections: ['objetivo'], definition: { secciones: [{ id: 'objetivo', titulo: 'Objetivo', bloques_permitidos: ['texto'], obligatoria: true }] } };

/** @param {import('playwright').Page} page @param {{manyEndpoints?:boolean, readOnly?:boolean, failConsumers?:boolean, failNotes?:boolean, empty?:boolean, delayNotes?:number}} options @returns {Promise<{writes:Array<{url:string,body:string|null}>,missing:string[]}>} */
export async function installUxFixtures(page, options = {}) {
  const writes = []; const missing = [];
  await page.route('**/services/apis/**', async route => {
    const request = route.request(); const url = new URL(request.url()); const resource = url.pathname.replace('/services/apis', '');
    const send = (data, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(status >= 400 ? { status: 'error', error: 'Error controlado para pruebas' } : { status: 'success', data }) });
    if (request.method() !== 'GET') {
      writes.push({ url: request.url(), body: request.postData() });
      // Todas las escrituras son interceptadas; nunca pasan al servidor real.
      return send(null, 400);
    }
    if (resource === '/auth/me/') return send({ authenticated: true, login: 'Prueba UX', permissions: options.readOnly ? [] : ['HUB.ADMIN'], services: Object.fromEntries(serviceFixtures.map(service => [service.reg_slug, options.readOnly ? ['SERVICE.READ'] : ['SERVICE.READ', 'SERVICE.MANAGE', 'SERVICE.DOCUMENT']])) });
    if (resource === '/services/') return send({ count: options.empty ? 0 : serviceFixtures.length, next: null, previous: null, results: options.empty ? [] : serviceFixtures });
    if (/^\/services\/[^/]+\/$/.test(resource)) return send(serviceFixtures.find(service => resource.includes(`/${service.reg_slug}/`)) || serviceFixtures[0]);
    if (/^\/services\/[^/]+\/endpoints\/$/.test(resource)) return send(options.empty ? [] : options.manyEndpoints ? [endpointSummary, ...extraEndpoints] : [endpointSummary]);
    if (resource === '/graph/') return send({ environment: url.searchParams.get('environment'), since_days: 7, nodes: options.empty ? [] : serviceFixtures.map(service => ({ service: service.reg_slug, reliable: true })), edges: options.manyEndpoints ? [{ source: 'helpdesk', target: 'software-manager', operations: 3, calls: 10, errors: 0, stale: false }, { source: 'software-manager', target: 'helpdesk', operations: 2, calls: 5, errors: 0, stale: false }] : [], warnings: [] });
    if (resource === '/health/') return send({ environment: 'dev', services: options.empty ? [] : health });
    if (resource === '/unresolved/') return send({ environment: 'dev', hosts: [] });
    if (resource === '/endpoints/1/') return send(endpoint);
    if (/^\/endpoints\/[2-7]\/consumers\/$/.test(resource)) return send({ endpoint: '/api/tickets/', service: 'helpdesk', retired_at: null, consumers: [], declared_only: [] });
    if (resource === '/endpoints/1/consumers/') return options.failConsumers ? send(null, 503) : send({ endpoint: '/api/tickets/', service: 'helpdesk', retired_at: null, consumers: [], declared_only: [] });
    if (resource === '/notes/') {
      if (options.delayNotes) await new Promise(resolve => setTimeout(resolve, options.delayNotes));
      return options.failNotes ? send(null, 503) : send({ total: notes.length, truncated: false, types: { modulo: 1, endpoint: 1, especial: 1 }, notes });
    }
    if (resource.startsWith('/notes/')) return send({ ...notes[0], body: '# Nota Técnica\n\nContenido del módulo.', links: [], tags: [], aliases: [], source_files: [], routes: [], methods: [], view_exists_in_ast: null, endpoint_ids: [1] });
    if (resource === '/guides/') return send({ guides: options.empty ? [] : [guide], next_offset: null });
    if (resource === '/guides/7/') return send(guide);
    if (resource === '/guides/7/revisions/1/') return send({ ...guide.revisions[0], guide: 7, content: {}, validation_errors: [], problems: [], front_repo: '', front_files: [], metadata: {}, assets: [], html: '<article><h1>Manual de Atención</h1><p>Lectura del manual.</p></article>' });
    if (resource === '/guide-templates/') return send({ templates: [template] });
    if (resource.startsWith('/guide-templates/')) return send(template);
    if (resource === '/search/') return send({ query: url.searchParams.get('q'), results: [endpoint] });
    if (resource === '/doc-status/') return send({ environment: 'dev', services: [] });
    if (resource === '/doc-uploads/' || resource === '/mcp-writers/' || resource === '/tokens/') return send([]);
    if (resource.endsWith('/frontend/')) return send(null, 404);
    missing.push(resource); return send(null, 404);
  });
  return { writes, missing };
}
