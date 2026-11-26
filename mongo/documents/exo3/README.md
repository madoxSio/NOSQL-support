# Exercice 3 : modifier un document imbriqué

**Consigne :** passer uniquement `stock.quantity` à 8, sans perdre `reserved` et `warehouse`.

## Quel document obtient-on avec la proposition du développeur ?

```ts
await products.updateOne(
  { _id: "product-1" },
  { $set: { stock: { quantity: 8 } } },
);
```

`$set` **remplace la valeur entière** du champ `stock` par le nouvel objet. Résultat :

```js
{ _id: "product-1", stock: { quantity: 8 } } // reserved et warehouse ont disparu
```

## Correction

```ts
await products.updateOne(
  { _id: "product-1" },
  { $set: { "stock.quantity": 8 } },
);
```

Avec la notation par point, `$set` ne touche que le sous-champ visé :

```js
{ _id: "product-1", stock: { quantity: 8, reserved: 3, warehouse: "PAR" } }
```

## Résultat obtenu

```
Avant : { quantity: 12, reserved: 3, warehouse: 'PAR' }
Après le $set du développeur : { quantity: 8 }
Après la correction : { quantity: 8, reserved: 3, warehouse: 'PAR' }
```

Note : dans le seed de l'exo, les produits n'ont pas d'`_id` lisible (`product-1`), le script cible donc le produit par son nom `Laptop Pro 14`.
