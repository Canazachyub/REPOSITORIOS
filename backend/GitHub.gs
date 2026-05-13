/**
 * Sincronizacion con GitHub
 * Usuario fijo: Canazachyub
 * Token: guardar en Proyecto > Propiedades del script > GITHUB_TOKEN
 */

var GITHUB_USERNAME = 'Canazachyub';

function syncGitHubRepos() {
  var token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  var headers = { 'Accept': 'application/vnd.github.v3+json' };
  if (token) {
    headers['Authorization'] = 'token ' + token;
  }

  // 1. Fetch repos from GitHub API
  // /user/repos (con token) devuelve publicos + privados
  // /users/{name}/repos (sin token) solo devuelve publicos
  var url = token
    ? 'https://api.github.com/user/repos?per_page=100&sort=updated&type=all&affiliation=owner'
    : 'https://api.github.com/users/' + GITHUB_USERNAME + '/repos?per_page=100&sort=updated';
  var response = UrlFetchApp.fetch(url, {
    headers: headers,
    muteHttpExceptions: true
  });

  var code = response.getResponseCode();
  if (code === 401) {
    throw new Error('GitHub API: token invalido o expirado. Revisa la propiedad GITHUB_TOKEN en el script.');
  }
  if (code === 403) {
    throw new Error('GitHub API: rate limit excedido (60 req/hora sin token). Agrega un Personal Access Token en las propiedades del script.');
  }
  if (code === 404) {
    throw new Error('GitHub API: usuario "' + GITHUB_USERNAME + '" no encontrado.');
  }
  if (code !== 200) {
    throw new Error('Error al conectar con GitHub API: HTTP ' + code + ' - ' + response.getContentText());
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
