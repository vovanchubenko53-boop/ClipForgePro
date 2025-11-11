# ClipForge Pro - Design Guidelines

## Design Approach
**Reference-Based with Material Design Structure**
Drawing inspiration from professional video editing platforms (Descript, OpusClip, Runway ML) combined with Material Design's structured approach for data-heavy applications. Focus on clarity, workflow efficiency, and showcasing video content effectively.

## Core Design Principles
1. **Workflow Clarity**: Guide users through upload → analyze → review → export
2. **Content Prominence**: Video thumbnails and previews take center stage
3. **Progressive Disclosure**: Show complexity only when needed
4. **Professional Polish**: Clean, modern aesthetic that builds trust in AI processing

---

## Typography

**Font Stack**: Inter (primary), JetBrains Mono (timestamps/technical data)

**Hierarchy**:
- Hero/Main CTAs: text-4xl to text-5xl, font-bold
- Section Headers: text-2xl to text-3xl, font-semibold
- Body/Labels: text-base, font-medium
- Metadata/Timestamps: text-sm, font-normal, JetBrains Mono
- Helper Text: text-xs, opacity-70

---

## Layout System

**Spacing Units**: Consistent use of Tailwind units **4, 6, 8, 12, 16, 24**
- Component padding: p-6 to p-8
- Section spacing: space-y-12 to space-y-16
- Card gaps: gap-6
- Form field spacing: space-y-4

**Container Strategy**:
- Main content: max-w-7xl mx-auto
- Upload zone: max-w-2xl mx-auto (centered focus)
- Clip gallery: Full width with responsive grid

---

## Component Library

### 1. Upload Zone (Hero Area)
**Layout**: Centered, full-height initial view (min-h-screen flex items-center)
- Large drag-and-drop area with dashed border (border-2 border-dashed)
- Icon: Upload cloud icon (w-16 h-16)
- Primary CTA button beneath upload zone (py-4 px-8, rounded-xl)
- Secondary option: YouTube URL input with inline "Fetch" button
- File type indicators below (text-sm, badge-style)

### 2. Clip Duration Selector
**Implementation**: Custom select dropdown styled as button group
- Preset buttons in horizontal row (60s / 90s / 120s / 180s)
- "Custom" option reveals number input with "seconds" suffix
- Active state: elevated appearance, distinct from inactive
- Layout: flex gap-4, items stretch to equal width on desktop

### 3. Progress Tracker
**Visual Design**: Horizontal stepper with 4 stages
- Each stage: circle icon + label below
- Connected by progress line (height: h-1)
- States: completed (filled), active (pulsing), pending (outlined)
- Position: Sticky top bar when processing (sticky top-0 z-50)
- Stages: "Upload" → "Analyze" → "Cut" → "Ready"

### 4. Clip Gallery
**Grid Layout**: 
- Desktop: grid-cols-3 gap-6
- Tablet: grid-cols-2 gap-4  
- Mobile: grid-cols-1 gap-4

**Clip Card Structure**:
- Video thumbnail (aspect-9/16, object-cover, rounded-lg)
- Overlay gradient on hover revealing controls
- Duration badge (absolute top-2 right-2, rounded-full px-3 py-1)
- Title/timestamp below thumbnail
- Action buttons row: Play (primary), Download (secondary)
- Card elevation: shadow-md, hover:shadow-xl transition

### 5. Video Player Modal
**Overlay**: Full-screen backdrop (backdrop-blur-sm)
**Player Container**: max-w-3xl centered, rounded-2xl overflow-hidden
- Native video controls enabled
- Close button: absolute top-4 right-4, large clickable area (p-4)

### 6. Download All Section
**Placement**: Fixed bottom bar or prominent card above gallery
- Left side: Clip count + total duration summary
- Right side: "Download All (ZIP)" button with download icon
- Background: Subtle elevation from page background
- Padding: p-6

### 7. Form Inputs
**Text Input Styling**:
- Border: border-2, rounded-lg
- Padding: px-4 py-3
- Focus: ring-4 ring-opacity-20
- Labels: text-sm font-medium, mb-2

**Buttons**:
- Primary: py-3 px-6, rounded-xl, font-semibold
- Secondary: variant with border-2, transparent fill
- Icon buttons: p-3, rounded-lg, hover elevation
- All buttons: transition-all duration-200

---

## Animations & Interactions

**Use Sparingly**:
- Upload zone: Subtle border pulse on drag-over
- Progress circles: Smooth fill animation (transition-all duration-300)
- Clip cards: Gentle hover lift (hover:-translate-y-1)
- Loading states: Skeleton screens with shimmer effect for video thumbnails
- **No** scroll-triggered animations or page transitions

---

## Responsive Behavior

**Breakpoints**:
- Mobile (< 768px): Stack all elements, full-width cards
- Tablet (768-1024px): 2-column gallery, condensed upload zone
- Desktop (> 1024px): 3-column gallery, spacious layout

**Mobile Adjustments**:
- Upload zone: Reduce height, smaller icon (w-12 h-12)
- Duration selector: Stack vertically if needed (flex-col)
- Progress tracker: Compact horizontal with smaller labels
- Fixed bottom "Download All" bar for easy access

---

## Images

**Hero Section**: 
- Background: Subtle gradient mesh or abstract waveform visualization (NOT a large hero image)
- Upload zone sits prominently in center without competing imagery

**Clip Thumbnails**: 
- Auto-generated from video first frame
- 9:16 aspect ratio maintained
- Lazy-loaded as user scrolls

**Empty States**:
- Illustration: Simple line art of video camera or film strip when no clips exist
- Centered with encouraging text "Upload your first video to get started"

---

## Accessibility

- Minimum touch targets: 44x44px for all interactive elements
- Keyboard navigation: Full support through upload → selection → download flow
- Focus indicators: Visible ring on all focusable elements
- Screen reader labels for all icon-only buttons
- Video player: Native controls for accessibility compliance
- Progress updates announced to screen readers

---

## Key Differentiators

1. **Vertical-First Display**: All clip previews in 9:16 format, optimized for mobile content creation
2. **Batch Actions**: Multi-select capability with bulk download (checkboxes on hover)
3. **Processing Transparency**: Real-time log feed showing AI analysis steps (collapsible panel)
4. **Quality Presets**: One-click export resolution selector (720p/1080p/4K) in download options
5. **Smart Thumbnails**: Automatically select most interesting frame, not just first frame

This design creates a professional, workflow-optimized experience that balances powerful AI features with an approachable, clean interface.