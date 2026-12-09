
const API_URL = "http://localhost:3000/api/fruits";

let allFruits = [];
let fruitChart = null;
let activityHistory = [];

const pageDetails = {
    dashboard: {
        title: "Dashboard",
        subtitle: "Welcome to your Fruit Store admin panel"
    },
    analytics: {
        title: "Analytics",
        subtitle: "View fruit price analysis and reports"
    },
    fruits: {
        title: "Fruit Management",
        subtitle: "Manage all fruits in your store"
    },
    add: {
        title: "Add Fruit",
        subtitle: "Add a new fruit to your database"
    }
};

// PAGE NAVIGATION
function showPage(pageName) {
    document.querySelectorAll(".page-section").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-button").forEach(button => {
        button.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageName + "Page");
    const selectedButton = document.querySelector(
        `.nav-button[data-page="${pageName}"]`
    );

    if (!selectedPage || !selectedButton) return;

    selectedPage.classList.add("active");
    selectedButton.classList.add("active");

    document.getElementById("pageTitle").textContent =
        pageDetails[pageName].title;

    document.getElementById("pageSubtitle").textContent =
        pageDetails[pageName].subtitle;

    // Chart hidden irundhu visible aagumbodhu resize pannum
    if (pageName === "analytics" && fruitChart) {
        setTimeout(() => fruitChart.resize(), 100);
    }
}

document.querySelectorAll(".nav-button").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

document.getElementById("goToAddButton").addEventListener("click", () => {
    showPage("add");
});

// API RESPONSE HANDLER
async function getResponse(response) {
    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Server returned an invalid response.");
    }

    if (!response.ok) {
        throw new Error(
            result.message || result.error || "Something went wrong."
        );
    }

    return result;
}

// LOAD FRUITS FROM MYSQL API
async function loadAdminFruits() {
    const table = document.getElementById("adminFruitList");

    table.innerHTML = `
        <tr>
            <td colspan="5" class="empty-message">Loading fruits...</td>
        </tr>
    `;

    try {
        const response = await fetch(API_URL);
        const result = await getResponse(response);

        allFruits = Array.isArray(result) ? result : result.data;

        if (!Array.isArray(allFruits)) {
            throw new Error("Invalid fruit API response.");
        }

        updateStatistics();
        displayFruits(allFruits);
        updateFruitChart(allFruits);

        document.getElementById("recordCount").textContent =
            `${allFruits.length} Records`;

    } catch (error) {
        console.error("Dashboard error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    ${error.message}
                </td>
            </tr>
        `;

        document.getElementById("chartMessage").textContent =
            "Unable to load chart data. Check your backend server.";
    }
}

// DASHBOARD STATISTICS
function updateStatistics() {
    const prices = allFruits.map(fruit => Number(fruit.price));

    const total = prices.length;

    const average = total
        ? prices.reduce((sum, price) => sum + price, 0) / total
        : 0;

    const highest = total ? Math.max(...prices) : 0;
    const lowest = total ? Math.min(...prices) : 0;

    document.getElementById("totalFruits").textContent = total;
    document.getElementById("averagePrice").textContent =
        "₹" + average.toFixed(2);

    document.getElementById("highestPrice").textContent =
        "₹" + highest.toFixed(2);

    document.getElementById("lowestPrice").textContent =
        "₹" + lowest.toFixed(2);
}

// ANALYTICS CHART
function updateFruitChart(fruits) {
    const canvas = document.getElementById("fruitPriceChart");
    const message = document.getElementById("chartMessage");

    if (typeof Chart === "undefined") {
        message.textContent =
            "Chart.js could not load. Check your internet connection.";
        return;
    }

    if (fruitChart) {
        fruitChart.destroy();
        fruitChart = null;
    }

    if (!fruits.length) {
        message.textContent = "No fruit data available.";
        return;
    }

    message.textContent = "";

    fruitChart = new Chart(canvas, {
        type: "bar",

        data: {
            labels: fruits.map(fruit => fruit.name),

            datasets: [{
                label: "Fruit Price (₹)",
                data: fruits.map(fruit => Number(fruit.price)),
                backgroundColor: "#168447",
                hoverBackgroundColor: "#116638",
                borderRadius: 7,
                maxBarThickness: 55
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: context =>
                            " Price: ₹" + context.parsed.y
                    }
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Price (₹)"
                    },
                    grid: {
                        color: "#edf1ee"
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// DISPLAY FRUITS TABLE
function displayFruits(fruits) {
    const table = document.getElementById("adminFruitList");

    table.innerHTML = "";

    if (!fruits.length) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No fruits found.
                </td>
            </tr>
        `;
        return;
    }

    fruits.forEach(fruit => {
        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = fruit.id;

        const nameCell = document.createElement("td");
        nameCell.textContent = fruit.name;

        const priceCell = document.createElement("td");
        priceCell.textContent =
            "₹" + Number(fruit.price).toFixed(2);

        const statusCell = document.createElement("td");
        const status = document.createElement("span");

        status.className = "status-label";
        status.textContent = "Available";

        statusCell.appendChild(status);

        const actionCell = document.createElement("td");
        const actionGroup = document.createElement("div");

        actionGroup.className = "action-group";

        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editFruit(fruit);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteFruit(fruit.id);
        });

        actionGroup.append(editButton, deleteButton);
        actionCell.appendChild(actionGroup);

        row.append(
            idCell,
            nameCell,
            priceCell,
            statusCell,
            actionCell
        );

        table.appendChild(row);
    });
}

