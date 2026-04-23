from django.contrib import admin

from .models import Equipmant, RepairRequest


@admin.register(Equipmant)
class EquipmantAdmin(admin.ModelAdmin):
	list_display = ('inventory_number', 'name', 'model_name', 'location')
	search_fields = ('inventory_number', 'name', 'model_name', 'location')


@admin.register(RepairRequest)
class RepairRequestAdmin(admin.ModelAdmin):
	list_display = ('id', 'title', 'equipment', 'status', 'priority', 'planned_date', 'created_at')
	list_filter = ('status', 'priority', 'planned_date', 'created_at')
	search_fields = ('title', 'description', 'requester_name', 'equipment__name', 'equipment__inventory_number')
