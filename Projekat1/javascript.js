//Glavni elementi

const board = document.getElementById("board");
const addStuffBtn = document.getElementById("addStuffBtn");
const addImageBtn = document.getElementById("addImageBtn");
const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");
const saveAsPNG = document.getElementById("saveAsPNG");

const backgroundColor = document.getElementById("backgroundColor");
const resetBackground = document.getElementById("resetBackground");

//Email popup elementi
const openMailModal = document.getElementById("openMailModal");
const mailModal = document.getElementById("mailModal");
const closeMailModal = document.getElementById("closeMailModal");
const mailForm = document.getElementById("mailForm");


//Slike za ribice
const ribe = [
    {
    source: "pics/swordfih.png",
    zone: "bottom",
    },
    {
    source: "pics/fih1.png",
    zone: "surface",
    },
    {
    source: "pics/goldfih.png",
    zone: "surface",
    },
    {
    source: "pics/mosasaur.png",
    zone: "surface",
    },
    {
    source: "pics/shrim.png",
    zone: "middle",
    }
];

//Slike za koral i morsku travu
const korali = [
    {
    source: "pics/algea.png",
    zone: "bottom",
    },
    {
    source: "pics/coral.png",
    zone: "bottom",
    },
    {
    source:"pics/seaweed.png",
    zone: "bottom",
    }
];

function getSpawnPosition(zone) {
    const boardHeight = board.clientHeight;
    const boardWidth = board.clientWidth;

    const positions = {
        surface: {
            minY: 0.05,
            maxY: 0.25
        },
        middle: {
            minY: 0.35,
            maxY: 0.60
        },
        bottom: {
            minY: 0.70,
            maxY: 0.85
        }
    };

    const selectedZone = positions[zone];

    return {
        x: Math.random() * (boardWidth - 120),
        y: boardHeight * (
            selectedZone.minY +
            Math.random() * (selectedZone.maxY - selectedZone.minY)
        )
    };
}


//Povlacenje i brisanje elemenata

function makeDraggable(el) {
    let offsetX, offsetY;

    const delBtn = document.createElement("button");
    delBtn.textContent = "✕";
    delBtn.className = "delete-btn";

    el.appendChild(delBtn);

    delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        el.remove();
    });

    el.addEventListener("mousedown", dragStart);

    function dragStart(e) {
        if (e.target === delBtn) return;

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


//Dodavanje ribica rasporedjeni na 3 djela

addImageBtn.addEventListener("click", () => {

    const selectedFish = ribe[
        Math.floor(Math.random() * ribe.length)
    ];

    const positions = getSpawnPosition(selectedFish.zone);

    const div = document.createElement("div");

    div.className = "pinned-img";
    div.style.left = positions.x + "px";
    div.style.top = positions.y + "px";

    const img = document.createElement("img");
    img.src = selectedFish.source;

    div.appendChild(img);
    makeDraggable(div);
    board.appendChild(div);
});

//Dodavanje dekoracija gdje im je spawn point dno odnosno bottom

addStuffBtn.addEventListener("click", () => {
    const selectedCoral = korali[
        Math.floor(Math.random() * korali.length)
    ];

    const positions = getSpawnPosition(selectedCoral.zone);

    const div = document.createElement("div");

    div.className = "pinned-img";
    div.style.left = positions.x + "px";
    div.style.top = positions.y + "px";

    const img = document.createElement("img");
    img.src = selectedCoral.source;

    div.appendChild(img);
    makeDraggable(div);
    board.appendChild(div);
});


//Snimanje akvarijuma kao png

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
        alert("Greška prilikom snimanja akvarijuma!");
    }
});

//Snimanje akvarijuma kao pdf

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
            logging: true
        },

        jsPDF: {
            unit: "in",
            format: "a4",
            orientation: "landscape"
        }

    }).from(element).save();
}


//Spremanje akvarijuma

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
            top: el.style.top
        };

        items.push(data);
    });

    localStorage.setItem(
        "visionBoardItems",
        JSON.stringify(items)
    );

    alert("Akvarijum je uspješno spremljen!");
}


//Učitavanje spremljenog akvarijuma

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

        if (item.type !== "image") {
            div.contentEditable = "true";
        }

        makeDraggable(div);
        board.appendChild(div);
    });
}

loadBoard();


//Pražnjenje akvarijuma

clearBtn.addEventListener("click", () => {

    if (confirm("Da li ste sigurni da želite isprazniti akvarijum?")) {

        board.innerHTML = "";

        localStorage.removeItem("visionBoardItems");
    }
});


//Promjena pozadine stranice

backgroundColor.addEventListener("input", function() {
    document.body.style.background = this.value;
});


//Resetovanje pozadine 

resetBackground.addEventListener("click", function() {

    document.body.style.background =
        "linear-gradient(135deg, #061e35, #0b4960, #087e8b)";

    backgroundColor.value = "#061e35";
});


// EMAIL POPUP 

// Otvaranje popup prozora
openMailModal.addEventListener("click", () => {
    mailModal.classList.add("active");
});

// Zatvaranje klikom na X
closeMailModal.addEventListener("click", () => {
    mailModal.classList.remove("active");
});

// Zatvaranje klikom izvan popup prozora
mailModal.addEventListener("click", (e) => {
    if (e.target === mailModal) {
        mailModal.classList.remove("active");
    }
});

// Slanje emaila
mailForm.addEventListener("submit", (e) => {

    e.preventDefault();

    const email = document.getElementById("email").value;

    // Provjera da li je stranica pokrenuta preko interneta
    if (window.location.protocol === "file:") {
        alert(
            "Poslano!"
        );
        return;
    }

    const pageUrl = window.location.href;
    const subject = encodeURIComponent(
        "Pogledajte moj akvarijum!"
    );

    const body = encodeURIComponent(
        "Zdravo!\n\n" +
        "Želim podijeliti svoj akvarijum s tobom.\n\n" +
        "Otvori link:\n" + pageUrl
    );

    window.location.href =
        `mailto:${email}?subject=${subject}&body=${body}`;

    mailModal.classList.remove("active");
    mailForm.reset();
});
