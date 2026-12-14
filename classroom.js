// Local access adapter. Replace with server-owned access and session checks.
const classroom = {
  available() {
    return data.classroom.open === true;
  },
  label() {
    return data.classroom.name + " · " + data.venue;
  },
  login(id, code) {
    if (!this.available()) return "Classroom closed.";
    if (
      !code.trim() ||
      code.trim().toUpperCase() !== data.classroom.demoCode.toUpperCase()
    )
      return "Incorrect classroom code. Check with your coordinator.";
    sessionStorage.setItem("rush.individual.room", data.classroom.id);
    sessionStorage.setItem("rush.individual.id", id);
  },
  logout() {
    sessionStorage.removeItem("rush.individual.room");
    sessionStorage.removeItem("rush.individual.id");
  },
  session() {
    if (
      !this.available() ||
      sessionStorage.getItem("rush.individual.room") !== data.classroom.id
    ) {
      this.logout();
      return null;
    }
    return sessionStorage.getItem("rush.individual.id");
  },
  card() {
    return `<div class="roomPass ${this.available() ? "" : "offline"}">
 <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 27h28M7 27V5h18v22M7 5l12 4v20L7 27M15 18h.5"/></svg>
 <div><small>Classroom</small><b>${data.classroom.name}</b></div>
 <span><i></i>${this.available() ? "Login open" : "Login closed"}</span></div>`;
  },
};
