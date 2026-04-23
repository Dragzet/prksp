import json

from django.http import HttpResponse, HttpResponseNotAllowed, JsonResponse
from django.shortcuts import get_object_or_404
from django.utils.dateparse import parse_date
from django.views.decorators.csrf import csrf_exempt

from .models import Equipmant, RepairRequest


def serialize_equipment(equipment: Equipmant) -> dict:
    return {
        'id': equipment.id,
        'inventory_number': equipment.inventory_number,
        'name': equipment.name,
        'model_name': equipment.model_name,
        'location': equipment.location,
    }


def serialize_repair_request(repair_request: RepairRequest) -> dict:
    return {
        'id': str(repair_request.id),
        'title': repair_request.title,
        'description': repair_request.description,
        'equipment_name': repair_request.equipment.name,
        'equipment_serial': repair_request.equipment.inventory_number,
        'status': repair_request.status,
        'priority': repair_request.priority,
        'assigned_to': repair_request.assigned_to,
        'requester_name': repair_request.requester_name,
        'requester_contact': repair_request.requester_contact or repair_request.requester_phone,
        'notes': repair_request.notes,
        'created_at': repair_request.created_at.isoformat(),
        'updated_at': repair_request.updated_at.isoformat(),
        'completed_at': repair_request.completed_at.isoformat() if repair_request.completed_at else None,
    }


def get_json_body(request):
    if not request.body:
        return {}
    return json.loads(request.body.decode('utf-8'))


def error_response(message, details=None, status=400, code='validation_error'):
    payload = {
        'error': {
            'code': code,
            'message': message,
        }
    }
    if details is not None:
        payload['error']['details'] = details
    return JsonResponse(payload, status=status)


def build_equipment_from_payload(payload, existing_equipment=None):
    equipment_id = payload.get('equipment_id')
    equipment_name = (payload.get('equipment_name') or '').strip()
    equipment_serial = (payload.get('equipment_serial') or '').strip()

    if equipment_id:
        return get_object_or_404(Equipmant, pk=equipment_id)

    if existing_equipment is not None and not equipment_name and not equipment_serial:
        return existing_equipment

    if not equipment_name or not equipment_serial:
        raise ValueError('Для заявки нужны equipment_name и equipment_serial либо equipment_id')

    equipment, _ = Equipmant.objects.get_or_create(
        inventory_number=equipment_serial,
        defaults={
            'name': equipment_name,
        },
    )
    if equipment.name != equipment_name:
        equipment.name = equipment_name
        equipment.save(update_fields=['name'])
    return equipment


def apply_request_payload(repair_request, payload):
    if 'title' in payload:
        repair_request.title = (payload.get('title') or '').strip()
    if 'description' in payload:
        repair_request.description = payload.get('description') or ''
    if 'requester_name' in payload:
        repair_request.requester_name = (payload.get('requester_name') or '').strip()
    if 'requester_phone' in payload:
        repair_request.requester_phone = (payload.get('requester_phone') or '').strip()
    if 'requester_contact' in payload:
        repair_request.requester_contact = (payload.get('requester_contact') or '').strip()
    if 'assigned_to' in payload:
        repair_request.assigned_to = (payload.get('assigned_to') or '').strip()
    if 'notes' in payload:
        repair_request.notes = payload.get('notes') or ''
    if 'status' in payload:
        repair_request.status = payload.get('status') or RepairRequest.Status.NEW
    if 'priority' in payload:
        repair_request.priority = payload.get('priority') or RepairRequest.Priority.MEDIUM
    if 'planned_date' in payload:
        value = payload.get('planned_date')
        repair_request.planned_date = parse_date(value) if value else None


def repair_request_fields_valid(payload):
    errors = {}
    if not (payload.get('title') or '').strip():
        errors['title'] = ['Обязательное поле.']
    if not (payload.get('description') or '').strip():
        errors['description'] = ['Обязательное поле.']
    if not (payload.get('requester_name') or '').strip():
        errors['requester_name'] = ['Обязательное поле.']
    if not (payload.get('equipment_id') or (payload.get('equipment_name') and payload.get('equipment_serial'))):
        errors['equipment_name'] = ['Укажите equipment_name и equipment_serial либо equipment_id.']
    return errors


@csrf_exempt
def api_equipment_list(request):
    if request.method != 'GET':
        return HttpResponseNotAllowed(['GET'])

    search_text = (request.GET.get('search') or '').strip()
    queryset = Equipmant.objects.all().order_by('name')
    if search_text:
        queryset = queryset.filter(
            name__icontains=search_text
        ) | queryset.filter(
            inventory_number__icontains=search_text
        )
        queryset = queryset.distinct().order_by('name')

    results = [serialize_equipment(item) for item in queryset]
    return JsonResponse({'results': results, 'count': len(results)})