// ADD FRUIT
document.getElementById("adminAddForm").addEventListener(
    "submit",
    async function(event) {
        event.preventDefault();

        const nameInput = document.getElementById("adminFruitName");
        const priceInput = document.getElementById("adminFruitPrice");

        const name = nameInput.value.trim();
        const priceText = priceInput.value.trim();
        const price = Number(priceText);

        const message = document.getElementById("adminMessage");
        const button = document.getElementById("addFruitButton");

        message.textContent = "";

        if (
            !name ||
            !priceText ||
            !Number.isFinite(price) ||
            price <= 0
        ) {
            message.textContent =
                "Enter a valid fruit name and price.";

            message.className = "message error";
            return;
        }

        button.disabled = true;
        button.textContent = "Adding...";

        try {
            const response = await fetch(API_URL, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name,
                    price: price
                })
            });

            await getResponse(response);

            message.textContent = "Fruit added successfully!";
            message.className = "message success";

            addActivity("Fruit Added", name);

            this.reset();

            await loadAdminFruits();

        } catch (error) {
            message.textContent = error.message;
            message.className = "message error";

        } finally {
            button.disabled = false;
            button.textContent = "＋ Add Fruit";
        }
    }
);

// EDIT FRUIT
async function editFruit(fruit) {
    const name = prompt("Enter fruit name:", fruit.name);

    if (name === null) return;

    const priceInput = prompt("Enter fruit price:", fruit.price);

    if (priceInput === null) return;

    const updatedName = name.trim();
    const updatedPrice = Number(priceInput);

    if (
        !updatedName ||
        !priceInput.trim() ||
        !Number.isFinite(updatedPrice) ||
        updatedPrice <= 0
    ) {
        alert("Please enter a valid fruit name and price.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${fruit.id}`, {
            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: updatedName,
                price: updatedPrice
            })
        });

        await getResponse(response);

        addActivity("Fruit Updated", updatedName);

        await loadAdminFruits();

        alert("Fruit updated successfully!");

    } catch (error) {
        alert(error.message);
    }
}

// DELETE FRUIT
async function deleteFruit(id) {
    const fruit = allFruits.find(
        item => Number(item.id) === Number(id)
    );

    if (!confirm("Are you sure you want to delete this fruit?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        await getResponse(response);

        addActivity(
            "Fruit Deleted",
            fruit ? fruit.name : `ID ${id}`
        );

        await loadAdminFruits();

        alert("Fruit deleted successfully!");

    } catch (error) {
        alert(error.message);
    }
}

// SEARCH FRUITS
document.getElementById("adminSearch").addEventListener(
    "input",
    function() {
        const searchText = this.value.toLowerCase().trim();

        const filteredFruits = allFruits.filter(fruit =>
            String(fruit.name).toLowerCase().includes(searchText)
        );

        displayFruits(filteredFruits);

        document.getElementById("recordCount").textContent =
            `${filteredFruits.length} Records`;
    }
);

// RECENT ACTIVITY
function addActivity(action, fruitName) {
    activityHistory.unshift({
        action,
        fruitName,
        time: new Date()
    });

    activityHistory = activityHistory.slice(0, 10);

    renderActivities();
}

function renderActivities() {
    const activityList = document.getElementById("activityList");

    activityList.innerHTML = "";

    if (!activityHistory.length) {
        activityList.innerHTML =
            '<p class="empty-message">No recent activities yet.</p>';
        return;
    }

    activityHistory.forEach(item => {
        const row = document.createElement("div");
        row.className = "activity-item";

        const description = document.createElement("div");
        description.className = "activity-description";

        const icon = document.createElement("span");
        icon.className = "activity-icon";
        icon.textContent = "✓";

        const text = document.createElement("span");
        text.textContent = `${item.action}: ${item.fruitName}`;

        description.append(icon, text);

        const time = document.createElement("small");
        time.className = "activity-time";
        time.textContent = item.time.toLocaleTimeString();

        row.append(description, time);
        activityList.appendChild(row);
    });
}

// REFRESH BUTTON
document.getElementById("refreshButton").addEventListener("click", () => {
    loadAdminFruits();
});

// INITIAL LOAD
renderActivities();
showPage("dashboard");
loadAdminFruits();
