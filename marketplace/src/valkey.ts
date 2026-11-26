import { GlideClient } from "@valkey/valkey-glide";

const valkey = await GlideClient.createClient({
  addresses: [{ host: process.env.VALKEY_HOST!, port: 6379 }],
});

// Fiche produit : un Hash (plusieurs champs sous une même clé)
await valkey.hset("product:1", {
  id: "product-1",
  name: "Laptop Pro 14",
  price: "1499",
});

// Stock séparé : une String, car il change souvent
await valkey.set("stock:product:1", "12");

// Catégories : un Set (appartenance sans doublon)
await valkey.sadd("product:1:categories", ["category:computers", "category:accessories"]);

// Commande + ligne de commande (productName = snapshot au moment de l'achat)
await valkey.hset("command:1", {
  id: "command-1",
  customerId: "customer:1",
  status: "paid",
  createdAt: "1756713600",
});
await valkey.hset("command-line:1", {
  productId: "product:1",
  productName: "Laptop Pro 14",
  quantity: "1",
  unitPrice: "1499",
});

// Lignes d'une commande : une List
await valkey.del(["command:1:lines"]);
await valkey.rpush("command:1:lines", ["command-line:1"]);

// Commandes d'un client triées par date : un Sorted Set (score = timestamp)
// Avec valkey-glide 2.5.1 le champ s'appelle "element" (et pas "member")
await valkey.zadd("customer:1:commands", [
  { element: "command:1", score: 1756713600 },
  { element: "command:2", score: 1756801800 },
]);

// Lectures directes par clé
// Attention : product:1 est un Hash, donc hgetall et pas get (sinon WRONGTYPE)
console.log("product:1 =", await valkey.hgetall("product:1"));
console.log("stock =", await valkey.get("stock:product:1"));
console.log("categories =", await valkey.smembers("product:1:categories"));

// Reconstruction de l'historique : c'est l'application qui fait les liens
const commandKeys = await valkey.zrange("customer:1:commands", { start: 0, end: -1 });
const commands = await Promise.all(commandKeys.map((key) => valkey.hgetall(key.toString())));
// command:2 est référencée mais jamais créée : hgetall renvoie [] (aucune contrainte comme une FK)
console.log("commandes du client 1 =", commands);

const lineKeys = await valkey.lrange("command:1:lines", 0, -1);
const lines = await Promise.all(lineKeys.map((key) => valkey.hgetall(key.toString())));
console.log("lignes de command:1 =", lines);

valkey.close();
