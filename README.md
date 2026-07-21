# Anime Management System (Group 7)

Full-stack anime catalog & management app — **ASP.NET Core (C#) backend** + **React + Tailwind CSS frontend**, backed by **SQL Server**.

---

## 📁 Project Structure

```
Anime_MS-Project-main/
├── AnimeManagementSystem.sql                 # Full DB schema + seed data (run this first)
├── ERD.png                                   # Entity relationship diagram
├── Csharp -project/
│   └── Csharp_BackEnd_project-master/
│       └── AnimeManagementSystem/            # ASP.NET Core Web API
│           ├── Controllers/
│           ├── Modal/                        # Entity models
│           ├── Dto/
│           ├── Repository/                   # Raw ADO.NET data access
│           └── Program.cs
└── Csharp_FrontEnd/
    └── Csharp_Project_FrontEnd_Updated-main/ # React + Vite + Tailwind
        └── src/
```

---

## 🚀 Setup

### 1. Database
1. Open SQL Server Management Studio (or `sqlcmd`).
2. Run **`AnimeManagementSystem.sql`** top to bottom. This creates the database, all tables (`Anime`, `Genres`, `Studios`, `Users`, `Favorites`, `Reviews`, `Characters`, `CharacterFavorites`), and seeds sample data — including a properly BCrypt-hashed Admin account and sample User account.
3. Update the connection string if needed — it currently points to:
   ```
   data source=Shafie-DESKTOP\SQLEXPRESS;initial catalog=AnimeManagementSystem;integrated security=True;Encrypt=False
   ```
   This string appears in every `Repository/*.cs` file — change it in each file, or refactor it into `appsettings.json` if you prefer one central place.

### 2. Backend
```bash
cd "Csharp -project/Csharp_BackEnd_project-master/AnimeManagementSystem"
dotnet restore
dotnet run
```
Runs by default on `https://localhost:7206` (see `Properties/launchSettings.json`).

> ⚠️ This project was edited outside a machine with `dotnet` installed, so the auth/Character-related files were written carefully by hand to match the existing code patterns, but **have not been compiled/tested**. Run `dotnet build` first and fix any typos it flags before relying on it.

**Testing protected endpoints (POST/PUT/DELETE) in Swagger:**
Swagger UI now lives at `/swagger` (backed by the built-in `.NET` OpenAPI generator at `/openapi/v1.json` — not the old `Swashbuckle.AspNetCore` generator, which was removed because it pulled in a `Microsoft.OpenApi` version that conflicted with the one `Microsoft.AspNetCore.OpenApi` uses and caused `CS0234` build errors).

Most write endpoints require `[Authorize]`/`[Authorize(Roles="Admin")]`. To test them in Swagger:
1. Call `POST /api/auth/login` with `group7@gmail.com` / `ca231` (or a normal user for non-admin endpoints).
2. Copy the `token` value from the response.
3. Click the **Authorize** button (top right of the Swagger page) and paste the token (just the token — Swagger adds `Bearer ` automatically).
4. Now POST/PUT/DELETE calls will include the token and won't 401.

Insert/update requests also use lean DTOs (`AnimeDto`, `GenreDto`, `StudioDto`, `CharacterDto`, `RegisterUserDto`) instead of the raw EF models, so Swagger's example body only shows the fields you actually need to fill in — no nested `Studio`/`Anime`/`AnimeGenres` navigation objects.

### 3. Frontend
```bash
cd "Csharp_FrontEnd/Csharp_Project_FrontEnd_Updated-main"
npm install
npm run dev
```
Runs on `http://localhost:5173` by default. If your backend runs on a different port/URL, set it in a `.env` file:
```
VITE_API_URL=https://localhost:7206/api
```

---

## 🔑 Login

| Role  | Email               | Password |
|-------|----------------------|----------|
| Admin | `group7@gmail.com`   | `ca231`  |
| User  | Sign up from the Login page, or use the seeded `Shafie@gmail.com` (password: `shaafaa7799`) |

The Admin account is fixed on purpose:
- It's the only DB row with `Role = 'Admin'`, and the backend (`AuthController.cs`) refuses to let *any* other row log in with that role, even if one is created directly in the DB with a different email.
- It's hidden from the `Users` management page, and its profile **cannot** be edited or deleted through the app — only directly in SQL.

---

## ✨ What's new in this version

**Real backend authentication**
- This project previously logged in by checking passwords in plain text on the client (or hard-coding the admin in the frontend). That's now replaced with a proper `POST /api/auth/login` endpoint: passwords are hashed with **BCrypt** in the database, and a **JWT token** is issued on login and required (`[Authorize]`) for all write actions and admin screens.
- `Anime`, `Genres`, `Studios`, and `AnimeGenre` mutations (create/update/delete) now require the Admin role. `Favorites` require any logged-in user (viewing the full favorites list requires Admin).

**Admin lockdown**
- Admin login restricted to `group7@gmail.com` / `ca231` only.
- Admin account hidden from `UserList`, and blocked from being edited/deleted via the API.
- Admin can no longer edit a user's username, email, or password at all. Admin's only actions on a user account are **Delete** and **Suspend / Unsuspend**. A suspended user cannot log in with their email/password (`403`) until an Admin unsuspends them — their data and account are untouched, just locked out.

**Characters**
- New `Characters` + `CharacterFavorites` tables and full CRUD API (`/api/character`, `/api/characterfavorite`).
- New **Characters** page (`/dashboard/characters`) — browse every character across all anime, search, filter by anime, and favorite them.

**Favorites, redesigned**
- New dedicated **My Favorites** page (`/dashboard/my-favorites`) for regular users, built with Tailwind CSS, with tabs for **Anime** and **Characters** favorited.
- Linked from the Profile page's watchlist section.

**Recommendations**
- Anime detail pages now show a **"You May Like"** section — computed client-side from shared genres, no extra backend calls needed.
- A "View characters →" link on each anime jumps straight to that anime's cast on the Characters page.

**Tailwind CSS**
- Installed and configured (`tailwind.config.js`, `postcss.config.js`), mapped to the existing design tokens (`--accent`, `--bg`, `--surface`, etc.) so new Tailwind components automatically match the current dark/light theme. All newly added pages/components use Tailwind; the rest of the app still uses its original CSS files.

---

## 🛠 Known limitations / next steps

- The new backend code (JWT auth + Character feature + admin lockdown) was written by hand without a local `dotnet` toolchain to compile it — **build and smoke-test it before deploying**.
- The SQL connection string is duplicated across every `Repository` file — worth centralizing in `appsettings.json` + dependency injection at some point.
- Character images use a plain `ImageUrl` text field (like a URL), same spirit as how anime posters are handled — there's no file upload yet.
- `ReviewController` was left as-is (open, no `[Authorize]`) since it wasn't part of this update — worth locking down `AddReview`/`DeleteReview` to logged-in users at some point.
