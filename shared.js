const Regions = {
    EUNE: "eun1",
    EUW: "euw1",
    NA: "na1",
    OCE: "oc1",
    KR: "kr",
    JP: "jp1",
    RU: "ru",
    TR: "tr1",
    BR: "br1"
};

const applyTheme = () => {
    const theme = localStorage.getItem("theme") || "dark";
    document.body.setAttribute("data-theme", theme);

    const stats = document.querySelector(".user-stats");
    const history = document.querySelector(".user-history");
    const form = document.querySelector("form");
    stats?.setAttribute("data-theme", theme);
    history?.setAttribute("data-theme", theme);
    form?.setAttribute("data-theme", theme);
}

document.addEventListener("DOMContentLoaded", () => {
    applyTheme();
});

const themeButton = document.getElementById("theme");

themeButton.addEventListener("click", () => {
    const currentTheme = localStorage.getItem("theme") || "dark";
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    localStorage.setItem("theme", newTheme);
    applyTheme();
});