---
name: add-migration
description: Create an EF Core migration in Sentinel. Use when the schema or entity configuration changes.
---

1. Prerequisite: `dotnet ef` is not installed on this machine. Check `dotnet ef --version`; if absent, ask the user before installing it (`dotnet tool install --global dotnet-ef`).
2. `ConnectionStrings__DefaultConnection` must be set in the environment, otherwise EF falls back to `localhost` while the dev database is remote. Never print its value.
3. Generate from the repository root:
   `dotnet ef migrations add <Name> --project server/src/Infrastructure --startup-project server/src/API`
4. Read the generated migration and the updated model snapshot in `server/src/Infrastructure/Migrations/`. Check there is no unrelated drift.
5. Never edit a migration already applied; add a new one.
6. Never rename or change the namespace of a type targeted by Hangfire jobs (names are persisted).
7. `dotnet build server/Sentinel.slnx -c Release`, then the backend tests. Migrations are applied at API startup, so do not start the API without telling the user (shared dev database).
