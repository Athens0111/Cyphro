import crypto from "crypto";

// Temporarty test config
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

//Seed modification function
function seedModify(seed, xorArray) {
  let effectiveSeed = seed;
  for (let val of xorArray) {
    effectiveSeed ^= val;
  }

  return effectiveSeed;
}

// validation for allowed character
function isValid(val, allowedChars) {
  return allowedChars.includes(val);
}

function isAllAllowed(password, allowedChars) {
  for (let val of password) {
    if (!isValid(val, allowedChars)) {
      return false;
    }
  }
  return true;
}

function isUpper(password, requireUpper) {
  if (requireUpper) {
    for (let val of password) {
      if (val >= "A" && val <= "Z") {
        return true;
      }
    }
    return false;
  }
  return true;
}

function isLower(password, requireLower) {
  if (requireLower) {
    for (let val of password) {
      if (val >= "a" && val <= "z") {
        return true;
      }
    }
    return false;
  }
  return true;
}

function isDigit(password, requireDigit) {
  if (requireDigit) {
    for (let val of password) {
      if (val >= "0" && val <= "9") {
        return true;
      }
    }
    return false;
  }
  return true;
}

function firstUpper(password, index, scrambledAllowed) {
  index = index % password.length;

  for (let ch of scrambledAllowed) {
    if (ch >= "A" && ch <= "Z") {
      return password.slice(0, index) + ch + password.slice(index + 1);
    }
  }
  return password; // fallback (should not happen if charset is correct)
}

function firstLower(password, index, scrambledAllowed) {
  index = index % password.length;

  for (let ch of scrambledAllowed) {
    if (ch >= "a" && ch <= "z") {
      return password.slice(0, index) + ch + password.slice(index + 1);
    }
  }
  return password;
}

function firstDigit(password, index, scrambledAllowed) {
  index = index % password.length;

  for (let ch of scrambledAllowed) {
    if (ch >= "0" && ch <= "9") {
      return password.slice(0, index) + ch + password.slice(index + 1);
    }
  }
  return password;
}

function policyCheck(password, policy) {
  if (!isAllAllowed(password, policy.allowedChars)) return false;
  if (!isUpper(password, policy.requireUpper)) return false;
  if (!isLower(password, policy.requireLower)) return false;
  if (!isDigit(password, policy.requireDigit)) return false;

  return true;
}

function enforcePolicy(password, config) {
  let ind1 = 0,
    ind2 = 0,
    ind3 = 0;
  if (!isUpper(password, config.policy.requireUpper)) {
    ind1 = Math.floor(config.length + 1 / 2);
    password = firstUpper(password, ind1, config.schrambledAllowed);
  }

  if (!isLower(password, config.policy.requireLower)) {
    ind2 = Math.floor((ind1 + config.length) / 2);
    password = firstLower(password, ind2, config.schrambledAllowed);
  }

  if (!isDigit(password, config.policy.requireDigit)) {
    ind3 = Math.floor((ind1 + ind2 + config.length) / 3);
    password = firstDigit(password, ind3, config.schrambledAllowed);
  }

  return password;
}

// Password generation function
export async function generatePassword(
  basePhrase,
  seed,
  config,
  domain = "www.temp.com"
) {
  const effectiveSeed = seedModify(seed, config.xorConstants);

  const newBase = basePhrase + ":" + domain + ":" + effectiveSeed;

  const deterministicHash = crypto
    .createHash("sha256")
    .update(newBase)
    .digest();

  const len = config.schrambledAllowed.length;
  let password = "";
  for (let val of deterministicHash) {
    let ind = val % len;
    password += config.schrambledAllowed[ind];
  }

  if (!policyCheck(password, config.policy))
    password = enforcePolicy(password, config);

  return password.slice(0, config.length);
}

// console.log(generatePassword("myFirstpass", 7, tempConfig, "www.test.in"));
