import secrets

from django.conf import settings
from django.db import models
from django.utils import timezone

from barbers.models import Barber
from services.models import Service


def generate_reference_number():
    """Generate a unique appointment reference like KLX-4F9A2C."""
    return "KLX-" + secrets.token_hex(3).upper()


def slot_is_available(barber, service, date, time, exclude_pk=None):
    """
    Return True if `time` on `date` for `barber` is free, accounting for
    the service duration so that overlapping appointments are excluded.
    """
    from datetime import datetime, timedelta

    start = time
    end = (datetime.combine(date, time) + timedelta(minutes=service.duration)).time()

    existing = Appointment.objects.filter(
        barber=barber,
        appointment_date=date,
    ).exclude(status="CANCELLED")
    if exclude_pk:
        existing = existing.exclude(pk=exclude_pk)

    for appt in existing:
        o_start = appt.appointment_time
        o_end = appt.end_time
        if start < o_end and o_start < end:
            return False
    return True


class Appointment(models.Model):
    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("APPROVED", "Approved"),
        ("CANCELLED", "Cancelled"),
        ("COMPLETED", "Completed"),
    ]

    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="appointments",
    )
    barber = models.ForeignKey(
        Barber,
        on_delete=models.CASCADE,
        related_name="appointments",
    )
    service = models.ForeignKey(
        Service,
        on_delete=models.CASCADE,
        related_name="appointments",
    )
    appointment_date = models.DateField()
    appointment_time = models.TimeField()
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING",
    )
    notes = models.TextField(blank=True)
    reference_number = models.CharField(
        max_length=12,
        unique=True,
        default=generate_reference_number,
        editable=False,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-appointment_date", "-appointment_time"]

    def __str__(self):
        return f"{self.reference_number} - {self.customer} @ {self.appointment_date} {self.appointment_time}"

    @property
    def end_time(self):
        """Calculate appointment end time based on the service duration."""
        from datetime import datetime, timedelta

        start = datetime.combine(self.appointment_date, self.appointment_time)
        end = start + timedelta(minutes=self.service.duration)
        return end.time()

    @property
    def overlaps_other(self):
        return True  # placeholder retained for clarity; use slot_is_available()
