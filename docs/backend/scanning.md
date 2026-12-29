# Backend — Scan et inventaire

Feature `Application/Scanning/` : scan, parseurs, déclenchement (`Trigger/`), annulation (`Cancel/`), progression (`GetProgress/`). Cible Hangfire des scans : `Application/TechHealth/Scan/ProjectScanService.cs` (nom figé → `docs/backend/jobs.md` §5).

## 1. Parseurs de manifestes

1. Dossier `Application/Scanning/Parsers/`, **une classe par écosystème** derrière `IManifestFileParser` (`CanParse` / `Parse`, aiguillage par nom de fichier).
2. La classe gère tous les formats de son écosystème : `NodeManifestParser` (+ `NodeLockGraphParser` pour yarn/bun), `PythonManifestParser`, `JvmManifestParser`, `DotnetManifestParser`, `GoManifestParser`, `RubyManifestParser`, `PhpManifestParser`, `DartManifestParser`, `AppleManifestParser`, `RustManifestParser`, `ElixirManifestParser`, `GitHubWorkflowParser`.
3. Fichiers de runtime : `RuntimeFilesParser`, `DockerfileParser`.
4. Helpers : `ManifestEntries`, `TomlManifest`. Classification des fichiers : `ManifestFileKinds`.
5. `Application/Scanning/ManifestParserService.cs` reste la façade appelée par le scan (liste des parseurs).
6. Un nouveau format s'ajoute à la classe de son écosystème, pas dans une nouvelle classe.

## 2. Inventaire

- Lecture : `Application/Scanning/RepositoryScannerService.cs`. Fusion manifestes/lockfiles : `Application/Scanning/InventoryMerger.cs`.
- **Une seule clé d'identité** `(écosystème, nom normalisé PyPI, minuscules)` pour typage, directness, verrouillage et dédoublonnage (`Domain/TechHealth/DependencyIdentity.cs`, `PackageNameNormalizer.cs`).
- Un lockfile sans manifeste de son écosystème marque ses entrées transitives, sauf les formats qui portent la directness (`ManifestParserService.ReportsDirectness` : package-lock v2+, packages.lock.json, Gemfile.lock, pubspec.lock, Podfile.lock, Package.resolved).
- Lecture partielle (`ManifestReadReport`, `InventoryRetention`) :
  - **passagère** (fichier non téléchargé) : tout l'inventaire précédent est conservé, aucune alerte ni résolution, nouvel essai le lendemain ;
  - **durable** (fichier malformé ou de plus de 5 Mo, listing tronqué, plus de 200 manifestes) : l'inventaire est remplacé, seules les entrées des fichiers non lus sont conservées, d'après leur `ManifestPath`. Le scan reste fiable (alertes, tickets, résolutions).
- `ScanErrorRules` (`Domain/TechHealth/`) est la seule liste des codes d'inventaire partiel et des erreurs passagères.
- **Modifier un parseur ou `InventoryMerger` impose d'incrémenter `ManifestParserService.Version`** : sans cela, un dépôt au commit inchangé n'est pas relu.
- Alias npm résolus vers le vrai paquet. `devOptional` = dev.

## 3. Versions

- `Domain/Versioning/VersionComparer.cs` compare par tokens numériques/qualificatifs : PEP 440 avec epoch, Maven, RubyGems, semver.
- Une dépendance non épinglée est interrogée sur OSV avec sa borne basse déclarée.
- En 0.x, un saut de mineure (ou de patch en 0.0.x) compte comme majeur.

- Licence PyPI : `license_expression` (PEP 639), puis `license`, puis les classifiers.
- Dépréciation NuGet : objet `deprecation` de l'API de recherche.
- Licences NuGet, Maven et Go lues sur deps.dev pour la dernière version (`DependencyRegistryClient`), délai de 5 s ; en cas de panne, la licence connue est conservée.

## 4. Compteurs d'inventaire

- `Project.InventoryCounts` : type possédé, colonnes `InventoryCounts_*`, recalculé par `ProjectInventoryCounts.Of` (`Domain/Entities/ProjectInventoryCounts.cs`) en fin de scan, sur échec de scan **et** à chaque ajout, retrait ou expiration d'exception (`ProjectHealthRecalculator`).
- Les vulnérabilités sous exception active sont exclues. Une dépendance dont toutes les failles sont sous exception est comptée selon son statut de mise à jour.
- La liste des projets et le dashboard lisent ces compteurs au lieu d'agréger dépendances et failles.
- Détail projet côté SPA : `projects/{id}/overview` (en-tête + dépendances vulnérables), puis `projects/{id}/dependencies/without-vulnerabilities` chargé à l'ouverture de l'onglet et fusionné côté front avec les vulnérables de l'overview.

## 5. Planification et alertes

- Un projet planifié dont le dernier scan porte une erreur passagère est relancé le lendemain, quelle que soit sa fréquence ; jamais en fréquence `Manual`.
- Une alerte couvre les vulnérabilités détectées **ou devenues exploitées** (KEV, `Vulnerability.KnownExploitedAt`) depuis le dernier scan fiable dont l'alerte a été traitée (`Project.LastAlertedScanAt`). Ce repère n'avance qu'après la mise en file des envois : une alerte en échec est reprise au scan suivant.

## 6. GitLab par organisation

- Instance paramétrée dans l'UI (Paramètres → Intégrations) : `Organization.GitlabBaseUrl` (null = gitlab.com).
- Elle voyage avec le token dans `RepositoryAccess` (`Domain/Git/RepositoryAccess.cs`) et sert de base au client HTTP nommé `GitLab` (`Infrastructure/Http/HttpClientNames.cs`).
- Pas de CA personnalisée : l'instance doit présenter un certificat reconnu par le magasin système.
- Hôtes acceptés à la création de projet : `RepositoryHosts.IsSupported` (`Domain/Constants/RepositoryHosts.cs`) = GitHub + hôte GitLab de l'organisation.
- L'instance n'est pas de confiance : arborescence bornée (500 pages, 2 Mo par page, 32 Mo au total) dans `GitLabRepositoryHost`, lecture du dépôt bornée à 5 minutes dans `RepositoryScannerService`.
- Changer d'instance est refusé (`errors.settings.gitlab_instance_in_use`) tant que des projets pointent vers l'ancien hôte.
