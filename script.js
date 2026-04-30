const Descriptions = {
  caesar:
    "خوارزمية الإزاحة. تقوم بإزاحة كل حرف في النص بمقدار رقم المفتاح في الأبجدية. المفتاح يجب أن يكون رقماً.",
  monoalphabetic:
    "خوارزمية التعويض الأحادي. تعتمد على استبدال كل حرف في الأبجدية بحرف آخر من مفتاح طوله 26 حرفاً يمثل الأبجدية الجديدة المشوشة.",
  playfair:
    "خوارزمية تعتمد على مصفوفة 5x5 يتم بناؤها من المفتاح (بدون تكرار ومع دمج I/J). تشفر الحروف كأزواج (Digraphs) بناءً على قواعد: نفس الصف، نفس العمود، أو مستطيل.",
  vigenere:
    "تشفير تعويضي متعدد يعتمد على كلمة مفتاحية تتكرر لتغطية النص. يجمع قيمة حرف النص مع قيمة حرف المفتاح رياضياً.",
  autokey:
    "مشابهة لـ Vigenere، ولكن بدلاً من تكرار المفتاح، يتم دمج المفتاح الأصلي مع النص الأصلي (في التشفير) لتكوين مفتاح طويل لا يتكرر.",
  railfence:
    "خوارزمية تبديل مكاني. تكتب الرسالة بشكل متعرج (Zig-Zag) عبر عدد معين من السطور (Rails) ثم تقرأ صفاً بصف.",
  rowtransposition:
    "تكتب الرسالة في مصفوفة (صفوف)، ثم تقرأ كأعمدة بناءً على الترتيب الرقمي للمفتاح (مثال المفتاح 43125).",
  des: "نسخة تعليمية (Simplified DES). تعتمد على شبكة Feistel لـ 8-bit Data و 10-bit Key. تتضمن عمليات التبديل IP والمصفوفات S-Boxes وإنشاء مفتاحين K1 و K2.",
};

const Hints = {
  caesar: "أدخل رقماً (مثال: 3)",
  monoalphabetic:
    "أدخل 26 حرفاً إنجليزياً بدون تكرار (مثال: QWERTYUIOPASDFGHJKLZXCVBNM)",
  playfair: "أدخل كلمة نصية (مثال: MONARCHY)",
  vigenere: "أدخل كلمة نصية (مثال: KEY)",
  autokey: "أدخل كلمة نصية (مثال: KEY)",
  railfence: "أدخل رقماً يمثل عدد الصفوف (مثال: 3)",
  rowtransposition: "أدخل أرقاماً متسلسلة بدون تكرار تبدأ من 1 (مثال: 4312567)",
  des: "أدخل نص من 10 خانات ثنائية (0 و 1) للمفتاح، والنص يجب أن يكون 8 خانات ثنائية.",
};

const Utils = {
  formatMatrixHTML: (matrix) => {
    let html = '<div class="matrix">';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        html += `<div class="matrix-cell">${matrix[r][c]}</div>`;
      }
    }
    html += "</div>";
    return html;
  },
  isLetter: (str) => str.length === 1 && str.match(/[a-z]/i),
};

