# MongoDB en cluster : Replica Set + Change Streams

## Lancer

```bash
docker compose up            # 3 noeuds + init du replica set + watcher
docker compose exec app npm run update   # dans un 2e terminal : produit des événements
docker compose down -v       # tout réinitialiser
```

## Ce qui est en place

| Service | Rôle |
|---|---|
| `mongo-1`, `mongo-2`, `mongo-3` | 3 instances `mongod --replSet rs0` |
| `mongo-init` | attend que `mongo-1` réponde puis lance `rs.initiate(...)` (une seule fois) |
| `valkey` | cache produit à invalider |
| `app` | `src/watch.ts` : écoute `products` avec `watch()` |

Connexion au replica set (et plus à une seule machine) :

```
mongodb://mongo-1:27017,mongo-2:27017,mongo-3:27017/marketplace?replicaSet=rs0
```

Le driver découvre lui-même qui est le primary.

## Vérifier le cluster

```bash
docker compose exec mongo-1 mongosh --eval 'rs.status().members.map(m => m.name + " " + m.stateStr)'
```

Résultat obtenu :

```
mongo-1:27017 PRIMARY
mongo-2:27017 SECONDARY
mongo-3:27017 SECONDARY
```

### Test de panne

`docker compose stop mongo-1` puis quelques secondes plus tard :

```
mongo-1:27017 (not reachable/healthy)
mongo-2:27017 PRIMARY      <- élu automatiquement
mongo-3:27017 SECONDARY
```

Les écritures de `npm run update` passent toujours (le driver a trouvé le nouveau primary). Le change stream a repris tout seul et a reçu les événements écrits pendant la bascule, grâce à son *resume token*.

## Change stream

```ts
const stream = products.watch(
  [{ $match: { operationType: { $in: ["insert", "update", "replace", "delete"] } } }],
  { fullDocument: "updateLookup" },
);
```

- `watch()` ouvre un flux d'événements sur la collection. Il **exige un replica set** (il s'appuie sur l'oplog, le journal de réplication).
- Le pipeline `$match` filtre les événements comme une agrégation.
- `fullDocument: "updateLookup"` ajoute le document complet après un update (sinon on a seulement le delta).

Sortie obtenue :

```
--- insert ---
documentKey : { _id: 'product-1' }
fullDocument : { _id: 'product-1', name: 'Laptop Pro 14', price: 1499 }
--- update ---
documentKey : { _id: 'product-1' }
updatedFields : { price: 1399 }
removedFields : []
fullDocument : { _id: 'product-1', name: 'Laptop Pro 14', price: 1399 }
cache cache:product:product-1 invalidé (1 clé supprimée)
```

Et côté producteur : `cache après update : null`, la clé Valkey a bien été supprimée.

## Corrections par rapport au support

- `-replSet` / `-bind_ip_all` / `-host` / `-eval` → il faut **deux tirets** : `--replSet`, `--bind_ip_all`, `--host`, `--eval`.
- `if (event.operationType = "update") return;` → c'est une affectation (toujours vraie). L'intention est `if (event.operationType !== "update") return;`.
