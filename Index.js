import { Client, GatewayIntentBits, REST, Routes } from "discord.js";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

// Charger la base de données JSON
let db = JSON.parse(fs.readFileSync("data.json", "utf8"));

function saveDB() {
  fs.writeFileSync("data.json", JSON.stringify(db, null, 2));
}

// Initialisation du bot
const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// ========== LISTE DES COMMANDES ==========
const commands = [
  {
    name: "ping",
    description: "Vérifie si le bot fonctionne"
  },
  {
    name: "ajout_depense",
    description: "Ajoute une dépense",
    options: [
      {
        name: "montant",
        type: 10,
        description: "Montant de la dépense",
        required: true
      },
      {
        name: "description",
        type: 3,
        description: "Description",
        required: true
      }
    ]
  },
  {
    name: "ajout_revenu",
    description: "Ajoute un revenu",
    options: [
      {
        name: "montant",
        type: 10,
        description: "Montant du revenu",
        required: true
      },
      {
        name: "description",
        type: 3,
        description: "Description",
        required: true
      }
    ]
  },
  {
    name: "ajout_taxe",
    description: "Ajoute une taxe",
    options: [
      {
        name: "montant",
        type: 10,
        description: "Montant de la taxe",
        required: true
      },
      {
        name: "description",
        type: 3,
        description: "Description",
        required: true
      }
    ]
  },
  {
    name: "ajout_paye",
    description: "Ajoute une ligne de paie (salaire)",
    options: [
      {
        name: "montant",
        type: 10,
        description: "Montant du salaire",
        required: true
      },
      {
        name: "employe",
        type: 3,
        description: "Nom de l'employé",
        required: true
      }
    ]
  },
  {
    name: "revenus",
    description: "Affiche tous les revenus"
  },
  {
    name: "depenses",
    description: "Affiche toutes les dépenses"
  },
  {
    name: "taxes",
    description: "Affiche toutes les taxes"
  },
  {
    name: "paies",
    description: "Affiche toutes les paies"
  },
  {
    name: "benefices",
    description: "Calcule le bénéfice net"
  }
];

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

// Enregistrer les commandes
async function registerCommands() {
  await rest.put(
    Routes.applicationCommands(process.env.CLIENT_ID),
    { body: commands }
  );
  console.log("Commandes enregistrées ✔");
}
registerCommands();


// ========== ACTIONS DU BOT ==========

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  // COMMANDES
  if (interaction.commandName === "ping") {
    return interaction.reply("Pong 🦄");
  }

  if (interaction.commandName === "ajout_depense") {
    const montant = interaction.options.getNumber("montant");
    const desc = interaction.options.getString("description");

    db.depenses.push({ montant, desc });
    saveDB();

    return interaction.reply(`💸 Dépense ajoutée : **${montant}€** – ${desc}`);
  }

  if (interaction.commandName === "ajout_revenu") {
    const montant = interaction.options.getNumber("montant");
    const desc = interaction.options.getString("description");

    db.revenus.push({ montant, desc });
    saveDB();

    return interaction.reply(`💰 Revenu ajouté : **${montant}€** – ${desc}`);
  }

  if (interaction.commandName === "ajout_taxe") {
    const montant = interaction.options.getNumber("montant");
    const desc = interaction.options.getString("description");

    db.taxes.push({ montant, desc });
    saveDB();

    return interaction.reply(`🧾 Taxe ajoutée : **${montant}€** – ${desc}`);
  }

  if (interaction.commandName === "ajout_paye") {
    const montant = interaction.options.getNumber("montant");
    const employe = interaction.options.getString("employe");

    db.paies.push({ montant, employe });
    saveDB();

    return interaction.reply(`👤 Paie ajoutée : **${montant}€** pour ${employe}`);
  }

  if (interaction.commandName === "revenus") {
    let text = "💰 **Liste des revenus :**\n";
    db.revenus.forEach(r => text += `• ${r.montant}€ – ${r.desc}\n`);
    return interaction.reply(text || "Aucun revenu.");
  }

  if (interaction.commandName === "depenses") {
    let text = "💸 **Liste des dépenses :**\n";
    db.depenses.forEach(d => text += `• ${d.montant}€ – ${d.desc}\n`);
    return interaction.reply(text || "Aucune dépense.");
  }

  if (interaction.commandName === "taxes") {
    let text = "🧾 **Liste des taxes :**\n";
    db.taxes.forEach(t => text += `• ${t.montant}€ – ${t.desc}\n`);
    return interaction.reply(text || "Aucune taxe.");
  }

  if (interaction.commandName === "paies") {
    let text = "👥 **Liste des paies :**\n";
    db.paies.forEach(p => text += `• ${p.montant}€ – ${p.employe}\n`);
    return interaction.reply(text || "Aucune paie.");
  }

  if (interaction.commandName === "benefices") {
    const revenus = db.revenus.reduce((a, b) => a + b.montant, 0);
    const depenses = db.depenses.reduce((a, b) => a + b.montant, 0);
    const taxes = db.taxes.reduce((a, b) => a + b.montant, 0);
    const paies = db.paies.reduce((a, b) => a + b.montant, 0);

    const benef = revenus - depenses - taxes - paies;

    return interaction.reply(
      `📊 **Bénéfice net : ${benef}€**\n\n` +
      `➡️ Revenus : ${revenus}€\n` +
      `➡️ Dépenses : ${depenses}€\n` +
      `➡️ Taxes : ${taxes}€\n` +
      `➡️ Paies : ${paies}€`
    );
  }
});

// Lancer le bot
client.login(process.env.TOKEN);
