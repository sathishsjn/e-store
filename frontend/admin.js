// ADMIN SESSION PROTECTION
document.documentElement.style.visibility = "hidden";

async function verifyAdminSession() {
  try {
    const response = await fetch("http://localhost:3000/api/auth/me", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok || !result.success || result.user.role !== "admin") {
      window.location.replace("login.html");
      return false;
    }

    return true;
  } catch (error) {
    console.error("Admin session verification failed:", error);
    window.location.replace("login.html");
    return false;
  }
}

async function initializeAdminDashboard() {
  const API_URL = "http://localhost:3000/api/fruits";

  let allFruits = [];
  let fruitChart = null;
  let activityHistory = [];

  try {
    const savedActivities = JSON.parse(
      localStorage.getItem("fruitStoreActivities") || "[]",
    );

    if (Array.isArray(savedActivities)) {
      activityHistory = savedActivities
        .map((item) => ({
          ...item,
          time: new Date(item.time),
        }))
        .filter((item) => !Number.isNaN(item.time.getTime()));
    }
  } catch (error) {
    activityHistory = [];
  }

  const pageDetails = {
    dashboard: {
      title: "Dashboard",
      subtitle: "Welcome to your Fruit Store admin panel",
    },
    analytics: {
      title: "Analytics",
      subtitle: "View fruit price analysis and reports",
    },
    fruits: {
      title: "Fruit Management",
      subtitle: "Manage all fruits in your store",
    },
    add: {
      title: "Add Fruit",
      subtitle: "Add a new fruit to your database",
    },
  };

  // PAGE NAVIGATION
  function showPage(pageName) {
    document.querySelectorAll(".page-section").forEach((page) => {
      page.classList.remove("active");
    });

    document.querySelectorAll(".nav-button").forEach((button) => {
      button.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageName + "Page");
    const selectedButton = document.querySelector(
      `.nav-button[data-page="${pageName}"]`,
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

  document.querySelectorAll(".nav-button").forEach((button) => {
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
        result.message || result.error || "Something went wrong.",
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
      const response = await fetch(API_URL, {
        method: "GET",
        credentials: "include",
      });
      const result = await getResponse(response);

      allFruits = Array.isArray(result) ? result : result.data;

      if (!Array.isArray(allFruits)) {
        throw new Error("Invalid fruit API response.");
      }

      updateStatistics();

      updateFruitChart(allFruits);

      // Preserve active search after refreshing
      if (adminSearch) {
        filterAdminFruits();
      } else {
        displayFruits(allFruits);

        document.getElementById("recordCount").textContent =
          `${allFruits.length} Records`;
      }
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
    const prices = allFruits.map((fruit) => Number(fruit.price));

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
        labels: fruits.map((fruit) => fruit.name),

        datasets: [
          {
            label: "Fruit Price (₹)",
            data: fruits.map((fruit) => Number(fruit.price)),
            backgroundColor: "#168447",
            hoverBackgroundColor: "#116638",
            borderRadius: 7,
            maxBarThickness: 55,
          },
        ],
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: {
            display: false,
          },

          tooltip: {
            callbacks: {
              label: (context) => " Price: ₹" + context.parsed.y,
            },
          },
        },

        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Price (₹)",
            },
            grid: {
              color: "#edf1ee",
            },
          },

          x: {
            grid: {
              display: false,
            },
          },
        },
      },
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

    fruits.forEach((fruit) => {
      const row = document.createElement("tr");

      const idCell = document.createElement("td");
      idCell.textContent = fruit.id;

      const nameCell = document.createElement("td");
      nameCell.textContent = fruit.name;

      const priceCell = document.createElement("td");
      priceCell.textContent = "₹" + Number(fruit.price).toFixed(2);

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

      row.append(idCell, nameCell, priceCell, statusCell, actionCell);

      table.appendChild(row);
    });
  }

