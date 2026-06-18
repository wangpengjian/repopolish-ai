import { getDemoGitHubData } from './demoData.js';

const GITHUB_API = 'https://api.github.com';

export async function fetchGitHubTarget(input) {
  if (isDemoTarget(input)) {
    return getDemoGitHubData();
  }

  const target = parseGitHubTarget(input);

  if (target.type === 'repo') {
    return fetchRepository(target.owner, target.repo);
  }

  return fetchProfile(target.owner);
}

function isDemoTarget(input) {
  const normalized = input.trim().toLowerCase().replace(/^https:\/\/github.com\//, '').replace(/\/$/, '');
  return ['demo', 'demo/repopolish', 'repopolish-demo'].includes(normalized);
}

function parseGitHubTarget(input) {
  const normalized = input.trim().replace(/\/$/, '');

  try {
    const url = new URL(normalized);
    if (!url.hostname.includes('github.com')) {
      throw httpError(400, 'Please enter a GitHub URL, username, or owner/repo path.');
    }

    const parts = url.pathname.split('/').filter(Boolean);
    if (parts.length >= 2) {
      return { type: 'repo', owner: parts[0], repo: parts[1] };
    }
    if (parts.length === 1) {
      return { type: 'profile', owner: parts[0] };
    }
  } catch {
    const parts = normalized.split('/').filter(Boolean);
    if (parts.length === 2) {
      return { type: 'repo', owner: parts[0], repo: parts[1] };
    }
    if (/^[a-zA-Z0-9-]+$/.test(normalized)) {
      return { type: 'profile', owner: normalized };
    }
  }

  throw httpError(400, 'Please enter a GitHub username, owner/repo, or repository URL.');
}

async function fetchRepository(owner, repo) {
  const [repository, languages, readme] = await Promise.all([
    githubFetch(`/repos/${owner}/${repo}`),
    githubFetch(`/repos/${owner}/${repo}/languages`).catch(() => ({})),
    githubFetch(`/repos/${owner}/${repo}/readme`, {
      headers: { Accept: 'application/vnd.github.raw' }
    }).catch(() => '')
  ]);

  return {
    target: {
      type: 'repo',
      label: `${owner}/${repo}`,
      url: repository.html_url
    },
    profile: null,
    repositories: [normalizeRepo(repository, languages, readme)]
  };
}

async function fetchProfile(owner) {
  const [profile, repos] = await Promise.all([
    githubFetch(`/users/${owner}`),
    githubFetch(`/users/${owner}/repos?sort=updated&per_page=12`)
  ]);

  const enrichedRepos = await Promise.all(
    repos.slice(0, 8).map(async (repo) => {
      const [languages, readme] = await Promise.all([
        githubFetch(`/repos/${repo.full_name}/languages`).catch(() => ({})),
        githubFetch(`/repos/${repo.full_name}/readme`, {
          headers: { Accept: 'application/vnd.github.raw' }
        }).catch(() => '')
      ]);
      return normalizeRepo(repo, languages, readme);
    })
  );

  return {
    target: {
      type: 'profile',
      label: owner,
      url: profile.html_url
    },
    profile: {
      name: profile.name || profile.login,
      login: profile.login,
      bio: profile.bio || '',
      publicRepos: profile.public_repos,
      followers: profile.followers,
      url: profile.html_url,
      avatarUrl: profile.avatar_url
    },
    repositories: enrichedRepos
  };
}

function normalizeRepo(repo, languages, readme) {
  return {
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    description: repo.description || '',
    url: repo.html_url,
    homepage: repo.homepage || '',
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    openIssues: repo.open_issues_count,
    language: repo.language || 'Unknown',
    languages,
    topics: repo.topics || [],
    updatedAt: repo.updated_at,
    createdAt: repo.created_at,
    readme: typeof readme === 'string' ? readme.slice(0, 12000) : '',
    hasReadme: Boolean(readme)
  };
}

async function githubFetch(path, options = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'RepoPolish-AI',
    ...options.headers
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const response = await fetch(`${GITHUB_API}${path}`, { ...options, headers });

  if (!response.ok) {
    if (response.status === 404) {
      throw httpError(404, 'GitHub target was not found.');
    }
    if (response.status === 403) {
      throw httpError(403, 'GitHub API rate limit reached. Add GITHUB_TOKEN in server/.env and try again.');
    }
    throw httpError(response.status, `GitHub API request failed with status ${response.status}.`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}
