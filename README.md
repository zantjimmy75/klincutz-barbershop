# 💈 KLINCUTZ BARBERSHOP

A complete, professional **Barbershop Management & Appointment Booking Website**.

**Look sharp. Feel confident.**

![Stack](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61dafb) ![Stack](https://img.shields.io/badge/Backend-Django%205.2%20LTS-092e20) ![Stack](https://img.shields.io/badge/DB-MySQL-4479a1)

---

## ✨ Features

- **Public pages:** Home, About, Services, Barbers, Gallery (with lightbox), Products + Cart, Booking, Contact
- **Authentication:** JWT (Simple JWT) register / login / logout / refresh, protected routes, password change, profile editing
- **Booking system:** pick service → barber → date → live available times → notes. **Double-booking prevention**, auto-generated **reference number** (e.g. `KLX-4F9A2C`).
- **Customer dashboard:** upcoming / past appointments, cancel & reschedule
- **Admin dashboard:** statistics (customers, appointments, revenue, popular-services charts), full CRUD for services, barbers, and management of appointments & customers
- **Cart:** React Context-based shopping cart with quantity controls and totals
- **Responsive:** desktop → laptop → tablet → mobile (no horizontal scroll)

## 🧰 Tech Stack

| Layer     | Technology                                             |
|-----------|--------------------------------------------------------|
| Frontend  | React 18, Vite, React Router DOM, Axios, CSS3           |
| Backend   | Python, Django 5.2 LTS, Django REST Framework           |
| Auth      | Simple JWT (access + refresh tokens)                    |
| Database  | **SQLite by default**, MySQL optional via `.env`        |
| CORS      | django-cors-headers                                     |

---

## 🚀 Prerequisites (Windows)

1. **Python 3.10+** — [python.org](https://www.python.org/downloads/) (check "Add to PATH")
2. **Node.js 18+** — [nodejs.org](https://nodejs.org/)
3. **VS Code** — [code.visualstudio.com](https://code.visualstudio.com/)

> **Note:** The database is **SQLite by default** — no separate DB server needed! Optionally, you can switch to MySQL later via `.env` (see below).

> **Verify each:**
> ```
> python --version
> node --version
> npm --version
> ```

---

## 🗂 Project Structure

```
klincutz/
├── backend/                  # Django REST API
│   ├── config/               # settings, urls, wsgi/asgi
│   ├── accounts/             # custom User, auth (JWT)
│   ├── barbers/              # Barber model + API
│   ├── services/             # Service model + API
│   ├── appointments/         # Appointment model + booking API
│   ├── products/             # Product model + API
│   ├── gallery/              # Gallery model + API
│   ├── contact/              # ContactMessage model + API
│   ├── requirements.txt
│   └── manage.py
│
└── frontend/                 # React + Vite SPA
    └── src/
        ├── components/       # Navbar, Footer, UI primitives
        ├── pages/            # 15 pages
        ├── context/          # AuthContext, CartContext, ToastContext
        ├── services/         # api.js (centralized Axios), format.js
        ├── hooks/            # useApi
        ├── styles/           # global.css, components.css, pages.css
        └── assets/images/    # hero, about, cta
```

---

## 🛠 Setup — Backend

Open a terminal in the `backend` folder:

```bash
cd klincutz/backend

# 1. Create & activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows

# 2. Install dependencies
pip install -r requirements.txt

# 3. Create your .env file (optional - defaults already work)
copy .env.example .env
```

`.env` defaults to **SQLite** (`DB_ENGINE=sqlite`) — no configuration needed.

**To use MySQL instead:** open `.env`, set `DB_ENGINE=mysql`, fill in the `DB_*` credentials, and create the database first:
```
mysql -u root -p -e "CREATE DATABASE klincutz_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### Create tables & seed data

```bash
# Create tables from models (SQLite file auto-created at backend/db.sqlite3)
python manage.py migrate

# Create admin user (then follow the prompts)
python manage.py createsuperuser

# Seed sample barbers, services, products, gallery + demo users (optional but recommended)
python manage.py seed_data
```

> **Seed defaults:** admin admin / `admin12345`, demo customer demo / `demo12345`. The seed command auto-generates placeholder images so the site looks good immediately — replace them with real photos via `/admin`.

### Run the backend

```bash
python manage.py runserver
```

API is now at **http://127.0.0.1:8000/api/**

**API endpoints:**
```
/api/auth/register/      POST   register
/api/auth/login/         POST   login (returns access + refresh)
/api/auth/refresh/       POST   refresh token
/api/auth/profile/       GET/PATCH  your profile
/api/auth/change-password/  POST
/api/auth/users/         GET    (admin) list customers

/api/services/           GET/POST     (write = admin)
/api/services/<id>/      PUT/PATCH/DELETE (admin)
/api/barbers/            GET/POST
/api/barbers/<id>/       ...
/api/appointments/       GET/POST   (authenticated user's own)
/api/appointments/<id>/cancel/      POST
/api/appointments/<id>/reschedule/  POST
/api/appointments/availability/?barber_id=&service_id=&date=   GET
/api/appointments/admin/            GET (admin, all appointments)
/api/appointments/admin/stats/      GET (admin, dashboard stats)
/api/products/           GET/POST
/api/gallery/            GET/POST?category=...
/api/contact/            POST (public), GET (admin)
```

---

## 🛠 Setup — Frontend

Open a **second** terminal in the `frontend` folder:

```bash
cd klincutz/frontend

npm install
npm run dev
```

Frontend runs at **http://localhost:3000** and auto-proxies `/api` and `/media` to Django on port 8000, so **no CORS issues** in development.

> Run both servers at the same time:
> - Terminal 1 (backend): `python manage.py runserver`
> - Terminal 2 (frontend): `npm run dev`

---

## 🔐 Demo Logins

| Role     | Username | Password    |
|----------|----------|-------------|
| Admin    | admin    | admin12345  |
| Customer | demo     | demo12345   |

---

## 🧭 How to Use the App

1. Browse services, barbers, gallery, products on the public pages.
2. Click **Register** → create an account (auto-login).
3. Go to **Booking** → pick service → barber → date → available time → confirm. You'll get a reference number.
4. Visit **Dashboard / My Appointments** to cancel or reschedule.
5. Log in as `admin` → **Admin** dashboard to manage everything.
6. Add products to the **cart** from the Products page.

---

## 🔒 Security Notes

- `SECRET_KEY` and DB credentials live in `.env` — never hard-coded.
- JWT access tokens stored in `localStorage`; auto-attached via an Axios interceptor.
- On `401`, the interceptor automatically refreshes the access token and retries.
- Admin-only endpoints enforce `IsAdminUser`; write operations on content require staff/admin.
- `CORS_ALLOWED_ORIGINS` is read from `.env` (only `http://localhost:3000` allowed by default).
- The API auto-detects the database: SQLite (no `DB_ENGINE` set) or MySQL (`DB_ENGINE=mysql`). `.env` example documents both.
- For production: set `DEBUG=False`, use a strong `SECRET_KEY`, serve media via a CDN/static host, and use HTTPS.

---

## 🧪 Tests & Validation

- **Backend:** `python manage.py check` and `python manage.py makemigrations --check`
- **Frontend:** `npm run build`

---

## ☁️ Deployment (quick notes)

**Backend:** deploy Django with Gunicorn behind Nginx; set `DEBUG=False`, add your domain to `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`, use MySQL on a managed host.

**Frontend:** build with `npm run build` → serve the `dist/` folder (or host on Netlify/Vercel). In production set `VITE_API_URL` to your deployed API and configure CORS accordingly.

---

Built with ❤️ for **KLINCUTZ BARBERSHOP**.
