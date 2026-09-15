from rest_framework.routers import DefaultRouter

from .views import BarberViewSet

router = DefaultRouter()
router.register("", BarberViewSet, basename="barbers")

urlpatterns = router.urls
