const teeto = document.querySelector("header>img");
const mediaQuery = window.matchMedia("(min-width:640px)");

function imgChange(query) {
    if (query.matches) {
        teeto.src = "/images/big-teeto.png";
    }
    else {
        teeto.src = "/images/teeto.png";
    }
}

imgChange(mediaQuery);
mediaQuery.addEventListener("change", imgChange);

const searchButton = document.querySelector("form>button");

async function getUser(user, tag, region) {
    const result = await fetch(`https://europe.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${user}/${tag}?api_key=${config.RIOT_API_KEY}`);
    const data = await result.json();
    const userId = await data.puuid;
    sessionStorage.setItem('userId', userId);
    sessionStorage.setItem('name', user);
    sessionStorage.setItem('tagline', tag);
    sessionStorage.setItem('region', region);
    window.location.href = "http://127.0.0.1:5500/stats/index.html";
}

searchButton.addEventListener("click", (event) => {
    event.preventDefault();

    const region = document.getElementById("region-select").value;
    const username = document.getElementById("user-search").value.trim();
    if (username.includes("#") && username != "") {
        const [user, tag] = username.split("#").map(s => s.trim());

        getUser(user, tag, region);
        console.log(user, tag);
    } else {
        alert("Please enter a valid username.")
        console.log("You must enter a valid username.");
    }
});

