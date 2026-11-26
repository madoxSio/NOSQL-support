import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const commands = client.db("marketplace").collection("commands")

const result = await commands.aggregate([
  // Commandes payées seulement
  { $match: { status: "paid" } },
  // Éclater les lignes de commande
  { $unwind: "$lines" },
  // Regrouper par produit et additionner les quantités
  {
    $group: {
      _id: "$lines.productId",
      totalQuantity: { $sum: "$lines.quantity" },
    },
  },
  // Du plus vendu au moins vendu
  { $sort: { totalQuantity: -1 } },
  // Les 5 premiers
  { $limit: 5 },
]).toArray();

console.log(result);

await client.close()
