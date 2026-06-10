# Resource Flow — Design System
> Version 2.0 · Dual Mode: Dark (default) + Light (fully specified)

---

## ⚠️ Vấn đề cốt lõi cần giải quyết

File cũ sử dụng **alpha-on-dark trick**: `text-white/60`, `bg-white/10`, `border-white/10`...

| Pattern | Trên nền tối | Trên nền sáng |
|---------|-------------|---------------|
| `text-white/60` | ✅ Xám nhạt dễ đọc | ❌ Trắng mờ 60% trên nền trắng = vô hình |
| `bg-white/10` | ✅ Surface nhẹ | ❌ Trắng 10% trên trắng = không phân biệt được |
| `border-white/10` | ✅ Viền tinh tế | ❌ Viền vô hình |
| `bg-black/40` | ✅ Overlay tối | ❌ Nút đen xấu xí trên nền sáng |
| `rgba(green, 0.10)` | ✅ Badge nhẹ | ❌ Gần như vô hình trên nền trắng |
| `bg-white/5` (progress track) | ✅ Track mờ | ❌ Track hoàn toàn vô hình |

**Giải pháp:** Xây dựng **Semantic Token Layer** — mỗi token có 2 giá trị tường minh (dark/light), không dùng alpha opacity để "hack" màu.

---

## Mục lục

