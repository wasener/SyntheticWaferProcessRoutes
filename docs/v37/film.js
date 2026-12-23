(() => {
  const video = document.querySelector('#routeFilm');
  const zh = document.documentElement.lang.startsWith('zh');
  const rows = [...document.querySelectorAll('.station summary[data-time]')];
  const linked = document.querySelector('#linkPlay');
  const now = document.querySelector('#now');
  const notice = document.querySelector('#playNotice');
  const times = rows.map(el => Number(el.dataset.time));
  let origin, pending, previous;
  const label = el => el.firstChild.textContent.trim();
  const display = () => {
    const t = pending ?? video.currentTime;
    const i = t >= 11035/15 ? 150 : times.findLastIndex(time => t + 0.0001 >= time);
    if (previous === i) return;
    previous = i;
    now.textContent = i < 0 ? (zh ? '研究背景' : 'Research scope') :
      i === 150 ? (zh ? '資料、驗證與結果' : 'Data, validation and results') : label(rows[i]);
  };
  const seek = () => {
    if (pending == null || video.readyState === 0) return;
    video.currentTime = pending;
    pending = null;
  };
  video.addEventListener('loadedmetadata', seek);
  video.addEventListener('timeupdate', display);
  video.addEventListener('playing', () => notice.hidden = true);
  video.addEventListener('error', () => {
    notice.textContent = zh ? '影片載入失敗，請重新整理。' : 'Video could not load. Please refresh.';
    notice.hidden = false;
  });
  for (const track of video.textTracks) track.mode = track.language === (zh ? 'zh-TW' : 'en') ? 'showing' : 'disabled';
  rows.forEach((row,i) => {
    row.addEventListener('click', event => {
      if (row.parentElement.open && !event.target.closest('.stamp')) return;
      if (!linked.checked && !event.target.closest('.stamp')) return;
      if (row.parentElement.open) event.preventDefault();
      origin = row;
      pending = times[i];
      display();
      seek();
      video.play().catch(err => { if (err.name !== 'AbortError') notice.hidden = false; });
      video.scrollIntoView({block:'center',behavior:'instant'});
    });
  });
  document.querySelector('#backList').onclick = () => {
    video.pause();
    const target = origin && !origin.parentElement.hidden ? origin : document.querySelector('#search');
    target.scrollIntoView({block:'center',behavior:'instant'});
    target.focus({preventScroll:true});
  };
  const switcher = document.querySelector('.language-bar a');
  switcher.addEventListener('click', () => {
    if (video.currentTime > 0) switcher.hash = 't=' + video.currentTime.toFixed(3);
  });
  const match = location.hash.match(/^#t=([0-9.]+)$/);
  if (match && Number(match[1]) < 877.333) {
    pending = Number(match[1]);seek();
    video.scrollIntoView({block:'center'});
  }
  display();
})();
