from django.contrib import admin

from .models import Barber


@admin.register(Barber)
class BarberAdmin(admin.ModelAdmin):
    list_display = ("name", "specialty", "experience", "rating", "is_active")
    list_filter = ("is_active", "specialty")
    search_fields = ("name", "specialty", "bio")
    ordering = ("name",)
    list_editable = ("rating", "is_active")