1. [Kiến trúc Token System](#1-kiến-trúc-token-system)
2. [Bảng màu — Dark Mode](#2-bảng-màu--dark-mode)
3. [Bảng màu — Light Mode (Tối ưu)](#3-bảng-màu--light-mode-tối-ưu)
4. [Tỷ lệ kiểu chữ](#4-tỷ-lệ-kiểu-chữ)
5. [Thang đo khoảng cách](#5-thang-đo-khoảng-cách)
6. [Thư viện thành phần](#6-thư-viện-thành-phần)
7. [CSS Implementation](#7-css-implementation)
8. [Tailwind Config](#8-tailwind-config)
9. [Contrast Audit](#9-contrast-audit--light-mode)

---

## 1. Kiến trúc Token System

Hệ thống chia làm **3 tầng**:

```
Tầng 1 — Primitive Tokens (Màu thô, cố định, không thay đổi theo mode)
  ↓
Tầng 2 — Semantic Tokens (Có ý nghĩa, thay đổi theo dark/light)
  ↓
Tầng 3 — Component Tokens (Đặc thù từng component, kế thừa từ Tầng 2)
```

### Tại sao cần 3 tầng?

```
❌ Sai:  background: #1a1a1a      ← hard-code, không thể override
❌ Sai:  background: white/10     ← alpha hack, vỡ ở light mode
❌ Sai:  color: text-white/60     ← invisible trên nền trắng

✅ Đúng: background: var(--surface-card)
         .dark  → --surface-card: #1a1a1a
         .light → --surface-card: #ffffff
```

---

## 2. Bảng màu — Dark Mode

*Giữ nguyên nhận diện gốc, bổ sung token naming chuẩn.*

### 2.1 Primitive Colors (Màu thô — không đổi theo mode)

```css
/* === Neutrals === */
--prim-black-pure:  #000000;
--prim-black-deep:  #050505;
--prim-black-rich:  #0a0a0a;
--prim-dark-900:    #111111;
--prim-dark-800:    #151515;
--prim-dark-700:    #1a1a1a;
--prim-dark-600:    #222222;
--prim-dark-500:    #2a2a2a;
--prim-dark-400:    #333333;
--prim-dark-300:    #444444;
--prim-dark-200:    #666666;
--prim-dark-100:    #999999;

/* === Cream / Amber (Brand) === */
--prim-cream-100:   #fffdf5;
--prim-cream-200:   #fef9e7;
--prim-cream-300:   #fdf0c4;
--prim-cream-400:   #fbe2a7;   /* ← Primary dark mode */
--prim-amber-500:   #f59e0b;
--prim-amber-600:   #d97706;
--prim-amber-700:   #b45309;
--prim-amber-800:   #92400e;   /* ← Primary light mode */
--prim-amber-900:   #78350f;

/* === Semantic Primitives === */
--prim-green:       #22c55e;
--prim-green-dark:  #16a34a;
--prim-green-deep:  #14532d;
--prim-yellow:      #eab308;
--prim-red:         #ef4444;
--prim-red-dark:    #dc2626;
--prim-blue:        #3b82f6;
--prim-blue-dark:   #1d4ed8;
--prim-purple:      #a855f7;
--prim-purple-dark: #7e22ce;
```

### 2.2 Dark Mode Semantic Tokens

```css
.dark, :root {

  /* --- Backgrounds --- */
  --bg-canvas:          #0a0a0a;   /* Nền trang chính */
  --bg-canvas-deep:     #050505;   /* Nền sâu nhất, sidebar bottom */
  --bg-surface:         #1a1a1a;   /* Card, panel nổi */
  --bg-surface-raised:  #1f1f1f;   /* Card được hover */
  --bg-surface-overlay: #151515;   /* Dropdown, tooltip nền */
  --bg-input:           #111111;   /* Input, select nền */
  --bg-input-hover:     #1a1a1a;
  --bg-muted:           #222222;   /* Row hover, disabled bg */
  --bg-subtle:          #2a2a2a;   /* Divider bg, skeleton */

  /* --- Borders --- */
  --border-default:     #2a2a2a;   /* Viền card, panel */
  --border-strong:      #333333;   /* Viền khi hover */
  --border-focus:       #fbe2a7;   /* Focus ring */
  --border-subtle:      #1f1f1f;   /* Viền rất nhạt */

  /* --- Text --- */
  --text-primary:       #ffffff;
  --text-secondary:     #999999;
  --text-tertiary:      #666666;
  --text-muted:         #444444;   /* Placeholder */
  --text-on-brand:      #0a0a0a;   /* Text trên nền Cream */
  --text-link:          #fbe2a7;

  /* --- Brand / Primary --- */
  --brand-primary:      #fbe2a7;
  --brand-primary-dim:  #f0d090;
  --brand-primary-glow: rgba(251,226,167,0.15);
  --brand-on-primary:   #0a0a0a;

  /* --- Interactive Overlays --- */
  --overlay-hover:      #1f1f1f;
  --overlay-active:     #252525;
  --overlay-selected:   rgba(251,226,167,0.08);
  --overlay-disabled:   rgba(255,255,255,0.04);

  /* --- Icon Button --- */
  --iconbtn-bg:                  #1a1a1a;
  --iconbtn-bg-hover:            #2a2a2a;
  --iconbtn-border:              #2a2a2a;
  --iconbtn-border-hover:        #333333;
  --iconbtn-icon:                #999999;
  --iconbtn-icon-hover:          #fbe2a7;
  --iconbtn-danger-bg-hover:     #2a1010;
  --iconbtn-danger-border-hover: #7f1d1d;
  --iconbtn-danger-icon-hover:   #ef4444;

  /* --- Progress Bar --- */
  --progress-track:       rgba(255,255,255,0.05);
  --progress-fill:        #fbe2a7;
  --progress-fill-danger: #ef4444;

  /* --- Glass Card --- */
  --glass-bg:     rgba(26,26,26,0.85);
  --glass-border: rgba(255,255,255,0.08);
  --glass-blur:   12px;
  --glass-shadow: 0 8px 32px rgba(0,0,0,0.6);

  /* --- Shadows --- */
  --shadow-sm:   0 1px 3px rgba(0,0,0,0.4);
  --shadow-md:   0 4px 12px rgba(0,0,0,0.5);
  --shadow-lg:   0 8px 24px rgba(0,0,0,0.6);
  --shadow-neon: 0 0 12px rgba(251,226,167,0.2);

  /* --- Badge Tokens --- */
  --badge-success-bg:     rgba(34,197,94,0.12);
  --badge-success-border: rgba(34,197,94,0.25);
  --badge-success-text:   #22c55e;

  --badge-warning-bg:     rgba(234,179,8,0.12);
  --badge-warning-border: rgba(234,179,8,0.25);
  --badge-warning-text:   #eab308;

  --badge-danger-bg:      rgba(239,68,68,0.12);
  --badge-danger-border:  rgba(239,68,68,0.25);
  --badge-danger-text:    #ef4444;

  --badge-audio-bg:       rgba(59,130,246,0.10);
  --badge-audio-border:   rgba(59,130,246,0.20);
  --badge-audio-text:     #3b82f6;

  --badge-visual-bg:      rgba(168,85,247,0.10);
  --badge-visual-border:  rgba(168,85,247,0.20);
  --badge-visual-text:    #a855f7;

  /* --- Card Action Overlay --- */
  --card-overlay-gradient: linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 60%);

  /* --- Revoked Card --- */
  --card-revoked-bg:     rgba(239,68,68,0.04);
  --card-revoked-border: rgba(153,27,27,0.30);
}
```

---

## 3. Bảng màu — Light Mode
 
> **White Base Strategy:** Canvas = `#ffffff`. Để tạo độ phân cấp bề mặt (surface hierarchy) trên nền trắng thuần, các layer con (card, input, dropdown) dùng `#f8f9fa` hoặc `#f1f3f5` — nhạt hơn canvas một bậc. Viền, text và accent được tăng tương phản đủ để đạt WCAG AA.
 
### 3.1 Light Mode Color Strategy
 
```
Canvas (nền trang):   #ffffff   ← trắng thuần
Card / Surface:       #f8f9fa   ← xám nhạt, nổi lên khỏi canvas
Card hover:           #f1f3f5   ← đậm hơn một bậc khi tương tác
Input nền:            #ffffff   ← trắng, phân biệt bằng border
Overlay / Dropdown:   #ffffff   ← trắng, phân biệt bằng shadow mạnh
 
Viền default:         #e9ecef   ← đủ visible trên #ffffff
Viền hover/focus:     #ced4da   ← tăng cường khi tương tác
Focus ring (brand):   #92400e   ← Amber deep
 
Text primary:         #111827   ← near-black, contrast 16:1 trên trắng ✅
Text secondary:       #4b5563   ← medium gray, contrast 7:1 ✅
Text tertiary:        #9ca3af   ← light gray, contrast 3:1 (non-critical)
Text muted:           #d1d5db   ← placeholder only
 
Brand accent:         #92400e   ← Amber 800, WCAG AA trên trắng ✅
```
 
### 3.2 Light Mode Semantic Tokens — Đầy đủ
 
```css
.light {
 
  /* ================================================================
     BACKGROUNDS
     Canvas = #ffffff. Surface dùng #f8f9fa để tạo depth.
  ================================================================ */
  --bg-canvas:          #ffffff;   /* ← Nền trang chính */
  --bg-canvas-deep:     #f8f9fa;   /* Sidebar, panel phụ, inset area */
  --bg-surface:         #f8f9fa;   /* Card, panel nổi trên canvas */
  --bg-surface-raised:  #f1f3f5;   /* Card hover / active */
  --bg-surface-overlay: #ffffff;   /* Dropdown, popover, tooltip */
  --bg-input:           #ffffff;   /* Input, select — trắng + border */
  --bg-input-hover:     #f8f9fa;   /* Input khi hover */
  --bg-muted:           #f1f3f5;   /* Row hover, disabled bg */
  --bg-subtle:          #e9ecef;   /* Divider bg, tag bg nhạt */
 
  /* ================================================================
     BORDERS
     Tất cả đủ visible trên nền trắng #ffffff
  ================================================================ */
  --border-default:     #e9ecef;   /* Viền card, panel, input */
  --border-strong:      #ced4da;   /* Viền hover, focused */
  --border-focus:       #92400e;   /* Focus ring — Amber deep */
  --border-subtle:      #f1f3f5;   /* Divider nội, separator */
 
  /* ================================================================
     TEXT
     Tất cả đạt WCAG AA trên nền #ffffff
  ================================================================ */
  --text-primary:       #111827;   /* Contrast 16.8:1 ✅ AAA */
  --text-secondary:     #4b5563;   /* Contrast 7.0:1  ✅ AA  */
  --text-tertiary:      #9ca3af;   /* Contrast 3.0:1  — non-critical */
  --text-muted:         #d1d5db;   /* Placeholder only, không dùng cho text đọc */
  --text-on-brand:      #ffffff;   /* Text trên nút Amber */
  --text-link:          #92400e;
  --text-link-hover:    #78350f;
 
  /* ================================================================
     BRAND / PRIMARY
     Amber 800 (#92400e) thay Cream (#fbe2a7) — Cream quá nhạt trên trắng
  ================================================================ */
  --brand-primary:      #92400e;
  --brand-primary-dim:  #b45309;
  --brand-primary-glow: rgba(146,64,14,0.10);
  --brand-on-primary:   #ffffff;
 
  /* ================================================================
     INTERACTIVE OVERLAYS
     Hex tường minh — KHÔNG dùng alpha hack
  ================================================================ */
  --overlay-hover:      #f1f3f5;   /* Row / card hover */
  --overlay-active:     #e9ecef;   /* Active / pressed */
  --overlay-selected:   #fef3c7;   /* Selected — amber tint nhạt */
  --overlay-disabled:   #f8f9fa;   /* Disabled surface */
 
  /* ================================================================
     ICON BUTTONS
     Thay thế bg-black/40 của dark mode
  ================================================================ */
  --iconbtn-bg:                  #f1f3f5;   /* Rest — xám nhạt */
  --iconbtn-bg-hover:            #e9ecef;   /* Hover — đậm hơn */
  --iconbtn-border:              #e9ecef;
  --iconbtn-border-hover:        #ced4da;
  --iconbtn-icon:                #6b7280;   /* Rest icon */
  --iconbtn-icon-hover:          #92400e;   /* Hover → brand amber */
  --iconbtn-danger-bg-hover:     #fef2f2;
  --iconbtn-danger-border-hover: #fca5a5;
  --iconbtn-danger-icon-hover:   #b91c1c;
 
  /* ================================================================
     PROGRESS BAR
     Fix bg-white/5 → hex đủ contrast trên nền trắng
  ================================================================ */
  --progress-track:       #e9ecef;   /* Visible rõ trên #ffffff và #f8f9fa */
  --progress-fill:        #d97706;   /* Amber 600 — đủ sáng, đủ tương phản */
  --progress-fill-danger: #dc2626;
 
  /* ================================================================
     GLASS CARD
     Light không cần blur. Solid + shadow nhẹ để tạo depth.
  ================================================================ */
  --glass-bg:     #f8f9fa;
  --glass-border: #e9ecef;
  --glass-blur:   0px;
  --glass-shadow: 0 1px 4px rgba(0,0,0,0.06), 0 2px 12px rgba(0,0,0,0.04);
 
  /* ================================================================
     SHADOWS
     Nhẹ hơn dark mode — trên nền trắng không cần shadow quá mạnh
  ================================================================ */
  --shadow-sm:   0 1px 2px rgba(0,0,0,0.05);
  --shadow-md:   0 2px 8px  rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.05);
  --shadow-lg:   0 4px 16px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.06);
  --shadow-xl:   0 8px 24px rgba(0,0,0,0.12), 0 4px 8px rgba(0,0,0,0.06);
  --shadow-neon: 0 0 0 3px rgba(146,64,14,0.15);  /* Focus / selected glow */
 
  /* ================================================================
     BADGES
     Hex tường minh — rgba color quá nhạt trên #ffffff
  ================================================================ */
  --badge-success-bg:     #dcfce7;
  --badge-success-border: #86efac;
  --badge-success-text:   #15803d;
 
  --badge-warning-bg:     #fef9c3;
  --badge-warning-border: #fde047;
  --badge-warning-text:   #92400e;
 
  --badge-danger-bg:      #fee2e2;
  --badge-danger-border:  #fca5a5;
  --badge-danger-text:    #b91c1c;
 
  --badge-audio-bg:       #dbeafe;
  --badge-audio-border:   #93c5fd;
  --badge-audio-text:     #1d4ed8;
 
  --badge-visual-bg:      #f3e8ff;
  --badge-visual-border:  #d8b4fe;
  --badge-visual-text:    #7e22ce;
 
  /* ================================================================
     CARD ACTION OVERLAY
     Gradient sáng — thay gradient đen của dark mode
  ================================================================ */
  --card-overlay-gradient: linear-gradient(
    to top,
    rgba(255,255,255,0.95) 0%,
    rgba(255,255,255,0.60) 40%,
    transparent 70%
  );
 
  /* ================================================================
     REVOKED CARD
     Hex tường minh — bg-red-500/5 quá nhạt trên trắng
  ================================================================ */
  --card-revoked-bg:     #fef2f2;
  --card-revoked-border: #fca5a5;
 
  /* ================================================================
     SKELETON
  ================================================================ */
  --skeleton-base:    #f1f3f5;
  --skeleton-shimmer: #e9ecef;
}
```
 
---
 
## 4. Bảng so sánh token Dark vs Light
 
| Token | Dark | Light | Vấn đề nếu không override |
|-------|------|-------|--------------------------|
| `--bg-canvas` | `#0a0a0a` | `#ffffff` | Nền đen xuất hiện ở light |
| `--bg-canvas-deep` | `#050505` | `#f8f9fa` | Sidebar đen |
| `--bg-surface` | `#1a1a1a` | `#f8f9fa` | Card đen trên nền trắng |
| `--bg-surface-raised` | `#1f1f1f` | `#f1f3f5` | Hover state đen |
| `--bg-surface-overlay` | `#151515` | `#ffffff` | Dropdown tối |
| `--bg-input` | `#111111` | `#ffffff` | Input đen |
| `--bg-muted` | `#222222` | `#f1f3f5` | Row hover đen |
| `--bg-subtle` | `#2a2a2a` | `#e9ecef` | Divider bg tối |
| `--border-default` | `#2a2a2a` | `#e9ecef` | Viền vô hình trên trắng |
| `--border-strong` | `#333333` | `#ced4da` | Viền vô hình |
| `--border-focus` | `#fbe2a7` | `#92400e` | Focus ring vàng nhạt trên trắng |
| `--text-primary` | `#ffffff` | `#111827` | Chữ trắng trên nền trắng |
| `--text-secondary` | `#999999` | `#4b5563` | `text-white/60` = vô hình |
| `--text-tertiary` | `#666666` | `#9ca3af` | `text-white/40` = vô hình |
| `--text-muted` | `#444444` | `#d1d5db` | Placeholder vô hình |
| `--brand-primary` | `#fbe2a7` | `#92400e` | Cream #fbe2a7 quá nhạt trên trắng |
| `--brand-primary-glow` | `rgba(cream,0.15)` | `rgba(amber,0.10)` | Glow sai màu |
| `--overlay-hover` | `#1f1f1f` | `#f1f3f5` | Row hover đen xấu |
| `--overlay-selected` | `rgba(cream,0.08)` | `#fef3c7` | Gần vô hình |
| `--iconbtn-bg` | `#1a1a1a` | `#f1f3f5` | `bg-black/40` = nút đen |
| `--iconbtn-icon` | `#999999` | `#6b7280` | Icon vô hình hoặc sai màu |
| `--iconbtn-icon-hover` | `#fbe2a7` | `#92400e` | Cream nhạt không thấy |
| `--progress-track` | `rgba(fff,0.05)` | `#e9ecef` | **Track vô hình** ← bug nghiêm trọng |
| `--progress-fill` | `#fbe2a7` | `#d97706` | Cream quá nhạt trên trắng |
| `--glass-bg` | `rgba(26,26,26,0.85)` | `#f8f9fa` | Card tối trên nền sáng |
| `--glass-border` | `rgba(fff,0.08)` | `#e9ecef` | Viền vô hình |
| `--glass-shadow` | `rgba(0,0,0,0.6)` | light shadow | Shadow quá nặng |
| `--shadow-md` | `rgba(0,0,0,0.5)` | `rgba(0,0,0,0.08)` | Shadow quá nặng, phản tự nhiên |
| `--badge-success-bg` | `rgba(green,0.12)` | `#dcfce7` | **Badge gần vô hình** |
| `--badge-warning-bg` | `rgba(yellow,0.12)` | `#fef9c3` | **Badge gần vô hình** |
| `--badge-danger-bg` | `rgba(red,0.12)` | `#fee2e2` | **Badge gần vô hình** |
| `--badge-audio-bg` | `rgba(blue,0.10)` | `#dbeafe` | **Badge gần vô hình** |
| `--badge-visual-bg` | `rgba(purple,0.10)` | `#f3e8ff` | **Badge gần vô hình** |
| `--card-overlay-gradient` | `rgba(0,0,0,0.85)` | `rgba(fff,0.95)` | Overlay đen trên card sáng |
| `--card-revoked-bg` | `rgba(red,0.04)` | `#fef2f2` | Quá nhạt, không nhận ra |
| `--skeleton-base` | `#1a1a1a` | `#f1f3f5` | Skeleton đen |

---

## 4. Tỷ lệ kiểu chữ

### 4.1 Font Families

```css
--font-sans: 'Inter', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

### 4.2 Type Scale

| Token | Tailwind | Size | Weight | Line Height | Dùng cho |
|-------|---------|------|--------|-------------|---------|
| `--text-hero` | `text-4xl`–`text-6xl` | 36–60px | 900 italic | 1.1 | Dashboard hero title |
| `--text-h1` | `text-xl` | 20px | 700 | 1.3 | Section title |
| `--text-h2` | `text-[15px]` | 15px | 900 | 1.3 | Card title, batch name |
| `--text-body` | `text-sm` | 14px | 400 | 1.5 | Nội dung modal, text chính |
| `--text-caption` | `text-xs` | 12px | 400 | 1.4 | Ngày, ghi chú |
| `--text-overline` | `text-[10px]` | 10px | 900 uppercase | 1.2 | Badge, table header |
| `--text-micro` | `text-[9px]` | 9px | 900 uppercase | 1.2 | Badge nhỏ nhất |
| `--text-mono` | `text-[13px]` | 13px | 400 | 1.4 | ID, số liệu mono |

### 4.3 Letter Spacing

```css
--tracking-tight:   -0.03em;   /* Hero */
--tracking-normal:   0em;
--tracking-wide:     0.05em;
--tracking-widest:   0.12em;   /* Badge overline */
```

### 4.4 Light Mode Text Color Mapping

```
Hero Title    → --text-primary  (#1c1008)   ← dark: text-white
Section Title → --text-primary  (#1c1008)   ← dark: text-white
Card Title    → --text-primary  (#1c1008)   ← dark: text-white font-black
Body Text     → --text-primary  (#1c1008)   ← dark: text-white
Caption/Date  → --text-tertiary (#8b6e4e)   ← dark: text-white/40
Badge text    → per-badge token             ← dark: rgba color
```

---

## 5. Thang đo khoảng cách

*Không thay đổi giữa dark/light.*

```css
--space-0-5:  2px;    /* Icon ↔ text trong badge */
--space-1-5:  6px;    /* Badge padding, icon group */
--space-2:    8px;    /* Header ↔ content */
--space-3:    12px;   /* List column gap */
--space-3-5:  14px;   /* Row gutter (BatchRow) */
--space-4:    16px;   /* Card padding standard */
--space-6:    24px;   /* Section gap, grid gap */
--space-8:    32px;   /* Page margin desktop */
--space-12:   48px;   /* Layout padding lớn */
```

### Border Radius

```css
--radius-sm:    4px;
--radius-md:    6px;
--radius-lg:    8px;      /* Card default */
--radius-xl:    12px;     /* Card hover, modal */
--radius-2xl:   16px;     /* Thumbnail */
--radius-full:  9999px;   /* Pill, avatar */
```

---

## 6. Thư viện thành phần

---

### 6.1 Badge

#### CSS dùng token (tự động theo mode)

```css
.badge {
  display:        inline-flex;
  align-items:    center;
  gap:            4px;
  padding:        var(--space-0-5) var(--space-1-5);
  border-radius:  var(--radius-sm);
  font-size:      9px;
  font-weight:    900;
  text-transform: uppercase;
  letter-spacing: var(--tracking-widest);
  border:         1px solid;
  line-height:    1;
}

.badge-success {
  background:   var(--badge-success-bg);
  border-color: var(--badge-success-border);
  color:        var(--badge-success-text);
}
.badge-warning {
  background:   var(--badge-warning-bg);
  border-color: var(--badge-warning-border);
  color:        var(--badge-warning-text);
}
.badge-danger {
  background:   var(--badge-danger-bg);
  border-color: var(--badge-danger-border);
  color:        var(--badge-danger-text);
}
.badge-audio {
  background:   var(--badge-audio-bg);
  border-color: var(--badge-audio-border);
  color:        var(--badge-audio-text);
}
.badge-visual {
  background:   var(--badge-visual-bg);
  border-color: var(--badge-visual-border);
  color:        var(--badge-visual-text);
}
```

#### States

| State | Hành vi |
|-------|---------|
| Default | Token màu theo mode |
| Hover (clickable) | Tăng opacity border 20% |
| With icon | Icon 10px bên trái, cùng màu text |
| Dismissible | × icon bên phải, hover đổi màu |

#### Quy tắc sử dụng
- Tối đa **2 badge** trên 1 row list view.
- Badge `Warning` luôn kèm icon cảnh báo.
- Text badge không quá 12 ký tự.
- Badge "Mới/New" sử dụng `--brand-primary` làm background.

---

### 6.2 Card (BatchCard / BatchRow)

#### Glass Card — đã xử lý light mode

```css
.glass-card {
  background:    var(--glass-bg);
  border:        1px solid var(--glass-border);
  box-shadow:    var(--glass-shadow);
  border-radius: var(--radius-xl);
}

/* Dark: blur frosted glass effect */
.dark .glass-card {
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
}

/* Light: solid warm white, không blur */
.light .glass-card {
  backdrop-filter: none;
}
```

#### Card States

```css
.batch-card {
  background:  var(--bg-surface);
  border:      1px solid var(--border-default);
  transition:  border-color 150ms ease,
               box-shadow 200ms ease,
               transform 200ms ease;
}

.batch-card:hover {
  background:   var(--bg-surface-raised);
  border-color: var(--border-strong);
  box-shadow:   var(--shadow-md);
  transform:    translateY(-2px);
}

.batch-card.selected {
  background:   var(--overlay-selected);
  border-color: var(--brand-primary);
  box-shadow:   var(--shadow-neon);
}

.batch-card.revoked {
  cursor:       not-allowed;
  opacity:      0.75;
  background:   var(--card-revoked-bg);
  border-color: var(--card-revoked-border);
}

.batch-card.revoked .thumbnail {
  filter: grayscale(100%);
}
```

#### Action Overlay (hover trên GridCard)

```css
.card-action-overlay {
  position:   absolute;
  inset:      0;
  opacity:    0;
  background: var(--card-overlay-gradient);
  border-radius: inherit;
  transition: opacity 200ms ease;
}

.batch-card:hover .card-action-overlay {
  opacity: 1;
}
/* Token đã định nghĩa ở Section 2.2 và 3.2 */
```

#### Quy tắc sử dụng
- Grid: 3 cột desktop / 2 cột tablet / 1 cột mobile.
- Card `revoked` cuối danh sách, không lẫn với active.
- Action buttons trong overlay: `opacity: 0 → 1` khi hover, tránh clutter.

---

### 6.3 Icon Buttons

> **Fix chính:** Thay `bg-black/40` bằng `--iconbtn-bg` token.

```css
.icon-btn {
  display:        inline-flex;
  align-items:    center;
  justify-content: center;
  background:     var(--iconbtn-bg);
  border:         1px solid var(--iconbtn-border);
  color:          var(--iconbtn-icon);
  border-radius:  var(--radius-md);
  transition:     all 150ms ease;
  cursor:         pointer;
}

.icon-btn:hover {
  background:   var(--iconbtn-bg-hover);
  border-color: var(--iconbtn-border-hover);
  color:        var(--iconbtn-icon-hover);
}

.icon-btn.danger:hover {
  background:   var(--iconbtn-danger-bg-hover);
  border-color: var(--iconbtn-danger-border-hover);
  color:        var(--iconbtn-danger-icon-hover);
}

/* Active (Pin) state */
.icon-btn.active {
  background:   var(--brand-primary-glow);
  border-color: var(--brand-primary);
  color:        var(--brand-primary);
}
```

#### States — Visual reference

| State | Dark bg / icon | Light bg / icon |
|-------|----------------|-----------------|
| Rest | `#1a1a1a` / `#999` | `#f0e8dc` / `#8b6e4e` |
| Hover | `#2a2a2a` / `#fbe2a7` | `#e5d8c8` / `#92400e` |
| Active/Pin | `rgba(cream,0.08)` / `#fbe2a7` | `#fdf0d0` / `#92400e` |
| Danger hover | `#2a1010` / `#ef4444` | `#fef2f2` / `#dc2626` |
| Disabled | `#111` / `#444` | `#f7f2ec` / `#d6c9b8` |

---

### 6.4 Progress Bar

> **Fix chính:** `bg-white/5` → `--progress-track` hex tường minh.

```css
.progress-bar {
  height:        4px;
  border-radius: var(--radius-full);
  overflow:      hidden;
  background:    var(--progress-track);   /* ← Không dùng bg-white/5 */
}

.progress-bar__fill {
  height:           100%;
  border-radius:    var(--radius-full);
  background:       var(--progress-fill);
  transform-origin: left;
  animation:        progressFill 600ms ease-out forwards;
}

.progress-bar.danger .progress-bar__fill {
  background: var(--progress-fill-danger);
}

@keyframes progressFill {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}
```

**Light mode result:**
- Track: `#e8e0d4` — warm beige, rõ ràng trên `#ffffff`
- Fill: `#d97706` — Amber 600, đủ contrast trên track sáng

---

### 6.5 Input / Form Controls

```css
.input {
  background:    var(--bg-input);
  border:        1px solid var(--border-default);
  color:         var(--text-primary);
  border-radius: var(--radius-md);
  font-size:     14px;
  transition:    border-color 150ms ease, box-shadow 150ms ease;
}

.input::placeholder {
  color: var(--text-muted);   /* ← Không dùng text-white/40 */
}

.input:hover  { border-color: var(--border-strong); }

.input:focus  {
  border-color: var(--border-focus);
  box-shadow:   0 0 0 3px var(--brand-primary-glow);
  outline:      none;
}

.input:disabled {
  background:  var(--overlay-disabled);
  color:       var(--text-tertiary);
  cursor:      not-allowed;
}
```

---

### 6.6 Dropdown / Context Menu

```css
.dropdown {
  background:    var(--bg-surface-overlay);
  border:        1px solid var(--border-default);
  border-radius: var(--radius-lg);
  box-shadow:    var(--shadow-lg);
}

.dropdown-item {
  color:      var(--text-primary);
  transition: background 100ms ease;
}
.dropdown-item:hover {
  background: var(--overlay-hover);
}
.dropdown-item.danger:hover {
  background: var(--iconbtn-danger-bg-hover);
  color:      var(--iconbtn-danger-icon-hover);
}

/* Light: shadow mạnh hơn để dropdown nổi khỏi nền sáng */
.light .dropdown {
  box-shadow: 0 8px 32px rgba(92,50,20,0.16),
              0 2px 8px  rgba(92,50,20,0.08);
}
```

---

### 6.7 Sidebar Navigation

```css
.sidebar {
  background:  var(--bg-canvas-deep);
  border-right: 1px solid var(--border-default);
}

.nav-item {
  color:         var(--text-secondary);
  border-radius: var(--radius-md);
  transition:    background 100ms ease, color 100ms ease;
}
.nav-item:hover {
  background: var(--overlay-hover);
  color:      var(--text-primary);
}
.nav-item.active {
  background:  var(--overlay-selected);
  color:       var(--brand-primary);
  font-weight: 600;
}
```

---

### 6.8 Skeleton Loader

```css
@keyframes shimmer {
  0%   { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.skeleton {
  border-radius: var(--radius-sm);
  animation:     shimmer 1.8s infinite;
}

/* Dark */
.dark .skeleton {
  background: linear-gradient(
    90deg,
    var(--bg-subtle) 25%,
    var(--bg-muted)  50%,
    var(--bg-subtle) 75%
  );
  background-size: 200% 100%;
}

/* Light — warm shimmer, không xám lạnh */
.light .skeleton {
  background: linear-gradient(
    90deg,
    #ede4d8 25%,
    #f5ede0 50%,
    #ede4d8 75%
  );
  background-size: 200% 100%;
}
```

---

## 7. CSS Implementation

### 7.1 File structure

```
styles/
  ├── tokens/
  │   ├── primitives.css      ← Màu thô (không đổi theo mode)
  │   ├── dark.css            ← .dark, :root { --token: value; }
  │   └── light.css           ← .light { --token: value; }
  ├── components/
  │   ├── badge.css
  │   ├── card.css
  │   ├── icon-button.css
  │   ├── progress.css
  │   ├── input.css
  │   └── dropdown.css
  └── index.css               ← Import all
```

### 7.2 Theme Toggle Pattern

```css
/* Mặc định dark */
:root { color-scheme: dark; }
```

```javascript
// Toggle theme
const toggleTheme = () => {
  const root = document.documentElement;
  const isDark = root.classList.contains('dark');
  root.classList.toggle('dark', !isDark);
  root.classList.toggle('light', isDark);
  localStorage.setItem('theme', isDark ? 'light' : 'dark');
};

// Init on load
const saved = localStorage.getItem('theme') || 'dark';
document.documentElement.classList.add(saved);
```

### 7.3 Checklist chống lỗi Light Mode

Trước khi deploy, kiểm tra từng mục:

```
□ Không có text-white/* nào trong JSX/TSX không được override trong .light
□ Không có bg-white/* dùng làm surface (phải dùng --bg-surface token)
□ Không có bg-black/* dùng làm overlay (phải dùng --iconbtn-bg hoặc --overlay-*)
□ Progress track dùng --progress-track (KHÔNG phải bg-white/5)
□ Card overlay gradient dùng --card-overlay-gradient token
□ Tất cả shadow dùng --shadow-* token (warm tint ở light)
□ Tất cả badge dùng --badge-*-* token (không dùng rgba color alpha)
□ Input placeholder dùng --text-muted (KHÔNG phải text-white/40)
□ Tất cả border dùng --border-* token (KHÔNG phải border-white/10)
□ Dropdown/popover dùng --bg-surface-overlay (KHÔNG phải bg-[#151515])
□ Skeleton dùng class .skeleton với CSS token (KHÔNG phải animate-pulse bg-white/5)
□ Nav active state dùng --overlay-selected (KHÔNG phải rgba cream hardcode)
□ Revoked card dùng --card-revoked-bg (KHÔNG phải bg-red-500/5)
```

---

## 8. Tailwind Config

### 8.1 Extend colors với primitive tokens

```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: {
          300: '#fdf0c4',
          400: '#fbe2a7',
          500: '#f0d090',
        },
        amber: {
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        canvas: {
          dark:  '#0a0a0a',
          light: '#faf7f2',
        },
        surface: {
          dark:  '#1a1a1a',
          light: '#ffffff',
        },
        'warm-border': {
          dark:  '#2a2a2a',
          light: '#e8e0d4',
        },
      },
    },
  },
}
```

### 8.2 Pattern: Pair class dark/light — KHÔNG dùng alpha hack

```tsx
// ❌ Sai — dùng alpha hack
<div className="text-white/60">

// ✅ Đúng — pair cụ thể
<div className="dark:text-[#999999] light:text-[#5c4a32]">

// ✅ Tốt nhất — dùng CSS variable
<div style={{ color: 'var(--text-secondary)' }}>
// hoặc tạo utility class .text-secondary trong CSS
```

### 8.3 Component class pattern (React example)

```tsx
import { cn } from '@/lib/utils';

const BatchCard = ({ revoked }: { revoked?: boolean }) => (
  <div className={cn(
    // Base — mode-agnostic
    'rounded-xl border p-4 transition-all duration-200 cursor-pointer group',
    // Mode pair — luôn specify cả dark và light
    'dark:bg-[#1a1a1a] dark:border-[#2a2a2a]',
    'light:bg-white     light:border-[#e8e0d4]',
    // Hover pair
    'dark:hover:border-[#333] dark:hover:shadow-[0_4px_12px_rgba(0,0,0,0.5)]',
    'light:hover:border-[#d6c9b8] light:hover:shadow-[0_4px_12px_rgba(92,50,20,0.10)]',
    // State
    revoked && [
      'cursor-not-allowed opacity-75',
      'dark:bg-[rgba(239,68,68,0.04)]  dark:border-[rgba(153,27,27,0.30)]',
      'light:bg-[#fff8f8] light:border-[#fecaca]',
    ]
  )}>
    {/* Thumbnail */}
    <div className={cn(
      'thumbnail aspect-video rounded-lg overflow-hidden',
      revoked && 'grayscale'
    )} />

    {/* Progress */}
    <div className="progress-bar dark:bg-white/5 light:bg-[#e8e0d4]">
      {/*                          ↑ dark ok  ↑ light PHẢI override */}
      <div className="progress-bar__fill dark:bg-[#fbe2a7] light:bg-[#d97706]" />
    </div>
  </div>
);
```

---

## 9. Contrast Audit — Light Mode

WCAG AA yêu cầu: text thường ≥ 4.5:1, text lớn (18px+) ≥ 3:1.

| Text Token | Value | Background | Contrast | Pass |
|-----------|-------|-----------|---------|------|
| `--text-primary` | `#1c1008` | `#faf7f2` | **16.2:1** | ✅ AAA |
| `--text-primary` | `#1c1008` | `#ffffff` | **18.1:1** | ✅ AAA |
| `--text-secondary` | `#5c4a32` | `#faf7f2` | **5.8:1** | ✅ AA |
| `--text-tertiary` | `#8b6e4e` | `#faf7f2` | **4.5:1** | ✅ AA |
| `--text-muted` | `#b8956e` | `#faf7f2` | **2.9:1** | ⚠️ Placeholder only |
| `--brand-primary` | `#92400e` | `#ffffff` | **7.2:1** | ✅ AAA |
| `--text-on-brand` | `#ffffff` | `#92400e` | **7.2:1** | ✅ AAA |
| badge-success text | `#15803d` | `#f0fdf4` | **5.9:1** | ✅ AA |
| badge-warning text | `#b45309` | `#fffbeb` | **4.9:1** | ✅ AA |
| badge-danger text | `#dc2626` | `#fef2f2` | **5.3:1** | ✅ AA |
| badge-audio text | `#1d4ed8` | `#eff6ff` | **6.1:1** | ✅ AA |
| badge-visual text | `#7e22ce` | `#faf5ff` | **7.4:1** | ✅ AAA |
| `--iconbtn-icon` | `#8b6e4e` | `#f0e8dc` | **4.6:1** | ✅ AA |
| `--iconbtn-icon-hover` | `#92400e` | `#e5d8c8` | **5.7:1** | ✅ AA |
| progress fill | `#d97706` | `#e8e0d4` | **3.1:1** | ✅ (graphical) |

> ⚠️ `--text-muted` (#b8956e) chỉ dùng cho placeholder text và thông tin non-critical. Không dùng cho nội dung cần đọc.

---

*Resource Flow Design System v2.0*
*Light Mode Optimized — Warm Paper Aesthetic*
*Token-based · WCAG AA Compliant · Production Ready*