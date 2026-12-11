'use strict';

module.exports = {
    async up(queryInterface) {
        const transaction = await queryInterface.sequelize.transaction();

        try {
            await queryInterface.sequelize.query(
                `
        DO $$
        DECLARE
          current_roles TEXT[];
        BEGIN
          SELECT array_agg(e.enumlabel ORDER BY e.enumsortorder)
          INTO current_roles
          FROM pg_enum e
          JOIN pg_type t ON t.oid = e.enumtypid
          JOIN pg_namespace n ON n.oid = t.typnamespace
          WHERE t.typname = 'user_role'
            AND n.nspname = 'public';

          IF 'MANAGER' = ANY(current_roles) THEN
            ALTER TYPE public.user_role RENAME TO user_role_old;

            CREATE TYPE public.user_role AS ENUM ('ADMIN', 'AGENT');

            ALTER TABLE public.users
              ALTER COLUMN role DROP DEFAULT;

            ALTER TABLE public.users
              ALTER COLUMN role TYPE public.user_role
              USING role::text::public.user_role;

            ALTER TABLE public.users
              ALTER COLUMN role SET DEFAULT 'AGENT'::public.user_role;

            DROP TYPE public.user_role_old;
          END IF;
        END
        $$;
        `,
                { transaction },
            );

            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    },

    async down(queryInterface) {
        const transaction = await queryInterface.sequelize.transaction();

        try {
            await queryInterface.sequelize.query(
                `
        DO $$
        DECLARE
          current_roles TEXT[];
        BEGIN
          SELECT array_agg(e.enumlabel ORDER BY e.enumsortorder)
          INTO current_roles
          FROM pg_enum e
          JOIN pg_type t ON t.oid = e.enumtypid
          JOIN pg_namespace n ON n.oid = t.typnamespace
          WHERE t.typname = 'user_role'
            AND n.nspname = 'public';

          IF NOT ('MANAGER' = ANY(current_roles)) THEN
            ALTER TYPE public.user_role RENAME TO user_role_old;

            CREATE TYPE public.user_role AS ENUM (
              'ADMIN',
              'MANAGER',
              'AGENT'
            );

            ALTER TABLE public.users
              ALTER COLUMN role DROP DEFAULT;

            ALTER TABLE public.users
              ALTER COLUMN role TYPE public.user_role
              USING role::text::public.user_role;

            ALTER TABLE public.users
              ALTER COLUMN role SET DEFAULT 'AGENT'::public.user_role;

            DROP TYPE public.user_role_old;
          END IF;
        END
        $$;
        `,
                { transaction },
            );

            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    },
};
