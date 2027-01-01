# Expense Tracker v2 (Firebase)

The same form as the lean Expense Tracker (v1, `..\expense tracker`), but it saves straight
to Firestore instead of Google Apps Script + Sheet1. Part of Finance v2: plan in
`..\Personal Finance\finance-v2-plan\PLAN.md` (phase 4).

Live: https://stefanoamato93-wq.github.io/expense-tracker-v2/ (sign in with Google).

## What changed vs v1

| | v1 (lean, v5) | v2 |
|---|---|---|
| Saves to | Apps Script → `Sheet1` | Firestore `users/{uid}/months` (cutover done; `sandbox` only in test mode) |
| Save time | 1–30 s (cold Apps Script) | instant; Firestore's offline cache sends it |
| Offline | hand-made outbox + backoff retries | built into Firestore (queued on the phone) |
| Edit / delete | row numbers, content matching, tombstones | by row id, instant, also offline |
| Extra columns (Type, Category 1…) | filled by sheet formulas | filled by the app on save (rules below) |
| Pick-lists | per device (`localStorage`) | shared: `meta/settings.listsj` (+ offline copy `et2-lists`) |
| Sign-in | none (public script URL) | Google, owner uid only (Firestore rules) |
| History | last 300 sheet rows | live listener on the last 3 months; "Older months" adds 3 |

Same as v1: roll pickers, category editor, Export categories, transfers write two rows
(mirror: other account, opposite value), and `resetForm()` scrolls back to the first roll
(`#rollAccountMinus`) after every save.

## Test mode (done: cutover is live)

Cutover is done: `meta/settings.cutover` is `true`, so every save goes to your real data
(`months`) and no banner shows. The code still supports test mode: if `cutover` were not
`true`, saves would go to `users/{uid}/sandbox/…` behind a yellow banner.

## Data model

One doc per month, `users/{uid}/<sandbox|months>/{YYYY-MM}`:
- `txj` — JSON string of the rows imported from the sheet (written only by sankey-v2).
- `tx.<id>` — one map field per row saved by this app. One field per row means a save or
  a delete is a single small write that also works offline.
- `del.<id>: true` — deleted ids (hides an imported row too).
- Rows shown = `txj` + `tx` − `del`. sankey-v2 `data.js` reads the same way.

