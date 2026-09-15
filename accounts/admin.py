from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = (
        "username",
        "email",
        "first_name",
        "last_name",
        "phone",
        "is_staff",
        "is_active",
        "date_joined",
    )
    list_filter = ("is_staff", "is_superuser", "is_active")
    search_fields = ("username", "email", "first_name", "last_name", "phone")
    ordering = ("-date_joined",)
    fieldsets = UserAdmin.fieldsets + (
        ("Barbershop Info", {"fields": ("phone", "profile_image", "is_staff_member")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Barbershop Info", {"fields": ("phone", "is_staff_member")}),
    )
