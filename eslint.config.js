module.exports = [
  {
    plugins: ['prettier'], // إضافة prettier plugin
    extends: ['plugin:prettier/recommended'], // استخدام config prettier الموصى به
    rules: {
      'prettier/prettier': 'error', // اعتبار أخطاء prettier كأخطاء ESLint
      'spaced-comment': 'off',
      'no-console': 'warn',
      'consistent-return': 'off',
      'func-names': 'off',
      'object-shorthand': 'off',
      'no-process-exit': 'off',
      'no-param-reassign': 'off',
      'no-return-await': 'off',
      'no-underscore-dangle': 'off',
      'class-methods-use-this': 'off',
      'prefer-destructuring': ['error', { object: true, array: false }],
      'no-unused-vars': ['error', { argsIgnorePattern: 'req|res|next|val' }],
    },
    languageOptions: {
      env: {
        node: true,
        es2021: true,
      },
    },
  },
];
