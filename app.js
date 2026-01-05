const API_KEY = "yJX8aiEbx32YOnhhwbBPkp738QajTgrgagSKnmji";

const content     = document.getElementById("content");
const navLinks    = document.getElementById("navLinks");
const searchInput = document.getElementById("searchInput");
const siteName    = document.getElementById("siteName");

let currentPage = "home";
let allItems    = [];

document.getElementById("hamburger").onclick = () => navLinks.classList.toggle("show");

document.querySelectorAll(".nav-links button, .footer-links button").forEach(btn => {
    btn.onclick = () => {
        navLinks.classList.remove("show");

        currentPage = btn.dataset.page;

        document.querySelectorAll(".nav-links button").forEach(b => b.classList.remove("active"));
        document.querySelector(`.nav-links button[data-page="${currentPage}"]`).classList.add("active");

        searchInput.value = "";

        if (currentPage === "home") {
            searchInput.style.display = "none";
            siteName.style.display   = "inline-block";
            loadAPOD();
        } else {
            searchInput.style.display = "inline-block";
            siteName.style.display   = "none";
        }

        if (currentPage === "news")      loadNews();
        if (currentPage === "launches")  loadLaunches();
        if (currentPage === "blogs")     loadBlogs();
        if (currentPage === "recent")    loadRecent();
        if (currentPage === "archive")   loadArchive();

        window.scrollTo({ top: 0 });
    };
});

searchInput.oninput = () => {
    const query = searchInput.value.toLowerCase();
    if (!allItems || allItems.length === 0) return;

    const filtered = allItems.filter(item => {
        if (item.data) return item.data[0].title.toLowerCase().includes(query);
        if (item.name) return item.name.toLowerCase().includes(query);
        return false;
    });

    if (currentPage === "news")      renderGrid("news", filtered);
    if (currentPage === "blogs")     renderGrid("blogs", filtered, true);
    if (currentPage === "recent")    renderGrid("recent", filtered, true);
    if (currentPage === "launches")  renderGrid("launches", filtered);
    if (currentPage === "archive")   renderGrid("archive", filtered);
};

function loadAPOD() {
    fetch(`https://api.nasa.gov/planetary/apod?api_key=${API_KEY}`)
        .then(r => r.json())
        .then(d => {
            content.innerHTML = `
                <h2>Astronomy Picture of the Day</h2>
                <div class="detail">
                    <div class="detail-text">
                        <div class="detail-date">${d.date}</div>
                        <p>${d.explanation}</p>
                    </div>
                    <div class="detail-media">
                        <img id="detailImg" src="${d.url}">
                    </div>
                </div>
            `;
            setTimeout(() => document.getElementById("detailImg").classList.add("show"), 50);
        });
}

function loadNews() {
    fetch("https://images-api.nasa.gov/search?q=nasa")
        .then(r => r.json())
        .then(d => {
            allItems = d.collection.items;
            renderGrid("news", allItems);
        });
}

function loadLaunches() {
    fetch("https://ll.thespacedevs.com/2.2.0/launch/upcoming/")
        .then(r => r.json())
        .then(d => {
            allItems = d.results;
            renderGrid("launches", allItems);
        });
}

function loadBlogs() {
    fetch("https://images-api.nasa.gov/search?q=blog&media_type=image")
        .then(r => r.json())
        .then(d => {
            allItems = d.collection.items.slice(0, 20);
            renderGrid("blogs", allItems, true);
        });
}

function loadRecent() {
    fetch("https://images-api.nasa.gov/search?q=news&media_type=image")
        .then(r => r.json())
        .then(d => {
            allItems = d.collection.items.slice(0, 20);
            renderGrid("recent", allItems, true);
        });
}

function loadArchive() {
    fetch("https://images-api.nasa.gov/search?media_type=image")
        .then(r => r.json())
        .then(d => {
            allItems = d.collection.items.slice(0, 40);
            content.innerHTML = `<div class="archive-grid"></div>`;
            const grid = document.querySelector(".archive-grid");

            allItems.forEach(item => {
                const img = item.links?.[0]?.href;
                if (!img) return;

                const div = document.createElement("div");
                div.className = "archive-item";
                div.innerHTML = `<img src="${img}">`;
                div.onclick = () => openDetail("archive", item);
                grid.appendChild(div);
            });
        });
}

function renderGrid(type, items, truncate = false) {
    const gridClass = type === "blogs" ? "blogs-grid" : type === "recent" ? "recent-grid" : "grid";
    content.innerHTML = `<div class="${gridClass}"></div>`;
    const grid = content.firstChild;

    items.slice(0, 12).forEach(item => {
        let img = "", title = "", date = "", desc = "";

        if (type !== "launches") {
            img  = item.links?.[0]?.href;
            title = item.data[0].title;
            date  = (item.data[0].date_created || "").split("T")[0];
            desc  = item.data[0].description || "";
        } else {
            img  = item.image;
            title = item.name;
            date  = item.net;
            desc  = item.mission?.description || "";
        }

        const card = document.createElement("div");
        card.className = "card clickable";
        card.innerHTML = `
            <img src="${img}">
            <div class="card-body">
                <div class="card-date">${date}</div>
                <div class="card-title">${title}</div>
                ${truncate ? `<p>${desc.substring(0, 120)}...</p>` : ""}
            </div>
        `;
        card.onclick = () => openDetail(type, item);
        grid.appendChild(card);
    });
}

function openDetail(type, item) {
    let img = "", text = "", date = "";

    if (type !== "launches") {
        img  = item.links?.[0]?.href;
        text = item.data[0].description;
        date = (item.data[0].date_created || "").split("T")[0];
    } else {
        img  = item.image;
        text = item.mission?.description || "";
        date = item.net;
    }

    content.innerHTML = `
        <span class="back">← Back</span>
        <div class="detail">
            <div class="detail-text">
                <div class="detail-date">${date}</div>
                <p>${text}</p>
            </div>
            <div class="detail-media">
                <img id="detailImg" src="${img}">
            </div>
        </div>
    `;

    document.querySelector(".back").onclick = () => {
        if (type === "news")      loadNews();
        if (type === "blogs")     loadBlogs();
        if (type === "recent")    loadRecent();
        if (type === "launches")  loadLaunches();
        if (type === "archive")   loadArchive();
    };

    setTimeout(() => document.getElementById("detailImg").classList.add("show"), 50);
}

highlightNav("home");
searchInput.style.display = "none";
siteName.style.display   = "inline-block";
loadAPOD();