A row (`Tx`): `d` date, `t` timestamp (`M/D/YYYY H:MM:SS`, as in Sheet1), `o` order,
`a` account, `v` value, `l` label, `dt` detail, `acdf` asset pick, plus the derived
`acd ac var liq av c3 ty c1 c2`. Transfers carry `pair` (the other row's id); the
primary row also has `pm: 1`. Ids are `a` + a random UUID (letters and digits only).

## Rules (the columns the sheet used to compute)

Learned from your real data in `months` (all imported sheet rows), rebuilt weekly or with
**Rebuild rules from your data**. Saved in `meta/settings.rulesj`.

| Column | Decided by |
|---|---|
| Asset class details | your Asset Class pick, on an account with several assets (DIRECTA, TRADE REPUBLIC, DEGIRO, OBJECTS), on an investment account (Variable) or where the account already holds that asset (v2.8); else the account's usual value. The cash side of a transfer (FINECO -> DIRECTA, VWCE) keeps CASH |
| Asset class, Variable, Available, Category 3 | the account AND the asset (v2.8, rules `aa`): DIRECTA + VWCE = Stocks, DIRECTA + EMERGENCY FUND = Emergency Fund, DIRECTA + CASH = Cash. An asset new to the account takes its usual values elsewhere (`as`); no asset = the account |
| Liquidity | the account, or account + label where they differ (e.g. FINECO TRANSFER = ILLIQUID) |
| Type, Category 2 | the label |
| Category 1 | label + detail (a new detail uses the label's usual value) |

Checked 25 Oct 2026: these rules reproduce 12,293 of 12,297 sheet rows. The 4 others are
old FINECO rows (RealEstate / TFR) kept as one-offs by decision: new non-cash income is
booked straight on the asset account (REALESTATE, TFR, PRIAMO), so no exception is needed.

A label or account the rules have never seen opens a small dialog once ("pick how it is
grouped"); the answer is saved in `meta/settings.ruleoverj` and always wins.

## v2.27 (12 Dec 2026): Asset Class Details only when it matters, line magnifier

- **Asset Class Details** shows on a transfer only when one side is an investment account (`needsAsset(a)`: an account with several assets in `RULES.multi`, a Variable account, or more than one asset already seen on it in `RULES.aa`). Cash <-> cash transfers (FINECO -> AMEX) no longer ask, and the asset is cleared so nothing stale is saved. Non-transfers: unchanged (only on an account with several assets).
- The account search boxes use a line magnifier (CSS background SVG on `.pk-find`) instead of the emoji in the placeholder.

## v2.37 (1 Jan 2027): "New account" box, for real

- Cause: the saved rules (`meta/settings.rulesj`) were old. The weekly rebuild waits for 20 s with no touch, which a quick entry on the phone never gives, so accounts used since then (SPLITWISE, REVOLUT) looked new. v2.35's 3-month gap fill did not cover accounts last used earlier.
- Fix: when a row has an account or label the rules do not know, the app first reads ALL past entries once (`rebuildRules()`, toast "Checking your past entries…"), saves the fresh rules, then submits. The box opens only if the name is really new (`RULES_FULL` / `RULES_BUSY`).
- `buildRules` no longer breaks on an asset name with `|` in it.

## v2.36 (1 Jan 2027): order the accounts by hand

- An **Order** link next to Account (−) opens the same sheet as the details' Edit, with ↑ / ↓ per account (no delete). Each move is saved at once in `EXTRA.aord` (synced in `meta/settings.extraj` like `dord`). Hand-ordered accounts come first, in your order; accounts you never placed follow by use. **Reset** goes back to the order by use. Used by `acctList()` for Account (−), Account (+) and the top-8 chips.

## v2.35 (1 Jan 2027): three bug fixes

- No false "New account" box: rules learned from the months on screen (last 3) fill the gaps in the weekly rules (`RECENT_RULES`, `mergeRules()`). Before, an account used since the last weekly rebuild (REVOLUT, SPLITWISE) asked for its details until the idle rebuild landed.
- Split on Holidays: both Transfer rows of each friend keep the trip detail (e.g. `Patagonia-Dec26`) instead of `T`. Other labels still use `T`.
- AMEX page: the value you type is saved, also for Lounge and Fast Track. Their fixed price (10 / 25 / 10) only fills an empty value box.

## v2.34 (30 Dec 2026): AMEX entries show the day

- AMEX history rows show the full date (`30 Dec 26`), not just the month (`dayName` in `amex.js`). Every row already stores `d` as YYYY-MM-DD.
- Rows with no known day use the 1st of the month (the seed list was always day 1).
- One-time fix `FIX_VER 2`: entries created on 30 Dec 2026 (by `o` timestamp) get `d = 2026-12-30`. Runs once in Firebase when the AMEX tab opens.

## v2.33 (29 Dec 2026): delete old details

- The **Order** link right of DETAILS is now **Edit**. The sheet keeps the up / down arrows and adds a red **✕** per detail: it deletes that detail from the picker at once.
- Deleted details sit under **Deleted** at the bottom of the sheet, each with **Restore**. Typing the same name again with **+ New** also brings it back.
- Delete only hides it from the picker: past entries keep their detail, and the sankey is not affected.
- Saved per label in `EXTRA.dhide` (`{LABEL: [DETAIL keys]}`) inside `meta/settings.extraj`, synced like `dord`. `detList(label)` leaves them out; `detList(label, false, true)` lists only them.
- Edit shows for any label with at least one detail (deleted ones count).

## v2.26 (12 Dec 2026): labels easier to tell apart and to remember

- **Fixed places.** Labels no longer move with recent use: Other and Income keep their all-time order, and the expenses follow a fixed order by family (`LFAM`). Details chips are also in a fixed order (all-time use, `stableSort`); the detail picked when you tap a label is still the most used recently (`detList(label, true)`). A hand order (Order sheet) still wins.
- **One ring colour per expense family** (icons stay white line icons): orange = Groceries, Food, Restaurants; light blue = Transportation, Car, Holidays; pink = Amusements, Presents, Offers; purple = Housing, Bills, Taxes; yellow = Wellbeing, Healthcare, Clothes, Objects; indigo = Work. Any other expense keeps the red ring. Other stays blue, Income green.
- **Details card** shows the picked label next to DETAILS (`#detFor`, its icon and name in the family colour), and the picked detail chip uses the same colour.

## v2.25 (10 Dec 2026): change the order of the details by hand

- For the rare case the order by use is wrong: pick a label, tap **Order** (right of DETAILS). A sheet lists that label's details with up / down arrows. Each move is saved at once; **Done** (or tapping outside) closes it, **Reset** goes back to the order by use.
- The first detail in the list is still the one picked when you tap the label.
- Saved per label in `EXTRA.dord` (`{LABEL: [DETAIL keys]}`) inside `meta/settings.extraj` (offline copy `et2-extra`), so phone and laptop share it. Details used later that are not in your order go after it, by use. `detList(label)` gives the ordered list (chips, default pick, Order sheet).
- The Order link hides when a label has fewer than 2 details.

## v2.24 (8 Dec 2026): + Other as wide as the other chips

- A `<select>` is as wide as its longest account name, so **+ Other** is now a chip-sized label (`.sp-addw`) with the real menu laid over it, invisible (`#spAddSel`, opacity 0). Tapping it still opens the phone's account list.

## v2.23 (8 Dec 2026): + Other in plain grey

- The **+ Other** menu now looks like an unpicked chip (grey fill, grey text, no blue dashed border), so it no longer seems selected.

## v2.22 (8 Dec 2026): Split, any pay-back account

- After the pay-back chips, a **+ Other** menu (`#spAddSel`, text only) lists every other account (not the card itself). Picking one adds it as a chip and turns it on; added accounts stay in the chip list on this phone (localStorage `et2-split-to-v1`, `splitAddAcct()`).

## v2.21 (8 Dec 2026): Split in whole euros

- No decimals: every Split part (Offers, Friends, per account, ÷k) is rounded to the nearest euro (`parseEur`, `fmtEur`); the total is whole, so "Me" is whole too. E.g. 143 ÷2 = Offers 72, Me 71.
- The summary line is shorter ("Me" instead of "My share", 13 px) and each "name amount €" stays on one line (no-break space before €, `.nb` nowrap), so € never wraps alone.

## v2.20 (8 Dec 2026): Split, more options

- The first row is now **Offers** (was "Marta"). Both rows (Offers, Friends) have the quick buttons **0 ÷2 ÷3 ÷k +**: `0` empties the row; `÷k` = k people share what the other row does not cover, I keep one share and this row gets the rest; `+` adds one person (÷5, ÷6 ... and applies it; `SPLIT.k`).
- **Different quotes:** a box can hold amounts added up, e.g. `35+45+12,5` (`parseEur()` sums them).
- **Friends on several accounts:** the "on" chips (Satispay, PayPal, Splitwise, Revolut, Cash) can be on together. With 2+ accounts an amount box shows per account (even split to start); the last account gets the rest. One Transfer pair is saved per account (`SPLIT.to` list, `SPLIT.amt`, `splitPerAcct()`). Accounts above the friends' part are refused.

## v2.18-v2.19 (8 Dec 2026): Date field and Split

v2.19: phone fit (small account icons in the Split box, two-line labels, no Today button).

- **Date** (`#fDate`, under the amount line): today by default, with a **Yesterday** button (v2.19: the Today button was dropped so the line fits a phone; after a save the date goes back to today). Any day can be picked, for a new entry and for an edit; an edit to another month moves the row (`moveRows`). The field gets a blue border when it is not today. `entryDate()`, `setEntryDate()`.
- **Split** (`#btnSplit`, expenses only; off for transfers, income and edits): the amount is the TOTAL paid on the card. The box asks for:
  - **Marta (Offers)**: her part, saved as an `OFFERS` / `Offers` row on the same account. `½` = half of what the friends do not cover.
  - **Friends pay back**: their part, saved as a Transfer from the card to the account they pay you back on (**Satispay** by default; Splitwise, Revolut, Cash), paired like any transfer. `÷2`..`÷5` = that many people in all: me (and Marta, if she has a part) get one share each, the friends the rest.
  - **My share** = total - Marta - friends, saved on the picked label and detail (no row if 0).
  The rows on the card always add up to the total, so the card balance in finance-sankey matches the statement. Cents are allowed in the parts. Parts above the total are refused. `SPLIT`, `splitParts()`, `drawSplit()`.
- Test: `py _verify_split.py` (not committed; reuses the fake store of `_verify_tracker.py`).
## v2.16 (8 Dec 2026): bigger keypad, account icons

- Keypad keys are bigger (13 px padding, 25 px digits, 21 px for C and ⌫), now that Submit sits on the amount line.
- Account chips (Account (-) and Account (+)) show a small white line icon before the name (`ACCT_ICONS`, `acctIcon()`):
  Amex Platinum = card + star, Amex = plain card, Amex Gold = card + crown, Fineco = bank, Trade Republic = line chart,
  Directa = bar chart, Degiro = pie, Satispay = phone, Edenred = voucher, Concur = receipt, Cash = banknote,
  Objects = box, Revolut = globe, Splitwise = two people, PayPal = wallet, Membership = badge, Trenitalia = train.
  v2.17 adds: Italo = train, Priamo = piggy bank, TFR = hourglass, Upwork = laptop, Credits = plus, Debts = minus,
  Unipol = shield, Allianz = shield + tick, TFR Taxes = taxes, Fidelity = coin stack, Aromi = fork and knife,
  Capgain = arrow up, Real Estate = house. Any other account gets the standard icon, a coin with € (`ACCT_STD`).

## v2.15 (4 Dec 2026): blue + green on top, red below

Two grids: the first row holds Other (blue: Transfer, Appreciation) and Income (green: Extra, Salary) side by side; Expenses (red) follow below a thin line, then `+ New`.

## v2.14 (4 Dec 2026): all labels in one grid

Other, Expenses and Income tiles now share one 5-column grid (no separate boxes, no dividers) to save space. The order stays Other, Expenses, Income, then `+ New`. Each tile keeps its group ring colour through its own class (`pk-tile oth` / `exp` / `inc`).

## v2.13 (4 Dec 2026): Submit next to the amount

v2.12 was still not enough on iPhone. Submit (`#btnSubmit`) now sits on the amount line, right of the sign and the number, above the usual chips and the keypad, so it is never near Safari's bottom bar. Cancel Edit shows under that line when editing. The separate Submit card is gone and the keypad is a bit lower again (6 px padding, 19 px digits).

## v2.12 (4 Dec 2026): shorter entry screen

On iPhone, with everything preset, Submit sat under Safari's bottom bar. The page is now shorter: smaller header, card padding and gaps, a lower keypad (8 px button padding, 20 px digits), smaller amount line and usual chips, a slimmer Submit. The page also has 90 px of empty space under the last card, so Submit can always scroll above the Safari bar.

## v2.11 (1 Dec 2026): group order and coloured rings

Label groups now come in this order: **Other** (Transfer, Appreciation; Transfer is the most used), **Expenses**, **Income**. No captions: each group is its own 5-column grid with a thin line between groups, and every icon sits in a small ring coloured by group (blue = Other, red = Expenses, green = Income; CSS classes `oth` / `exp` / `inc`). A picked tile fills its ring. Tiles are smaller (32 px ring, 17 px icon) so all labels fit at once. The `+ New` tile is last.

## v2.10 (1 Dec 2026): line icons, labels split by Expenses / Income / Other

Label tiles use simple white line icons (inline SVG in `ICONS`, no emoji): e.g. Transportation = train, Amusements = wine glass, Food = sandwich, Holidays = palm tree, Taxes = bank building. History rows show the same icon. The tiles are grouped under three headers: **Expenses**, **Income** (Salary, Extra, plus any label whose rows are mostly money in, worked out in `buildCatalog` as `CAT.inc`) and **Other** (Transfer, Appreciation). `labelKind(k)` gives the group. A saved picker order without `inc` is rebuilt once on open.

## v2.9 (27 Nov 2026): XEON

The Emergency Fund at DIRECTA is the ETF XEON. A pick of Emergency Fund on DIRECTA is saved as asset `XEON` (group Emergency Fund). Until the rules relearn from the renamed rows, DIRECTA + XEON uses the DIRECTA + EMERGENCY FUND rule; rules that know the old pair and not the new one are rebuilt on open. `XEON` is in the built-in asset list.

## v2.8 (27 Nov 2026): account and group rename, account + asset rules

Accounts and groups were renamed in the data (finance-sankey-v2 v3.40, Backup / Rename):
DIRECTASTOCKS / DIRECTAFUNDS -> **DIRECTA**, TRSTOCKS / TRADEREPUBLIC -> **TRADE REPUBLIC**,
REALESTATE -> **REAL ESTATE**, PENSIONFUND -> **PENSION FUND**, EMERGENCYFUND -> **EMERGENCY FUND**.
One account now holds several assets, told apart by Asset class details.
- Rules (`buildRules`, saved as `rulesj` v2): also per ACCOUNT + ASSET (`aa`), per ASSET (`as`),
  liquidity per account + asset + label (`aal`) and asset + label (`asl`). Rules without `aa` are
  rebuilt at once on open.
- Form: the Asset Class Details card shows for a transfer and for any entry on an account with
  several assets. On a transfer from such an account a second card, **Asset on Account (−), if
  different**, sets the asset the money leaves (`PICK.x2`, saved as that row's `acdf`). A transfer to
  the same account is allowed when the two assets differ (DIRECTA CASH -> DIRECTA VWCE); same account
  and same asset is refused. Editing a single old row on such an account keeps its own asset.
- Old names in a cached picker list (`et2-cat`) show under the new names and are saved under them
  (`REN_ACCT`, `REN_NAME`, `renA`, `renN`).
- Accounts and assets on the chips show in Title Case (`tcase`: "Trade Republic"); the data keeps upper case.
- Test: `SEED=<finance-backup_*.json> RENAME=1 py _verify_tracker.py` seeds the fake store from a
  Firestore backup with the rename applied, and checks DIRECTA + VWCE / CASH / EMERGENCY FUND,
  TRADE REPUBLIC + CASH, TRADE REPUBLIC cash -> VWCE, old names, Title Case.

## Files

- `index.html` — the app (copied from v1; the Apps Script sync engine is replaced).
- `store.js` — every Firebase call (auth gate, settings, month listener, writes). ES module,
  Firebase JS SDK 13.1.0 from gstatic, no build step.
- `firebase-config.js` — web config (not a secret; security is sign-in + rules). `authDomain` is
  `stefanoamato93-wq.github.io` since 25 Oct 2026: the sign-in helper is self-hosted on the root
  site (repo `stefanoamato93-wq.github.io`), so phone sign-in no longer fails with "missing initial state".
- `favicon.svg`, `icon-192/512/180.png`, `manifest.webmanifest` — blue € icon with a "2".
- `_verify_tracker.py` (not committed) — headless Edge check with a fake store seeded from
  the real sheet: rules parity, expense, transfer, edit, month move, delete, new-label dialog.

## AMEX page (v2.2, 7 Nov 2026)

Header button **AMEX**: is the AMEX Platinum worth its cost? Code in `amex.js`, data calls in `store.js`.
- **Benefits** = rows in `users/{uid}/amex/benefits` (`tx.<id>` / `del.<id>` like a month; row: `d` date,
  `v` €, `ds` description, `c` category, `k` Baseline|Lifestyle) + **membership points**, read live from
  `months`: INCOME rows on the `MEMBERSHIP` account (shown as "auto", Cash discount / Baseline).
- **Costs** = `CreditCardCosts` rows on the `AMEXPLATINUM` account in `months`, from Mar 2026.
- **Net** = benefits − costs, plus a by-month table with a running total.
- Filters: category (Cash discount, Value Equivalent, any new one) and kind (Baseline, Lifestyle); costs ignore these two.
  **Month** filter (v2.3): All or one month, newest first; it filters benefits AND costs, so Net is that month's net.
- Add: description, €, date, category, kind; usual descriptions as chips fill the form. ✕ deletes (with confirm).
- v2.28 (25 Dec 2026): **Chart legend chips are toggles** (Baseline / Lifestyle / Cost, tap to hide/show; at least one stays on;
  bar heights rescale to what is shown). **Edit**: the pencil on a manual entry loads it into the form, the button becomes
  "Save changes" (same id and order, `putAmex`), "Cancel edit" leaves edit mode; auto (membership points) rows are not editable.
  **Entries** list is hidden until "Show entries (N)" is tapped.
- v2.29: the number on the benefit bar = total of the visible parts (white for both, green Baseline only,
  orange Lifestyle only); the cost bar shows its number in red.
- v2.30: **Item filter** (`F.d` = description, e.g. Membership points): chip row "Item" (biggest total first) and
  tappable "By benefit" rows (tap again to clear). It filters recap, chart, by month and entries; costs never change.
  "Clear filters" resets all four. New order: recap (+ Add benefit jumps to the form), filters, chart, by month,
  by benefit, entries, add form last.
- v2.31: every filter (Item, Category, Kind, Month, By benefit rows) is multi-select: tap chips to add/remove,
  All clears that row. `F.*` are Sets.
- v2.32: the chart follows every filter (item, category, kind, month); costs follow the month filter.
- First open seeds Stefano's 84-row starting list (ids `seed001…`, €1,805) and sets `seeded: true`.

## Buttons

- **Export data (JSON backup)** downloads every month of the current collection.
- **Rebuild rules from your data** relearns the rules now.
- **Sign out** (under the buttons).
