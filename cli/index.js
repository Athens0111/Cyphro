import { generatePassword } from "../core/cyphroEngine";
import { addEntry, getEntry } from "../vault/vault";
import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";

async function main() {
  const rl = readline.createInterface({ input, output });

  const tempConfig = {
    numRotate: 5,
    xorConstants: [24, 21, 2, 13],
    length: 16,
    policy: {
      allowedChars:
        "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890!@#$%&()~,",
      requireUpper: true,
      requireLower: true,
      requireDigit: true,
      requireSpecial: true,
    },
    schrambledAllowed:
      "%456abcdEFGHIjklmNOPQRstuvWXYZ1#~$&23ABCDefghiJKLMnopqrSTUVwxyz7890,)@(",
  };

  const command = process.argv[2];

  if (command == "add") {
    const basePhrase = await rl.question("Enter the base phrase: ");

    const url = await rl.question("Enter the URL(Optional or press ENTER): ");

    const serviceId = await rl.question(
      "Enter the service Id(optional or press ENTER): "
    );

    try {
      await addEntry(serviceId, basePhrase, url);
    } catch (err) {
      console.log("Error occured: ", err);
    }

    console.log("Entry added successfully");
  } else if (command == "login") {
    const serviceId = await rl.question("Enter the service Id: ");

    let entry;
    if (serviceId !== null) {
      entry = await getEntry(serviceId);
    }

    if (!entry) {
      console.log("Service not found");
      return;
    }

    const seed = await rl.question("Enter seed: ");

    const password = generatePassword(
      entry.basePhrase,
      seed,
      tempConfig,
      serviceId
    );

    console.log("Password: ", password);
  } else {
    console.log("Invalid argument");
  }

  rl.close();
}

main();
