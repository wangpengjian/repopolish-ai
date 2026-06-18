import OpenAI from 'openai';

export async function generateOpenAIAnalysis(githubData, fallback) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const compactData = {
    target: githubData.target,
    profile: githubData.profile,
    repositories: githubData.repositories.map((repo) => ({
      name: repo.name,
      fullName: repo.fullName,
      description: repo.description,
      language: repo.language,
      languages: Object.keys(repo.languages || {}),
      topics: repo.topics,
      stars: repo.stars,
      forks: repo.forks,
      homepage: repo.homepage,
      hasReadme: repo.hasReadme,
      readmePreview: repo.readme.slice(0, 2200)
    }))
  };

  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: 'You are RepoPolish AI. Return concise JSON that helps developers make GitHub projects portfolio-ready. Do not invent facts beyond the supplied GitHub data.'
      },
      {
        role: 'user',
        content: JSON.stringify({
          githubData: compactData,
          requiredShape: fallback
        })
      }
    ]
  });

  const content = response.choices[0]?.message?.content || '{}';
  return {
    ...fallback,
    ...JSON.parse(content),
    generatedBy: 'openai'
  };
}
