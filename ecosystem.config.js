module.exports = {
    apps: [
        // API Server
        {
            name: 'demosaas-api',
            cwd: './apps/api',
            script: 'dist/index.js',
            instances: 2,
            exec_mode: 'cluster',
            env: {
                NODE_ENV: 'production',
                PORT: 4000,
            },
            error_file: './logs/api-error.log',
            out_file: './logs/api-out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            merge_logs: true,
            autorestart: true,
            max_memory_restart: '1G',
        },

        // Marketplace
        {
            name: 'demosaas-marketplace',
            cwd: './apps/marketplace',
            script: 'node_modules/next/dist/bin/next',
            args: 'start -p 3000',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: 3000,
            },
            error_file: './logs/marketplace-error.log',
            out_file: './logs/marketplace-out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            autorestart: true,
            max_memory_restart: '1G',
        },

        // Admin Panel
        {
            name: 'demosaas-admin',
            cwd: './apps/admin',
            script: 'node_modules/next/dist/bin/next',
            args: 'start -p 3001',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: 3001,
            },
            error_file: './logs/admin-error.log',
            out_file: './logs/admin-out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            autorestart: true,
            max_memory_restart: '512M',
        },

        // Template: E-commerce
        {
            name: 'demosaas-template-ecommerce',
            cwd: './templates/e-commerce',
            script: 'node_modules/next/dist/bin/next',
            args: 'start -p 3002',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: 3002,
            },
            error_file: './logs/template-ecommerce-error.log',
            out_file: './logs/template-ecommerce-out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            autorestart: true,
            max_memory_restart: '512M',
        },

        // Template: Blog
        {
            name: 'demosaas-template-blog',
            cwd: './templates/blog',
            script: 'node_modules/next/dist/bin/next',
            args: 'start -p 3003',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: 3003,
            },
            error_file: './logs/template-blog-error.log',
            out_file: './logs/template-blog-out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            autorestart: true,
            max_memory_restart: '512M',
        },

        // Template: Landing
        {
            name: 'demosaas-template-landing',
            cwd: './templates/landing',
            script: 'node_modules/next/dist/bin/next',
            args: 'start -p 3004',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: 3004,
            },
            error_file: './logs/template-landing-error.log',
            out_file: './logs/template-landing-out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            autorestart: true,
            max_memory_restart: '512M',
        },

        // Template: Portfolio
        {
            name: 'demosaas-template-portfolio',
            cwd: './templates/portfolio',
            script: 'node_modules/next/dist/bin/next',
            args: 'start -p 3005',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: 3005,
            },
            error_file: './logs/template-portfolio-error.log',
            out_file: './logs/template-portfolio-out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            autorestart: true,
            max_memory_restart: '512M',
        },
    ],
};
