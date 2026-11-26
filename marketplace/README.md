# Marketplace : PostgreSQL, MongoDB et Valkey

Le même métier (produits, catégories, clients, commandes, stock) modélisé avec trois bases.

## Lancer

```bash
docker compose up            # postgres, mongo, valkey + une app par base
docker compose down -v       # réinitialiser (les scripts d'init ne tournent qu'au 1er démarrage)
```

| Service | Script | Ce qu'il montre |
|---|---|---|
| `app-postgres` | `src/postgres.ts` | les achats d'Alice avec 3 `JOIN` |
| `app-mongo` | `src/mongo.ts` | les mêmes achats en une seule requête `find`, puis un `$lookup` |
| `app-valkey` | `src/valkey.ts` | la marketplace en clés (Hash, String, Set, List, Sorted Set) |

## Ce qu'on observe

- **PostgreSQL** : la requête renvoie **3 lignes plates** pour 2 commandes. Les infos client et commande sont répétées sur chaque ligne et l'application doit reconstruire l'objet.
- **MongoDB** : chaque commande est **un document** qui contient déjà ses lignes. Le nom du produit est un snapshot : il ne change pas si le produit est renommé.
- **Valkey** : ça marche, mais c'est l'application qui crée chaque lien (`command:1:lines`, `customer:1:commands`). Rien ne vérifie que `command:2` existe vraiment : `hgetall` renvoie juste `[]`.

## Corrections par rapport au support

- `CHECK (quantity = 0)` → `CHECK (quantity >= 0)` (sinon aucun stock positif ne peut être inséré).
- `postgres: /` et `mongodb: /` → `postgres://` et `mongodb://`.
- Valkey : `zadd` attend `{ element, score }` avec valkey-glide 2.5.1, et `product:1` est un Hash donc on le lit avec `hgetall`.
