from django.db import models


class Barber(models.Model):
    """A barber / team member at the shop."""
    name = models.CharField(max_length=100)
    bio = models.TextField(blank=True)
    specialty = models.CharField(max_length=150, blank=True)
    experience = models.PositiveIntegerField(
        default=0,
        help_text="Years of experience",
    )
    image = models.ImageField(upload_to="barbers/", blank=True, null=True)
    rating = models.DecimalField(
        max_digits=2,
        decimal_places=1,
        default=5.0,
        help_text="Average rating out of 5",
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

    @property
    def appointment_count(self):
        return self.appointments.count() if hasattr(self, "appointments") else 0
