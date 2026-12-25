(function () {
  var data = window.GAME_DATA || { years: [], games: [] };
  var tabsEl = document.getElementById("year-tabs");
  var gridEl = document.getElementById("game-grid");
  var emptyEl = document.getElementById("empty-state");
  var searchEl = document.getElementById("search");

  var modal = document.getElementById("modal");
  var modalYear = document.getElementById("modal-year");
  var modalTitle = document.getElementById("modal-title");
  var modalAuthor = document.getElementById("modal-author");
  var modalDesc = document.getElementById("modal-desc");
  var modalDownload = document.getElementById("modal-download");
  var modalGit = document.getElementById("modal-git");
  var modalVideo = document.getElementById("modal-video");
  var modalImg = document.getElementById("modal-img");
  var modalThumbs = document.getElementById("modal-thumbs");
  var modalPlaceholder = document.getElementById("modal-placeholder");

  var activeYear = data.years[0] || null;
  var query = "";

  function initials(title) {
    return (title || "?")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (w) { return w[0].toUpperCase(); })
      .join("");
  }

  function mediaUrl(game, rel) {
    return game.dir + "/" + rel;
  }

  function renderTabs() {
    tabsEl.innerHTML = "";
    data.years.forEach(function (year) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab" + (year === activeYear ? " active" : "");
      btn.textContent = year;
      btn.addEventListener("click", function () {
        activeYear = year;
        renderTabs();
        renderGrid();
      });
      tabsEl.appendChild(btn);
    });
  }

  function filteredGames() {
    var q = query.trim().toLowerCase();
    return data.games.filter(function (g) {
      if (activeYear && String(g.year) !== String(activeYear)) return false;
      if (!q) return true;
      var haystack = [g.title, g.author, g.description].join(" ").toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  function renderGrid() {
    gridEl.innerHTML = "";
    var games = filteredGames();
    emptyEl.hidden = games.length > 0;
    games.forEach(function (game, idx) {
      var side = idx % 2 === 0 ? "right" : "left";
      var card = document.createElement("button");
      card.type = "button";
      card.className = "card";

      if (game.images && game.images.length) {
        var img = document.createElement("img");
        img.className = "card-thumb";
        img.src = mediaUrl(game, game.images[0]);
        img.alt = "";
        img.loading = "lazy";
        img.addEventListener("error", function () {
          card.replaceChild(fallbackEl(game), img);
        });
        card.appendChild(img);
      } else {
        card.appendChild(fallbackEl(game));
      }

      var body = document.createElement("div");
      body.className = "card-body";

      var title = document.createElement("h3");
      title.className = "card-title";
      title.textContent = game.title || game.slug;

      var author = document.createElement("p");
      author.className = "card-author";
      author.textContent = game.author || "";

      var desc = document.createElement("p");
      desc.className = "card-desc";
      desc.textContent = game.description || "";

      body.appendChild(title);
      body.appendChild(author);
      body.appendChild(desc);
      card.appendChild(body);

      card.addEventListener("click", function () { openModal(game); });
      card.addEventListener("mouseenter", function () {
        card.dispatchEvent(new CustomEvent("world:hover", { detail: { el: card, side: side }, bubbles: true }));
      });
      card.addEventListener("mouseleave", function () {
        card.dispatchEvent(new CustomEvent("world:hover", { detail: null, bubbles: true }));
      });
      gridEl.appendChild(card);
    });
    document.dispatchEvent(new CustomEvent("world:invalidate"));
  }

  function fallbackEl(game) {
    var div = document.createElement("div");
    div.className = "card-fallback";
    div.textContent = initials(game.title || game.slug);
    return div;
  }

  function youtubeId(url) {
    if (!url) return null;
    var patterns = [
      /youtube\.com\/watch\?v=([\w-]{6,})/,
      /youtu\.be\/([\w-]{6,})/,
      /youtube\.com\/embed\/([\w-]{6,})/,
      /youtube\.com\/shorts\/([\w-]{6,})/
    ];
    for (var i = 0; i < patterns.length; i++) {
      var m = url.match(patterns[i]);
      if (m) return m[1];
    }
    return null;
  }

  function openModal(game) {
    modalYear.textContent = game.year || "";
    modalTitle.textContent = game.title || game.slug;
    modalAuthor.textContent = game.author || "";
    modalDesc.textContent = game.description || "";

    if (game.download) {
      modalDownload.hidden = false;
      modalDownload.href = game.download;
    } else {
      modalDownload.hidden = true;
      modalDownload.removeAttribute("href");
    }

    if (game.git) {
      modalGit.hidden = false;
      modalGit.href = game.git;
    } else {
      modalGit.hidden = true;
      modalGit.removeAttribute("href");
    }

    modalVideo.innerHTML = "";
    var vid = youtubeId(game.youtube);
    if (vid) {
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube.com/embed/" + vid;
      iframe.title = game.title + " — video";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      modalVideo.appendChild(iframe);
      modalVideo.hidden = false;
    } else {
      modalVideo.hidden = true;
    }

    modalThumbs.innerHTML = "";
    if (game.images && game.images.length) {
      var first = mediaUrl(game, game.images[0]);
      modalImg.src = first;
      modalImg.hidden = false;
      modalPlaceholder.hidden = true;
      game.images.forEach(function (rel, idx) {
        var t = document.createElement("img");
        t.src = mediaUrl(game, rel);
        t.alt = "";
        t.loading = "lazy";
        if (idx === 0) t.className = "active";
        t.addEventListener("click", function () {
          modalImg.src = mediaUrl(game, rel);
          var all = modalThumbs.querySelectorAll("img");
          for (var i = 0; i < all.length; i++) all[i].classList.remove("active");
          t.classList.add("active");
        });
        modalThumbs.appendChild(t);
      });
    } else {
      modalImg.hidden = true;
      modalPlaceholder.hidden = false;
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.hidden = true;
    modalVideo.innerHTML = "";
    document.body.style.overflow = "";
  }

  modal.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-close")) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  searchEl.addEventListener("input", function () {
    query = searchEl.value;
    renderGrid();
  });

  var copyBtn = document.getElementById("copy-repo");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var cmd = "git clone https://github.com/jesusmayor/UPMGameJams.git";
      if (navigator.clipboard) navigator.clipboard.writeText(cmd);
      copyBtn.textContent = "Copied";
      setTimeout(function () { copyBtn.textContent = "Copy"; }, 1500);
    });
  }

  renderTabs();
  renderGrid();
})();