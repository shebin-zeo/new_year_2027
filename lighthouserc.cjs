const repository = process.env.GITHUB_REPOSITORY?.split('/')[1]
const owner = process.env.GITHUB_REPOSITORY_OWNER
const isUserSite = repository?.toLowerCase() === `${owner?.toLowerCase()}.github.io`
const base = process.env.GITHUB_ACTIONS && repository && !isUserSite ? `/${repository}/` : '/'

const median = { aggregationMethod: 'median' }

module.exports = {
  ci: {
    collect: {
      url: [`http://127.0.0.1:4173${base}`],
      startServerCommand: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
      startServerReadyPattern: 'Local:',
      numberOfRuns: 3,
      settings: {
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.6, ...median }],
        'categories:accessibility': ['error', { minScore: 0.85, ...median }],
        'categories:best-practices': ['error', { minScore: 0.9, ...median }],
        'categories:seo': ['error', { minScore: 0.9, ...median }],
      },
    },
  },
}
