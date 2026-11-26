# Exercices Valkey

## Lancer

```bash
EXO=structures docker compose up   # ou EXO=pubsub, EXO=stream
docker compose down
```

## Exercice : choisir une structure (`src/structures.ts`)

| Besoin | Structure | Pourquoi |
|---|---|---|
| 1. Nombre de vues d'un produit | **String** + `INCR` | un simple nombre, incrémenté de façon atomique |
| 2. Champs d'une session utilisateur | **Hash** (+ `EXPIRE`) | plusieurs champs sous une clé, modifiables un par un ; TTL car temporaire |
| 3. Les 20 derniers produits consultés | **List** (`LPUSH` + `LTRIM 0 19`) | l'ordre compte, et `LTRIM` garde seulement les 20 derniers |
| 4. Savoir si un utilisateur est connecté | **Set** (`SISMEMBER`) | appartenance sans doublon |
| 5. Classer les produits les plus consultés | **Sorted Set** (`ZINCRBY`) | le score sert au classement |
| 6. Cache d'une fiche produit complète | **String JSON** avec `EX` | on la lit toujours en entier, avec une durée de vie |

## Exercice : notification simple (`src/pubsub.ts`)

Subscriber créé avec un callback, abonnement à `notifications`, puis un publisher publie `hello`.

Résultat obtenu :

```
notifications
hello
abonnés ayant reçu le message : 1
```

À retenir : Pub/Sub **diffuse** sans conserver. Un subscriber absent au moment du `publish` ne reçoit jamais le message. C'est pour ça qu'on s'abonne **avant** de publier.

## Exercice : écrire et lire un Stream (`src/stream.ts`)

Deux `XADD` dans `stream:events`, puis `XREAD` depuis `0-0`.

Résultat brut obtenu :

```js
[
  {
    key: 'stream:events',
    value: {
      '1795684956012-0': [ [ 'type', 'product.updated' ], [ 'productId', 'product:1' ] ],
      '1795684956012-1': [ [ 'type', 'product.updated' ], [ 'productId', 'product:2' ] ]
    }
  }
]
```

Bonus : en relisant après le dernier id reçu, `XREAD` renvoie `null` (rien de nouveau). Contrairement à Pub/Sub, les messages restent dans la clé et on peut reprendre où on s'est arrêté.

## Différences avec le support (valkey-glide 2.5.1)

- `zadd` attend `{ element, score }` et pas `{ member, score }`.
- Le résultat de `xread` a `value` sous forme d'objet `{ id: champs }`, pas de tableau `[{ key, value }]`.
- L'expiration s'écrit `{ type: TimeUnit.Seconds, count: 60 }` pour que TypeScript l'accepte (`TimeUnit.Seconds` vaut `"EX"`).
- `valkey.get("product:1")` sur un Hash renvoie une erreur `WRONGTYPE` : il faut `hgetall`.
