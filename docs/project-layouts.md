# Project Page Media Layouts

Quick reference for controlling image, GIF, and video sizes, rows, spacing, and full-bleed layouts inside any `src/_projects/*.md` file — pure CSS, zero JavaScript.

> **Markdown tip:** Always leave a blank line after an opening `<div ...>` and before `</div>` when using Markdown images (`![alt](/path)`), so Eleventy parses them properly.

---

## 1. Single Image / GIF / Video Sizes

Default Markdown images fill the centered `860px` column. Wrap any image, GIF, or `<video>` in a size class to change it:

```markdown
<!-- Tiny (280px max, centered — great for small GIFs) -->
<div class="img-xs">

![gif](/assets/images/projects/.../anim.gif)

</div>

<!-- Small (440px max, centered) -->
<div class="img-sm">

![small](/assets/images/projects/.../img.webp)

</div>

<!-- Medium (640px max, centered) -->
<div class="img-md">

![medium](/assets/images/projects/.../img.webp)

</div>

<!-- Wide (breaks out to 1200px, centered with gutters) -->
<div class="img-wide">

![wide](/assets/images/projects/.../img.webp)

</div>

<!-- Full-bleed flush (edge-to-edge across the entire screen, zero margin) -->
<div class="img-full">

![flush](/assets/images/projects/.../img.webp)

</div>
```

You can also align `img-xs`, `img-sm`, or `img-md` to the left or right instead of centered:

```markdown
<div class="img-sm align-left"> ... </div>
<div class="img-sm align-right"> ... </div>
```

---

## 2. Multi-Image Rows (2, 3, or 4 side by side)

```markdown
<div class="row-3">

![one](/assets/images/projects/.../1.webp)
![two](/assets/images/projects/.../2.webp)
![three](/assets/images/projects/.../3.webp)

</div>
```

Use `row-2`, `row-3`, or `row-4`. Works with images, GIFs, and `<video>` tags mixed together.

---

## 3. Combinable Modifiers (Spacing, Width & Alignment)

Combine any modifiers on a row just by adding class names separated by spaces:

| Class | Effect |
| :--- | :--- |
| *(default)* | `0.85rem` spacing, `860px` centered width |
| `gap-none` | Zero spacing — images touch completely flush |
| `gap-sm` | Tight `0.4rem` spacing |
| `gap-lg` | Airy `2.2rem` exhibition spacing |
| `wide` | Breaks out wider (`1200px` max) |
| `full` | Flush edge-to-edge across the full viewport width |
| `valign-center` | Vertically centers images of different heights |
| `valign-bottom` | Aligns images along their bottom edge |
| `crop` | Equal-height row (`object-fit: cover`) |
| `keep-row` | Keeps 3 or 4 columns side-by-side even on mobile phones |

### Examples

```markdown
<!-- 3 images in a row with wide exhibition spacing -->
<div class="row-3 gap-lg wide">

![1](/assets/images/projects/.../1.webp)
![2](/assets/images/projects/.../2.webp)
![3](/assets/images/projects/.../3.webp)

</div>

<!-- 2 flush edge-to-edge photos touching with zero gap -->
<div class="row-2 full gap-none">

![left](/assets/images/projects/.../left.webp)
![right](/assets/images/projects/.../right.webp)

</div>

<!-- 3 mixed-height images centered vertically -->
<div class="row-3 valign-center">

![tall](/assets/images/projects/.../tall.webp)
![wide](/assets/images/projects/.../wide.webp)
![square](/assets/images/projects/.../square.webp)

</div>
```
