from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminAppointmentViewSet,
    MyAppointmentViewSet,
    availability_view,
)

router = DefaultRouter()
router.register("", MyAppointmentViewSet, basename="appointments")
router.register("admin", AdminAppointmentViewSet, basename="admin-appointments")

urlpatterns = [
    path("availability/", availability_view, name="appointment-availability"),
] + router.urls
