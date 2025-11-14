# EM88 - Cambodia Sports News Landing Page

A modern, responsive landing page for EM88 sports news website featuring Cambodia Futsal, CPL, Volleyball, Boxing, and International sports coverage.

## Features

### 🏆 Sports Categories
- **Cambodia Futsal** - Local futsal leagues and tournaments
- **CPL (Cambodia Premier League)** - National football league coverage
- **Volleyball** - National and regional volleyball competitions
- **Boxing** - Boxing matches and fighter profiles
- **International Sports** - Global sports news and competitions
- **Social** - Community sports events and activities

### 📱 Modern UI/UX
- Responsive design for all devices
- Modern gradient backgrounds
- Smooth animations and transitions
- Interactive navigation with dropdown menus
- Social media integration

### 📢 Advertisement System
- **Top Banner Ad** (728x90px) - Premium placement at the top
- **Left Sidebar Ad** (160x600px) - Vertical banner on the left
- **Right Sidebar Ads** (160x300px each) - Two stacked ads on the right
- **Welcome Popup** - Promotional modal on page load
- All ads are closeable and responsive

### ⚡ Interactive Features
- Newsletter subscription form
- Smooth scrolling navigation
- Mobile-friendly hamburger menu
- Search functionality (ready for implementation)
- Social sharing capabilities
- Dark theme toggle (optional)

## File Structure

```
KH-futsal/
├── index.html          # Main HTML file
├── styles.css          # CSS styling and responsive design
├── script.js           # JavaScript functionality
├── README.md           # This file
└── assets/            # Images and media files
```

## Setup Instructions

### 1. Basic Setup
1. Download all files to your web server directory
2. Open `index.html` in a web browser
3. The page will work immediately with placeholder images

### 2. Customization

#### Replace Placeholder Images
Replace the placeholder image URLs in `index.html` with your actual images:
- Hero image: 600x400px
- News images: 400x250px (featured), 300x200px (regular)
- Category icons: Use Font Awesome icons (already included)

#### Update Content
- Edit news articles and content in `index.html`
- Modify sports categories as needed
- Update contact information in the footer
- Add your social media links

#### Customize Colors
Main color scheme in `styles.css`:
- Primary: `#667eea` (Purple-blue gradient)
- Secondary: `#764ba2` (Purple)
- Accent: `#ffd700` (Gold)
- Background: `#f8f9fa` (Light gray)

### 3. Advanced Features

#### Add Real Content Management
- Integrate with a CMS like WordPress or Strapi
- Connect to a database for dynamic content
- Implement user authentication for admin features

#### SEO Optimization
- Add meta tags for better search engine visibility
- Implement structured data for sports content
- Optimize images with proper alt tags

#### Performance Optimization
- Compress images and use WebP format
- Implement lazy loading for images
- Minify CSS and JavaScript files
- Add service worker for offline functionality

## Browser Support

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Responsive Breakpoints

- **Desktop**: 1200px and above
- **Tablet**: 768px - 1199px
- **Mobile**: Below 768px

## Advertisement Specifications

### Banner Sizes
- **Top Banner**: 728x90px (Leaderboard)
- **Left Sidebar**: 160x600px (Wide Skyscraper)
- **Right Sidebar**: 160x300px (Medium Rectangle) x2
- **Popup Modal**: 400x300px (Custom)

### Ad Behavior
- Ads appear with staggered timing (0.5s intervals)
- Auto-fade after 30 seconds if not closed
- Fully responsive and mobile-friendly
- Easy to integrate with ad networks (Google AdSense, etc.)

## Customization Guide

### Adding New Sports Categories
1. Add new category in the navigation menu (`index.html`)
2. Create a new category card in the sports section
3. Add corresponding icon from Font Awesome
4. Update the dropdown menu with the new category

### Modifying Ad Placements
1. Edit ad container positions in `styles.css`
2. Update ad dimensions as needed
3. Modify timing and behavior in `script.js`
4. Replace placeholder images with actual ad content

### Color Theme Changes
Update the CSS custom properties in `styles.css`:
```css
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --accent-color: #ffd700;
  --text-color: #333;
  --background-color: #f8f9fa;
}
```

## Performance Tips

1. **Image Optimization**: Use compressed images (WebP format recommended)
2. **CDN Usage**: Load external resources from CDN for better performance
3. **Caching**: Implement browser caching for static assets
4. **Minification**: Minify CSS and JavaScript files for production

## Support

For technical support or customization requests, please contact:
- Email: info@em88.com
- Phone: +855 12 345 678

## License

This project is created for EM88 Cambodia Sports News. All rights reserved.

---

**Built with ❤️ for Cambodia Sports Community**