const Algorithms = {
  // 1. Caesar
  caesar: (text, key, isEncrypt) => {
    let shift = parseInt(key);
    if (isNaN(shift)) throw new Error("Key must be a number");
    let steps = "";
    let result = "";
    if (!isEncrypt) shift = -shift;

    for (let i = 0; i < text.length; i++) {
      let char = text[i];
      if (Utils.isLetter(char)) {
        let base = char === char.toUpperCase() ? 65 : 97;
        let newCode =
          ((((char.charCodeAt(0) - base + shift) % 26) + 26) % 26) + base;
        let newChar = String.fromCharCode(newCode);
        result += newChar;
        steps += `<div class="step-box">Char '${char}' shifted by ${shift} -> '${newChar}'</div>`;
      } else {
        result += char;
        steps += `<div class="step-box">Char '${char}' kept as is</div>`;
      }
    }
    return { result, steps };
  },

  // 2. Monoalphabetic
  monoalphabetic: (text, key, isEncrypt) => {
    key = key.toLowerCase();
    if (key.length !== 26 || new Set(key).size !== 26)
      throw new Error("Key must be 26 unique letters");
    let alpha = "abcdefghijklmnopqrstuvwxyz";
    let steps = `<div class="step-box">Mapping:<br>Plain: ${alpha.toUpperCase()}<br>Cipher: ${key.toUpperCase()}</div>`;
    let result = "";

    for (let char of text) {
      if (Utils.isLetter(char)) {
        let isUp = char === char.toUpperCase();
        let idx, mapped;
        if (isEncrypt) {
          idx = alpha.indexOf(char.toLowerCase());
          mapped = key[idx];
        } else {
          idx = key.indexOf(char.toLowerCase());
          mapped = alpha[idx];
        }
        mapped = isUp ? mapped.toUpperCase() : mapped;
        result += mapped;
        steps += `<div class="step-box">'${char}' -> '${mapped}'</div>`;
      } else {
        result += char;
      }
    }
    return { result, steps };
  },

  // 3. Playfair
  playfair: (text, key, isEncrypt) => {
    key = key
      .toUpperCase()
      .replace(/J/g, "I")
      .replace(/[^A-Z]/g, "");
    let matrixSet = new Set(key + "ABCDEFGHIKLMNOPQRSTUVWXYZ");
    let matrixArr = Array.from(matrixSet);
    let matrix = [];
    for (let i = 0; i < 5; i++) matrix.push(matrixArr.slice(i * 5, i * 5 + 5));

    let steps = `<div class="step-box"><strong>Playfair Matrix:</strong>${Utils.formatMatrixHTML(matrix)}</div>`;

    let pText = text
      .toUpperCase()
      .replace(/J/g, "I")
      .replace(/[^A-Z]/g, "");
    if (isEncrypt) {
      let temp = "";
      for (let i = 0; i < pText.length; i++) {
        temp += pText[i];
        if (i + 1 < pText.length && pText[i] === pText[i + 1]) {
          temp += "X";
        }
      }
      if (temp.length % 2 !== 0) temp += "X";
      pText = temp;
    }

    steps += `<div class="step-box">Prepared Text Pairs: ${pText.match(/.{1,2}/g).join(" ")}</div>`;

    const findPos = (c) => {
      for (let r = 0; r < 5; r++)
        for (let col = 0; col < 5; col++)
          if (matrix[r][col] === c) return [r, col];
    };

    let result = "";
    for (let i = 0; i < pText.length; i += 2) {
      let a = pText[i],
        b = pText[i + 1];
      let [r1, c1] = findPos(a);
      let [r2, c2] = findPos(b);
      let newA, newB, rule;

      let dir = isEncrypt ? 1 : -1;

      if (r1 === r2) {
        newA = matrix[r1][(c1 + dir + 5) % 5];
        newB = matrix[r2][(c2 + dir + 5) % 5];
        rule = "Same Row";
      } else if (c1 === c2) {
        newA = matrix[(r1 + dir + 5) % 5][c1];
        newB = matrix[(r2 + dir + 5) % 5][c2];
        rule = "Same Column";
      } else {
        newA = matrix[r1][c2];
        newB = matrix[r2][c1];
        rule = "Rectangle";
      }
      result += newA + newB;
      steps += `<div class="step-box">Pair [${a}${b}] -> [${newA}${newB}] (Rule: ${rule})</div>`;
    }
    return { result, steps };
  },

  // 4. Vigenere
  vigenere: (text, key, isEncrypt) => {
    key = key.toUpperCase().replace(/[^A-Z]/g, "");
    if (!key) throw new Error("Invalid Key");
    let result = "";
    let steps = "";
    let keyIdx = 0;

    for (let char of text) {
      if (Utils.isLetter(char)) {
        let isUp = char === char.toUpperCase();
        let p = char.toUpperCase().charCodeAt(0) - 65;
        let k = key[keyIdx % key.length].charCodeAt(0) - 65;
        let c;
        if (isEncrypt) {
          c = (p + k) % 26;
          steps += `<div class="step-box">${char}(${p}) + Key ${key[keyIdx % key.length]}(${k}) mod 26 = ${String.fromCharCode(c + 65)}</div>`;
        } else {
          c = (p - k + 26) % 26;
          steps += `<div class="step-box">${char}(${p}) - Key ${key[keyIdx % key.length]}(${k}) mod 26 = ${String.fromCharCode(c + 65)}</div>`;
        }
        result += isUp
          ? String.fromCharCode(c + 65)
          : String.fromCharCode(c + 65).toLowerCase();
        keyIdx++;
      } else {
        result += char;
      }
    }
    return { result, steps };
  },

  // 5. Autokey
  autokey: (text, key, isEncrypt) => {
    key = key.toUpperCase().replace(/[^A-Z]/g, "");
    let cleanText = text.toUpperCase().replace(/[^A-Z]/g, "");
    if (!key) throw new Error("Invalid Key");

    let result = "";
    let steps = "";
    let keyStream = key;

    if (isEncrypt) keyStream += cleanText; // For encryption, append plaintext to key
    // For decryption, we build keystream dynamically

    let keyIdx = 0;
    for (let char of text) {
      if (Utils.isLetter(char)) {
        let isUp = char === char.toUpperCase();
        let p = char.toUpperCase().charCodeAt(0) - 65;
        let k = keyStream[keyIdx].charCodeAt(0) - 65;
        let c;
        if (isEncrypt) {
          c = (p + k) % 26;
          steps += `<div class="step-box">Plain: ${char.toUpperCase()} | Key: ${keyStream[keyIdx]} | Result: ${String.fromCharCode(c + 65)}</div>`;
        } else {
          c = (p - k + 26) % 26;
          let plainChar = String.fromCharCode(c + 65);
          keyStream += plainChar; // Append decrypted char to keystream
          steps += `<div class="step-box">Cipher: ${char.toUpperCase()} | Key: ${keyStream[keyIdx]} | Result: ${plainChar} (Appended to KeyStream)</div>`;
        }
        result += isUp
          ? String.fromCharCode(c + 65)
          : String.fromCharCode(c + 65).toLowerCase();
        keyIdx++;
      } else {
        result += char;
      }
    }
    steps =
      `<div class="step-box"><strong>Final KeyStream used:</strong> ${keyStream.substring(0, keyIdx)}</div>` +
      steps;
    return { result, steps };
  },

  // 6. Rail Fence
  railfence: (text, key, isEncrypt) => {
    let rails = parseInt(key);
    if (isNaN(rails) || rails < 2) throw new Error("Key must be number >= 2");
    let cleanText = text.replace(/\s/g, "");
    let steps = "";
    let result = "";

    if (isEncrypt) {
      let fence = Array.from({ length: rails }, () => []);
      let r = 0,
        dir = 1;
      for (let char of cleanText) {
        fence[r].push(char);
        r += dir;
        if (r === 0 || r === rails - 1) dir *= -1;
      }
      steps += `<div class="step-box"><strong>Rails Pattern:</strong><br>`;
      for (let i = 0; i < rails; i++) {
        steps += `Rail ${i + 1}: ${fence[i].join(" ")}<br>`;
      }
      steps += `</div>`;
      result = fence.flat().join("");
    } else {
      let lengths = Array(rails).fill(0);
      let r = 0,
        dir = 1;
      for (let i = 0; i < cleanText.length; i++) {
        lengths[r]++;
        r += dir;
        if (r === 0 || r === rails - 1) dir *= -1;
      }
      let fence = [];
      let idx = 0;
      steps += `<div class="step-box"><strong>Reconstructed Rails:</strong><br>`;
      for (let i = 0; i < rails; i++) {
        let segment = cleanText.slice(idx, idx + lengths[i]).split("");
        fence.push(segment);
        steps += `Rail ${i + 1}: ${segment.join(" ")}<br>`;
        idx += lengths[i];
      }
      steps += `</div>`;
      r = 0;
      dir = 1;
      for (let i = 0; i < cleanText.length; i++) {
        result += fence[r].shift();
        r += dir;
        if (r === 0 || r === rails - 1) dir *= -1;
      }
    }
    return { result, steps };
  },

  // 7. Row Transposition
  rowtransposition: (text, key, isEncrypt) => {
    let colOrder = key.split("").map(Number);
    if (colOrder.some(isNaN))
      throw new Error("Key must be sequence of numbers (e.g. 43125)");
    let cols = colOrder.length;
    let cleanText = text.replace(/\s/g, "");
    let rows = Math.ceil(cleanText.length / cols);
    let steps = "";
    let result = "";

    if (isEncrypt) {
      let padText = cleanText.padEnd(rows * cols, "X");
      let grid = [];
      for (let i = 0; i < rows; i++)
        grid.push(padText.slice(i * cols, i * cols + cols));

      steps += `<div class="step-box"><strong>Grid (${rows}x${cols}):</strong><br>`;
      grid.forEach((row) => (steps += `${row.split("").join(" ")}<br>`));
      steps += `<br>Reading by Column Order: ${colOrder.join(" ")}</div>`;

      let orderedCols = [];
      for (let c = 1; c <= cols; c++) {
        let actualColIdx = colOrder.indexOf(c);
        let colText = "";
        for (let r = 0; r < rows; r++) colText += grid[r][actualColIdx];
        result += colText;
        steps += `<div class="step-box">Read Col ${c} (Index ${actualColIdx}): ${colText}</div>`;
      }
    } else {
      let grid = Array.from({ length: rows }, () => Array(cols).fill(""));
      let idx = 0;
      steps += `<div class="step-box">Writing by Column Order: ${colOrder.join(" ")}</div>`;
      for (let c = 1; c <= cols; c++) {
        let actualColIdx = colOrder.indexOf(c);
        let colText = cleanText.slice(idx, idx + rows);
        for (let r = 0; r < rows; r++) grid[r][actualColIdx] = colText[r];
        steps += `<div class="step-box">Wrote Col ${c} (Index ${actualColIdx}): ${colText}</div>`;
        idx += rows;
      }
      steps += `<div class="step-box"><strong>Reconstructed Grid:</strong><br>`;
      grid.forEach((row) => {
        steps += `${row.join(" ")}<br>`;
        result += row.join("");
      });
      steps += `</div>`;
    }
    return { result, steps };
  },

  // 8. S-DES (Simplified DES)
  des: (text, key, isEncrypt) => {
    if (!/^[01]{8}$/.test(text))
      throw new Error("Text must be exactly 8 bits (0s and 1s)");
    if (!/^[01]{10}$/.test(key))
      throw new Error("Key must be exactly 10 bits (0s and 1s)");

    let steps = "";
    const permute = (bits, mapping) => mapping.map((i) => bits[i - 1]).join("");
    const shiftLeft = (bits, n) => bits.slice(n) + bits.slice(0, n);
    const xor = (a, b) =>
      a
        .split("")
        .map((bit, i) => (bit === b[i] ? "0" : "1"))
        .join("");

    // Key Generation Mappings
    const P10 = [3, 5, 2, 7, 4, 10, 1, 9, 8, 6];
    const P8 = [6, 3, 7, 4, 8, 5, 10, 9];

    steps += `<div class="step-box"><strong>--- Key Generation ---</strong></div>`;
    let p10Key = permute(key, P10);
    steps += `<div class="step-box">P10: ${p10Key}</div>`;
    let L = p10Key.slice(0, 5),
      R = p10Key.slice(5);
    L = shiftLeft(L, 1);
    R = shiftLeft(R, 1);
    let K1 = permute(L + R, P8);
    steps += `<div class="step-box"><strong>K1:</strong> ${K1}</div>`;
    L = shiftLeft(L, 2);
    R = shiftLeft(R, 2);
    let K2 = permute(L + R, P8);
    steps += `<div class="step-box"><strong>K2:</strong> ${K2}</div>`;

    // Initial Permutation
    const IP = [2, 6, 3, 1, 4, 8, 5, 7];
    const IP_INV = [4, 1, 3, 5, 7, 2, 8, 6];
    const EP = [4, 1, 2, 3, 2, 3, 4, 1];
    const P4 = [2, 4, 3, 1];
    const S0 = [
      ["01", "00", "11", "10"],
      ["11", "10", "01", "00"],
      ["00", "10", "01", "11"],
      ["11", "01", "11", "10"],
    ];
    const S1 = [
      ["00", "01", "10", "11"],
      ["10", "00", "01", "11"],
      ["11", "00", "01", "00"],
      ["10", "01", "00", "11"],
    ];

    const fK = (bits, k_num, K) => {
      steps += `<div class="step-box"><strong>--- fK${k_num} ---</strong></div>`;
      let l = bits.slice(0, 4),
        r = bits.slice(4);
      let ep = permute(r, EP);
      steps += `<div class="step-box">EP(R): ${ep}</div>`;
      let xorRes = xor(ep, K);
      steps += `<div class="step-box">EP(R) XOR K${k_num}: ${xorRes}</div>`;

      let s0Row = parseInt(xorRes[0] + xorRes[3], 2),
        s0Col = parseInt(xorRes[1] + xorRes[2], 2);
      let s1Row = parseInt(xorRes[4] + xorRes[7], 2),
        s1Col = parseInt(xorRes[5] + xorRes[6], 2);
      let sBoxOut = S0[s0Row][s0Col] + S1[s1Row][s1Col];
      steps += `<div class="step-box">S-Box Output: ${sBoxOut}</div>`;

      let p4 = permute(sBoxOut, P4);
      steps += `<div class="step-box">P4: ${p4}</div>`;
      let finalLeft = xor(l, p4);
      steps += `<div class="step-box">New Left (L XOR P4): ${finalLeft}</div>`;
      return finalLeft + r;
    };

    steps += `<div class="step-box"><strong>--- ${isEncrypt ? "Encryption" : "Decryption"} Start ---</strong></div>`;
    let current = permute(text, IP);
    steps += `<div class="step-box">Initial Permutation (IP): ${current}</div>`;

    if (isEncrypt) {
      current = fK(current, 1, K1);
      current = current.slice(4) + current.slice(0, 4); // SWAP
      steps += `<div class="step-box"><strong>SWAP:</strong> ${current}</div>`;
      current = fK(current, 2, K2);
    } else {
      current = fK(current, 2, K2);
      current = current.slice(4) + current.slice(0, 4); // SWAP
      steps += `<div class="step-box"><strong>SWAP:</strong> ${current}</div>`;
      current = fK(current, 1, K1);
    }

    let result = permute(current, IP_INV);
    steps += `<div class="step-box"><strong>Inverse IP (Result):</strong> ${result}</div>`;

    return { result, steps };
  },
};

