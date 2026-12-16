'use strict';

module.exports = {
    async up(queryInterface) {
        await queryInterface.sequelize.query(`
            CREATE UNIQUE INDEX uq_users_email_normalized
            ON users (LOWER(TRIM(email)));
        `);
    },

    async down(queryInterface) {
        await queryInterface.sequelize.query(`
            DROP INDEX IF EXISTS uq_users_email_normalized;
        `);
    },
};
