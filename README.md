# NOSQL-support

Exercices du cours « Bases de données NoSQL » (fil rouge : une marketplace).

Chaque dossier a son `compose.yml` et se lance avec `docker compose up`. Les réponses et explications sont dans le `README.md` de chaque exercice.

| Partie | Dossier | Notions |
|---|---|---|
| Setup | [`marketplace/`](marketplace/) | PostgreSQL, MongoDB et Valkey sur le même métier |
| Documents, exo 1 | [`mongo/documents/exo1`](mongo/documents/exo1) | filtre sur champ imbriqué, `$gte` |
| Documents, exo 2 | [`mongo/documents/exo2`](mongo/documents/exo2) | piège des tableaux, `$elemMatch` |
| Documents, exo 3 | [`mongo/documents/exo3`](mongo/documents/exo3) | `$set` d'un objet vs notation par point |
| Index | [`mongo/indexes/exo1`](mongo/indexes/exo1) | `createIndex`, `explain`, COLLSCAN vs IXSCAN |
| Agrégation, exo 1 | [`mongo/aggregations/exo1`](mongo/aggregations/exo1) | `$match`, `$project` |
| Agrégation, exo 2 | [`mongo/aggregations/exo2`](mongo/aggregations/exo2) | `$unwind`, `$multiply`, `$group` |
| Agrégation, exo 3 | [`mongo/aggregations/exo3`](mongo/aggregations/exo3) | `$group`, `$sort`, `$limit` |
| Cluster | [`mongo/replica-set`](mongo/replica-set) | Replica Set, élection, Change Streams |
| Valkey | [`valkey/`](valkey/) | structures, Pub/Sub, Streams |

## Branches

Une branche par partie, fusionnée dans `main` :
`setup-postgres`, `setup-mongo`, `setup-valkey`, `exo-mongo-crud`, `exo-index`, `exo-aggregation`, `replica-set`, `exo-valkey`, `docs-readme`.
