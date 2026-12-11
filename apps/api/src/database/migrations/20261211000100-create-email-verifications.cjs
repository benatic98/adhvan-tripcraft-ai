
'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('email_verifications', {
            id: {
                type: Sequelize.UUID,
                allowNull: false,
                primaryKey: true,
                defaultValue: Sequelize.literal('gen_random_uuid()'),
            },
            user_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            pending_email: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            otp_hash: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            expires_at: {
                type: Sequelize.DATE,
                allowNull: false,
            },
            attempts: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            max_attempts: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 5,
            },
            resend_available_at: {
                type: Sequelize.DATE,
                allowNull: false,
            },
            verified_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('NOW()'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('NOW()'),
            },
        });

        await queryInterface.addIndex(
            'email_verifications',
            ['user_id'],
            {
                name: 'idx_email_verifications_user_id',
            },
        );

        await queryInterface.addIndex(
            'email_verifications',
            ['pending_email'],
            {
                name: 'idx_email_verifications_pending_email',
            },
        );

        await queryInterface.addIndex(
            'email_verifications',
            ['expires_at'],
            {
                name: 'idx_email_verifications_expires_at',
            },
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable('email_verifications');
    },
};
