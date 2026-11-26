import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const products = client.db("marketplace").collection("products")

// Piège : chaque condition peut être validée par une variante différente
const naive = await products.find({
  "variants.price": { $lt: 1600 },
  "variants.stock": { $gt: 0 },
}).toArray();

console.log("Sans $elemMatch :", naive.map((product) => product.name));

// Correct : $elemMatch impose que LA MÊME variante respecte les deux conditions
const result = await products.find({
  variants: {
    $elemMatch: {
      price: { $lt: 1600 },
      stock: { $gt: 0 },
    },
  },
}).toArray();

console.log("Avec $elemMatch :", result.map((product) => product.name));

await client.close()
