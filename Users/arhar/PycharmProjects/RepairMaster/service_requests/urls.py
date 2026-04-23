from django.urls import path

from .views import (
    RepairRequestCreateView,
    RepairRequestDeleteView,
    RepairRequestDetailView,
    RepairRequestListView,
    RepairRequestUpdateView,
)

urlpatterns = [
    path('', RepairRequestListView.as_view(), name='request_list'),
    path('requests/new/', RepairRequestCreateView.as_view(), name='request_create'),
    path('requests/<int:pk>/', RepairRequestDetailView.as_view(), name='request_detail'),
    path('requests/<int:pk>/edit/', RepairRequestUpdateView.as_view(), name='request_update'),
    path('requests/<int:pk>/delete/', RepairRequestDeleteView.as_view(), name='request_delete'),
]

