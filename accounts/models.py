from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    """
    Custom user model.
    Extends Django's built-in User with barbershop-specific fields.
    """
    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text="Customer phone number",
    )
    profile_image = models.ImageField(
        upload_to="users/",
        blank=True,
        null=True,
        help_text="Optional profile photo",
    )
    is_staff_member = models.BooleanField(
        default=False,
        help_text="Mark True for staff/barbers who can log into admin.",
    )

    def __str__(self):
        name = self.get_full_name().strip()
        return name if name else self.username

    @property
    def appointment_count(self):
        return self.appointments.count() if hasattr(self, "appointments") else 0
