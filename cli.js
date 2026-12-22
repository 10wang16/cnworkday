#!/usr/bin/env node
'use strict';
const { parseDate, todayStr, nextHoliday, dayInfo, workdaysBetween, cnDate } = require('./index.js');

const HELP = `
cnworkday  中国工作日 / 节假日查询

用法:
  cnworkday                      今天是不是工作日
  cnworkday 2026-10-01           查某一天
  cnworkday next                 下一个假期是哪天
  cnworkday between 12-20 12-31  两段日期之间有几个工作日
  cnworkday --help               显示帮助

数据来源 chinese-days（含法定节假日与调休），覆盖 2004–2027 年。
`;

function printDay(ds) {
  const d = dayInfo(ds);
  const lunar = `农历${d.lunar}`;
  if (d.status === 'work' && d.holiday === '调休上班') {
    console.log(`${cnDate(ds)} ${d.weekday}  调休上班  (${lunar})`);
  } else if (d.status === 'work') {
    console.log(`${cnDate(ds)} ${d.weekday}  工作日  (${lunar})`);
  } else {
    console.log(`${cnDate(ds)} ${d.weekday}  放假 · ${d.holiday}  (${lunar})`);
  }
}

function printNext(from) {
  const h = nextHoliday(from);
  if (!h) { console.log('未来一年内没有查到法定假期（数据可能未更新）。'); return 1; }
  const range = h.start === h.end ? cnDate(h.start) : `${cnDate(h.start)}–${cnDate(h.end)}`;
  const when = h.daysUntil === 1 ? '明天' : `${h.daysUntil} 天后`;
  console.log(`下一个假期：${h.name}  ${range}（共 ${h.total} 天，${when}）`);
  const back = dayInfo(h.end).date; // day after last holiday
  const d = new Date(h.end + 'T00:00:00'); d.setDate(d.getDate() + 1);
  const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const info = dayInfo(ds);
  console.log(`返工日：${cnDate(ds)} ${info.weekday}${info.holiday === '调休上班' ? '（调休上班）' : ''}`);
  return 0;
}

function resolveShort(s, year) {
  const m = /^(\d{1,2})-(\d{1,2})$/.exec(s);
  return m ? parseDate(`${year}-${m[1]}-${m[2]}`) : parseDate(s);
}

(function main() {
  const args = process.argv.slice(2);
  if (!args.length || args[0] === 'today') { printDay(todayStr()); return; }
  if (['-h', '--help', 'help'].includes(args[0])) { console.log(HELP.trim()); return; }
  if (args[0] === 'next') { process.exitCode = printNext(args[1] ? parseDate(args[1]) : todayStr()); return; }
  if (args[0] === 'between') {
    if (args.length < 3) { console.error('用法: cnworkday between <开始> <结束>，例如 between 12-20 12-31'); process.exitCode = 1; return; }
    const y = new Date().getFullYear();
    const a = resolveShort(args[1], y), b = resolveShort(args[2], y);
    if (a > b) { console.error('开始日期不能晚于结束日期'); process.exitCode = 1; return; }
    const n = workdaysBetween(a, b);
    console.log(`${cnDate(a)} 到 ${cnDate(b)} 之间有 ${n} 个工作日`);
    return;
  }
  try { printDay(parseDate(args[0])); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
})();
