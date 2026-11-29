---
title: Resizable
description: Resizable panel groups and layouts with keyboard support.
---

::ComponentPreview{name="resizable-demo"}

## Installation

::InstallCommand{name="resizable"}

Or copy the source into `components/ui/resizable.ts`:

::ComponentSource{name="resizable"}

## Usage

The sizes live in your Model, as percentages. The group reports new ones while a handle is dragged, or moved with the arrow keys, Home and End.

```ts
ResizablePanelGroup(h, { orientation: "horizontal", onResize: (sizes) => Message.Resized({ sizes }) }).children(
  ResizablePanel(h, { size: model.sizes[0]!, minSize: 20 }).children("One"),
  ResizableHandle(h, { index: 0, withHandle: true }),
  ResizablePanel(h, { size: model.sizes[1]!, minSize: 20 }).children("Two")
)
```

`index` is the panel before the handle. In a vertical group, pass `orientation: "vertical"` to its handles too.
