# Exercice 2 : attention aux tableaux

**Consigne :** trouver les produits possédant **une variante** qui coûte moins de 1600 € **et** qui a du stock.

## Le piège

```ts
products.find({
  "variants.price": { $lt: 1600 },
  "variants.stock": { $gt: 0 },
});
```

Sur un tableau, chaque condition est testée **séparément** : une variante peut valider le prix et une **autre** variante le stock.

Exemple avec `Laptop Pro 14` :

- `black` : 1499 € mais stock 0 → valide le prix
- `silver` : 1899 € avec stock 12 → valide le stock

Le produit remonte alors qu'aucune variante ne respecte les deux conditions.

## Réponse

```ts
products.find({
  variants: {
    $elemMatch: {
      price: { $lt: 1600 },
      stock: { $gt: 0 },
    },
  },
});
```

`$elemMatch` oblige **le même élément** du tableau à respecter toutes les conditions.

## Résultat obtenu

| Requête | Produits |
|---|---|
| Sans `$elemMatch` | Laptop Pro 14, Laptop Air 13, Laptop Essential |
| Avec `$elemMatch` | Laptop Air 13 (black 1299 €, 8 en stock), Laptop Essential (gray 1599 €, 3 en stock) |

À retenir : plusieurs conditions sur les éléments d'un tableau → `$elemMatch`.
