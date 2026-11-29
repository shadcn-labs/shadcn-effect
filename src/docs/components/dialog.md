---
title: Dialog
description: A window overlaid on either the primary window or another dialog window, rendering the content underneath inert.
kit: Dialog
---

::ComponentPreview{name="dialog-demo"}

## Installation

::InstallCommand{name="dialog"}

Or copy the source into `components/ui/dialog.ts`:

::ComponentSource{name="dialog"}

## Usage

```ts
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog"
```

Whether the dialog is open lives in your Model. The dialog asks with `RequestedOpen` and `RequestedClose`, and you decide: an editor with unsaved changes can refuse to close.

```ts
Dialog(h, {
  props: { open: model.open },
  onEmit: {
    RequestedOpen: () => Message.RequestedOpenDialog(),
    RequestedClose: () => Message.RequestedCloseDialog(),
    Settled: () => undefined
  },
  view: (dialog) =>
    h.div(
      Button(h, { variant: "outline", element: DialogTrigger(h, dialog) }).children("Open"),
      DialogContent(h, dialog).children(
        DialogHeader(h).children(
          DialogTitle(h, dialog).children("Are you absolutely sure?"),
          DialogDescription(h, dialog).children(
            "This action cannot be undone. This will permanently delete your account."
          )
        )
      )
    )
})
```

`DialogContent` draws the overlay, the box and its close button, and nothing while the dialog is closed. Pass `showCloseButton: false` to leave the button out.

## Notes

The dialog is a `<dialog>` in the browser's top layer, so it needs no portal. Escape, a press outside and Android's back gesture ask the topmost dialog to close. Focus moves inside when it opens, and back to the trigger when it closes.