// ADD FRUIT IMAGE PREVIEW
adminFruitImage.addEventListener("change", function () {
    const file = this.files[0];

    if (file) {
        addImagePreview.src = URL.createObjectURL(file);
        addImagePreview.hidden = false;
    } else {
        addImagePreview.src = "";
        addImagePreview.hidden = true;
    }
});

  // ADD FRUIT
  document
    .getElementById("adminAddForm")
    .addEventListener("submit", async function (event) {
      event.preventDefault();

      const nameInput = document.getElementById("adminFruitName");
      const priceInput = document.getElementById("adminFruitPrice");

      // IMAGE UPLOAD ELEMENTS
const adminFruitImage = document.getElementById("adminFruitImage");
const addImagePreview = document.getElementById("addImagePreview");


      const name = nameInput.value.trim();
      const priceText = priceInput.value.trim();
      const price = Number(priceText);

      const message = document.getElementById("adminMessage");
      const button = document.getElementById("addFruitButton");

      message.textContent = "";
      message.className = "message";

      // Basic validation
      if (!name || !priceText || !Number.isFinite(price) || price <= 0) {
        message.textContent = "Enter a valid fruit name and price.";
        message.className = "message error";
        return;
      }

      // Duplicate fruit validation
      const duplicateFruit = allFruits.find(
        (fruit) => fruit.name.trim().toLowerCase() === name.toLowerCase(),
      );

      if (duplicateFruit) {
        message.textContent = `${name} already exists in your store.`;
        message.className = "message error";
        return;
      }

      button.disabled = true;
      button.textContent = "Adding...";

      try {
    // CREATE FORM DATA
const formData = new FormData();

formData.append("name", name);
formData.append("price", price);

// ADD IMAGE IF SELECTED
if (adminFruitImage.files[0]) {
    formData.append("image", adminFruitImage.files[0]);
}

// SEND DATA TO BACKEND
const response = await fetch(API_URL, {
    method: "POST",
    credentials: "include",
    body: formData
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
    });

  // EDIT FRUIT MODAL

  const editModal = document.getElementById("editFruitModal");
  const editForm = document.getElementById("editFruitForm");

  const editIdInput = document.getElementById("editFruitId");
  const editNameInput = document.getElementById("editFruitName");
  const editPriceInput = document.getElementById("editFruitPrice");

  // EDIT IMAGE ELEMENTS
const editFruitImage = document.getElementById("editFruitImage");
const editImagePreview = document.getElementById("editImagePreview");

  const editMessage = document.getElementById("editFruitMessage");
  const editSaveButton = document.getElementById("editFruitSave");


  // EDIT FRUIT IMAGE PREVIEW
editFruitImage.addEventListener("change", function () {
    const file = this.files[0];

    if (file) {
        editImagePreview.src = URL.createObjectURL(file);
        editImagePreview.hidden = false;
    }
});


  // OPEN EDIT MODAL
  function editFruit(fruit) {
    editIdInput.value = fruit.id;
    editNameInput.value = fruit.name;
    editPriceInput.value = fruit.price;

    // SHOW EXISTING FRUIT IMAGE
editFruitImage.value = "";

if (fruit.image) {
    editImagePreview.src =
        `http://localhost:3000/uploads/${encodeURIComponent(fruit.image)}`;

    editImagePreview.hidden = false;
} else {
    editImagePreview.src = "";
    editImagePreview.hidden = true;
}


    editMessage.textContent = "";
    editMessage.className = "message";

    editModal.classList.add("active");
  }

  // CLOSE EDIT MODAL
  function closeEditModal() {
    editModal.classList.remove("active");
    editForm.reset();

    editImagePreview.src = "";
editImagePreview.hidden = true;

    editMessage.textContent = "";
    editMessage.className = "message";
  }

  document
    .getElementById("editFruitClose")
    .addEventListener("click", closeEditModal);

  document
    .getElementById("editFruitCancel")
    .addEventListener("click", closeEditModal);

  // CLOSE WHEN CLICKING OUTSIDE MODAL
  editModal.addEventListener("click", function (event) {
    if (event.target === editModal) {
      closeEditModal();
    }
  });

  // UPDATE FRUIT
  editForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const id = editIdInput.value;
    const name = editNameInput.value.trim();
    const price = Number(editPriceInput.value);

    if (!name || !Number.isFinite(price) || price <= 0) {
      editMessage.textContent = "Please enter a valid fruit name and price.";

      editMessage.className = "message error";
      return;
    }

    editSaveButton.disabled = true;
    editSaveButton.textContent = "Updating...";

    editMessage.textContent = "";

    try {
     // CREATE FORM DATA
const formData = new FormData();

formData.append("name", name);
formData.append("price", price);

// ADD NEW IMAGE IF SELECTED
if (editFruitImage.files[0]) {
    formData.append("image", editFruitImage.files[0]);
}

// SEND UPDATE REQUEST
const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    credentials: "include",
    body: formData
});


      await getResponse(response);

      addActivity("Fruit Updated", name);

      closeEditModal();

      await loadAdminFruits();
    } catch (error) {
      editMessage.textContent = error.message;
      editMessage.className = "message error";
    } finally {
      editSaveButton.disabled = false;
      editSaveButton.textContent = "Update Fruit";
    }
  });

  // DELETE CONFIRMATION MODAL

  const deleteModal = document.getElementById("deleteFruitModal");
  const deleteText = document.getElementById("deleteFruitText");
  const deleteMessage = document.getElementById("deleteFruitMessage");
  const confirmDeleteButton = document.getElementById("confirmDeleteButton");

  let selectedDeleteId = null;

  // OPEN DELETE MODAL
  function deleteFruit(id) {
    const fruit = allFruits.find((item) => Number(item.id) === Number(id));

    if (!fruit) return;

    selectedDeleteId = id;

    deleteText.textContent = `Are you sure you want to delete ${fruit.name}?`;

    deleteMessage.textContent = "";
    deleteMessage.className = "message";

    deleteModal.classList.add("active");
  }

  // CLOSE DELETE MODAL
  function closeDeleteModal() {
    deleteModal.classList.remove("active");
    selectedDeleteId = null;

    deleteMessage.textContent = "";
    deleteMessage.className = "message";
  }

  document
    .getElementById("deleteFruitClose")
    .addEventListener("click", closeDeleteModal);

  document
    .getElementById("deleteFruitCancel")
    .addEventListener("click", closeDeleteModal);

  deleteModal.addEventListener("click", function (event) {
    if (event.target === deleteModal) {
      closeDeleteModal();
    }
  });

  // CONFIRM DELETE
  confirmDeleteButton.addEventListener("click", async function () {
    if (selectedDeleteId === null) return;

    const id = selectedDeleteId;

    const fruit = allFruits.find((item) => Number(item.id) === Number(id));

    confirmDeleteButton.disabled = true;
    confirmDeleteButton.textContent = "Deleting...";

    deleteMessage.textContent = "";

    try {
      const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    credentials: "include"
});

      await getResponse(response);

      addActivity("Fruit Deleted", fruit ? fruit.name : `ID ${id}`);

      closeDeleteModal();

      await loadAdminFruits();
    } catch (error) {
      deleteMessage.textContent = error.message;
      deleteMessage.className = "message error";
    } finally {
      confirmDeleteButton.disabled = false;
      confirmDeleteButton.textContent = "Delete Fruit";
    }
  });

  // SEARCH FRUITS
  const adminSearch = document.getElementById("adminSearch");
  const clearSearchButton = document.getElementById("clearSearchButton");

  console.log("Search:", adminSearch);
  console.log("Clear:", clearSearchButton);

  function filterAdminFruits() {
    const searchText = adminSearch.value.toLowerCase().trim();

    const filteredFruits = allFruits.filter((fruit) =>
      String(fruit.name).toLowerCase().includes(searchText),
    );

    displayFruits(filteredFruits);

    const count = filteredFruits.length;

    document.getElementById("recordCount").textContent =
      `${count} ${count === 1 ? "Record" : "Records"}`;

    if (searchText && count === 0) {
      document.getElementById("adminFruitList").innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No fruits found matching "${searchText}".
                </td>
            </tr>
        `;
    }
  }

  // Search while typing
  adminSearch.addEventListener("input", filterAdminFruits);

  // Clear search using Escape key
  adminSearch.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      adminSearch.value = "";
      filterAdminFruits();
    }
  });

  // Clear search
  clearSearchButton.addEventListener("click", () => {
    adminSearch.value = "";
    filterAdminFruits();
    adminSearch.focus();
  });

  // ADD AND SAVE RECENT ACTIVITY
  function addActivity(action, fruitName) {
    activityHistory.unshift({
      action,
      fruitName,
      time: new Date(),
    });

    activityHistory = activityHistory.slice(0, 10);

    // Save activities in browser storage
    try {
      localStorage.setItem(
        "fruitStoreActivities",
        JSON.stringify(activityHistory),
      );
    } catch (error) {
      console.error("Unable to save activities:", error);
    }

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

    activityHistory.forEach((item) => {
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
  const refreshButton = document.getElementById("refreshButton");

  refreshButton.addEventListener("click", async () => {
    if (refreshButton.disabled) return;

    const originalText = refreshButton.textContent;

    refreshButton.disabled = true;
    refreshButton.textContent = "Refreshing...";

    try {
      await loadAdminFruits();
    } finally {
      refreshButton.disabled = false;
      refreshButton.textContent = originalText;
    }
  });

  // ADMIN LOGOUT
  const adminLogoutButton = document.getElementById("adminLogoutButton");

  adminLogoutButton.addEventListener("click", async function () {
    const confirmLogout = confirm("Are you sure you want to logout?");

    if (!confirmLogout) return;

    adminLogoutButton.disabled = true;
    adminLogoutButton.textContent = "Logging out...";

    try {
      const response = await fetch("http://localhost:3000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Logout failed.");
      }

      window.location.replace("login.html");
    } catch (error) {
      alert(error.message);

      adminLogoutButton.disabled = false;
      adminLogoutButton.textContent = "↪ Logout";
    }
  });

  // INITIAL LOAD
  renderActivities();
  showPage("dashboard");
  loadAdminFruits();
}

// INITIALIZE ONLY AFTER ADMIN VERIFICATION
(async function () {
  const isAdmin = await verifyAdminSession();

  if (isAdmin) {
    await initializeAdminDashboard();
    document.documentElement.style.visibility = "visible";
  }
})();

// RECHECK WHEN RETURNING THROUGH BROWSER BACK
window.addEventListener("pageshow", async function (event) {
  if (event.persisted) {
    document.documentElement.style.visibility = "hidden";

    const isAdmin = await verifyAdminSession();

    if (isAdmin) {
      document.documentElement.style.visibility = "visible";
    }
  }
});
