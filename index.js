$(document).ready(function () {
  let notes = JSON.parse(localStorage.getItem('taskDB')) || [];
  const taskModal = new bootstrap.Modal(document.getElementById('taskModal'));

  function updateOverview() {
    $("#countTotal").text(notes.length);
    $("#countActive").text(notes.filter(n => !n.done).length);
    $("#countDone").text(notes.filter(n => n.done).length);
  }

  function render(filter = "all", search = "") {
    const container = $("#notesWrapper");
    container.empty();

    const filtered = notes.filter(n => {
      const matchFilter = (filter === "all") || 
                         (filter === "favorites" && n.fav) || 
                         (filter === "completed" && n.done);
      const matchSearch = n.text.toLowerCase().includes(search.toLowerCase());
      return matchFilter && matchSearch;
    });

    if (filtered.length === 0) {
      container.append(`<div class="col-12 text-center py-5 text-muted">No tasks found</div>`);
      return;
    }

    filtered.forEach((note) => {
      const card = `
        <div class="col-12 col-md-6 col-xl-4">
          <div class="note-card card h-100 shadow-sm border-0 p-4" style="opacity: ${note.done ? '0.7' : '1'}">
            <div class="d-flex justify-content-between mb-3">
              <span class="priority-badge badge-${note.priority}">${note.priority}</span>
              <button class="btn btn-link p-0 text-decoration-none fav-btn ${note.fav ? 'text-warning' : 'text-muted'}" data-id="${note.id}">
                <i class="bi bi-star${note.fav ? '-fill' : ''}"></i>
              </button>
            </div>
            <p class="mb-4 fs-6 fw-medium ${note.done ? 'text-decoration-line-through text-muted' : ''}">${note.text}</p>
            <div class="d-flex gap-2 justify-content-end border-top pt-3" data-id="${note.id}">
              <button class="btn btn-light rounded-3 done-btn ${note.done ? 'text-success' : ''}">
                <i class="bi bi-check-circle-fill"></i>
              </button>
              <button class="btn btn-light rounded-3 del-btn text-danger">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>
        </div>
      `;
      container.append(card);
    });

    localStorage.setItem('taskDB', JSON.stringify(notes));
    updateOverview();
  }

  // Event Listeners
  $("#openModal, #openModalMobile").click(() => taskModal.show());

  $("#saveTask").click(function() {
    const text = $("#taskInput").val().trim();
    const priority = $('input[name="priority"]:checked').val();
    if (text) {
      notes.push({ id: Date.now(), text, priority, fav: false, done: false });
      $("#taskInput").val("");
      taskModal.hide();
      render($(".nav-link.active").data("filter"));
    }
  });

  $("#notesWrapper").on("click", ".del-btn", function() {
    const id = $(this).parent().data("id");
    Swal.fire({
      title: 'Delete Task?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444'
    }).then((res) => { if(res.isConfirmed) { notes = notes.filter(n => n.id !== id); render(); }});
  });

  $("#notesWrapper").on("click", ".fav-btn, .done-btn", function() {
    const id = $(this).closest('[data-id]').data("id");
    const note = notes.find(n => n.id === id);
    if ($(this).hasClass('fav-btn')) note.fav = !note.fav;
    else note.done = !note.done;
    render($(".nav-link.active").data("filter"));
  });

  $(".nav-link").click(function() {
    $(".nav-link").removeClass("active");
    $(this).addClass("active");
    $("#sectionTitle").text($(this).text().trim());
    render($(this).data("filter"));
  });

  $("#taskSearch").on("input", function() {
    render($(".nav-link.active").data("filter"), $(this).val());
  });

  $("#headerDate").text(new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' }));
  render();
});