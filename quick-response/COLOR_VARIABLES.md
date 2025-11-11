# IndiaFind Color Variables

## CSS Variables Reference

All colors are defined as CSS variables in `src/styles/global.css`. Use these variables instead of hardcoded colors.

### Primary Colors

```css
--primary-dark-blue: #001C4A;  /* Main brand color - headers, text, buttons */
--primary-orange: #FFA500;      /* Accent color - CTAs, highlights, ratings */
--primary-green: #017967;       /* Success states, verified badges */
```

### Secondary Colors

```css
--secondary-green: #2e8b57;     /* Category section background */
--bright-green: #3bb143;        /* Category cards, service tags */
--light-orange: #fda172;        /* Business cards, light backgrounds */
```

### Background Colors

```css
--bg-light-gray: #F4F6FA;       /* Light sections */
--bg-medium-gray: #E9EEF5;      /* Medium sections */
--bg-lighter-gray: #F0F3F8;     /* Very light sections */
--white: #ffffff;               /* Pure white */
```

### Text Colors

```css
--text-dark: #001C4A;           /* Primary text color */
--text-light: rgba(0, 28, 74, 0.8);  /* Secondary text with opacity */
```

## Usage Example

```css
.my-element {
  background-color: var(--primary-orange);
  color: var(--white);
  border: 2px solid var(--primary-dark-blue);
}
```

## Color Scheme Summary

- **Dark Blue (#001C4A)**: Headers, primary buttons, main text
- **Orange (#FFA500)**: Accents, CTAs, hover states, ratings
- **Green (#017967, #2e8b57, #3bb143)**: Success states, categories, services
- **Light Orange (#fda172)**: Cards, backgrounds
- **Grays (#F4F6FA, #E9EEF5, #F0F3F8)**: Section backgrounds
