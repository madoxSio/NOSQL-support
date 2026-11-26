# Exercice 1 : rechercher dans un document

**Consigne :** récupérer les produits de la catégorie `accessories` ayant au moins 20 unités en stock.

## Réponse

```ts
products.find({
  "categories.id": "accessories",
  "stock.quantity": { $gte: 20 },
});
```

- `"categories.id"` : la notation par point descend dans le tableau `categories`. Il suffit qu'**un** élément ait `id = "accessories"`.
- `"stock.quantity"` : même idée pour l'objet imbriqué `stock`.
- `$gte` = « supérieur ou égal » (au moins 20).
- Deux champs dans le même filtre = **ET** implicite.

## Résultat obtenu

| Produit | Stock |
|---|---|
| Clavier mécanique | 50 |
| Souris verticale | 30 |
| Dock USB-C | 20 |

La Webcam 4K (8 en stock) est exclue, le Laptop et l'Écran ne sont pas dans `accessories`.

## Lancer

```bash
docker compose up
```
