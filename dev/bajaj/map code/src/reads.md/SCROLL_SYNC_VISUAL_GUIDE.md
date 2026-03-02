# Scroll Position Synchronization - Visual Guide

## How Scroll Sync Works

### Scenario 1: Normal → Double Width

```
┌─────────────────────────────────────────────────────────────┐
│  STEP 1: User is in Normal Width View                      │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                             │
│  ┌──────────────────┐                                      │
│  │  Normal Width    │ ← Visible                            │
│  │  Container       │                                      │
│  │                  │                                      │
│  │  Page 1          │                                      │
│  │  Page 2          │                                      │
│  │  Page 3          │                                      │
│  │ ┌──────────────┐ │ ← Viewport showing Page 4           │
│  │ │ **Page 4**   │ │                                      │
│  │ └──────────────┘ │                                      │
│  │  Page 5          │                                      │
│  │  ...             │                                      │
│  └──────────────────┘                                      │
│                                                             │
│  currentPage = 4 ✓                                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  STEP 2: User Toggles to Double Width                      │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                             │
│  Event: doublePageWidth = true                             │
│     ↓                                                       │
│  ngOnChanges() detects change                              │
│     ↓                                                       │
│  syncScrollPosition(false) called                          │
│     ↓                                                       │
│  Finds Page 4 in Double Width Container                    │
│     ↓                                                       │
│  Scrolls to Page 4 position                                │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  STEP 3: Result - Double Width View                        │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                             │
│  ┌────────────────────────────┐                            │
│  │  Double Width Container    │ ← Now Visible              │
│  │  (2x width)                │                            │
│  │                            │                            │
│  │  Page 1 (wider)            │                            │
│  │  Page 2 (wider)            │                            │
│  │  Page 3 (wider)            │                            │
│  │ ┌────────────────────────┐ │ ← Viewport at Page 4      │
│  │ │  **Page 4** (wider)    │ │   (Synced! ✓)             │
│  │ └────────────────────────┘ │                            │
│  │  Page 5 (wider)            │                            │
│  │  ...                       │                            │
│  └────────────────────────────┘                            │
│                                                             │
│  currentPage = 4 ✓                                         │
│  Same page visible! 🎉                                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Scenario 2: Double Width → Normal

```
┌─────────────────────────────────────────────────────────────┐
│  BEFORE: User at Page 7 in Double Width                    │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                             │
│  ┌────────────────────────────┐                            │
│  │  Double Width Container    │                            │
│  │ ┌────────────────────────┐ │ ← Viewport at Page 7      │
│  │ │  **Page 7** (wider)    │ │                            │
│  │ └────────────────────────┘ │                            │
│  └────────────────────────────┘                            │
│  currentPage = 7 ✓                                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘

            User clicks toggle button ⬇️
            doublePageWidth = false

┌─────────────────────────────────────────────────────────────┐
│  AFTER: Automatically Scrolled to Page 7 in Normal Width   │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                             │
│  ┌──────────────────┐                                      │
│  │  Normal Width    │                                      │
│  │ ┌──────────────┐ │ ← Viewport at Page 7                │
│  │ │  **Page 7**  │ │   (Auto-scrolled! ✓)                │
│  │ └──────────────┘ │                                      │
│  └──────────────────┘                                      │
│  currentPage = 7 ✓                                         │
│  Same page visible! 🎉                                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Technical Implementation

### Container States

```
┌─────────────────────┬─────────────────────┐
│   Normal Width      │   Double Width      │
│   Container         │   Container         │
├─────────────────────┼─────────────────────┤
│                     │                     │
│ Always rendered ✓   │ Always rendered ✓   │
│ Visibility: toggle  │ Visibility: toggle  │
│                     │                     │
│ When visible:       │ When visible:       │
│ - Receives scroll   │ - Receives scroll   │
│ - Updates           │ - Updates           │
│   currentPage       │   currentPage       │
│                     │                     │
│ When hidden:        │ When hidden:        │
│ - Still in DOM      │ - Still in DOM      │
│ - Can scroll        │ - Can scroll        │
│ - Ready to show     │ - Ready to show     │
│                     │                     │
└─────────────────────┴─────────────────────┘
```

### Sync Flow Diagram

```
┌──────────────────────────────────────────────────────┐
│              Scroll Sync Mechanism                   │
└──────────────────────────────────────────────────────┘

User scrolls in Container A
         ↓
Scroll Listener (Container A)
         ↓
currentPage updated (global state)
         ↓
User toggles view
         ↓
ngOnChanges() triggered
         ↓
syncScrollPosition() called
         ↓
Read currentPage value
         ↓
Find page canvas in Container B
         ↓
Calculate scroll position
         ↓
Scroll Container B to position
         ↓
Container B shows same page
         ↓
✅ Scroll synced successfully!
```

## Key Benefits

1. **Instant Switching**: No re-rendering delay
2. **Same Page View**: User stays on the same page
3. **Smooth Animation**: Smooth scroll to position
4. **Bi-directional**: Works both ways (A→B and B→A)
5. **Automatic**: No manual intervention needed

## Code Example

```typescript
// User is on page 4
console.log(this.currentPage); // Output: 4

// Toggle to double width
this.isDoubleWidth = true;

// After sync (happens automatically)
// Double width container is now showing page 4
// User doesn't lose their place! ✅
```

## Performance Notes

- **No Re-rendering**: Both containers already rendered
- **Fast Sync**: Just scrolls to position
- **Smooth UX**: requestAnimationFrame ensures smooth transition
- **Memory Efficient**: Reuses existing DOM elements
