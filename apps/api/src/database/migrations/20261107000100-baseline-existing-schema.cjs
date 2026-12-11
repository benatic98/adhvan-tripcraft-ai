'use strict';

module.exports = {
    async up() {
        // The agencies and users tables already exist.
        // This migration intentionally makes no schema changes.
        // Its execution records the existing schema as the baseline.
    },

    async down() {
        // Intentionally empty.
        // Never drop the existing agencies or users tables.
    },
};
