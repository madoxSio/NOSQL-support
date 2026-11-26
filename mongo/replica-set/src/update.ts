import { MongoClient } from "mongodb";
import { GlideClient } from "@valkey/valkey-glide";

// Produit des écritures : chacune devient un événement dans le change stream
const client = new MongoClient(process.env.MONGO_URL!);
await client.connect();

const valkey = await GlideClient.createClient({
  addresses: [{ host: process.env.VALKEY_HOST!, port: 6379 }],
});

const products = client.db("marketplace").collection<{ _id: string; name: string; price: number }>("products");

await products.deleteOne({ _id: "product-1" });

// insert
await products.insertOne({ _id: "product-1", name: "Laptop Pro 14", price: 1499 });

// On simule une fiche produit mise en cache
await valkey.set("cache:product:product-1", JSON.stringify({ name: "Laptop Pro 14", price: 1499 }));

// update : le watcher reçoit le delta { price: 1399 } et invalide le cache
await products.updateOne({ _id: "product-1" }, { $set: { price: 1399 } });

await new Promise((resolve) => setTimeout(resolve, 500));
console.log("cache après update :", await valkey.get("cache:product:product-1"));

valkey.close();
await client.close();
