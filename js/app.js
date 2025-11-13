const endpoint = "http://localhost:3000/users";
const container = document.getElementById("users");
const searchInput = document.getElementById("search");
const filterSelect = document.getElementById("filter");
const addBtn = document.getElementById("addUser");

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
      <div class="card" data-id="${user.id}">
        <div class="card-head">
          <div class="avatar">${initials}</div>
          <div>
            <h3 class="name">${name}</h3>
            <p class="meta">${user.email || "Email yoxdur"}</p>
            <p class="meta">Şəhər: ${user.city || "Naməlum"}</p>
          </div>
        </div>

        <div class="row">
          <span class="pill">Yaş: ${user.age ?? "N/A"}</span>
        </div>

        <div class="actions">
          <a href="#" class="accent">Profilə bax</a>
          <button class="edit-btn">Edit</button>
          <button class="delete-btn">Delete</button>
        </div>
      </div>
      `;
    })
    .join("");

  container.innerHTML = output;

  document.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", handleEdit);
  });

  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", handleDelete);
  });
}

// Yeni istifadəçi əlavə et
async function handleAdd() {
  const fullName = prompt("İstifadəçinin adı və soyadı:");
  const email = prompt("Email ünvanı:");
  const age = prompt("Yaş:");
  const city = prompt("Şəhər:");

  if (!fullName || !email || !age || !city) {
    alert("Bütün sahələri doldurmaq lazımdır!");
    return;
  }

  const newUser = {
    fullName: fullName.trim(),
    email: email.trim(),
    age: parseInt(age, 10),
    city: city.trim(),
  };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    });

    if (!response.ok) throw new Error("Əlavə etmə zamanı xəta baş verdi");

    const createdUser = await response.json();
    usersData.push(createdUser);
    renderUsers(usersData);
  } catch (error) {
    alert("Xəta: " + error.message);
  }
}

// İstifadəçini sil
async function handleDelete(e) {
  const card = e.target.closest(".card");
  const id = card.dataset.id;

  Swal.fire({
    title: "Əminsən?",
    text: "Bu istifadəçi silinəcək və geri qaytarmaq mümkün olmayacaq!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Bəli, sil!",
    cancelButtonText: "Xeyr, ləğv et",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const response = await fetch(`${endpoint}/${id}`, {
          method: "DELETE",
        });

        if (!response.ok)
          throw new Error("Serverdə silmə zamanı xəta baş verdi");

        // Lokal massivdən sil
        usersData = usersData.filter((u) => u.id != id);

        // Yenidən render et
        renderUsers(usersData);

        Swal.fire({
          title: "Silindi!",
          text: "İstifadəçi uğurla silindi.",
          icon: "success",
        });
      } catch (error) {
        Swal.fire({
          title: "Xəta!",
          text: error.message,
          icon: "error",
        });
      }
    }
  });
}

// İstifadəçini redaktə et
async function handleEdit(e) {
  const card = e.target.closest(".card");
  const id = card.dataset.id;
  const user = usersData.find((u) => u.id == id);

  const newName = prompt("Yeni ad və soyad:", user.fullName || "");
  const newEmail = prompt("Yeni email:", user.email || "");
  const newAge = prompt("Yeni yaş:", user.age || "");
  const newCity = prompt("Yeni şəhər:", user.city || "");

  if (!newName || !newEmail || !newAge || !newCity) {
    alert("Bütün sahələri doldurmaq lazımdır!");
    return;
  }

  const updatedUser = {
    ...user,
    fullName: newName.trim(),
    email: newEmail.trim(),
    age: parseInt(newAge, 10),
    city: newCity.trim(),
  };

  try {
    const response = await fetch(`${endpoint}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedUser),
    });

    if (!response.ok) throw new Error("Yeniləmə zamanı xəta baş verdi");

    usersData = usersData.map((u) => (u.id == id ? updatedUser : u));
    renderUsers(usersData);
  } catch (error) {
    alert("Xəta: " + error.message);
  }
}

// Axtarış və filtr funksiyaları
function filterUsers() {
  const searchTerm = searchInput.value.toLowerCase();
  const filterValue = filterSelect.value;

  let filtered = usersData.filter((u) => {
    const name = (
      u.fullName || `${u.firstName || ""} ${u.lastName || ""}`
    ).toLowerCase();
    const matchSearch =
      name.includes(searchTerm) ||
      (u.city || "").toLowerCase().includes(searchTerm);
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
addBtn.addEventListener("click", handleAdd);

// Yükləmə
loadUsers();