// UI Logic
const uiAlgo = document.getElementById("algorithm");
const uiDesc = document.getElementById("algoDescription");
const uiTitle = document.getElementById("algoTitle");
const uiHint = document.getElementById("keyHint");
const btnProcess = document.getElementById("processBtn");
const btnReverse = document.getElementById("reverseBtn");
const uiOutput = document.getElementById("finalOutput");
const uiSteps = document.getElementById("stepsOutput");
const uiInputText = document.getElementById("inputText");
const uiOperation = document.getElementById("operation");

const updateUI = () => {
  let algo = uiAlgo.value;
  uiTitle.innerText = uiAlgo.options[uiAlgo.selectedIndex].text;
  uiDesc.innerText = Descriptions[algo];
  uiHint.innerText = Hints[algo];
  uiOutput.innerText = "...";
  uiSteps.innerHTML = "";
};

uiAlgo.addEventListener("change", updateUI);
updateUI(); // Init

btnProcess.addEventListener("click", () => {
  const algo = uiAlgo.value;
  const isEncrypt = document.getElementById("operation").value === "encrypt";
  const text = document.getElementById("inputText").value;
  const key = document.getElementById("inputKey").value;

  if (!text || !key) {
    alert("الرجاء إدخال النص والمفتاح!");
    return;
  }

  uiSteps.innerHTML = "";
  uiOutput.classList.remove("text-red-600", "bg-red-50");
  uiOutput.classList.add("text-green-900", "bg-green-50");

  try {
    const response = Algorithms[algo](text, key, isEncrypt);
    uiOutput.innerText = response.result;
    uiSteps.innerHTML = response.steps;
    // Show reverse button
    btnReverse.classList.remove("hidden");
  } catch (error) {
    uiOutput.classList.remove("text-green-900", "bg-green-50");
    uiOutput.classList.add("text-red-600", "bg-red-50");
    uiOutput.innerText = "خطأ: " + error.message;
    uiSteps.innerHTML = `<div class="step-box text-red-600">${error.message}</div>`;
  }
});

// Reverse button: copy result to input and toggle operation
btnReverse.addEventListener("click", () => {
  // Copy result to input text
  uiInputText.value = uiOutput.innerText;

  // Toggle operation (encrypt <-> decrypt)
  if (uiOperation.value === "encrypt") {
    uiOperation.value = "decrypt";
  } else {
    uiOperation.value = "encrypt";
  }

  // Hide reverse button
  btnReverse.classList.add("hidden");
});
