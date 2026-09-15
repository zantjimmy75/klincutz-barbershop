from rest_framework import serializers

from .models import Barber


class BarberSerializer(serializers.ModelSerializer):
    appointment_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Barber
        fields = [
            "id",
            "name",
            "bio",
            "specialty",
            "experience",
            "image",
            "rating",
            "is_active",
            "created_at",
            "appointment_count",
        ]
        read_only_fields = ["id", "created_at"]
