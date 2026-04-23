from django.urls import path

from .api import api_equipment_list, api_repair_request_detail, api_repair_request_list, api_repair_request_stats

urlpatterns = [
    path('equipment/', api_equipment_list, name='api_equipment_list'),
    path('repair-requests/', api_repair_request_list, name='api_repair_request_list'),
    path('repair-requests/stats/', api_repair_request_stats, name='api_repair_request_stats'),
    path('repair-requests/<int:pk>/', api_repair_request_detail, name='api_repair_request_detail'),
]

