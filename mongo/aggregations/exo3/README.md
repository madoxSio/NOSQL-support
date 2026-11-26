# Agrégation, exercice 3 : top produits vendus

**Consigne :** à partir des commandes `paid`, les 5 produits les plus vendus, au format `{ _id, totalQuantity }`.

## Réponse

```ts
commands.aggregate([
  { $match: { status: "paid" } },
  { $unwind: "$lines" },
  { $group: { _id: "$lines.productId", totalQuantity: { $sum: "$lines.quantity" } } },
  { $sort: { totalQuantity: -1 } },
  { $limit: 5 },
]);
```

- `$group` avec `_id: "$lines.productId"` : une ligne de résultat par produit.
- `$sort: -1` : ordre décroissant (le plus vendu d'abord).
- `$limit` **après** `$sort`, sinon on garderait 5 produits au hasard.

## Résultat obtenu

| Produit | Quantité vendue |
|---|---|
| product-2 | 8 (2 + 1 + 5) |
| product-3 | 7 (3 + 4) |
| product-1 | 4 (1 + 1 + 2) |

Le jeu de données ne contient que 3 produits, donc moins de 5 résultats. La commande `cancelled` n'est pas comptée.
