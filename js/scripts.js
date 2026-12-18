const scoreSettings = document.querySelector(".score-settings");
const studentScore = Number(document.querySelector("#student-score").value);
const chatgptScore = document.querySelector("#chatgpt-score");
const chatgptFill = document.querySelector(".chatgpt-fill");
const scoreNote = document.querySelector("#score-note");

function updateResearchChart() {
    const creditOption = scoreSettings.querySelector("input:checked");
    const score = Number(creditOption.dataset.score);
    const label = `${score.toFixed(1)}%`;
    const gap = (studentScore - score).toFixed(1);

    chatgptScore.value = creditOption.dataset.score;
    chatgptScore.textContent = label;
    chatgptFill.style.setProperty("--score-width", label);
    scoreNote.textContent = `With ${creditOption.value}% credit for partly correct answers, ChatGPT trailed students by ${gap} percentage points.`;
}

scoreSettings.addEventListener("change", updateResearchChart);
updateResearchChart();
scoreSettings.hidden = false;

const filterGroup = document.querySelector(".experience-filters");
const filterButtons = [...filterGroup.querySelectorAll("button")];
const experienceEntries = [...document.querySelectorAll(".experience-entry")];
const filterStatus = document.querySelector("#experience-status");
const printButton = document.querySelector("#print-resume");

for (const button of filterButtons) {
    button.addEventListener("click", () => {
        const category = button.dataset.filter;
        let visibleCount = 0;

        for (const entry of experienceEntries) {
            const matches = category === "all" || entry.dataset.category === category;
            entry.hidden = !matches;
            visibleCount += Number(matches);
        }

        for (const filterButton of filterButtons) {
            filterButton.setAttribute("aria-pressed", String(filterButton === button));
        }

        const noun = visibleCount === 1 ? "entry" : "entries";
        filterStatus.textContent = `${visibleCount} experience ${noun} shown.`;
    });
}

filterGroup.hidden = false;

printButton.addEventListener("click", () => window.print());
printButton.hidden = false;

let closedBeforePrint = null;

window.addEventListener("beforeprint", () => {
    if (closedBeforePrint !== null) return;

    closedBeforePrint = experienceEntries.filter((entry) => !entry.open);
    for (const entry of closedBeforePrint) {
        entry.open = true;
    }
});

window.addEventListener("afterprint", () => {
    if (closedBeforePrint === null) return;

    for (const entry of closedBeforePrint) {
        entry.open = false;
    }
    closedBeforePrint = null;
});

const workshopDialog = document.querySelector("#workshop-dialog");
const workshopFrame = document.querySelector("#workshop-frame");
let workshopOpener;

if (typeof workshopDialog.showModal === "function") {
    for (const link of document.querySelectorAll("[data-open-workshop]")) {
        link.setAttribute("aria-haspopup", "dialog");
        link.addEventListener("click", event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            event.preventDefault();
            workshopOpener = link;
            if (!workshopFrame.hasAttribute("src")) {
                const gameUrl = new URL(link.href);
                gameUrl.searchParams.set("embed", "1");
                workshopFrame.src = gameUrl.href;
            }
            workshopDialog.showModal();
        });
    }

    workshopDialog.addEventListener("close", () => workshopOpener?.focus({ preventScroll: true }));

    window.addEventListener("message", event => {
        const origin = location.protocol === "file:" ? "null" : location.origin;
        if (event.source === workshopFrame.contentWindow && event.origin === origin &&
            event.data?.type === "pen-workshop:close" && workshopDialog.open) {
            workshopDialog.close();
        }
    });
}
