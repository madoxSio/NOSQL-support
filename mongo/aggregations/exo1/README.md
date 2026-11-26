# Agrégation, exercice 1 : filtrer et projeter

**Consigne :** commandes `paid` créées depuis le 2026-09-01, en ne gardant que `{ commandId, customerId, linesCount }`.

## Réponse

```ts
commands.aggregate([
  { $match: { status: "paid", createdAt: { $gte: new Date("2026-09-01") } } },
  {
    $project: {
      _id: 0,
      commandId: { $toString: "$_id" },
      customerId: "$customer.id",
      linesCount: { $size: "$lines" },
    },
  },
]);
```

- `$match` d'abord : moins de documents pour les étapes suivantes.
- `$toString` : le seed ne donne pas d'`_id`, MongoDB génère un `ObjectId`. On le convertit car le type attendu est `string`.
- `$size` compte les éléments du tableau `lines`.

## Résultat obtenu

4 commandes sur 7 :

| customerId | linesCount |
|---|---|
| customer-1 | 2 |
| customer-2 | 1 |
| customer-3 | 3 |
| customer-1 | 1 |

Exclues : la commande `paid` du 28/08 (trop ancienne), la `pending` et la `cancelled`.
