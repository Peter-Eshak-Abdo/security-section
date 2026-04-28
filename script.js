const CryptoAlgorithms = {
  // Caesar Cipher (Key must be a number)
  caesar: {
    encrypt: (text, key) => {
      let shift = parseInt(key);
      if (isNaN(shift)) return "Error: Key must be a number for Caesar.";
      return text
        .split("")
        .map((char) => {
          if (char.match(/[a-z]/i)) {
            let code = char.charCodeAt(0);
            let isUpperCase = code >= 65 && code <= 90;
            let shiftBase = isUpperCase ? 65 : 97;
            return String.fromCharCode(
              ((((code - shiftBase + shift) % 26) + 26) % 26) + shiftBase,
            );
          }
          return char;
        })
        .join("");
    },
    decrypt: (text, key) => {
      let shift = parseInt(key);
      if (isNaN(shift)) return "Error: Key must be a number for Caesar.";
      // Decryption is just shifting backwards
      return CryptoAlgorithms.caesar.encrypt(text, -shift);
    },
  },

  // Vigenere Cipher (Key must be a string)
  vigenere: {
    encrypt: (text, key) => {
      key = key.toUpperCase().replace(/[^A-Z]/g, "");
      if (!key) return "Error: Key must be text.";
      let result = "";
      let j = 0;
      for (let i = 0; i < text.length; i++) {
        let char = text[i];
        if (char.match(/[a-z]/i)) {
          let code = char.charCodeAt(0);
          let isUpperCase = code >= 65 && code <= 90;
          let shiftBase = isUpperCase ? 65 : 97;
          let shift = key.charCodeAt(j % key.length) - 65;
          result += String.fromCharCode(
            ((code - shiftBase + shift) % 26) + shiftBase,
          );
          j++;
        } else {
          result += char;
        }
      }
      return result;
    },
    decrypt: (text, key) => {
      key = key.toUpperCase().replace(/[^A-Z]/g, "");
      if (!key) return "Error: Key must be text.";
      let result = "";
      let j = 0;
      for (let i = 0; i < text.length; i++) {
        let char = text[i];
        if (char.match(/[a-z]/i)) {
          let code = char.charCodeAt(0);
          let isUpperCase = code >= 65 && code <= 90;
          let shiftBase = isUpperCase ? 65 : 97;
          let shift = key.charCodeAt(j % key.length) - 65;
          result += String.fromCharCode(
            ((code - shiftBase - shift + 26) % 26) + shiftBase,
          );
          j++;
        } else {
          result += char;
        }
      }
      return result;
    },
  },

  // Rail Fence (Key is number of rails)
  railfence: {
    encrypt: (text, key) => {
      let rails = parseInt(key);
      if (isNaN(rails) || rails < 2) return "Error: Key must be number >= 2.";
      text = text.replace(/\s/g, ""); // Remove spaces
      let fence = Array.from({ length: rails }, () => []);
      let rail = 0;
      let direction = 1;

      for (let char of text) {
        fence[rail].push(char);
        rail += direction;
        if (rail === rails - 1 || rail === 0) direction *= -1;
      }
      return fence.flat().join("");
    },
    decrypt: (text, key) => {
      let rails = parseInt(key);
      if (isNaN(rails) || rails < 2) return "Error: Key must be number >= 2.";

      // Calculate lengths of each rail
      let fenceLengths = Array(rails).fill(0);
      let rail = 0;
      let direction = 1;
      for (let i = 0; i < text.length; i++) {
        fenceLengths[rail]++;
        rail += direction;
        if (rail === rails - 1 || rail === 0) direction *= -1;
      }

      // Reconstruct the fence with characters
      let fence = [];
      let index = 0;
      for (let i = 0; i < rails; i++) {
        fence.push(text.slice(index, index + fenceLengths[i]).split(""));
        index += fenceLengths[i];
      }

      // Read off the fence
      let result = "";
      rail = 0;
      direction = 1;
      for (let i = 0; i < text.length; i++) {
        result += fence[rail].shift();
        rail += direction;
        if (rail === rails - 1 || rail === 0) direction *= -1;
      }
      return result;
    },
  },

  // Monoalphabetic (Key is 26 unique characters)
  monoalphabetic: {
    encrypt: (text, key) => {
      if (key.length !== 26)
        return "Error: Key must be exactly 26 unique letters.";
      let result = "";
      let standard = "abcdefghijklmnopqrstuvwxyz";
      key = key.toLowerCase();

      for (let char of text) {
        if (char.match(/[a-z]/i)) {
          let isUpper = char === char.toUpperCase();
          let index = standard.indexOf(char.toLowerCase());
          let mappedChar = key[index];
          result += isUpper ? mappedChar.toUpperCase() : mappedChar;
        } else {
          result += char;
        }
      }
      return result;
    },
    decrypt: (text, key) => {
      if (key.length !== 26)
        return "Error: Key must be exactly 26 unique letters.";
      let result = "";
      let standard = "abcdefghijklmnopqrstuvwxyz";
      key = key.toLowerCase();

      for (let char of text) {
        if (char.match(/[a-z]/i)) {
          let isUpper = char === char.toUpperCase();
          let index = key.indexOf(char.toLowerCase());
          let mappedChar = standard[index];
          result += isUpper ? mappedChar.toUpperCase() : mappedChar;
        } else {
          result += char;
        }
      }
      return result;
    },
  },
};

// --- DOM Interaction & Logic ---

const algoSelect = document.getElementById("algorithm");
const keyHint = document.getElementById("keyHint");
const processBtn = document.getElementById("processBtn");
const outputText = document.getElementById("outputText");

// Dynamic hint based on selected algorithm
algoSelect.addEventListener("change", (e) => {
  const hints = {
    caesar: "Hint: Caesar needs a Number (e.g., 3).",
    vigenere: "Hint: Vigenere needs a Text word (e.g., SECRET).",
    railfence: "Hint: Rail fence needs a Number (Depth/Rails).",
    monoalphabetic: "Hint: Needs exactly 26 scrambled alphabet letters.",
  };
  keyHint.textContent = hints[e.target.value] || "Enter key.";
});

// Process Button Click Event
processBtn.addEventListener("click", () => {
  const operation = document.getElementById("operation").value; // 'encrypt' or 'decrypt'
  const algorithm = document.getElementById("algorithm").value;
  const text = document.getElementById("inputText").value;
  const key = document.getElementById("keyInput").value;

  if (!text || !key) {
    outputText.textContent = "Please enter both text and key!";
    outputText.classList.add("text-red-500");
    return;
  }

  outputText.classList.remove("text-red-500");

  try {
    // Execute the selected function dynamically
    const result = CryptoAlgorithms[algorithm][operation](text, key);
    outputText.textContent = result;
  } catch (error) {
    outputText.textContent = "An error occurred during processing.";
    console.error(error);
  }
});
