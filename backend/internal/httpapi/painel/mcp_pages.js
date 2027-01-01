// Instants are kept in UTC and shown in the zone of who reads them.
for (const el of document.querySelectorAll('time[datetime]')) {
  el.textContent = new Date(el.dateTime).toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'});
}
