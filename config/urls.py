from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),

    # API
    path("api/auth/", include("accounts.urls")),
    path("api/services/", include("services.urls")),
    path("api/barbers/", include("barbers.urls")),
    path("api/appointments/", include("appointments.urls")),
    path("api/products/", include("products.urls")),
    path("api/gallery/", include("gallery.urls")),
    path("api/contact/", include("contact.urls")),
]

# Serve uploaded media files during development.
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
