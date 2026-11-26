import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const db = client.db("marketplace");

// Premier test : lire un produit
const product = await db.collection("products").findOne();
console.log(product);

// Commandes d'un client : une seule requête, les lignes sont déjà dans le document
const commands = await db
  .collection("commands")
  .find({ "customer.id": "customer-1" })
  .toArray();

console.dir(commands, { depth: null });

// Variante avec référence : on rapproche le client avec $lookup
const withCustomer = await db
  .collection("commands")
  .aggregate([
    {
      $lookup: {
        from: "customers",
        localField: "customerId",
        foreignField: "_id",
        as: "customerDoc",
      },
    },
    { $unwind: "$customerDoc" },
    { $project: { _id: 1, status: 1, "customerDoc.name": 1, "customerDoc.email": 1 } },
  ])
  .toArray();

console.dir(withCustomer, { depth: null });

await client.close();
