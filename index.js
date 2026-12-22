'use strict';
const cd = require('chinese-days');

const WEEK_CN = ['日', '一', '二', '三', '四', '五', '六'];

/** 'New Year\'s Day,元旦,1' -> '元旦'; 'Saturday' -> null */
function holidayName(detail) {
  if (detail.work || !detail.name) return null;
  const n = detail.name;
  if (/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)$/.test(n)) return null;
  return n.split(',')[1] || n.split(',')[0];
}

function weekdayCn(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return '周' + WEEK_CN[new Date(y, m - 1, d).getDay()];
}

function cnDate(dateStr) {
  const [, m, d] = dateStr.split('-');
  return `${Number(m)}月${Number(d)}日`;
}

function parseDate(s) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s).trim());
  if (!m) throw new Error(`日期格式不对：${s}（请用 2026-10-01 这种格式）`);
  const y = +m[1], mo = +m[2], d = +m[3];
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) throw new Error(`日期不存在：${s}`);
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function todayStr(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** Find the next holiday block strictly after `fromDateStr` (YYYY-MM-DD). Returns {name, start, end, daysUntil, total} or null. */
function nextHoliday(fromDateStr, limitDays = 400) {
  const from = new Date(fromDateStr + 'T00:00:00');
  let first = null, lastName = null, lastDate = null;
  for (let i = 1; i <= limitDays; i++) {
    const d = new Date(from); d.setDate(d.getDate() + i);
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const det = cd.getDayDetail(ds);
    const name = holidayName(det);
    if (name) {
      if (!first) { first = { name, start: ds, daysUntil: i }; lastName = name; lastDate = ds; }
      else if (name === lastName) lastDate = ds;
      else break;
    } else if (first) break;
  }
  if (!first) return null;
  const total = Math.round((new Date(lastDate) - new Date(first.start)) / 86400000) + 1;
  return { ...first, end: lastDate, total };
}

/** Describe one day. */
function dayInfo(dateStr) {
  const det = cd.getDayDetail(dateStr);
  const name = holidayName(det);
  const lunar = cd.getLunarDate(dateStr);
  let status, label = null;
  const weekend = [0, 6].includes(new Date(dateStr + 'T00:00:00').getDay());
  if (det.work && (weekend || holidayName(det))) { status = 'work'; label = '调休上班'; }
  else if (det.work) { status = 'work'; label = null; }
  else { status = 'off'; label = name || null; }
  return {
    date: dateStr, weekday: weekdayCn(dateStr), status, holiday: label,
    lunar: `${lunar.lunarMonCN}${lunar.lunarDayCN}`, zodiac: lunar.zodiac,
  };
}

/** Workdays (count) between two dates inclusive. */
function workdaysBetween(a, b) {
  return cd.getWorkdaysInRange(a, b).length;
}

module.exports = { parseDate, todayStr, holidayName, nextHoliday, dayInfo, workdaysBetween, cnDate };
