// Initialize CodeMirror editor
let editor = CodeMirror.fromTextArea(document.getElementById("code"), {
  lineNumbers: true,
  mode: "text/x-c++src",
  theme: "dracula",
  tabSize: 2,
  indentUnit: 2,
});

// Change editor mode when dropdown is changed
document.getElementById("language").addEventListener("change", function () {
  editor.setOption("mode", this.value);
});

// Superscript formatter
function toSuperscript(num) {
  const superscripts = { "2": "²", "3": "³", "4": "⁴", "5": "⁵" };
  return superscripts[num] || "^" + num;
}

// Detect nested loops
function detectNestedLoops(code) {
  const lines = code.split("\n");
  let maxDepth = 0;
  let currentDepth = 0;

  for (let line of lines) {
    if (line.includes("for") || line.includes("while")) {
      currentDepth++;
      if (currentDepth > maxDepth) maxDepth = currentDepth;
    }
    if (line.includes("}")) {
      currentDepth = Math.max(0, currentDepth - 1);
    }
  }
  return maxDepth;
}

// Detect recursion and divide & conquer
function detectRecursionType(code) {
  let recursion = false;
  let divideConquer = false;
  let doubleRecursion = false;

  const functionMatches = code.match(/\b([A-Za-z_][A-Za-z0-9_]*)\s*\([^)]*\)[\s\S]*?\1\(/g);
  if (functionMatches) recursion = true;

  if (/n\s*\/\s*2|mid|low\s*<\s*high/.test(code)) divideConquer = true;

  if (functionMatches && functionMatches[0].match(/\b\1\(/g)?.length >= 2) {
    doubleRecursion = true;
  }

  return { recursion, divideConquer, doubleRecursion };
}

// Complexity calculator
document.getElementById("calcBtn").addEventListener("click", function () {
  const code = editor.getValue();
  let time = "O(1)";
  let space = "O(1)";
  let explanation = "";

  const loopDepth = detectNestedLoops(code);
  const { recursion, divideConquer, doubleRecursion } = detectRecursionType(code);

  if (!recursion && loopDepth === 0) {
    time = "O(1)";
    explanation = "No loops or recursion detected → constant time.";
  } else if (recursion && divideConquer && loopDepth === 0) {
    time = "O(log n)";
    explanation = "Recursion divides input in half each time → logarithmic depth.";
  } else if (recursion && divideConquer && loopDepth > 0) {
    time = "O(n log n)";
    explanation = "Looping + divide-and-conquer recursion → n work per log n levels.";
  } else if (doubleRecursion) {
    time = "O(2^n)";
    explanation = "Function calls itself twice per recursion (like Fibonacci).";
  } else {
    let exponent = loopDepth + (recursion ? 1 : 0);
    if (exponent === 1) {
      time = "O(n)";
      explanation = "Single loop or simple recursion detected → linear time.";
    } else if (exponent === 2) {
      time = "O(n" + toSuperscript("2") + ")";
      explanation = "Two nested loops or loop + recursion → quadratic time.";
    } else if (exponent === 3) {
      time = "O(n" + toSuperscript("3") + ")";
      explanation = "Triple nesting/combination detected → cubic time.";
    } else if (exponent >= 4) {
      time = "O(n^" + exponent + ")";
      explanation = "Multiple nested loops/recursions → polynomial time.";
    }
  }

  if (code.includes("new") || code.includes("[") || code.includes("list") || code.includes("dict")) {
    space = "O(n)";
  }
  if (recursion) space = "O(n)";

  // Update results with collapsible explanation
  document.getElementById("output").innerHTML = `
    <h3 class="text-xl font-semibold text-cyan-400 mb-2">Results:</h3>
    <p><span class="font-bold text-cyan-300">Time Complexity:</span> ${time}</p>
    <p><span class="font-bold text-cyan-300">Space Complexity:</span> ${space}</p>

    <button id="toggleExplain" class="mt-4 px-3 py-2 bg-cyan-700 text-white rounded-lg hover:bg-cyan-600 transition">
      Show Explanation
    </button>

    <div id="explainBox" class="hidden mt-3 p-3 bg-gray-800 rounded-lg border border-cyan-700 text-gray-300">
      <span class="font-bold text-cyan-400">Why?</span><br>
      ${explanation}
    </div>
  `;

  // Toggle event
  document.getElementById("toggleExplain").addEventListener("click", function () {
    const box = document.getElementById("explainBox");
    if (box.classList.contains("hidden")) {
      box.classList.remove("hidden");
      this.innerText = "Hide Explanation";
    } else {
      box.classList.add("hidden");
      this.innerText = "Show Explanation";
    }
  });
});
