module.exports = {
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./tests/setup/test-setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
  },
};