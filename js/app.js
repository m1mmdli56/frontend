const endpoint = "http://localhost:3000/users";
const container = document.getElementById("users");
const searchInput = document.getElementById("search");
const filterSelect = document.getElementById("filter");

let usersData = [];

// İstifadəçiləri serverdən çək
async function loadUsers() {
  try {
    const response = await fetch(endpoint);
    if (!response.ok) throw new Error(`Xəta statusu: ${response.status}`);
    const users = await response.json();

    if (!Array.isArray(users)) throw new Error("Gözlənilməyən JSON formatı");

    usersData = users;
    renderUsers(users);
  } catch (error) {
    console.error("Sorğu zamanı xəta:", error);
    container.innerHTML = `<p style="color:tomato;">Xəta: ${error.message}</p>`;
  }
}

// İstifadəçiləri göstər
function renderUsers(list) {
  if (!list.length) {
    container.innerHTML = `<p style="color:var(--muted);text-align:center;">İstifadəçi tapılmadı</p>`;
    return;
  }

  const output = list
    .map((user) => {
      const name =
        user.fullName ||
        `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
        "Naməlum istifadəçi";

      const initials = name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      return `
      <div class="card">
        <div class="card-head">
          <div class="avatar">${initials}</div>
          <div>
            <h3 class="name">${name}</h3>
            <p class="meta">${user.email || "Email yoxdur"}</p>
          </div>
        </div>
        <div class="row">
          <span class="pill">Yaş: ${user.age ?? "N/A"}</span>
          <a href="#" class="pill" style="color:var(--accent);text-decoration:none;">Profilə bax</a>
        </div>
      </div>
    `;
    })
    .join("");

  container.innerHTML = output;
}

// Axtarış və filtr funksiyaları
function filterUsers() {
  const searchTerm = searchInput.value.toLowerCase();
  const filterValue = filterSelect.value;

  let filtered = usersData.filter((u) => {
    const name = (
      u.fullName || `${u.firstName || ""} ${u.lastName || ""}`
    ).toLowerCase();
    const matchSearch = name.includes(searchTerm);
    const matchFilter =
      filterValue === "all" ||
      (filterValue === "young" && u.age < 30) ||
      (filterValue === "adult" && u.age >= 30);
    return matchSearch && matchFilter;
  });

  renderUsers(filtered);
}

// Hadisələr
searchInput.addEventListener("input", filterUsers);
filterSelect.addEventListener("change", filterUsers);

// Yükləmə
loadUsers();
