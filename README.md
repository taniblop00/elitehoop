# EliteHooper — תבנית Shopify פרימיום

תבנית Shopify Online Store 2.0 מלאה לחנות ציוד כדורסל **EliteHooper**.  
בעברית מלאה, RTL מלא, ניתן לעריכה מה-Theme Editor ללא נגיעה בקוד.

---

## התקנה בחנות Shopify קיימת

### אפשרות א — העלאת ZIP (מומלץ)
1. עבור אל **Admin → Online Store → Themes**
2. לחץ **Add theme → Upload zip file**
3. בחר את קובץ `elitehooper-theme.zip`
4. לחץ **Publish** לאחר העלאה

### אפשרות ב — Shopify CLI (למפתחים)
```bash
# התקן Shopify CLI אם אין
npm install -g @shopify/cli @shopify/theme

# העלה לחנות
shopify theme push --store=YOUR-STORE.myshopify.com --path="./elite hoppet"
```

---

## הגדרות Theme Editor

פתח את **Online Store → Customize** כדי לערוך:

| הגדרה | מיקום |
|---|---|
| צבעים, פונטים, לוגו | Theme Settings → Colors / Typography / Logo |
| טקסט פס הודעה עליון | Theme Settings → Announcement Bar |
| תאריך סיום טיימר מבצע | Theme Settings → Urgency Banner → תאריך סיום |
| מספר ספורטאים ב-Trust Bar | Theme Settings → Trust Bar |
| פופאפ ניוזלטר (הפעלה/כיבוי) | Theme Settings → Newsletter Popup |
| לינקים רשתות חברתיות | Theme Settings → Social Media |
| כפתור Hero — טקסט + קישור | Section "Hero" |
| המלצות לקוחות | Section "המלצות" → הוסף/ערוך בלוקים |
| גריד אינסטגרם | Section "גריד אינסטגרם" → הוסף תמונות |

---

## קולקציות — צור בחנות לפני הפעלה

כדי ששורות המוצרים יופיעו, צור את הקולקציות הבאות בחנות:

| Handle (מזהה) | שם | תיאור |
|---|---|---|
| `compression-tops` | קומפרשן עליון | חולצות ושרוולים |
| `compression-bottoms` | קומפרשן תחתון | טייטסים ומכנסיים |
| `basketball-shoes` | נעלי כדורסל | כל הנעליים |
| `accessories` | אביזרים | גרביים, תיקים, ציוד אימון |
| `new-arrivals` | חדש בחנות | מוצרים חדשים |
| `sale` | מבצע | מוצרים בהנחה |

---

## אפליקציות חיצוניות מומלצות

| אפליקציה | מטרה | מחיר |
|---|---|---|
| **Judge.me Product Reviews** | ביקורות מוצר עם כוכבים | חינם + |
| **Klaviyo / Omnisend** | אוטומציית אימייל, עגלה נטושה | מחיר חודשי |
| **17Track / ParcelPanel** | מעקב משלוחים ללקוח | חינם + |
| **Loox** | ביקורות עם תמונות | תשלום |
| **DSers / AutoDS** | דרופשיפינג — ייבוא מוצרים מ-AliExpress | חינם + |
| **Recart** | פופאפ + Messenger/SMS לעגלה נטושה | תשלום |
| **Vitals** | חבילת כלים שיווקיים (אורניות, ספירה, עוד) | תשלום |

---

## TODO — מה צריך להחליף לפני השקה

### תמונות (גבוהה!)
- [ ] **Hero Section** — הוסף תמונת רקע מהספריה (שחקן כדורסל בפעולה)
  - נתיב: Admin → Customize → Section "Hero" → תמונת רקע
  - שאילתת Unsplash: `basketball player jumping dark court`
- [ ] **Story Banner** — תמונת מותג (ספורטאי/אימון)
  - Admin → Customize → Section "באנר סיפור מותג" → תמונה
- [ ] **Newsletter Popup** — תמונת פופאפ
  - Admin → Theme Settings → Newsletter Popup → תמונת פופאפ
- [ ] **Mega Menu Promo Image** — תמונה לכל תפריט ראשי
  - קובץ: `snippets/mega-menu.liquid` → שורה עם TODO
- [ ] **Instagram UGC Grid** — הוסף 6 תמונות מאינסטגרם שלך
  - Admin → Customize → Section "גריד אינסטגרם"

### מידע עסקי
- [ ] **לוגו** — העלה ב-Admin → Theme Settings → Logo
- [ ] **לינקי רשתות חברתיות** — Admin → Theme Settings → Social Media
- [ ] **מדיניות החזרות / פרטיות / תנאי שימוש** — Admin → Settings → Policies
- [ ] **תאריך סיום טיימר** — Admin → Theme Settings → Urgency Banner
- [ ] **תפריט ראשי** — Admin → Online Store → Navigation → Main menu

### מוצרים
- [ ] **הוסף מוצרים** עם תמונות, מחירים, מלאי, ומשתנים (מידה, צבע)
- [ ] **הוסף קולקציות** לפי הטבלה לעיל ושייך מוצרים
- [ ] **תמונת קולקציה** לכל קולקציה (תוצג בעמוד הקולקציה)

---

## עריכת טקסטים ותרגומים

כל הטקסטים נמצאים בקובץ `locales/he.default.json`.  
ניתן לערוך ישירות:
**Admin → Online Store → Themes → Actions → Edit languages → עברית**

---

## מבנה קבצים

```
/layout       → theme.liquid (HTML shell)
/templates    → JSON templates לכל עמוד
/sections     → כל הסקשנים (ניתן לגרור ב-Theme Editor)
/snippets     → קומפוננטים קטנים (product-card, icons, drawers)
/assets       → theme.css + theme.js
/locales      → he.default.json (כל הטקסטים בעברית)
/config       → settings_schema.json + settings_data.json
```

---

*EliteHooper Theme v1.0.0 — Built with ❤️ for basketball players*
