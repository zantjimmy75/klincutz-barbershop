from datetime import datetime, timedelta

from django.db.models import Count, Sum
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response

from barbers.models import Barber
from services.models import Service

from .models import Appointment, slot_is_available
from .serializers import (
    AppointmentCreateSerializer,
    AppointmentRescheduleSerializer,
    AppointmentSerializer,
    AppointmentStatusSerializer,
)

# Shop operating window for available time slots.
SHOP_OPEN_HOUR = 9      # 09:00
SHOP_LAST_START = 18    # last booking can start at 18:00
SLOT_MINUTES = 30


def generate_time_slots():
    """Return a list of start times for the day, every 30 minutes."""
    slots = []
    start = datetime(2020, 1, 1, SHOP_OPEN_HOUR, 0, 0)
    end = datetime(2020, 1, 1, SHOP_LAST_START, 0, 0)
    current = start
    while current <= end:
        slots.append(current.time().strftime("%H:%M"))
        current += timedelta(minutes=SLOT_MINUTES)
    return slots


class MyAppointmentViewSet(viewsets.ModelViewSet):
    """
    CRUD for the *authenticated user's own* appointments.
    Guests cannot access this endpoint.
    """
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    # Restrict the pk to digits so the "admin" route below is not shadowed.
    lookup_value_regex = r"[0-9]+"

    def get_queryset(self):
        return Appointment.objects.filter(customer=self.request.user)

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)

    def create(self, request, *args, **kwargs):
        create_serializer = AppointmentCreateSerializer(data=request.data)
        create_serializer.is_valid(raise_exception=True)
        data = create_serializer.validated_data
        appointment = Appointment.objects.create(
            customer=request.user,
            barber=data["barber"],
            service=data["service"],
            appointment_date=data["appointment_date"],
            appointment_time=data["appointment_time"],
            notes=data.get("notes", ""),
        )
        return Response(
            AppointmentSerializer(appointment).data,
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        appointment = self.get_object()
        if appointment.status in ("CANCELLED", "COMPLETED"):
            return Response(
                {"detail": "This appointment cannot be cancelled."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        appointment.status = "CANCELLED"
        appointment.save()
        return Response(
            {"message": "Appointment cancelled successfully.", "appointment": AppointmentSerializer(appointment).data}
        )

    @action(detail=True, methods=["post"])
    def reschedule(self, request, pk=None):
        appointment = self.get_object()
        if appointment.status in ("CANCELLED", "COMPLETED"):
            return Response(
                {"detail": "This appointment cannot be rescheduled."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        rs = AppointmentRescheduleSerializer(data=request.data)
        rs.is_valid(raise_exception=True)
        data = rs.validated_data
        if not slot_is_available(
            appointment.barber,
            appointment.service,
            data["appointment_date"],
            data["appointment_time"],
            exclude_pk=appointment.pk,
        ):
            return Response(
                {"appointment_time": "That time slot is already booked. Please choose another time."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        appointment.appointment_date = data["appointment_date"]
        appointment.appointment_time = data["appointment_time"]
        appointment.status = "PENDING"
        appointment.save()
        return Response(
            {"message": "Appointment rescheduled successfully.", "appointment": AppointmentSerializer(appointment).data}
        )


class AdminAppointmentViewSet(viewsets.ReadOnlyModelViewSet):
    """Admin-only: view all appointments and change their status."""
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        qs = Appointment.objects.all()
        status_filter = self.request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter.upper())
        return qs

    @action(detail=True, methods=["post"])
    def set_status(self, request, pk=None):
        appointment = self.get_object()
        ss = AppointmentStatusSerializer(data=request.data)
        ss.is_valid(raise_exception=True)
        appointment.status = ss.validated_data["status"]
        appointment.save()
        return Response(AppointmentSerializer(appointment).data)

    @action(detail=False, methods=["get"])
    def stats(self, request):
        """Aggregate dashboard statistics for the admin dashboard."""
        total = Appointment.objects.count()
        pending = Appointment.objects.filter(status="PENDING").count()
        approved = Appointment.objects.filter(status="APPROVED").count()
        completed = Appointment.objects.filter(status="COMPLETED").count()
        cancelled = Appointment.objects.filter(status="CANCELLED").count()

        # Revenue = sum of service prices for approved + completed appointments.
        revenue = Appointment.objects.filter(
            status__in=["APPROVED", "COMPLETED"]
        ).aggregate(
            revenue=Sum("service__price")
        )["revenue"] or 0

        customers = (
            Appointment.objects.values("customer")
            .distinct()
            .count()
        )

        # Popular services by booking count.
        popular_services = (
            Service.objects.annotate(count=Count("appointments"))
            .filter(count__gt=0)
            .order_by("-count")[:5]
            .values("id", "name", "count")
        )

        barber_count = Barber.objects.count()

        return Response(
            {
                "total_appointments": total,
                "pending": pending,
                "approved": approved,
                "completed": completed,
                "cancelled": cancelled,
                "revenue": round(revenue, 2),
                "customers": customers,
                "barbers": barber_count,
                "popular_services": list(popular_services),
            }
        )


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def availability_view(request):
    """Return available time slots for a barber/date/service.

    Query params: barber_id, date (YYYY-MM-DD), service_id
    """
    barber_id = request.query_params.get("barber_id")
    service_id = request.query_params.get("service_id")
    date_str = request.query_params.get("date")

    if not (barber_id and service_id and date_str):
        return Response(
            {"detail": "barber_id, service_id and date are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        barber = Barber.objects.get(id=barber_id)
        service = Service.objects.get(id=service_id)
        date = datetime.strptime(date_str, "%Y-%m-%d").date()
    except (Barber.DoesNotExist, Service.DoesNotExist, ValueError):
        return Response(
            {"detail": "Invalid barber, service or date."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if date < datetime.today().date():
        return Response({"available_times": []})

    available = [
        t for t in generate_time_slots()
        if slot_is_available(barber, service, date, datetime.strptime(t, "%H:%M").time())
    ]
    return Response({"available_times": available})
