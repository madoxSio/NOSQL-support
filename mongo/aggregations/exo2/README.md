# Agrégation, exercice 2 : chiffre d'affaires par catégorie

**Consigne :** calculer le CA par catégorie pour les commandes `paid`.

## Réponse

```ts
commands.aggregate([
  { $match: { status: "paid" } },
  { $unwind: "$lines" },
  {
    $project: {
      categoryId: "$lines.categoryId",
      lineTotal: { $multiply: ["$lines.quantity", "$lines.unitPrice"] },
    },
  },
  { $group: { _id: "$categoryId", revenue: { $sum: "$lineTotal" } } },
  { $sort: { revenue: -1 } },
]);
```

Le pipeline étape par étape :

1. `$match` : on ne garde que les 5 commandes payées.
2. `$unwind` : une commande à 3 lignes devient 3 documents.
3. `$project` : on calcule `quantity * unitPrice` pour chaque ligne.
4. `$group` : on additionne les totaux par catégorie.

## Résultat obtenu

| Catégorie | CA | Détail |
|---|---|---|
| computers | 5996 € | 1499 + 1499 + 2 × 1499 |
| accessories | 1209 € | 2 × 129 + 3 × 59 + 129 + 5 × 129 |
| ergonomics | 236 € | 4 × 59 |

Remarque : le même produit (`product-3`, la souris) est classé `accessories` dans une commande et `ergonomics` dans une autre. La catégorie est un **snapshot** stocké dans la ligne, pas une jointure vers le produit.
