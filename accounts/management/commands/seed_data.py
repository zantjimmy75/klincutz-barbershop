"""
Seed KLINCUTZ BARBERSHOP with demo data.

Run:  python manage.py seed_data

Creates:
  - A superuser admin (if not already created) - username "admin"
  - A demo customer "demo" (password: demo12345)
  - Sample barbers, services, products, and gallery items
  - Generates simple placeholder images with Pillow so the site looks good
    immediately (replace them with real photos via Django admin later).
"""
import os
from io import BytesIO

from django.core.management.base import BaseCommand
from django.core.files.base import ContentFile
from django.db import transaction
from django.utils import timezone

from PIL import Image, ImageDraw

from accounts.models import User
from barbers.models import Barber
from gallery.models import GalleryItem
from products.models import Product
from services.models import Service

PLACEHOLDER_DIR = os.path.join(os.path.dirname(__file__), "placeholder_cache")


def _make_placeholder(width, height, label, color=(212, 175, 55)):
    """Create a simple colored image with a label as a PIL Image."""
    img = Image.new("RGB", (width, height), color=(23, 23, 23))
    draw = ImageDraw.Draw(img)
    # draw a gold accent bar
    draw.rectangle([0, 0, width, 8], fill=color)
    draw.text((width // 6, height // 2 - 12), label, fill=color)
    return img


def _content_file(image, name):
    buf = BytesIO()
    image.save(buf, format="JPEG", quality=85)
    return ContentFile(buf.getvalue(), name=name)


class Command(BaseCommand):
    help = "Seed KLINCUTZ BARBERSHOP with demo data."

    @transaction.atomic
    def handle(self, *args, **options):
        # --- Admin user -----------------------------------------------------
        if not User.objects.filter(username="admin").exists():
            User.objects.create_superuser(
                username="admin",
                email="admin@klincutz.com",
                password=os.environ.get("DJANGO_SUPERUSER_PASSWORD", "admin12345"),
                first_name="Klin",
                last_name="Cutz",
                phone="0800 KLINCUTZ",
            )
            self.stdout.write(self.style.SUCCESS("Created superuser: admin / admin12345"))
        else:
            self.stdout.write("Superuser 'admin' already exists.")

        # --- Demo customer --------------------------------------------------
        if not User.objects.filter(username="demo").exists():
            demo = User.objects.create_user(
                username="demo",
                email="demo@klincutz.com",
                password="demo12345",
                first_name="Demo",
                last_name="Customer",
                phone="08012345678",
            )
            demo.save()
            self.stdout.write(self.style.SUCCESS("Created demo customer: demo / demo12345"))
        else:
            self.stdout.write("Demo customer 'demo' already exists.")

        # --- Barbers ----------------------------------------------------------
        barber_data = [
            ("Marcus Cole", "Master Barber with a passion for precision fades.", "Fades & Skin Fades", 12, 4.9),
            ("David Okafor", "Beard specialist. Sculpts beards like art.", "Beard Grooming", 9, 4.8),
            ("Tunde Adebayo", "Classic cuts and old-school razor work.", "Classic Cuts", 15, 4.7),
            ("Sarah Jones", "Modern styling, design and colour.", "Styling & Design", 7, 4.6),
        ]
        created_barbers = []
        for name, bio, specialty, exp, rating in barber_data:
            b, created = Barber.objects.get_or_create(
                name=name,
                defaults={
                    "bio": bio,
                    "specialty": specialty,
                    "experience": exp,
                    "rating": rating,
                },
            )
            if created:
                img = _make_placeholder(600, 700, name, (212, 175, 55))
                b.image.save(f"barber_{b.id}.jpg", _content_file(img, f"barber_{b.id}.jpg"), save=True)
                self.stdout.write(f"Created barber: {name}")
            created_barbers.append(b)

        # --- Services ----------------------------------------------------------
        service_data = [
            ("Classic Haircut", "Precision scissor and clipper work, styled to perfection.", 2500, 45),
            ("Skin Fade", "Sharp, blended skin fade with hot towel finish.", 3000, 40),
            ("Beard Trim", "Sculpted beard shaping with straight razor edges.", 2000, 30),
            ("Haircut + Beard", "Complete grooming package: haircut plus beard sculpt.", 4500, 70),
            ("Kids Haircut", "Friendly, quick cuts for the little gentlemen.", 1500, 30),
            ("VIP Grooming", "Premium full-service experience: cut, beard, facial, and massage.", 8000, 120),
            ("Hair Styling", "Modern styling, line-ups, and design work.", 2200, 35),
            ("Hair Treatment", "Deep conditioning and scalp treatment for healthy hair.", 3500, 50),
        ]
        created_services = []
        for name, desc, price, dur in service_data:
            svc, created = Service.objects.get_or_create(
                name=name,
                defaults={"description": desc, "price": price, "duration": dur},
            )
            if created:
                img = _make_placeholder(700, 500, name, (212, 175, 55))
                svc.image.save(f"service_{svc.id}.jpg", _content_file(img, f"service_{svc.id}.jpg"), save=True)
                self.stdout.write(f"Created service: {name}")
            created_services.append(svc)

        # --- Products ------------------------------------------------------------
        product_data = [
            ("Pomade Classic Hold", "Medium-hold matte pomade for a classic finish.", 3500, 25, "Styling"),
            ("Beard Oil", "Nourishing argan and jojoba beard oil.", 2800, 40, "Beard Care"),
            ("Clipper Oil", "Premium clipper and tool maintenance oil.", 1800, 60, "Tools"),
            ("Sea Salt Spray", "Adds texture and volume to any style.", 3000, 30, "Styling"),
            ("Moisturizing Shampoo", "Daily shampoo for healthy scalp and hair.", 2200, 35, "Hair Care"),
            ("Hot Towel Cream", "Luxurious pre-shave hot towel cream.", 3200, 20, "Grooming"),
        ]
        for name, desc, price, stock, cat in product_data:
            prod, created = Product.objects.get_or_create(
                name=name,
                defaults={"description": desc, "price": price, "stock": stock, "category": cat},
            )
            if created:
                img = _make_placeholder(600, 600, name, (212, 175, 55))
                prod.image.save(f"product_{prod.id}.jpg", _content_file(img, f"product_{prod.id}.jpg"), save=True)
                self.stdout.write(f"Created product: {name}")

        # --- Gallery ---------------------------------------------------------------
        gallery_data = [
            ("Classic Fade", "Haircuts"),
            ("Skin Fade Masterpiece", "Haircuts"),
            ("Sculpted Beard", "Beard"),
            ("Straight Razor Shave", "Beard"),
            ("Our Studio", "Shop"),
            ("The Chair", "Shop"),
            ("The Team", "Team"),
            ("Marcus at Work", "Team"),
            ("Before & After", "Transformations"),
            ("Full Makeover", "Transformations"),
        ]
        for title, cat in gallery_data:
            item, created = GalleryItem.objects.get_or_create(
                title=title,
                defaults={"category": cat},
            )
            if created:
                img = _make_placeholder(800, 600, title, (212, 175, 55))
                item.image.save(f"gallery_{item.id}.jpg", _content_file(img, f"gallery_{item.id}.jpg"), save=True)
                self.stdout.write(f"Created gallery item: {title}")

        self.stdout.write(self.style.SUCCESS("\nSeed completed successfully."))
