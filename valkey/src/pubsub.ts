import { GlideClient, type PubSubMsg } from "@valkey/valkey-glide";

const address = { host: process.env.VALKEY_HOST!, port: 6379 };

// 1. Créer un subscriber : le callback est appelé à chaque message reçu
const subscriber = await GlideClient.createClient({
  addresses: [address],
  pubsubSubscriptions: {
    channelsAndPatterns: {},
    // 3. Afficher chaque message reçu
    callback: (message: PubSubMsg, _context: unknown) => {
      console.log(message.channel);
      console.log(message.message);
    },
    context: null,
  },
});

// 2. S'abonner au canal notifications (5000 ms max pour confirmer l'abonnement)
await subscriber.subscribe(new Set(["notifications"]), 5000);

// 4. Créer un publisher (un client classique)
const publisher = await GlideClient.createClient({ addresses: [address] });

// 5. Publier le message hello (attention à l'ordre : message puis canal)
const receivers = await publisher.publish("hello", "notifications");
console.log("abonnés ayant reçu le message :", receivers);

// On laisse le temps au callback de s'exécuter avant de fermer
await new Promise((resolve) => setTimeout(resolve, 500));

publisher.close();
subscriber.close();
