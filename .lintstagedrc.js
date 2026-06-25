module.exports = {
  '*.{ts,tsx,js,jsx}': ['prettier --check', 'eslint'],
  '*.{json,md,yml,yaml}': ['prettier --check'],
};
