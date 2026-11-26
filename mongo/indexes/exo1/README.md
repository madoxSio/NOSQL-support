# Exercice : créer et utiliser un index

**Consigne :** créer un index pour la recherche `{ "categories.id": "accessories" }`, relancer la recherche et vérifier avec `explain()` que l'index est utilisé.

## Réponse

```ts
await products.createIndex({ "categories.id": 1 });

const plan = await products
  .find({ "categories.id": "accessories" })
  .explain("executionStats");
```

- `1` = index trié par ordre croissant.
- `categories` est un tableau : MongoDB crée un **index multikey** (une entrée par élément du tableau).

## Résultat obtenu avec `explain("executionStats")`

| | Étape | totalDocsExamined | totalKeysExamined | nReturned |
|---|---|---|---|---|
| Sans index | `COLLSCAN` | 5 | 0 | 3 |
| Avec index | `IXSCAN` → `FETCH` | 3 | 3 | 3 |

- **Sans index** : MongoDB lit les 5 documents pour en garder 3 (scan complet).
- **Avec index** : il lit 3 entrées d'index puis ne va chercher (`FETCH`) que les 3 bons documents.

Idéalement `totalDocsExamined ≈ nReturned` : on ne lit que ce qu'on renvoie. Sur 5 documents la différence est minime, sur 500 000 elle devient énorme.

## À retenir

Un index accélère la lecture mais coûte de la place et du travail à chaque écriture : on indexe les accès importants, pas tous les champs.
