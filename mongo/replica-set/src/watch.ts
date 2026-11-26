import { MongoClient } from "mongodb";
import { GlideClient } from "@valkey/valkey-glide";

// On se connecte au replica set (pas à une seule machine) :
// le driver retrouve tout seul le primary, même après une élection
const client = new MongoClient(process.env.MONGO_URL!);
await client.connect();

const valkey = await GlideClient.createClient({
  addresses: [{ host: process.env.VALKEY_HOST!, port: 6379 }],
});

const products = client.db("marketplace").collection("products");

// Change stream filtré comme une agrégation + document complet après un update
const stream = products.watch(
  [
    {
      $match: {
        operationType: { $in: ["insert", "update", "replace", "delete"] },
      },
    },
  ],
  { fullDocument: "updateLookup" },
);

console.log("En écoute sur marketplace.products...");

stream.on("change", async (event) => {
  console.log("---", event.operationType, "---");

  if (!("documentKey" in event)) {
    return;
  }

  console.log("documentKey :", event.documentKey);

  if (event.operationType === "update") {
    // Le delta : ce qui a changé, sans relire tout le document
    console.log("updatedFields :", event.updateDescription.updatedFields);
    console.log("removedFields :", event.updateDescription.removedFields);
  }

  if ("fullDocument" in event && event.fullDocument) {
    console.log("fullDocument :", event.fullDocument);
  }

  // Invalidation du cache produit : la prochaine lecture repassera par MongoDB
  if (event.operationType !== "insert") {
    const key = `cache:product:${event.documentKey._id}`;
    const deleted = await valkey.del([key]);
    console.log(`cache ${key} invalidé (${deleted} clé supprimée)`);
  }
});
