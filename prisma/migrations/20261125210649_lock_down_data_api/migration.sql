-- Secure the Data API roles: the app reaches PostgreSQL only through Prisma
-- (the postgres role), so the PostgREST roles get no table access at all.
REVOKE ALL ON ALL TABLES IN SCHEMA "public" FROM anon, authenticated, service_role;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA "public" FROM anon, authenticated, service_role;

-- Future tables created by migrations are not exposed either.
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public"
  REVOKE ALL ON TABLES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public"
  REVOKE ALL ON SEQUENCES FROM anon, authenticated, service_role;

-- Defense in depth: with RLS enabled and no policies, row access is denied even
-- if privileges are ever granted to the API roles. Table owners (postgres,
-- Prisma) are unaffected.
ALTER TABLE "Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Post" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "VerificationToken" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
