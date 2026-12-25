(function () {
  var REPO = "jesusmayor/UPMGameJams";
  var MARKER = "<!-- upmgamejams-submission -->";

  var form = document.getElementById("submit-form");
  var titleEl = document.getElementById("f-title");
  var authorEl = document.getElementById("f-author");
  var yearEl = document.getElementById("f-year");
  var descEl = document.getElementById("f-desc");
  var youtubeEl = document.getElementById("f-youtube");
  var downloadEl = document.getElementById("f-download");
  var gitEl = document.getElementById("f-git");
  var previewEl = document.getElementById("preview-body");

  var years = (window.GAME_DATA && window.GAME_DATA.years) || [];
  if (!years.length) years = [String(new Date().getFullYear())];
  years.forEach(function (y) {
    var opt = document.createElement("option");
    opt.value = y;
    opt.textContent = y;
    yearEl.appendChild(opt);
  });
  yearEl.value = years[0];

  function payload() {
    return {
      title: titleEl.value.trim(),
      author: authorEl.value.trim(),
      year: yearEl.value,
      description: descEl.value.trim(),
      youtube: youtubeEl.value.trim(),
      download: downloadEl.value.trim(),
      git: gitEl.value.trim()
    };
  }

  function issueBody(p) {
    return (
      MARKER +
      "\n\n```json\n" +
      JSON.stringify(p, null, 2) +
      "\n```\n\nDrag & drop your screenshots into this issue, then press “Submit new issue”."
    );
  }

  function updatePreview() {
    var p = payload();
    if (!p.title || !p.author) {
      previewEl.textContent = "(fill in title and author to preview)";
      return;
    }
    previewEl.textContent = issueBody(p);
  }

  [titleEl, authorEl, yearEl, descEl, youtubeEl, downloadEl, gitEl].forEach(function (el) {
    el.addEventListener("input", updatePreview);
    el.addEventListener("change", updatePreview);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var p = payload();
    if (!p.title || !p.author) return;
    var url =
      "https://github.com/" +
      REPO +
      "/issues/new?title=" +
      encodeURIComponent("[" + p.year + "] " + p.title) +
      "&body=" +
      encodeURIComponent(issueBody(p));
    window.open(url, "_blank", "noopener");
  });

  updatePreview();
})();