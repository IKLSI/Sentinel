---
name: add-manifest-parser
description: Ajouter un format de manifeste ou de lockfile, ou un nouvel écosystème, au scan de dépendances de Sentinel. Déclencher pour « supporte le format X », « parse le fichier X », « ajoute l'écosystème X », « le scan ne lit pas X ».
---

# Ajouter un parseur de manifeste

Contexte : lire `docs/backend/scanning.md` (parseurs, inventaire, directness, versions).

Périmètre : **lecture d'un fichier en `Dependency` / `Runtime`**. La fusion manifestes/lockfiles (`Application/Scanning/InventoryMerger.cs`) et le scan (`RepositoryScannerService`) ne changent pas, sauf règle nouvelle validée.

Référence à copier : `server/src/Application/Scanning/Parsers/ElixirManifestParser.cs` (manifeste + lockfile, `FileNameSet`, regex générées) ; graphe de lockfile : `NodeLockGraphParser.cs`.

## Étapes

1. **Écosystème existant** : ajouter le format **dans la classe de son écosystème** (`Parsers/{Écosystème}ManifestParser.cs`), nom de fichier dans son `FileNames`, aiguillage dans `Parse`. Fichier de runtime → `RuntimeFilesParser` / `DockerfileParser`.
2. **Nouvel écosystème** : classe `internal sealed partial class {Écosystème}ManifestParser : IManifestFileParser`, ajoutée au tableau `Parsers` de `server/src/Application/Scanning/ManifestParserService.cs` ; valeur ajoutée **à la fin** de `DependencyEcosystem` (`Domain/Entities/Dependency.cs`, stockée en texte).
3. **Classification** : `Parsers/ManifestFileKinds.cs` — `ManifestFileNames`, `LockFileNames`, et `LockFilesReportingDirectness` si le lockfile distingue dépendances directes et transitives.
4. **Helpers** : `ManifestEntries` (construction d'entrées, runtimes contraints), `TomlManifest`, `Domain/Versioning/VersionText` (nettoyage, épinglage) ; normalisation des noms dans `Domain/TechHealth/PackageNameNormalizer.cs` si l'écosystème l'exige.
5. **Nouvel écosystème, points de branchement** : registry (`Infrastructure/Http/DependencyRegistryClient.cs`), OSV (`Infrastructure/Http/OsvVulnerabilityFeedClient.cs`), SBOM (`Application/Sbom/SbomService.cs`), Renovate (`Application/Remediation/RenovateConfigBuilder.cs`), front (`client/src/constants/ecosystems.ts`, logos landing `components/features/Landing/ecosystemLogos.ts`).
6. **Version** : incrémenter `ManifestParserService.Version`, sinon les dépôts au commit inchangé ne sont pas relus.
7. **Vérifier** : `dotnet build server/Sentinel.slnx -c Release` puis les tests backend.

## Règles

- Aucun accès réseau dans un parseur : contenu en entrée, entrées en sortie ; un fichier illisible ne fait pas échouer le scan.
- Une dépendance non épinglée garde sa borne basse déclarée (`IsVersionPinned = false`).
- Identité d'une dépendance : `(écosystème, nom normalisé)`, ne pas inventer de clé parallèle.
- Ne jamais renommer `ProjectScanService` ni un type persisté par Hangfire. Aucun commentaire dans le code.

## Étape suivante

Proposer, sans les écrire, les cas `[unitaire]` à ajouter dans `server/tests/Sentinel.Tests/Services/ManifestParserServiceTests.cs` (reconnaissance du fichier, versions, directness, contenu malformé) → `write-tests`.
