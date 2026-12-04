if (window.mochiiDesktop) document.documentElement.dataset.desktop = 'true';
const date = document.getElementById('home-date');
if (date) { date.dateTime = new Date().toISOString(); date.textContent = new Intl.DateTimeFormat(undefined, { weekday:'short', month:'short', day:'numeric' }).format(new Date()); }