@csrf_exempt
def api_repair_request_list(request):
    if request.method == 'GET':
        queryset = RepairRequest.objects.select_related('equipment').all().order_by('-created_at')
        search_text = (request.GET.get('search') or '').strip()
        status_value = (request.GET.get('status') or '').strip()
        priority_value = (request.GET.get('priority') or '').strip()
        equipment_value = (request.GET.get('equipment') or '').strip()

        if search_text:
            queryset = queryset.filter(
                title__icontains=search_text
            ) | queryset.filter(
                description__icontains=search_text
            ) | queryset.filter(
                requester_name__icontains=search_text
            ) | queryset.filter(
                assigned_to__icontains=search_text
            ) | queryset.filter(
                notes__icontains=search_text
            ) | queryset.filter(
                equipment__name__icontains=search_text
            ) | queryset.filter(
                equipment__inventory_number__icontains=search_text
            )
            queryset = queryset.distinct().select_related('equipment').order_by('-created_at')

        if status_value:
            queryset = queryset.filter(status=status_value)
        if priority_value:
            queryset = queryset.filter(priority=priority_value)
        if equipment_value:
            queryset = queryset.filter(equipment_id=equipment_value)

        total = queryset.count()
        page = max(int(request.GET.get('page') or 1), 1)
        page_size = max(int(request.GET.get('page_size') or 10), 1)
        start = (page - 1) * page_size
        stop = start + page_size
        results = [serialize_repair_request(item) for item in queryset[start:stop]]

        return JsonResponse({
            'count': total,
            'next': None if stop >= total else page + 1,
            'previous': None if page <= 1 else page - 1,
            'results': results,
        })

    if request.method == 'POST':
        try:
            payload = get_json_body(request)
        except json.JSONDecodeError:
            return error_response('Некорректный JSON', status=400, code='invalid_json')

        errors = repair_request_fields_valid(payload)
        if errors:
            return error_response('Ошибка валидации', details=errors, status=400)

        try:
            equipment = build_equipment_from_payload(payload)
        except ValueError as exc:
            return error_response(str(exc), status=400)

        repair_request = RepairRequest(
            equipment=equipment,
            title=(payload.get('title') or '').strip(),
            description=payload.get('description') or '',
            requester_name=(payload.get('requester_name') or '').strip(),
            requester_phone=(payload.get('requester_phone') or payload.get('requester_contact') or '').strip(),
            requester_contact=(payload.get('requester_contact') or payload.get('requester_phone') or '').strip(),
            assigned_to=(payload.get('assigned_to') or '').strip(),
            notes=payload.get('notes') or '',
            status=payload.get('status') or RepairRequest.Status.NEW,
            priority=payload.get('priority') or RepairRequest.Priority.MEDIUM,
            planned_date=parse_date(payload['planned_date']) if payload.get('planned_date') else None,
        )
        repair_request.save()
        return JsonResponse(serialize_repair_request(repair_request), status=201)

    return HttpResponseNotAllowed(['GET', 'POST'])


@csrf_exempt
def api_repair_request_detail(request, pk):
    repair_request = get_object_or_404(RepairRequest.objects.select_related('equipment'), pk=pk)

    if request.method == 'GET':
        return JsonResponse(serialize_repair_request(repair_request))

    if request.method in {'PATCH', 'PUT'}:
        try:
            payload = get_json_body(request)
        except json.JSONDecodeError:
            return error_response('Некорректный JSON', status=400, code='invalid_json')

        if request.method == 'PUT':
            errors = repair_request_fields_valid(payload)
            if errors:
                return error_response('Ошибка валидации', details=errors, status=400)

        try:
            if 'equipment_id' in payload or 'equipment_name' in payload or 'equipment_serial' in payload:
                repair_request.equipment = build_equipment_from_payload(payload, repair_request.equipment)
        except ValueError as exc:
            return error_response(str(exc), status=400)

        apply_request_payload(repair_request, payload)
        repair_request.save()
        return JsonResponse(serialize_repair_request(repair_request))

    if request.method == 'DELETE':
        repair_request.delete()
        return HttpResponse(status=204)

    return HttpResponseNotAllowed(['GET', 'PATCH', 'PUT', 'DELETE'])


@csrf_exempt
def api_repair_request_stats(request):
    if request.method != 'GET':
        return HttpResponseNotAllowed(['GET'])

    queryset = RepairRequest.objects.all()
    stats = {
        'total': queryset.count(),
        'new': queryset.filter(status=RepairRequest.Status.NEW).count(),
        'in_progress': queryset.filter(status=RepairRequest.Status.IN_PROGRESS).count(),
        'waiting_parts': queryset.filter(status=RepairRequest.Status.WAITING_PARTS).count(),
        'done': queryset.filter(status=RepairRequest.Status.DONE).count(),
        'canceled': queryset.filter(status=RepairRequest.Status.CANCELED).count(),
        'critical': queryset.filter(priority=RepairRequest.Priority.CRITICAL).count(),
        'high': queryset.filter(priority=RepairRequest.Priority.HIGH).count(),
        'medium': queryset.filter(priority=RepairRequest.Priority.MEDIUM).count(),
        'low': queryset.filter(priority=RepairRequest.Priority.LOW).count(),
    }
    return JsonResponse(stats)

