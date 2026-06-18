export function getDemoGitHubData() {
  return {
    target: {
      type: 'repo',
      label: 'demo/repopolish',
      url: 'https://github.com/demo/repopolish'
    },
    profile: {
      name: 'Demo Developer',
      login: 'demo',
      bio: 'Building useful AI tools for developer workflows.',
      publicRepos: 12,
      followers: 128,
      url: 'https://github.com/demo',
      avatarUrl: ''
    },
    repositories: [
      {
        id: 1,
        name: 'repopolish',
        fullName: 'demo/repopolish',
        description: 'An AI assistant that turns GitHub repositories into portfolio-ready project stories.',
        url: 'https://github.com/demo/repopolish',
        homepage: 'https://repopolish.example.com',
        stars: 42,
        forks: 7,
        openIssues: 2,
        language: 'JavaScript',
        languages: { JavaScript: 62000, CSS: 18000, HTML: 6000 },
        topics: ['ai', 'github', 'portfolio', 'react'],
        updatedAt: new Date().toISOString(),
        createdAt: '2026-05-01T00:00:00Z',
        hasReadme: true,
        readme: `# RepoPolish AI

Analyze GitHub repositories and generate portfolio cards, README feedback, and developer profile copy.

## Setup

npm install
npm run dev
`
      },
      {
        id: 2,
        name: 'commit-summarizer',
        fullName: 'demo/commit-summarizer',
        description: 'Summarizes commit history into weekly engineering updates.',
        url: 'https://github.com/demo/commit-summarizer',
        homepage: '',
        stars: 18,
        forks: 3,
        openIssues: 0,
        language: 'TypeScript',
        languages: { TypeScript: 48000, JavaScript: 12000 },
        topics: ['productivity', 'developer-tools'],
        updatedAt: new Date(Date.now() - 8 * 86_400_000).toISOString(),
        createdAt: '2026-04-12T00:00:00Z',
        hasReadme: true,
        readme: '# Commit Summarizer\n\nTurn commits into readable status updates.'
      },
      {
        id: 3,
        name: 'portfolio-lab',
        fullName: 'demo/portfolio-lab',
        description: '',
        url: 'https://github.com/demo/portfolio-lab',
        homepage: '',
        stars: 5,
        forks: 1,
        openIssues: 1,
        language: 'CSS',
        languages: { CSS: 21000, HTML: 14000 },
        topics: [],
        updatedAt: new Date(Date.now() - 45 * 86_400_000).toISOString(),
        createdAt: '2026-03-01T00:00:00Z',
        hasReadme: false,
        readme: ''
      }
    ]
  };
}
