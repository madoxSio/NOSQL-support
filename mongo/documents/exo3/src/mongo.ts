import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const products = client.db("marketplace").collection("products")

// Le seed ne fixe pas d'_id lisible : on cible le produit par son nom
const filter = { name: "Laptop Pro 14" };

console.log("Avant :", (await products.findOne(filter))?.stock);

// Proposition du développeur : $set remplace TOUT l'objet stock
await products.updateOne(filter, {
  $set: {
    stock: {
      quantity: 8,
    },
  },
});

console.log("Après le $set du développeur :", (await products.findOne(filter))?.stock);

// On remet le document dans son état d'origine pour la suite
await products.updateOne(filter, {
  $set: { stock: { quantity: 12, reserved: 3, warehouse: "PAR" } },
});

// Correction : la notation par point ne modifie que le sous-champ quantity
await products.updateOne(filter, {
  $set: {
    "stock.quantity": 8,
  },
});

const result = await products.findOne(filter);

console.log("Après la correction :", result?.stock);

await client.close()
