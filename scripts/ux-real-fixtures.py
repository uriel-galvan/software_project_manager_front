"""Preparación y limpieza EXCLUSIVA de los recursos helpdesk de una ejecución UX.

Se ejecuta en Django por stdin. Nunca imprime secretos ni modifica filas previas.
"""
import hashlib
import io
import json
import os
import re
import zipfile

from django.db import transaction
from apis.catalog.models import reg_mstr, regd3_endpoint, regd1_host
from apis.ingest.models import regd4_token
from apis.knowledge.models import regd10_note, regd17_upload
from apis.guides.models import regd23_template, regd25_guide
from apis.guides.services.revisions import save_guide

prefix = os.environ['UX_TEST_PREFIX']
assert re.fullmatch(r'uxv-1203-[a-f0-9]{6}', prefix), 'Prefijo de validación inválido'
action = os.environ['UX_TEST_ACTION']
service = reg_mstr.objects.get(reg_slug='helpdesk')


def own():
    return {
        'guides': regd25_guide.objects.filter(regd25_reg_index=service, regd25_slug=prefix),
        'templates': regd23_template.objects.filter(regd23_reg_index=service, regd23_slug=prefix),
        'notes': regd10_note.objects.filter(regd10_reg_index=service, regd10_slug__startswith=f'helpdesk/{prefix}'),
        'uploads': regd17_upload.objects.filter(regd17_reg_index=service, regd17_filename=f'{prefix}.zip'),
        'tokens': regd4_token.objects.filter(regd4_reg_index=service, regd4_label=prefix),
    }


def snapshot():
    queries = {
        'service': reg_mstr.objects.filter(pk=service.pk),
        'endpoints': regd3_endpoint.objects.filter(regd3_reg_index=service),
        'hosts': regd1_host.objects.filter(regd1_reg_index=service),
        'tokens': regd4_token.objects.filter(regd4_reg_index=service).exclude(regd4_label=prefix),
        'notes': regd10_note.objects.filter(regd10_reg_index=service).exclude(regd10_slug__startswith=f'helpdesk/{prefix}'),
        'uploads': regd17_upload.objects.filter(regd17_reg_index=service).exclude(regd17_filename=f'{prefix}.zip'),
        'templates': regd23_template.objects.filter(regd23_reg_index=service).exclude(regd23_slug=prefix),
        'guides': regd25_guide.objects.filter(regd25_reg_index=service).exclude(regd25_slug=prefix),
    }
    return {name: {'count': query.count(), 'sha256': hashlib.sha256(
        json.dumps(list(query.order_by('pk').values()), sort_keys=True, default=str).encode()).hexdigest()}
        for name, query in queries.items()}


if action == 'baseline':
    assert not any(query.exists() for query in own().values()), 'El prefijo ya existe; no reutilizar'
    print(json.dumps({'prefix': prefix, 'service': 'helpdesk', 'snapshot': snapshot()}))
elif action == 'seed-guide':
    assert not own()['guides'].exists(), 'La guía ya existe; no actualizar'
    template = regd23_template.objects.get(regd23_reg_index=service, regd23_slug=prefix)
    version = template.versions.order_by('-regd24_number').first()
    saved = save_guide(service=service, slug=prefix, title=f'{prefix} Manual de validación temporal',
        content={'secciones': [{'id': 'objetivo', 'bloques': [{'tipo': 'texto',
            'md': f'{prefix}: documento temporal exclusivo de validación. Se elimina al terminar.'}]}]},
        template=version, metadata={'validacion': prefix}, author=prefix)
    assert not saved.errors, saved.errors
    print(json.dumps({'guide': saved.guide.pk, 'revision': saved.revision.regd26_number}))
elif action == 'zip':
    import base64
    data = io.BytesIO()
    with zipfile.ZipFile(data, 'w', zipfile.ZIP_DEFLATED) as archive:
        archive.writestr(f'{prefix}.md', f'---\ntitle: {prefix} Nota temporal de validacion\ntype: glosario\n---\n\n# {prefix}\n\nNota temporal; se elimina al terminar.\n')
    print(json.dumps({'zip': base64.b64encode(data.getvalue()).decode()}))
elif action == 'cleanup':
    queries = own()
    assert not queries['uploads'].filter(regd17_status__in=['pending', 'processing']).exists(), 'La carga aún está trabajando; esperar antes de limpiar'
    assert all(not guide.assets.exists() for guide in queries['guides']), 'No se generaron capturas en este escenario'
    deleted = {}
    with transaction.atomic():
        for name, query in queries.items():
            deleted[name] = query.count()
            query.delete()
    remaining = {name: query.count() for name, query in own().items()}
    assert not any(remaining.values()), remaining
    print(json.dumps({'prefix': prefix, 'deleted': deleted, 'remaining': remaining, 'snapshot': snapshot()}))
else:
    raise ValueError('Acción no reconocida')
