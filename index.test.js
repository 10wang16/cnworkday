'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseDate, holidayName, nextHoliday, dayInfo, workdaysBetween, cnDate } = require('./index.js');

test('parseDate accepts YYYY-M-D and normalizes', () => {
  assert.equal(parseDate('2026-10-01'), '2026-10-01');
  assert.equal(parseDate('2026-1-5'), '2026-01-05');
  assert.throws(() => parseDate('2026/10/01'), /日期格式/);
  assert.throws(() => parseDate('2026-02-30'), /日期不存在/);
});

test('holidayName extracts Chinese name', () => {
  assert.equal(holidayName({ work: false, name: "New Year's Day,元旦,1" }), '元旦');
  assert.equal(holidayName({ work: false, name: 'Saturday' }), null);
  assert.equal(holidayName({ work: true, name: 'Tuesday' }), null);
});

test('dayInfo: normal workday, holiday, and 调休上班', () => {
  assert.equal(dayInfo('2026-12-22').status, 'work');
  const nat = dayInfo('2026-10-01');
  assert.equal(nat.status, 'off'); assert.equal(nat.holiday, '国庆节');
  const makeup = dayInfo('2026-10-10');
  assert.equal(makeup.status, 'work'); assert.equal(makeup.holiday, '调休上班');
});

test('nextHoliday from 2026-12-22 is 元旦 2027-01-01', () => {
  const h = nextHoliday('2026-12-22');
  assert.equal(h.name, '元旦'); assert.equal(h.start, '2027-01-01'); assert.equal(h.total, 3); assert.equal(h.daysUntil, 10);
});

test('workdaysBetween 2026-12-20..2026-12-31 = 9', () => {
  assert.equal(workdaysBetween('2026-12-20', '2026-12-31'), 9);
});

test('cnDate strips leading zero', () => { assert.equal(cnDate('2026-12-05'), '12月5日'); });
