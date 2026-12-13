// Odaberi glavni element
const board = document.getElementById("board");
const addStuffBtn = document.getElementById("addStuffBtn");
const addImageBtn = document.getElementById("addImageBtn");
const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");
const saveAsPNG = document.getElementById("saveAsPNG");

// Boje za ljepljive bilješke
const colors = ["color1", "color2", "color3", "color4", "color5", "color6"];

// Primjeri slika i citata
const sampleImages = [
  "pics/swordfih.jpg",
  "pics/fih1.png",
  "pics/goldfih.jpg",
  "pics/mosasaur.png",
  "pics/shrim.jpg",
];

// Primjeri slika i citata
const sampleImages2 = [
  "pics/algea.webp",
  "pics/coral.png",
  "pics/seaweed.png",
];

// ======= Usluzni program za stvaranje stavki koje se mogu povlaciti i brisati =======
function makeDraggable(el) {
  let offsetX, offsetY;

  // Kreiranje delete (X) button
  const delBtn = document.createElement("button");
  delBtn.textContent = "📌";
  delBtn.className = "delete-btn";
  el.appendChild(delBtn);

  // Brisanje elementa na click
  delBtn.addEventListener("click", (e) => {
    e.stopPropagation(); // prevent starting drag
    el.remove();
  });

  // logika povlacenja
  el.addEventListener("mousedown", dragStart);

  function dragStart(e) {
    if (e.target === delBtn) return; // preskoci povlacenja ako se klikne X
    offsetX = e.clientX - el.offsetLeft;
    offsetY = e.clientY - el.offsetTop;
    document.addEventListener("mousemove", drag);
    document.addEventListener("mouseup", dragEnd);
  }

  function drag(e) {
    e.preventDefault();
    el.style.left = e.clientX - offsetX + "px";
    el.style.top = e.clientY - offsetY + "px";
  }

  function dragEnd() {
    document.removeEventListener("mousemove", drag);
    document.removeEventListener("mouseup", dragEnd);
  }
}

// ======= Dodatj sliku =======
addImageBtn.addEventListener("click", () => {
  const div = document.createElement("div");
  div.className = "pinned-img";
  div.style.left = Math.random() * 400 + "px";
  div.style.top = Math.random() * 250 + "px";
  const img = document.createElement("img");
  img.src = sampleImages[Math.floor(Math.random() * sampleImages.length)];
  div.appendChild(img);
  makeDraggable(div);
  board.appendChild(div);
});

addStuffBtn.addEventListener("click", () => {
  const div = document.createElement("div");
  div.className = "pinned-img";
  div.style.left = Math.random() * 400 + "px";
  div.style.top = Math.random() * 250 + "px";
  const img = document.createElement("img");
  img.src = sampleImages2[Math.floor(Math.random() * sampleImages2.length)];
  div.appendChild(img);
  makeDraggable(div);
  board.appendChild(div);
});


saveAsPNG.addEventListener("click", async () => {
    try {
        const canvas = await html2canvas(board, {
            scale: 2,
            useCORS: true,
            backgroundColor: null
        });

        const link = document.createElement("a");
        link.download = "moj_akvarijum.png";
        link.href = canvas.toDataURL("image/png");
        link.click();

    } catch (error) {
        console.error("PNG export error:", error);
        alert("Greska prilikom snimanja akvarijuma!");
    }
});

function generatePDF() {
    const element = document.getElementById("board");

    html2pdf().set({
        margin: 0.2,
        filename: "Moj_Akvarijum.pdf",
        image: {
            type: "jpeg",
            quality: 0.98
        },
        html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: true,
            width: element.scrollWidth,
            height: element.scrollHeight
        },
        jsPDF: {
            unit: "in",
            format: "a4",
            orientation: "landscape"
        }
    }).from(element).save();
}

saveBtn.addEventListener("click", saveBoard);

function saveBoard() {
  const items = [];
  document.querySelectorAll("#board > div").forEach((el) => {
    const data = {
      type: el.classList.contains("note")
        ? "note"
        : el.classList.contains("quote")
        ? "quote"
        : "image",
      className: el.className,
      html: el.innerHTML,
      left: el.style.left,
      top: el.style.top,
    };
    items.push(data);
  });
  localStorage.setItem("visionBoardItems", JSON.stringify(items));
  alert("Board saved!");
}



// ======= Ucitaj Visual Board =======
function loadBoard() {
  const data = localStorage.getItem("visionBoardItems");
  if (!data) return;
  const items = JSON.parse(data);
  items.forEach((item) => {
    const div = document.createElement("div");
    div.className = item.className;
    div.style.left = item.left;
    div.style.top = item.top;
    div.innerHTML = item.html;
    if (item.type !== "image") div.contentEditable = "true";
    makeDraggable(div);
    board.appendChild(div);
  });
}
loadBoard();

// ======= Ocisti Visual Board =======
clearBtn.addEventListener("click", () => {
  if (confirm("Clear the board?")) {
    board.innerHTML = "";
    localStorage.removeItem("visionBoardItems");
  }
});

const backgroundColor = document.getElementById("backgroundColor");
const resetBackground = document.getElementById("resetBackground");

// Promjena pozadine stranice
backgroundColor.addEventListener("input", function() {
    document.body.style.background = this.value;
});

// Vraćanje početne pozadine
resetBackground.addEventListener("click", function() {
    document.body.style.background =
        "linear-gradient(135deg, #061e35, #0b4960, #087e8b)";

    backgroundColor.value = "#061e35";
});