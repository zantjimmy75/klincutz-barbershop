from datetime import date

from rest_framework import serializers

from accounts.serializers import PublicUserSerializer
from barbers.models import Barber
from barbers.serializers import BarberSerializer
from services.models import Service
from services.serializers import ServiceSerializer

from .models import Appointment, slot_is_available


class AppointmentSerializer(serializers.ModelSerializer):
    """Read/representation serializer for appointments."""
    customer = PublicUserSerializer(read_only=True)
    barber_detail = BarberSerializer(source="barber", read_only=True)
    service_detail = ServiceSerializer(source="service", read_only=True)
    barber_id = serializers.PrimaryKeyRelatedField(
        source="barber",
        queryset=Barber.objects.all(),
        write_only=True,
    )
    service_id = serializers.PrimaryKeyRelatedField(
        source="service",
        queryset=Service.objects.all(),
        write_only=True,
    )

    class Meta:
        model = Appointment
        fields = [
            "id",
            "customer",
            "barber",
            "barber_detail",
            "barber_id",
            "service",
            "service_detail",
            "service_id",
            "appointment_date",
            "appointment_time",
            "status",
            "notes",
            "reference_number",
            "created_at",
        ]
        read_only_fields = ["id", "reference_number", "created_at", "status"]


class AppointmentCreateSerializer(serializers.Serializer):
    """Write serializer for creating an appointment (with double-booking check)."""
    barber = serializers.PrimaryKeyRelatedField(queryset=Barber.objects.all())
    service = serializers.PrimaryKeyRelatedField(queryset=Service.objects.all())
    appointment_date = serializers.DateField()
    appointment_time = serializers.TimeField(format="%H:%M")
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        if attrs["appointment_date"] < date.today():
            raise serializers.ValidationError(
                {"appointment_date": "The appointment date cannot be in the past."}
            )
        # Prevent double-booking for the same barber/date/time range.
        if not slot_is_available(
            attrs["barber"],
            attrs["service"],
            attrs["appointment_date"],
            attrs["appointment_time"],
        ):
            raise serializers.ValidationError(
                {"appointment_time": "That time slot is already booked. Please choose another time."}
            )
        return attrs


class AppointmentStatusSerializer(serializers.Serializer):
    """Admin action: change an appointment's status."""
    status = serializers.ChoiceField(choices=Appointment.STATUS_CHOICES)


class AppointmentRescheduleSerializer(serializers.Serializer):
    """Reschedule an appointment to a new date/time."""
    appointment_date = serializers.DateField()
    appointment_time = serializers.TimeField(format="%H:%M")

    def validate(self, attrs):
        if attrs["appointment_date"] < date.today():
            raise serializers.ValidationError(
                {"appointment_date": "The appointment date cannot be in the past."}
            )
        return attrs
