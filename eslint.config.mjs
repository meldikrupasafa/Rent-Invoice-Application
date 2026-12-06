import prettier from 'eslint-config-prettier';

export default [
  {
    ignores: [
      'node_modules/**',
      'public/uploads/**',
      'public/icons/**',
      'public/css/**',
      'dist/**',
      'package-lock.json',
      'assets/**'
    ]
  },
  // Backend Node.js code
  {
    files: ['src/**/*.js', 'scripts/**/*.js', 'tailwind.config.js', 'postcss.config.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: {
        process: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        module: 'readonly',
        require: 'readonly',
        exports: 'readonly',
        console: 'readonly',
        Buffer: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        URL: 'readonly'
      }
    },
    rules: {
      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_|Sequelize|queryInterface|models|next',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_'
        }
      ],
      'no-undef': 'error',
      'no-console': 'off'
    }
  },
  // Client-side Frontend JavaScript
  {
    files: ['public/js/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: {
        window: 'readonly',
        document: 'readonly',
        navigator: 'readonly',
        fetch: 'readonly',
        alert: 'readonly',
        confirm: 'readonly',
        event: 'readonly',
        console: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        File: 'readonly',
        FileReader: 'readonly',
        FormData: 'readonly',
        Blob: 'readonly',
        Image: 'readonly',
        URL: 'readonly',
        URLSearchParams: 'readonly',
        AbortController: 'readonly',
        DOMParser: 'readonly',
        sessionStorage: 'readonly',
        PWAInstaller: 'writable',
        UIManager: 'writable',
        CameraManager: 'writable',
        InvoiceCalculator: 'writable',
        UpiQrModal: 'writable',
        openDeleteConfirmModal: 'readonly',
        closeDeleteConfirmModal: 'readonly',
        openInvoicePreview: 'readonly',
        closeInvoicePreview: 'readonly',
        QRCode: 'readonly'
      }
    },
    rules: {
      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_|PWAInstaller|UIManager|CameraManager|InvoiceCalculator|UpiQrModal',
          caughtErrorsIgnorePattern: '^_'
        }
      ],
      'no-undef': 'error',
      'no-console': 'off'
    }
  },
  // Service Worker
  {
    files: ['public/sw.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: {
        self: 'readonly',
        caches: 'readonly',
        fetch: 'readonly',
        Response: 'readonly',
        Request: 'readonly',
        URL: 'readonly',
        console: 'readonly'
      }
    },
    rules: {
      'no-undef': 'error',
      'no-console': 'off'
    }
  },
  prettier
];
