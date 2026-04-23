from django.db.models import Q
from django.urls import reverse_lazy
from django.views.generic import CreateView, DeleteView, DetailView, ListView, UpdateView

from .forms import RepairRequestForm, RequestFilterForm
from .models import RepairRequest


class RepairRequestListView(ListView):
	model = RepairRequest
	template_name = 'service_requests/request_list.html'
	context_object_name = 'request_list'
	paginate_by = 10

	def get_queryset(self):
		queryset = super().get_queryset().select_related('equipment')
		search_text = self.request.GET.get('search', '').strip()
		status_value = self.request.GET.get('status', '').strip()
		priority_value = self.request.GET.get('priority', '').strip()
		equipment_id = self.request.GET.get('equipment', '').strip()

		if search_text:
			queryset = queryset.filter(
				Q(title__icontains=search_text)
				| Q(description__icontains=search_text)
				| Q(requester_name__icontains=search_text)
				| Q(equipment__name__icontains=search_text)
				| Q(equipment__inventory_number__icontains=search_text)
			)
		if status_value:
			queryset = queryset.filter(status=status_value)
		if priority_value:
			queryset = queryset.filter(priority=priority_value)
		if equipment_id:
			queryset = queryset.filter(equipment_id=equipment_id)
		return queryset

	def get_context_data(self, **kwargs):
		context = super().get_context_data(**kwargs)
		context['filter_form'] = RequestFilterForm(self.request.GET or None)
		return context


class RepairRequestCreateView(CreateView):
	model = RepairRequest
	form_class = RepairRequestForm
	template_name = 'service_requests/request_form.html'
	success_url = reverse_lazy('request_list')


class RepairRequestDetailView(DetailView):
	model = RepairRequest
	template_name = 'service_requests/request_detail.html'
	context_object_name = 'repair_request'


class RepairRequestUpdateView(UpdateView):
	model = RepairRequest
	form_class = RepairRequestForm
	template_name = 'service_requests/request_form.html'
	success_url = reverse_lazy('request_list')


class RepairRequestDeleteView(DeleteView):
	model = RepairRequest
	template_name = 'service_requests/request_confirm_delete.html'
	success_url = reverse_lazy('request_list')
