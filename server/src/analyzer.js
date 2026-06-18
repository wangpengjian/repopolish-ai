import { generateOpenAIAnalysis } from './openai.js';

export async function analyzeGitHubTarget(githubData) {
  const fallback = buildFallbackAnalysis(githubData);

  if (!process.env.OPENAI_API_KEY) {
    return { ...fallback, generatedBy: 'local-fallback' };
  }

  try {
    return await generateOpenAIAnalysis(githubData, fallback);
  } catch (error) {
    return {
      ...fallback,
      generatedBy: 'local-fallback',
      note: `AI generation failed, so RepoPolish used local analysis. ${error.message}`
    };
  }
}

function buildFallbackAnalysis(githubData) {
  const repos = githubData.repositories;
  const languageTotals = mergeLanguageTotals(repos);
  const topLanguages = Object.entries(languageTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name]) => name);
  const featuredRepos = [...repos]
    .sort((a, b) => scoreRepo(b) - scoreRepo(a))
    .slice(0, 4);

  return {
    generatedBy: 'local-fallback',
    headline: githubData.profile
      ? `${githubData.profile.name} builds with ${topLanguages.slice(0, 3).join(', ') || 'modern web tools'}.`
      : `${repos[0]?.fullName || githubData.target.label} is ready for a stronger project story.`,
    summary: summarizeTarget(githubData, topLanguages),
    techStack: topLanguages.length ? topLanguages : [...new Set(repos.map((repo) => repo.language).filter(Boolean))],
    strengths: buildStrengths(repos),
    risks: buildRisks(repos),
    readmeSuggestions: buildReadmeSuggestions(repos),
    portfolioProjects: featuredRepos.map(toPortfolioProject),
    profileReadme: buildProfileReadme(githubData, featuredRepos, topLanguages),
    nextActions: [
      'Add a short architecture section with a diagram or request flow.',
      'Add screenshots or a hosted demo link for every project you want recruiters to notice.',
      'Add setup, environment, and test commands near the top of each README.',
      'Pin two to four polished repositories on the GitHub profile.'
    ]
  };
}

function summarizeTarget(githubData, topLanguages) {
  if (githubData.profile) {
    return `${githubData.profile.login} has ${githubData.profile.publicRepos} public repositories. The strongest portfolio angle is a concise developer profile centered on ${topLanguages.slice(0, 3).join(', ') || 'the most active repositories'}, with selected projects framed by problem, implementation, and outcome.`;
  }

  const repo = githubData.repositories[0];
  return `${repo.fullName} uses ${repo.language || 'multiple technologies'} and currently has ${repo.stars} stars. The project can be presented more professionally by making the README outcome-driven and adding setup, usage, and quality signals.`;
}

function buildStrengths(repos) {
  const strengths = [];
  const hasTopics = repos.some((repo) => repo.topics.length);
  const hasHomepages = repos.some((repo) => repo.homepage);
  const hasReadmes = repos.filter((repo) => repo.hasReadme).length;
  const activeRepos = repos.filter((repo) => daysSince(repo.updatedAt) < 120).length;

  if (hasReadmes) strengths.push(`${hasReadmes} analyzed repositories already include README content.`);
  if (hasTopics) strengths.push('GitHub topics are present and can be reused as portfolio tags.');
  if (hasHomepages) strengths.push('At least one project has a live homepage/demo link.');
  if (activeRepos) strengths.push(`${activeRepos} repositories were updated recently, which helps the profile feel active.`);

  return strengths.length ? strengths : ['The repository data is available and can be shaped into a clearer project narrative.'];
}

function buildRisks(repos) {
  const risks = [];
  const missingReadme = repos.filter((repo) => !repo.hasReadme);
  const missingDescription = repos.filter((repo) => !repo.description);
  const missingDemo = repos.filter((repo) => !repo.homepage);

  if (missingReadme.length) risks.push(`${missingReadme.length} repositories are missing README files.`);
  if (missingDescription.length) risks.push(`${missingDescription.length} repositories are missing GitHub descriptions.`);
  if (missingDemo.length) risks.push(`${missingDemo.length} repositories do not expose a demo or homepage link.`);
  if (repos.every((repo) => repo.stars === 0)) risks.push('External credibility signals are limited, so README clarity matters more.');

  return risks.length ? risks : ['No major presentation gaps found in the sampled repositories.'];
}

function buildReadmeSuggestions(repos) {
  return repos.slice(0, 5).map((repo) => ({
    repo: repo.fullName,
    currentSignal: repo.hasReadme ? 'README found' : 'README missing',
    suggestions: [
      repo.description ? `Open with the outcome: ${repo.description}` : 'Add a one-sentence problem and outcome summary.',
      'Include install, run, and test commands in copy-pasteable blocks.',
      repo.homepage ? 'Move the live demo link near the top.' : 'Add a screenshot, GIF, or hosted demo link.',
      'Add a technical decisions section explaining the main architecture choices.'
    ]
  }));
}

function toPortfolioProject(repo) {
  const tags = repo.topics.length ? repo.topics.slice(0, 4) : Object.keys(repo.languages).slice(0, 4);
  return {
    name: repo.name,
    repo: repo.fullName,
    url: repo.url,
    demoUrl: repo.homepage,
    description: repo.description || `A ${repo.language} project with room for a sharper README story.`,
    tags,
    highlight: `Built with ${Object.keys(repo.languages).slice(0, 3).join(', ') || repo.language}. ${repo.stars} stars, ${repo.forks} forks.`
  };
}

function buildProfileReadme(githubData, featuredRepos, topLanguages) {
  const name = githubData.profile?.name || githubData.target.label;
  const projectLines = featuredRepos
    .map((repo) => `- [${repo.name}](${repo.url}) - ${repo.description || 'A project worth polishing for portfolio presentation.'}`)
    .join('\n');

  return `# Hi, I'm ${name}

I build practical software with ${topLanguages.slice(0, 5).join(', ') || 'modern development tools'}.

## Featured Projects

${projectLines || '- Add two to four polished projects here.'}

## Current Focus

- Turning project ideas into usable demos
- Writing clearer READMEs and technical notes
- Building portfolio-ready AI and web applications
`;
}

function mergeLanguageTotals(repos) {
  return repos.reduce((totals, repo) => {
    Object.entries(repo.languages || {}).forEach(([language, bytes]) => {
      totals[language] = (totals[language] || 0) + bytes;
    });
    return totals;
  }, {});
}

function scoreRepo(repo) {
  return repo.stars * 5 + repo.forks * 2 + (repo.hasReadme ? 3 : 0) + (repo.homepage ? 4 : 0) - daysSince(repo.updatedAt) / 180;
}

function daysSince(dateString) {
  return Math.floor((Date.now() - new Date(dateString).getTime()) / 86_400_000);
}
