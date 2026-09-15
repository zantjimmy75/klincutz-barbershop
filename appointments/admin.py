from django.contrib import admin

from .models import Appointment


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = (
        "reference_number",
        "customer",
        "barber",
        "service",
        "appointment_date",
        "appointment_time",
        "status",
        "created_at",
    )
    list_filter = ("status", "appointment_date", "barber", "service")
    search_fields = (
        "reference_number",
        "customer__username",
        "customer__email",
        "barber__name",
    )
    ordering = ("-appointment_date", "-appointment_time")
    list_editable = ("status",)
    date_hierarchy = "appointment_date"
