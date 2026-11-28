(() => {
  const link = document.getElementById('personal-planner');
  function updateShortcut() {
    let enabled = location.hash === '#my-workspace';
    try {
      if (enabled) localStorage.setItem('portfolio-planner-shortcut', '1');
      enabled ||= localStorage.getItem('portfolio-planner-shortcut') === '1';
    } catch {}
    link.style.display = enabled ? 'inline-flex' : 'none';
    if (location.hash === '#my-workspace') link.focus();
  }
  updateShortcut();
  window.addEventListener('hashchange', updateShortcut);
})();
