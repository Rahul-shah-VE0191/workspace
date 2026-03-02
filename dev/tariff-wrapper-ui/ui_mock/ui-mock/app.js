const BASE_URL = "http://127.0.0.1:8000";

/* ---------------- GLOBAL STATE ---------------- */
let currentHospital = null;

let hospitalPage = 1;
let hospitalPageSize = 10;

let itemPage = 1;
let itemPageSize = 20;

/* ---------------- PAGE NAV ---------------- */
function showPage(id) {
  document.querySelectorAll(".page").forEach(p =>
      p.classList.add("hidden")
  );
  document.getElementById(id).classList.remove("hidden");
  if (id === "items") {
    wireItemSearchAndFilters();
    populateCategoryFilter(currentHospital);
  }
}

/* ---------------- LOAD HOSPITALS ---------------- */
async function loadHospitals() {
  const res = await fetch(
      `${BASE_URL}/analytics/api/hospitals/` +
      `?sort=total_claims&order=desc&page=${hospitalPage}&page_size=${hospitalPageSize}`
  );
  const json = await res.json();

  const tbody = document.getElementById("hospitalTable");
  tbody.innerHTML = "";

  json.data.forEach(h => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${h.hospital_code}</td>
      <td>${h.total_claims}</td>
      <td>${h.unique_items}</td>
      <td>${h.mapped_pct}%</td>
    `;
    tr.style.cursor = "pointer";
    tr.onclick = () => {
      currentHospital = h.hospital_code;
      itemPage = 1;              // IMPORTANT reset
      loadHospitalItems(currentHospital);
      showPage("items");
    };
    tbody.appendChild(tr);
  });

  // ---- Pagination UI ----
  document.getElementById("hospitalPageInfo").innerText =
      `Page ${hospitalPage}`;

  document.getElementById("hospitalPrev").disabled = hospitalPage === 1;
  document.getElementById("hospitalNext").disabled =
      hospitalPage * hospitalPageSize >= json.total;
}

/* ---------------- LOAD ITEMS ---------------- */
// --- Enhance loadHospitalItems to support search and filters ---
async function loadHospitalItems(hospitalCode) {
  // Get search/filter values
  const search = document.getElementById("itemSearchBar")?.value?.trim() || "";
  const category = document.getElementById("itemCategoryFilter")?.value || "";
  const mapped = document.getElementById("itemMappedFilter")?.value || "";

  let url = `${BASE_URL}/analytics/api/hospitals/${hospitalCode}/items/?exclude_category=Medicines%20%26%20Consumables&page=${itemPage}&page_size=${itemPageSize}`;
  if (search) url += `&search=${encodeURIComponent(search)}`;
  if (category) url += `&category=${encodeURIComponent(category)}`;
  if (mapped === "mapped") url += `&mapped=true`;
  if (mapped === "unmapped") url += `&mapped=false`;

  const res = await fetch(url);
  const json = await res.json();

  const tbody = document.getElementById("itemTable");
  tbody.innerHTML = "";

  json.data.forEach(i => {
    const tr = document.createElement("tr");

    let tariffCell = "";

    if (i.tariff_mapped && i.mapped_tariff) {
      const rateHint = (i.mapped_tariff.amounts || [])
          .slice(0, 4)
          .map(a => `${a.column_header || "Amt"} ₹${a.amount}`)
          .join(" | ");

      tariffCell = `
        <div class="mapped-box">
          <button class="reset-tariff-btn" title="Clear mapping" data-item-id="${i.id}" aria-label="Clear mapping">×</button>
          <strong>${i.mapped_tariff.item_name}</strong>
          <div class="muted">${i.mapped_tariff.doc_type || ""}</div>
          <div class="rate-hint">${rateHint}</div>
        </div>
      `;
    } else {
      tariffCell = `
        <div class="autocomplete-wrapper">
          <input
            type="text"
            class="tariff-input"
            placeholder="Search tariff..."
            data-item-id="${i.id}"
          />
          <ul class="dropdown hidden"></ul>
        </div>
      `;
    }

    tr.innerHTML = `
      <td>${i.raw_item_name}</td>
      <td>${i.master_category || "-"}</td>
      <td>${i.usage_count}</td>
      <td>${i.unique_claims}</td>
      <td>₹${i.avg_amount ?? "-"}</td>
      <td>${tariffCell}</td>
    `;

    tbody.appendChild(tr);
  });

  wireTariffSearch();

  // ---- Pagination UI ----
  document.getElementById("itemPageInfo").innerText =
      `Page ${itemPage}`;

  document.getElementById("itemPrev").disabled = itemPage === 1;
  document.getElementById("itemNext").disabled =
      itemPage * itemPageSize >= json.total;
}

/* ---------------- PAGINATION HANDLERS ---------------- */
document.getElementById("hospitalPrev").onclick = () => {
  if (hospitalPage > 1) {
    hospitalPage--;
    loadHospitals();
  }
};

document.getElementById("hospitalNext").onclick = () => {
  hospitalPage++;
  loadHospitals();
};

document.getElementById("itemPrev").onclick = () => {
  if (itemPage > 1) {
    itemPage--;
    loadHospitalItems(currentHospital);
  }
};

document.getElementById("itemNext").onclick = () => {
  itemPage++;
  loadHospitalItems(currentHospital);
};

/* ---------------- TARIFF SEARCH ---------------- */
function wireTariffSearch() {
  document.querySelectorAll(".tariff-input").forEach(input => {
    let timeout = null;
    const dropdown = input.nextElementSibling;
    const itemId = input.dataset.itemId;
    let results = [];
    let activeIndex = -1;
    let loading = false;
    let clickInProgress = false;
    function renderDropdown() {
      dropdown.innerHTML = "";
      if (loading) {
        const li = document.createElement("li");
        li.className = "loading";
        li.innerText = "Searching...";
        dropdown.appendChild(li);
        dropdown.classList.remove("hidden");
        return;
      }
      if (results.length === 0 && input.value.trim().length >= 2) {
        const li = document.createElement("li");
        li.className = "empty";
        li.innerText = "No results found";
        dropdown.appendChild(li);
        dropdown.classList.remove("hidden");
        return;
      }
      results.forEach((t, idx) => {
        const li = document.createElement("li");
        li.tabIndex = 0;
        li.setAttribute("role", "option");
        if (idx === activeIndex) li.classList.add("active");
        li.onmouseenter = () => { activeIndex = idx; renderDropdown(); };
        li.onmousedown = async (e) => {
          // Use onmousedown to capture before blur
          e.preventDefault();
          clickInProgress = true;
          await mapTariff(itemId, t.id);
          clickInProgress = false;
          dropdown.classList.add("hidden");
        };
        // Build a multi-line, visually clear result (3 lines: name, doc_type, merged amounts)
        li.innerHTML = `
          <div class="autocomplete-title">${t.item_name}</div>
          <div class="autocomplete-doc">${t.doc_type || ""}</div>
          <div class="autocomplete-amounts">
            ${Array.isArray(t.amounts) && t.amounts.length > 0 ?
              t.amounts.map(a => `<span class=\"autocomplete-amount\"><strong>${a.column_header || "Amt"}:</strong> ₹${a.amount}</span>`).join(" ") :
              '<span class="autocomplete-amount">No tariff info</span>'}
          </div>
        `;
        dropdown.appendChild(li);
      });
      dropdown.classList.remove("hidden");
    }

    input.addEventListener("input", e => {
      clearTimeout(timeout);
      const q = e.target.value.trim();
      results = [];
      activeIndex = -1;
      if (q.length < 2) {
        dropdown.classList.add("hidden");
        dropdown.innerHTML = "";
        return;
      }
      loading = true;
      renderDropdown();
      timeout = setTimeout(async () => {
        const res = await fetch(
            `${BASE_URL}/analytics/api/hospitals/${currentHospital}/tariffs/search/?q=${encodeURIComponent(q)}`
        );
        const data = await res.json();
        results = data;
        loading = false;
        activeIndex = results.length > 0 ? 0 : -1;
        renderDropdown();
      }, 300);
    });

    input.addEventListener("keydown", async e => {
      if (dropdown.classList.contains("hidden")) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (results.length > 0) {
          activeIndex = (activeIndex + 1) % results.length;
          renderDropdown();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (results.length > 0) {
          activeIndex = (activeIndex - 1 + results.length) % results.length;
          renderDropdown();
        }
      } else if (e.key === "Enter") {
        if (activeIndex >= 0 && results[activeIndex]) {
          await mapTariff(itemId, results[activeIndex].id);
        }
      } else if (e.key === "Escape") {
        dropdown.classList.add("hidden");
      }
    });

    // Hide dropdown on blur (with delay to allow click)
    input.addEventListener("blur", () => {
      setTimeout(() => {
        if (!clickInProgress) dropdown.classList.add("hidden");
      }, 150);
    });
  });
}

// --- Wire up search and filter controls to reload items ---
function wireItemSearchAndFilters() {
  const search = document.getElementById("itemSearchBar");
  const category = document.getElementById("itemCategoryFilter");
  const mapped = document.getElementById("itemMappedFilter");
  if (search) search.oninput = () => { itemPage = 1; loadHospitalItems(currentHospital); };
  if (category) category.onchange = () => { itemPage = 1; loadHospitalItems(currentHospital); };
  if (mapped) mapped.onchange = () => { itemPage = 1; loadHospitalItems(currentHospital); };
}

// --- Populate category filter options dynamically ---
async function populateCategoryFilter(hospitalCode) {
  const res = await fetch(`${BASE_URL}/analytics/api/hospitals/${hospitalCode}/items/categories/`);
  const categories = await res.json();
  const select = document.getElementById("itemCategoryFilter");
  if (select && Array.isArray(categories)) {
    select.innerHTML = '<option value="">All Categories</option>' +
      categories.map(cat => `<option value="${cat}">${cat}</option>`).join("");
  }
}

/* ---------------- MAP TARIFF ---------------- */
async function mapTariff(itemId, tariffItemId) {
  await fetch(
      `${BASE_URL}/analytics/api/items/${itemId}/map-tariff/`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tariff_item_id: tariffItemId })
      }
  );

  loadHospitalItems(currentHospital);
}

document.addEventListener("click", function(e) {
  if (e.target.classList.contains("reset-tariff-btn")) {
    const itemId = e.target.getAttribute("data-item-id");
    if (itemId) {
      resetTariff(itemId);
    }
  }
});

async function resetTariff(itemId) {
  await fetch(
    `${BASE_URL}/analytics/api/items/${itemId}/reset-tariff/`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    }
  );
  loadHospitalItems(currentHospital);
}

/* ---------------- INIT ---------------- */
showPage("hospitals");
loadHospitals();
