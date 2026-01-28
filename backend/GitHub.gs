/**
 * Sincronizacion con GitHub
 * Usuario fijo: Canazachyub
 */

var GITHUB_USERNAME = 'Canazachyub';

function syncGitHubRepos() {
  // 1. Fetch repos from GitHub API
  var url = 'https://api.github.com/users/' + GITHUB_USERNAME + '/repos?per_page=100&sort=updated';
  var response = UrlFetchApp.fetch(url, {
    headers: { 'Accept': 'application/vnd.github.v3+json' },
    muteHttpExceptions: true
  });

  if (response.getResponseCode() !== 200) {
    throw new Error('Error al conectar con GitHub API: ' + response.getResponseCode());
  }

  var repos = JSON.parse(response.getContentText());

  // 2. Get existing projects from sheet
  var existingProjects = getProyectos();
  var existingUrls = existingProjects.map(function(p) { return p.github_url; });

  // 3. Filter new repos (not already in sheet)
  var newRepos = repos.filter(function(repo) {
    return !existingUrls.includes(repo.html_url);
  });

  // 4. Create projects for new repos
  var created = [];
  for (var i = 0; i < newRepos.length; i++) {
    var repo = newRepos[i];
    var project = createProyecto({
      nombre: repo.name,
      descripcion: repo.description || '',
      github_url: repo.html_url
    });
    created.push(project);
  }

  return {
    synced: created.length,
    total: repos.length,
    newProjects: created
  };
}
