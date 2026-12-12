// Configuración de ESLint (formato "flat config" de ESLint 9) para el backend.
import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: globals.node,
    },
    rules: {
      // Se permite no usar la variable que se descarta al desestructurar con "...resto",
      // por ejemplo: const { passwordHash, ...user } = record;
      'no-unused-vars': ['error', { ignoreRestSiblings: true }],
      'no-console': ['warn', { allow: ['error', 'log'] }],
    },
  },
];
