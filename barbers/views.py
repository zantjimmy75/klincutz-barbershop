from rest_framework import permissions, viewsets

from .models import Barber
from .serializers import BarberSerializer


class BarberViewSet(viewsets.ModelViewSet):
    serializer_class = BarberSerializer
    queryset = Barber.objects.all()

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = Barber.objects.all()
        active_only = self.request.query_params.get("active")
        if active_only and active_only.lower() == "true":
            qs = qs.filter(is_active=True)
        return qs
