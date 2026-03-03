// ===== Button references =====
const findBtn = document.getElementById("findBtn");
const savedBtn = document.getElementById("savedBtn");
const clearBtn = document.getElementById("clearBtn");

// ===== Button listeners =====
findBtn.addEventListener("click", getLocation);
savedBtn.addEventListener("click", showSaved);
clearBtn.addEventListener("click", clearSaved);


// ===== Get User Location =====
function getLocation() {
  const cache = JSON.parse(localStorage.getItem("cachedLocation") || "{}");
  const now = Date.now();

  // Use cached location if less than 10 minutes old
  if (cache.timestamp && now - cache.timestamp < 10 * 60 * 1000) {
    useLocation(cache.lat, cache.lng);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;

      localStorage.setItem(
        "cachedLocation",
        JSON.stringify({ lat, lng, timestamp: now })
      );

      useLocation(lat, lng);
    },
    () => alert("Location access denied or unavailable.")
  );
}


// ===== Call Google Places API =====
function useLocation(lat, lng) {

  if (!window.google || !google.maps || !google.maps.places) {
    alert("Google Maps API not loaded yet. Refresh and try again.");
    return;
  }

  const dummyDiv = document.createElement("div");
  const service = new google.maps.places.PlacesService(dummyDiv);

  const request = {
    location: new google.maps.LatLng(lat, lng),
    radius: 1500,
    type: "cafe",
  };

service.nearbySearch(request, (results, status) => {
  console.log("Places status:", status, "results:", results?.length, results);

  if (status !== google.maps.places.PlacesServiceStatus.OK || !results) {
    alert("No cafes found. Status: " + status);
    return;
  }

  displayCards(results);
});
}


// ===== Display Swipe Cards =====
function displayCards(cafes) {
  const container = document.querySelector(".cards");
  container.innerHTML = "";

  cafes.forEach((cafe, i) => {
    const wrapper = document.createElement("div");
    wrapper.className = "swipe-wrapper";
    wrapper.style.zIndex = 200 - i;

    const card = document.createElement("div");
    card.className = "location-card";

    const imgUrl =
      cafe.photos && cafe.photos.length
        ? cafe.photos[0].getUrl({ maxWidth: 600 })
        : "https://via.placeholder.com/600x240?text=No+Image";

    const cafeData = {
      name: cafe.name,
      place_id: cafe.place_id,
      photo: imgUrl,
      rating: cafe.rating || "N/A",
    };

    card.innerHTML = `
      <img src="${imgUrl}" alt="${cafe.name}" />
      <h3>${cafe.name}</h3>
      <p>⭐️ Rating: ${cafe.rating || "N/A"}</p>
      <p><small>Swipe right to save 💖 | Swipe left to skip</small></p>
    `;

    wrapper.appendChild(card);
    container.appendChild(wrapper);

    const hammertime = new Hammer(wrapper);

    hammertime.on("swipeleft", () => {
      wrapper.style.transform = "translateX(-150%) rotate(-15deg)";
      wrapper.style.opacity = 0;
      setTimeout(() => wrapper.remove(), 120);
    });

    hammertime.on("swiperight", () => {
      saveCafe(JSON.stringify(cafeData));
      wrapper.style.transform = "translateX(150%) rotate(15deg)";
      wrapper.style.opacity = 0;
      setTimeout(() => wrapper.remove(), 120);
    });
  });
}


// ===== Save Cafe =====
function saveCafe(cafeJSON) {
  const cafe = JSON.parse(cafeJSON);
  let saved = JSON.parse(localStorage.getItem("savedCafes") || "[]");

  if (!saved.find((c) => c.place_id === cafe.place_id)) {
    saved.push(cafe);
    localStorage.setItem("savedCafes", JSON.stringify(saved));
    alert(`${cafe.name} saved!`);
  } else {
    alert(`${cafe.name} is already saved.`);
  }
}


// ===== Show Saved Cafes =====
function showSaved() {
  const container = document.querySelector(".cards");
  container.innerHTML = "";

  const saved = JSON.parse(localStorage.getItem("savedCafes") || "[]");

  if (saved.length === 0) {
    container.innerHTML = "<p>No saved cafes yet 😢</p>";
    return;
  }

  saved.forEach((cafe) => {
    const card = document.createElement("div");
    card.className = "location-card";
    card.style.height = "auto";

    card.innerHTML = `
      <img src="${cafe.photo}" alt="${cafe.name}" />
      <h3>${cafe.name}</h3>
      <p>⭐️ Rating: ${cafe.rating}</p>
    `;

    container.appendChild(card);
  });
}


// ===== Clear Saved =====
function clearSaved() {
  localStorage.removeItem("savedCafes");
  alert("Saved cafes cleared.");
}