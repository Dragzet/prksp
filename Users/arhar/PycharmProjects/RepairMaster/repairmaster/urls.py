from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('api/v1/', include('service_requests.api_urls')),
    path('', include('service_requests.urls')),
    path('admin/', admin.site.urls),
]
