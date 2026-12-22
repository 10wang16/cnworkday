# cnworkday

中国工作日 / 节假日查询命令行。今天上不上班、下个假期是哪天、两段日期之间有几个工作日——一行搞定。

```
$ npx cnworkday
12月22日 周二  工作日  (农历冬月十四)

$ npx cnworkday next
下一个假期：元旦  1月1日–1月3日（共 3 天，10 天后）
返工日：1月4日 周一

$ npx cnworkday 2026-10-10
10月10日 周六  调休上班  (农历八月三十)

$ npx cnworkday between 12-20 12-31
12月20日 到 12月31日 之间有 9 个工作日
```

## 为什么做这个

`chinese-days` 是最全的中国节假日数据包（每月 4 万次下载），但它只能写代码调用。
这个工具把常用查询做成命令行：不用写代码、不用配置，装上就能用。

## 安装

```
npm i -g cnworkday
```

或临时运行（不安装）：

```
npx cnworkday next
```

## 用法

| 命令 | 作用 |
|---|---|
| `cnworkday` / `cnworkday today` | 今天是工作日还是放假 |
| `cnworkday 2026-10-01` | 查某一天（支持 `2026-1-5` 简写） |
| `cnworkday next` | 下一个法定假期是哪天、放几天、哪天返工 |
| `cnworkday between 12-20 12-31` | 两段日期之间有几个工作日（含调休） |
| `cnworkday --help` | 帮助 |

退出码：正常为 0；参数错误为 1。适合在脚本里判断：

```
cnworkday 2026-10-01 | grep -q 放假 && echo "别去办事"
```

## 数据来源与范围

- 数据：[chinese-days](https://github.com/vsme/chinese-days)，含国务院法定节假日与调休安排。
- 覆盖年份：2004–2027。超出范围会按普通周末处理，请自行核对。

## 作为库使用

```js
const { dayInfo, nextHoliday, workdaysBetween } = require('cnworkday');
dayInfo('2026-10-10');        // { date, weekday:'周六', status:'work', holiday:'调休上班', lunar, zodiac }
nextHoliday('2026-12-22');    // { name:'元旦', start:'2027-01-01', end:'2027-01-03', total:3, daysUntil:10 }
workdaysBetween('2026-12-20', '2026-12-31'); // 9
```

## License

MIT
