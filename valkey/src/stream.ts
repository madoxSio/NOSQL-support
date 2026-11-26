import { GlideClient } from "@valkey/valkey-glide";

const valkey = await GlideClient.createClient({
  addresses: [{ host: process.env.VALKEY_HOST!, port: 6379 }],
});

// On repart d'un stream vide pour que le script soit rejouable
await valkey.del(["stream:events"]);

// 1 et 2. Ajouter deux événements contenant type et productId
const id1 = await valkey.xadd("stream:events", [
  ["type", "product.updated"],
  ["productId", "product:1"],
]);
const id2 = await valkey.xadd("stream:events", [
  ["type", "product.updated"],
  ["productId", "product:2"],
]);

console.log("ids créés :", id1, id2);

// 3. Lire le stream depuis le début (0-0)
const result = await valkey.xread({ "stream:events": "0-0" });

// 4. Afficher le résultat brut
console.dir(result, { depth: null });

// Bonus : reprendre après le dernier message lu -> plus rien à lire
// Avec valkey-glide 2.5.1, value est un objet { id: champs } (pas un tableau)
const entries = result?.[0]?.value ?? {};
const lastId = Object.keys(entries).at(-1) ?? "0-0";
console.log("dernier id lu :", lastId);
console.log("lecture après lastId :", await valkey.xread({ "stream:events": lastId }));

valkey.close();
